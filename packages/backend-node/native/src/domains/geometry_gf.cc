#include "geometry_gf.h"
#include "geometry_text.h"
#include <cmath>

#include <cmath>
#include <climits>
#include <signal.h>
#include <unordered_map>
#include "SpiceUsr.h"
#include <string>

#include "../addon_common.h"
#include "../cell_handles.h"
#include "../napi_helpers.h"
#include "tspice_backend_shim.h"

using tspice_napi::PreviewForError;
using tspice_napi::SetExportChecked;
using tspice_napi::ThrowSpiceError;

// Each JS backend claims the process signal handler at most once. Track
// ownership across worker environments under the same lock as the CSPICE call.
static std::unordered_map<napi_env, size_t> signalOwners;
static struct sigaction previousInterrupt;
static bool hasPreviousInterrupt = false;

static bool isGfHandler(const struct sigaction &action) {
  return !(action.sa_flags & SA_SIGINFO) && action.sa_handler == gfinth_c;
}

static bool restoreLastHandler() {
  if (!signalOwners.empty() || !hasPreviousInterrupt)
    return true;
  struct sigaction current{};
  if (sigaction(SIGINT, nullptr, &current) != 0)
    return false;
  if (isGfHandler(current) &&
      sigaction(SIGINT, &previousInterrupt, nullptr) != 0)
    return false;
  hasPreviousInterrupt = false;
  return true;
}

static void CleanupGfEnvironment(void *data) {
  tspice_backend_node::CspiceLock lock;
  signalOwners.erase(static_cast<napi_env>(data));
  restoreLastHandler();
}

static void ReleaseGfInterrupt(const Napi::CallbackInfo &info) {
  const auto env = info.Env();
  tspice_backend_node::CspiceLock lock;
  auto owner = signalOwners.find(env);
  if (owner != signalOwners.end() && --owner->second == 0)
    signalOwners.erase(owner);
  if (!restoreLastHandler())
    ThrowSpiceError(Napi::Error::New(
        env, "Could not restore the prior SIGINT disposition"));
}

static void Gfinth(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  if (info.Length() != 2 || !info[0].IsNumber() || !info[1].IsBoolean()) {
    ThrowSpiceError(Napi::TypeError::New(
        env, "gfinth expects a signed signal number and claim flag"));
    return;
  }
  const double number = info[0].As<Napi::Number>().DoubleValue();
  if (!std::isfinite(number) || std::trunc(number) != number ||
      number < INT_MIN || number > INT_MAX) {
    ThrowSpiceError(Napi::RangeError::New(
        env, "gfinth expects a signed 32-bit signal number"));
    return;
  }
  const int code = static_cast<int>(number);
  const bool claim = info[1].As<Napi::Boolean>().Value();
  tspice_backend_node::CspiceLock lock;
  struct sigaction current{};
  if (code == SIGINT && sigaction(SIGINT, nullptr, &current) != 0) {
    ThrowSpiceError(
        Napi::Error::New(env, "Could not inspect SIGINT disposition"));
    return;
  }
  char err[tspice_backend_node::kErrMaxBytes]{};
  if (tspice_gfinth(code, err, sizeof(err))) {
    ThrowSpiceError(env, "CSPICE failed while calling gfinth", err);
    return;
  }
  if (!isGfHandler(current)) {
    previousInterrupt = current;
    hasPreviousInterrupt = true;
  }
  if (claim)
    ++signalOwners[env];
}

static Napi::Value Gfbail(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  if (info.Length()) {
    ThrowSpiceError(Napi::TypeError::New(env, "gfbail expects no arguments"));
    return env.Undefined();
  }
  tspice_backend_node::CspiceLock lock;
  int flag = 0;
  char err[tspice_backend_node::kErrMaxBytes]{};
  if (tspice_gfbail(&flag, err, sizeof(err))) {
    ThrowSpiceError(env, "CSPICE failed while calling gfbail", err);
    return env.Undefined();
  }
  return Napi::Boolean::New(env, flag != 0);
}

static void Gfclrh(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  if (info.Length()) {
    ThrowSpiceError(Napi::TypeError::New(env, "gfclrh expects no arguments"));
    return;
  }
  tspice_backend_node::CspiceLock lock;
  char err[tspice_backend_node::kErrMaxBytes]{};
  if (tspice_gfclrh(err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfclrh", err);
}

static void Gfrepu(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  if (info.Length() != 3 || !info[0].IsNumber() || !info[1].IsNumber() ||
      !info[2].IsNumber()) {
    ThrowSpiceError(
        Napi::TypeError::New(env, "gfrepu expects three numeric epochs"));
    return;
  }
  tspice_backend_node::CspiceLock lock;
  char err[tspice_backend_node::kErrMaxBytes]{};
  if (tspice_gfrepu(info[0].As<Napi::Number>().DoubleValue(),
                    info[1].As<Napi::Number>().DoubleValue(),
                    info[2].As<Napi::Number>().DoubleValue(), err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfrepu", err);
}

static void Gfsstp(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();

  if (info.Length() != 1 || !info[0].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(
        env, "gfsstp(step: number) expects exactly one number argument"));
    return;
  }

  const double step = info[0].As<Napi::Number>().DoubleValue();

  tspice_backend_node::CspiceLock lock;
  char err[tspice_backend_node::kErrMaxBytes];
  const int code = tspice_gfsstp(step, err, (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling gfsstp", err);
  }
}

static Napi::Number Gfstep(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 1 || !info[0].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(env, "gfstep(time: number) expects exactly one number argument"));
    return Napi::Number::New(env, 0);
  }

  const double time = info[0].As<Napi::Number>().DoubleValue();

  tspice_backend_node::CspiceLock lock;
  char err[tspice_backend_node::kErrMaxBytes];
  double step = 0;
  const int code = tspice_gfstep(time, &step, err, (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling gfstep", err);
    return Napi::Number::New(env, 0);
  }

  return Napi::Number::New(env, step);
}

static void Gfstol(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 1 || !info[0].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(env, "gfstol(value: number) expects exactly one number argument"));
    return;
  }

  const double value = info[0].As<Napi::Number>().DoubleValue();

  tspice_backend_node::CspiceLock lock;
  char err[tspice_backend_node::kErrMaxBytes];
  const int code = tspice_gfstol(value, err, (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling gfstol", err);
  }
}

static Napi::Number Gfrefn(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 4 || !info[0].IsNumber() || !info[1].IsNumber() || !info[2].IsBoolean() || !info[3].IsBoolean()) {
    ThrowSpiceError(Napi::TypeError::New(env, "gfrefn(t1: number, t2: number, s1: boolean, s2: boolean) expects (number, number, boolean, boolean)"));
    return Napi::Number::New(env, 0);
  }

  const double t1 = info[0].As<Napi::Number>().DoubleValue();
  const double t2 = info[1].As<Napi::Number>().DoubleValue();
  const bool s1 = info[2].As<Napi::Boolean>().Value();
  const bool s2 = info[3].As<Napi::Boolean>().Value();

  tspice_backend_node::CspiceLock lock;
  char err[tspice_backend_node::kErrMaxBytes];
  double t = 0;
  const int code = tspice_gfrefn(t1, t2, s1 ? 1 : 0, s2 ? 1 : 0, &t, err, (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling gfrefn", err);
    return Napi::Number::New(env, 0);
  }

  return Napi::Number::New(env, t);
}

static void Gfrepi(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 3 || !info[1].IsString() || !info[2].IsString()) {
    ThrowSpiceError(Napi::TypeError::New(env, "gfrepi(window: SpiceWindow, begmss: string, endmss: string) expects (handle, string, string)"));
    return;
  }

  uint32_t windowHandle = 0;
  if (!tspice_backend_node::ReadCellHandleArg(env, info[0], "window", &windowHandle)) {
    return;
  }

  const std::string begmss = info[1].As<Napi::String>().Utf8Value();
  const std::string endmss = info[2].As<Napi::String>().Utf8Value();

  tspice_backend_node::CspiceLock lock;
  const uintptr_t windowPtr = tspice_backend_node::GetCellHandlePtrOrThrow(
      lock,
      env,
      windowHandle,
      SPICE_DP,
      "gfrepi(window)",
      "SpiceWindow");
  if (env.IsExceptionPending()) return;

  char err[tspice_backend_node::kErrMaxBytes];
  const int code = tspice_gfrepi(windowPtr, begmss.c_str(), endmss.c_str(), err, (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling gfrepi", err);
  }
}

static void Gfrepf(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 0) {
    ThrowSpiceError(Napi::TypeError::New(env, "gfrepf() does not take any arguments"));
    return;
  }

  tspice_backend_node::CspiceLock lock;
  char err[tspice_backend_node::kErrMaxBytes];
  const int code = tspice_gfrepf(err, (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling gfrepf", err);
  }
}

static bool SearchWindowPointers(const tspice_backend_node::CspiceLock& lock, const Napi::CallbackInfo& info,
                                     size_t index, uintptr_t *cnfine, uintptr_t *result) {
  Napi::Env env = info.Env();
  uint32_t in=0,out=0;
  if (!tspice_backend_node::ReadCellHandleArg(env,info[index],"cnfine",&in) ||
      !tspice_backend_node::ReadCellHandleArg(env,info[index+1],"result",&out)) return false;
  *cnfine=tspice_backend_node::GetCellHandlePtrOrThrow(lock,env,in,SPICE_DP,"visibility(cnfine)","SpiceWindow");
  if (env.IsExceptionPending()) return false;
  *result=tspice_backend_node::GetCellHandlePtrOrThrow(lock,env,out,SPICE_DP,"visibility(result)","SpiceWindow");
  return !env.IsExceptionPending();
}

struct ScalarSearchBounds {
  double refval, adjust, step;
  int intervals;
};
static bool ReadScalarSearchBounds(const Napi::CallbackInfo &info, size_t start,
                                   ScalarSearchBounds *out) {
  auto env = info.Env();
  if (info.Length() != start + 6) {
    ThrowSpiceError(Napi::TypeError::New(env, "Invalid GF search arguments"));
    return false;
  }
  for (size_t i = start; i < start + 4; i++)
    if (!info[i].IsNumber()) {
      ThrowSpiceError(Napi::TypeError::New(
          env, "GF search expects numeric bounds, step and workspace size"));
      return false;
    }
  const double count = info[start + 3].As<Napi::Number>().DoubleValue();
  if (!std::isfinite(count) || std::trunc(count) != count ||
      count < INT32_MIN || count > INT32_MAX) {
    ThrowSpiceError(Napi::RangeError::New(
        env, "GF workspace size must be a signed SpiceInt"));
    return false;
  }
  *out = {info[start].As<Napi::Number>().DoubleValue(),
          info[start + 1].As<Napi::Number>().DoubleValue(),
          info[start + 2].As<Napi::Number>().DoubleValue(),
          static_cast<int>(count)};
  return true;
}

static void Gfpa(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  ScalarSearchBounds bounds{};
  if (!ReadScalarSearchBounds(info, 5, &bounds))
    return;
  std::string target, illmn, abcorr, obsrvr, relate;
  if (!tspice_napi::ReadGeometryString(env, info[0], &target))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[1], &illmn))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[2], &abcorr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[3], &obsrvr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[4], &relate))
    return;
  tspice_backend_node::CspiceLock lock;
  uintptr_t cnfine = 0, result = 0;
  if (!SearchWindowPointers(lock, info, 9, &cnfine, &result))
    return;
  char err[tspice_backend_node::kErrMaxBytes] = {0};
  if (tspice_gfpa(target.c_str(), illmn.c_str(), abcorr.c_str(), obsrvr.c_str(),
                  relate.c_str(), bounds.refval, bounds.adjust, bounds.step,
                  bounds.intervals, cnfine, result, err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfpa", err);
}

static void Gfposc(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  ScalarSearchBounds bounds{};
  if (!ReadScalarSearchBounds(info, 7, &bounds))
    return;
  std::string target, frame, abcorr, obsrvr, crdsys, coord, relate;
  if (!tspice_napi::ReadGeometryString(env, info[0], &target))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[1], &frame))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[2], &abcorr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[3], &obsrvr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[4], &crdsys))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[5], &coord))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[6], &relate))
    return;
  tspice_backend_node::CspiceLock lock;
  uintptr_t cnfine = 0, result = 0;
  if (!SearchWindowPointers(lock, info, 11, &cnfine, &result))
    return;
  char err[tspice_backend_node::kErrMaxBytes] = {0};
  if (tspice_gfposc(target.c_str(), frame.c_str(), abcorr.c_str(),
                    obsrvr.c_str(), crdsys.c_str(), coord.c_str(),
                    relate.c_str(), bounds.refval, bounds.adjust, bounds.step,
                    bounds.intervals, cnfine, result, err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfposc", err);
}

static void Gfrr(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  ScalarSearchBounds bounds{};
  if (!ReadScalarSearchBounds(info, 4, &bounds))
    return;
  std::string target, abcorr, obsrvr, relate;
  if (!tspice_napi::ReadGeometryString(env, info[0], &target))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[1], &abcorr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[2], &obsrvr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[3], &relate))
    return;
  tspice_backend_node::CspiceLock lock;
  uintptr_t cnfine = 0, result = 0;
  if (!SearchWindowPointers(lock, info, 8, &cnfine, &result))
    return;
  char err[tspice_backend_node::kErrMaxBytes] = {0};
  if (tspice_gfrr(target.c_str(), abcorr.c_str(), obsrvr.c_str(),
                  relate.c_str(), bounds.refval, bounds.adjust, bounds.step,
                  bounds.intervals, cnfine, result, err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfrr", err);
}

static void Gfsntc(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  ScalarSearchBounds bounds{};
  if (!ReadScalarSearchBounds(info, 10, &bounds))
    return;
  std::string target, fixref, method, abcorr, obsrvr, dref, crdsys, coord,
      relate;
  if (!tspice_napi::ReadGeometryString(env, info[0], &target))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[1], &fixref))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[2], &method))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[3], &abcorr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[4], &obsrvr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[5], &dref))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[7], &crdsys))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[8], &coord))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[9], &relate))
    return;
  double dvec[3];
  if (!tspice_backend_node::ReadNumberArrayFixed(env, info[6], 3, dvec, "dvec"))
    return;
  tspice_backend_node::CspiceLock lock;
  uintptr_t cnfine = 0, result = 0;
  if (!SearchWindowPointers(lock, info, 14, &cnfine, &result))
    return;
  char err[tspice_backend_node::kErrMaxBytes] = {0};
  if (tspice_gfsntc(target.c_str(), fixref.c_str(), method.c_str(),
                    abcorr.c_str(), obsrvr.c_str(), dref.c_str(), dvec,
                    crdsys.c_str(), coord.c_str(), relate.c_str(),
                    bounds.refval, bounds.adjust, bounds.step, bounds.intervals,
                    cnfine, result, err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfsntc", err);
}

static void Gfsubc(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  ScalarSearchBounds bounds{};
  if (!ReadScalarSearchBounds(info, 8, &bounds))
    return;
  std::string target, fixref, method, abcorr, obsrvr, crdsys, coord, relate;
  if (!tspice_napi::ReadGeometryString(env, info[0], &target))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[1], &fixref))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[2], &method))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[3], &abcorr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[4], &obsrvr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[5], &crdsys))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[6], &coord))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[7], &relate))
    return;
  tspice_backend_node::CspiceLock lock;
  uintptr_t cnfine = 0, result = 0;
  if (!SearchWindowPointers(lock, info, 12, &cnfine, &result))
    return;
  char err[tspice_backend_node::kErrMaxBytes] = {0};
  if (tspice_gfsubc(target.c_str(), fixref.c_str(), method.c_str(),
                    abcorr.c_str(), obsrvr.c_str(), crdsys.c_str(),
                    coord.c_str(), relate.c_str(), bounds.refval, bounds.adjust,
                    bounds.step, bounds.intervals, cnfine, result, err,
                    sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfsubc", err);
}

static void Gfilum(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  ScalarSearchBounds bounds{};
  if (!ReadScalarSearchBounds(info, 9, &bounds))
    return;
  std::string method, angtyp, target, illmn, fixref, abcorr, obsrvr, relate;
  if (!tspice_napi::ReadGeometryString(env, info[0], &method))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[1], &angtyp))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[2], &target))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[3], &illmn))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[4], &fixref))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[5], &abcorr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[6], &obsrvr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[8], &relate))
    return;
  double spoint[3];
  if (!tspice_backend_node::ReadNumberArrayFixed(env, info[7], 3, spoint,
                                                 "spoint"))
    return;
  tspice_backend_node::CspiceLock lock;
  uintptr_t cnfine = 0, result = 0;
  if (!SearchWindowPointers(lock, info, 13, &cnfine, &result))
    return;
  char err[tspice_backend_node::kErrMaxBytes] = {0};
  if (tspice_gfilum(method.c_str(), angtyp.c_str(), target.c_str(),
                    illmn.c_str(), fixref.c_str(), abcorr.c_str(),
                    obsrvr.c_str(), spoint, relate.c_str(), bounds.refval,
                    bounds.adjust, bounds.step, bounds.intervals, cnfine,
                    result, err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfilum", err);
}

static void Gfoclt(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  if (info.Length() != 12 || !info[9].IsNumber()) {
    ThrowSpiceError(
        Napi::TypeError::New(env, "gfoclt: invalid argument count or step"));
    return;
  }
  std::string occtyp, front, fshape, fframe, back, bshape, bframe, abcorr,
      obsrvr;
  if (!tspice_napi::ReadGeometryString(env, info[0], &occtyp))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[1], &front))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[2], &fshape))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[3], &fframe))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[4], &back))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[5], &bshape))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[6], &bframe))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[7], &abcorr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[8], &obsrvr))
    return;
  const double step = info[9].As<Napi::Number>().DoubleValue();
  tspice_backend_node::CspiceLock lock;
  uintptr_t cnfine = 0, result = 0;
  if (!SearchWindowPointers(lock, info, 10, &cnfine, &result))
    return;
  char err[tspice_backend_node::kErrMaxBytes] = {0};
  if (tspice_gfoclt(occtyp.c_str(), front.c_str(), fshape.c_str(),
                    fframe.c_str(), back.c_str(), bshape.c_str(),
                    bframe.c_str(), abcorr.c_str(), obsrvr.c_str(), step,
                    cnfine, result, err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfoclt", err);
}

static void Gfrfov(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  if (info.Length() != 8 || !info[5].IsNumber()) {
    ThrowSpiceError(
        Napi::TypeError::New(env, "gfrfov: invalid argument count or step"));
    return;
  }
  std::string inst, rframe, abcorr, obsrvr;
  if (!tspice_napi::ReadGeometryString(env, info[0], &inst))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[2], &rframe))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[3], &abcorr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[4], &obsrvr))
    return;
  double raydir[3] = {0};
  if (!tspice_backend_node::ReadNumberArrayFixed(env, info[1], 3, raydir,
                                                 "raydir"))
    return;
  const double step = info[5].As<Napi::Number>().DoubleValue();
  tspice_backend_node::CspiceLock lock;
  uintptr_t cnfine = 0, result = 0;
  if (!SearchWindowPointers(lock, info, 6, &cnfine, &result))
    return;
  char err[tspice_backend_node::kErrMaxBytes] = {0};
  if (tspice_gfrfov(inst.c_str(), raydir, rframe.c_str(), abcorr.c_str(),
                    obsrvr.c_str(), step, cnfine, result, err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gfrfov", err);
}

static void Gftfov(const Napi::CallbackInfo &info) {
  auto env = info.Env();
  if (info.Length() != 9 || !info[6].IsNumber()) {
    ThrowSpiceError(
        Napi::TypeError::New(env, "gftfov: invalid argument count or step"));
    return;
  }
  std::string inst, target, tshape, tframe, abcorr, obsrvr;
  if (!tspice_napi::ReadGeometryString(env, info[0], &inst))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[1], &target))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[2], &tshape))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[3], &tframe))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[4], &abcorr))
    return;
  if (!tspice_napi::ReadGeometryString(env, info[5], &obsrvr))
    return;
  const double step = info[6].As<Napi::Number>().DoubleValue();
  tspice_backend_node::CspiceLock lock;
  uintptr_t cnfine = 0, result = 0;
  if (!SearchWindowPointers(lock, info, 7, &cnfine, &result))
    return;
  char err[tspice_backend_node::kErrMaxBytes] = {0};
  if (tspice_gftfov(inst.c_str(), target.c_str(), tshape.c_str(),
                    tframe.c_str(), abcorr.c_str(), obsrvr.c_str(), step,
                    cnfine, result, err, sizeof(err)))
    ThrowSpiceError(env, "CSPICE failed while calling gftfov", err);
}

static void Gfsep(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 15 ||
      !info[0].IsString() || !info[1].IsString() || !info[2].IsString() ||
      !info[3].IsString() || !info[4].IsString() || !info[5].IsString() ||
      !info[6].IsString() || !info[7].IsString() || !info[8].IsString() ||
      !info[9].IsNumber() || !info[10].IsNumber() || !info[11].IsNumber() ||
      !info[12].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(
        env,
        "gfsep(targ1, shape1, frame1, targ2, shape2, frame2, abcorr, obsrvr, relate, refval, adjust, step, nintvls, cnfine, result) expects 15 args"));
    return;
  }

  const std::string targ1 = info[0].As<Napi::String>().Utf8Value();
  const std::string shape1 = info[1].As<Napi::String>().Utf8Value();
  const std::string frame1 = info[2].As<Napi::String>().Utf8Value();
  const std::string targ2 = info[3].As<Napi::String>().Utf8Value();
  const std::string shape2 = info[4].As<Napi::String>().Utf8Value();
  const std::string frame2 = info[5].As<Napi::String>().Utf8Value();
  const std::string abcorr = info[6].As<Napi::String>().Utf8Value();
  const std::string obsrvr = info[7].As<Napi::String>().Utf8Value();
  const std::string relate = info[8].As<Napi::String>().Utf8Value();
  const double refval = info[9].As<Napi::Number>().DoubleValue();
  const double adjust = info[10].As<Napi::Number>().DoubleValue();
  const double step = info[11].As<Napi::Number>().DoubleValue();
  const int nintvls = info[12].As<Napi::Number>().Int32Value();

  uint32_t cnfineHandle = 0;
  if (!tspice_backend_node::ReadCellHandleArg(env, info[13], "cnfine", &cnfineHandle)) {
    return;
  }
  uint32_t resultHandle = 0;
  if (!tspice_backend_node::ReadCellHandleArg(env, info[14], "result", &resultHandle)) {
    return;
  }

  tspice_backend_node::CspiceLock lock;
  const uintptr_t cnfinePtr = tspice_backend_node::GetCellHandlePtrOrThrow(
      lock,
      env,
      cnfineHandle,
      SPICE_DP,
      "gfsep(cnfine)",
      "SpiceWindow");
  if (env.IsExceptionPending()) return;
  const uintptr_t resultPtr = tspice_backend_node::GetCellHandlePtrOrThrow(
      lock,
      env,
      resultHandle,
      SPICE_DP,
      "gfsep(result)",
      "SpiceWindow");
  if (env.IsExceptionPending()) return;

  char err[tspice_backend_node::kErrMaxBytes];
  const int code = tspice_gfsep(
      targ1.c_str(),
      shape1.c_str(),
      frame1.c_str(),
      targ2.c_str(),
      shape2.c_str(),
      frame2.c_str(),
      abcorr.c_str(),
      obsrvr.c_str(),
      relate.c_str(),
      refval,
      adjust,
      step,
      nintvls,
      cnfinePtr,
      resultPtr,
      err,
      (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(
        env,
        std::string("CSPICE failed while calling gfsep(") + PreviewForError(targ1) + ", " +
            PreviewForError(targ2) + ")",
        err);
  }
}

static void Gfdist(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 10 ||
      !info[0].IsString() || !info[1].IsString() || !info[2].IsString() || !info[3].IsString() ||
      !info[4].IsNumber() || !info[5].IsNumber() || !info[6].IsNumber() || !info[7].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(
        env,
        "gfdist(target, abcorr, obsrvr, relate, refval, adjust, step, nintvls, cnfine, result) expects 10 args"));
    return;
  }

  const std::string target = info[0].As<Napi::String>().Utf8Value();
  const std::string abcorr = info[1].As<Napi::String>().Utf8Value();
  const std::string obsrvr = info[2].As<Napi::String>().Utf8Value();
  const std::string relate = info[3].As<Napi::String>().Utf8Value();
  const double refval = info[4].As<Napi::Number>().DoubleValue();
  const double adjust = info[5].As<Napi::Number>().DoubleValue();
  const double step = info[6].As<Napi::Number>().DoubleValue();
  const int nintvls = info[7].As<Napi::Number>().Int32Value();

  uint32_t cnfineHandle = 0;
  if (!tspice_backend_node::ReadCellHandleArg(env, info[8], "cnfine", &cnfineHandle)) {
    return;
  }
  uint32_t resultHandle = 0;
  if (!tspice_backend_node::ReadCellHandleArg(env, info[9], "result", &resultHandle)) {
    return;
  }

  tspice_backend_node::CspiceLock lock;
  const uintptr_t cnfinePtr = tspice_backend_node::GetCellHandlePtrOrThrow(
      lock,
      env,
      cnfineHandle,
      SPICE_DP,
      "gfdist(cnfine)",
      "SpiceWindow");
  if (env.IsExceptionPending()) return;
  const uintptr_t resultPtr = tspice_backend_node::GetCellHandlePtrOrThrow(
      lock,
      env,
      resultHandle,
      SPICE_DP,
      "gfdist(result)",
      "SpiceWindow");
  if (env.IsExceptionPending()) return;

  char err[tspice_backend_node::kErrMaxBytes];
  const int code = tspice_gfdist(
      target.c_str(),
      abcorr.c_str(),
      obsrvr.c_str(),
      relate.c_str(),
      refval,
      adjust,
      step,
      nintvls,
      cnfinePtr,
      resultPtr,
      err,
      (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(
        env,
        std::string("CSPICE failed while calling gfdist(") + PreviewForError(target) + ")",
        err);
  }
}

namespace tspice_backend_node {

void RegisterGeometryGf(Napi::Env env, Napi::Object exports) {
  if (napi_add_env_cleanup_hook(env,CleanupGfEnvironment,static_cast<napi_env>(env))!=napi_ok) {
    ThrowSpiceError(Napi::Error::New(env,"Could not register GF signal cleanup"));return;
  }
  if (!SetExportChecked(env,exports,"gfbail",Napi::Function::New(env,Gfbail),__func__)) return;
  if (!SetExportChecked(env,exports,"gfclrh",Napi::Function::New(env,Gfclrh),__func__)) return;
  if (!SetExportChecked(env,exports,"gfinth",Napi::Function::New(env,Gfinth),__func__)) return;
  if (!SetExportChecked(env,exports,"gfrepu",Napi::Function::New(env,Gfrepu),__func__)) return;
  if (!SetExportChecked(env,exports,"releaseGfInterrupt",Napi::Function::New(env,ReleaseGfInterrupt),__func__)) return;

  if (!SetExportChecked(env, exports, "gfsstp", Napi::Function::New(env, Gfsstp), __func__)) return;
  if (!SetExportChecked(env, exports, "gfstep", Napi::Function::New(env, Gfstep), __func__)) return;
  if (!SetExportChecked(env, exports, "gfstol", Napi::Function::New(env, Gfstol), __func__)) return;
  if (!SetExportChecked(env, exports, "gfrefn", Napi::Function::New(env, Gfrefn), __func__)) return;
  if (!SetExportChecked(env, exports, "gfrepi", Napi::Function::New(env, Gfrepi), __func__)) return;
  if (!SetExportChecked(env, exports, "gfrepf", Napi::Function::New(env, Gfrepf), __func__)) return;
  if (!SetExportChecked(env, exports, "gfoclt",
                        Napi::Function::New(env, Gfoclt), __func__))
    return;
  if (!SetExportChecked(env, exports, "gfrfov",
                        Napi::Function::New(env, Gfrfov), __func__))
    return;
  if (!SetExportChecked(env, exports, "gftfov",
                        Napi::Function::New(env, Gftfov), __func__))
    return;
  if (!SetExportChecked(env,exports,"gfpa",Napi::Function::New(env,Gfpa),__func__)) return;
  if (!SetExportChecked(env,exports,"gfposc",Napi::Function::New(env,Gfposc),__func__)) return;
  if (!SetExportChecked(env,exports,"gfrr",Napi::Function::New(env,Gfrr),__func__)) return;
  if (!SetExportChecked(env,exports,"gfsntc",Napi::Function::New(env,Gfsntc),__func__)) return;
  if (!SetExportChecked(env,exports,"gfsubc",Napi::Function::New(env,Gfsubc),__func__)) return;
  if (!SetExportChecked(env,exports,"gfilum",Napi::Function::New(env,Gfilum),__func__)) return;
  if (!SetExportChecked(env, exports, "gfsep", Napi::Function::New(env, Gfsep), __func__)) return;
  if (!SetExportChecked(env, exports, "gfdist", Napi::Function::New(env, Gfdist), __func__)) return;
}

}  // namespace tspice_backend_node
