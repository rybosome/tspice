#include "geometry.h"

#include <cmath>
#include <cstdint>
#include <string>
#include <limits>
#include <memory>
#include <algorithm>
#include <cstring>
#include <new>

#include "../addon_common.h"
#include "../napi_helpers.h"
#include "tspice_backend_shim.h"

using tspice_napi::MakeNotFound;
using tspice_napi::MakeNumberArray;
using tspice_napi::SetExportChecked;
using tspice_napi::ThrowSpiceError;

static bool ReadGeometryString(Napi::Env env, const Napi::Value& value, std::string* text) {
  if (!value.IsString()) {
    ThrowSpiceError(Napi::TypeError::New(env, "Expected a string"));
    return false;
  }
  size_t bytes = 0;
  if (napi_get_value_string_utf8(env, value, nullptr, 0, &bytes) != napi_ok || bytes >= std::numeric_limits<int>::max()) {
    ThrowSpiceError(Napi::RangeError::New(env, "String exceeds its UTF-8 byte limit"));
    return false;
  }
  const Napi::String input = value.As<Napi::String>();
  // N-API replaces unpaired surrogates when encoding UTF-8. Validate the
  // original UTF-16 units before making the C string.
  const std::u16string units = input.Utf16Value();
  for (size_t i = 0; i < units.size(); i++) {
    const char16_t c = units[i];
    if (c == 0) {
      ThrowSpiceError(Napi::TypeError::New(env, "Input contains an embedded NUL"));
      return false;
    }
    if (c >= 0xd800 && c <= 0xdfff) {
      if (c > 0xdbff || i + 1 == units.size() || units[i+1] < 0xdc00 || units[i+1] > 0xdfff) {
        ThrowSpiceError(Napi::TypeError::New(env, "Input contains an unpaired UTF-16 surrogate"));
        return false;
      }
      i++;
    }
  }
  *text = input.Utf8Value();
  return true;
}

static bool ReadInt(Napi::Env env, const Napi::Value& value, int* out) {
  if (value.IsNumber()) {
    const double n = value.As<Napi::Number>().DoubleValue();
    if (std::isfinite(n) && std::trunc(n) == n && n >= -2147483648.0 && n <= 2147483647.0) {
      *out = static_cast<int>(n);
      return true;
    }
  }
  ThrowSpiceError(Napi::TypeError::New(env, "Expected a signed32 integer"));
  return false;
}

static Napi::Value StringBytes(Napi::Env env, const char* data, size_t capacity) {
  const auto end = std::find(data, data + capacity, '\0');
  if (end == data + capacity) {
    ThrowSpiceError(Napi::Error::New(env, "CSPICE string result has no NUL terminator"));
    return env.Undefined();
  }
  const size_t length = static_cast<size_t>(end - data);
  const auto result = Napi::String::New(env, data, length);
  // N-API decodes invalid UTF-8 with replacement. A round trip must preserve
  // every byte, including a leading BOM and trailing whitespace.
  const std::string decoded = result.Utf8Value();
  if (decoded.size() != length || std::memcmp(decoded.data(), data, length) != 0) {
    ThrowSpiceError(Napi::TypeError::New(env, "CSPICE string result is not valid UTF-8"));
    return env.Undefined();
  }
  return result;
}

static Napi::Value ReadFov(const Napi::CallbackInfo& info, bool byName) {
  const auto env = info.Env();
  if (info.Length() != 4) {
    ThrowSpiceError(Napi::TypeError::New(env, "Expected instrument, room and two text capacities"));
    return env.Undefined();
  }
  std::string inst;
  int id = 0, room, shapeLen, frameLen;
  if (byName ? !ReadGeometryString(env, info[0], &inst) : !ReadInt(env, info[0], &id))
    return env.Undefined();
  if (!ReadInt(env, info[1], &room) || !ReadInt(env, info[2], &shapeLen) ||
      !ReadInt(env, info[3], &frameLen))
    return env.Undefined();
  if (room < -715827882) {
    ThrowSpiceError(Napi::RangeError::New(env, "FOV room overflows the toolkit component count"));
    return env.Undefined();
  }
  room = std::min(room, 133334);
  char shape[81] = {}, frame[81] = {}, err[tspice_backend_node::kErrMaxBytes] = {};
  shapeLen = std::min(shapeLen, 81);
  frameLen = std::min(frameLen, 81);
  std::unique_ptr<double[]> bounds(new (std::nothrow) double[3 * std::max(1, room)]{});
  if (!bounds) {
    ThrowSpiceError(env, "FOV output allocation failed");
    return env.Undefined();
  }
  double bore[3] = {};
  int n = 0;
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  const int status = byName ? tspice_getfvn(inst.c_str(), room, shapeLen, frameLen, shape, frame,
                                            bore, &n, bounds.get(), err, sizeof(err))
                            : tspice_getfov(id, room, shapeLen, frameLen, shape, frame, bore, &n,
                                            bounds.get(), err, sizeof(err));
  if (status) {
    ThrowSpiceError(env, byName ? "getfvn" : "getfov", err);
    return env.Undefined();
  }
  const auto shapeText = StringBytes(env, shape, sizeof(shape));
  if (env.IsExceptionPending()) return env.Undefined();
  const auto frameText = StringBytes(env, frame, sizeof(frame));
  if (env.IsExceptionPending()) return env.Undefined();
  auto record = Napi::Object::New(env);
  record.Set("shape", shapeText);
  record.Set("frame", frameText);
  record.Set("bsight", MakeNumberArray(env, bore, 3));
  record.Set("n", Napi::Number::New(env, n));
  auto rows = Napi::Array::New(env, n);
  for (int i = 0; i < n; i++) rows.Set(i, MakeNumberArray(env, bounds.get() + 3 * i, 3));
  record.Set("bounds", rows);
  return record;
}
static Napi::Value Getfov(const Napi::CallbackInfo& info) { return ReadFov(info, false); }
static Napi::Value Getfvn(const Napi::CallbackInfo& info) { return ReadFov(info, true); }

static Napi::Value Fovray(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 6 || !info[5].IsNumber()) {
    ThrowSpiceError(
        Napi::TypeError::New(env, "fovray expects its full arguments and a numeric ET"));
    return env.Undefined();
  }
  std::string inst;
  if (!ReadGeometryString(env, info[0], &inst)) return env.Undefined();
  double dir[3];
  if (!tspice_backend_node::ReadVec3(env, info[1], dir, "raydir")) return env.Undefined();
  std::string rframe;
  if (!ReadGeometryString(env, info[2], &rframe)) return env.Undefined();
  std::string abcorr;
  if (!ReadGeometryString(env, info[3], &abcorr)) return env.Undefined();
  std::string observer;
  if (!ReadGeometryString(env, info[4], &observer)) return env.Undefined();
  const double et = info[5].As<Napi::Number>().DoubleValue();
  char err[tspice_backend_node::kErrMaxBytes] = {};
  int out = 0;
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_fovray(inst.c_str(), dir, rframe.c_str(), abcorr.c_str(), observer.c_str(), et, &out,
                    err, sizeof(err))) {
    ThrowSpiceError(env, "fovray", err);
    return env.Undefined();
  }
  return Napi::Boolean::New(env, out != 0);
}

static Napi::Value Fovtrg(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 7 || !info[6].IsNumber()) {
    ThrowSpiceError(
        Napi::TypeError::New(env, "fovtrg expects its full arguments and a numeric ET"));
    return env.Undefined();
  }
  std::string inst;
  if (!ReadGeometryString(env, info[0], &inst)) return env.Undefined();
  std::string target;
  if (!ReadGeometryString(env, info[1], &target)) return env.Undefined();
  std::string tshape;
  if (!ReadGeometryString(env, info[2], &tshape)) return env.Undefined();
  std::string tframe;
  if (!ReadGeometryString(env, info[3], &tframe)) return env.Undefined();
  std::string abcorr;
  if (!ReadGeometryString(env, info[4], &abcorr)) return env.Undefined();
  std::string observer;
  if (!ReadGeometryString(env, info[5], &observer)) return env.Undefined();
  const double et = info[6].As<Napi::Number>().DoubleValue();
  char err[tspice_backend_node::kErrMaxBytes] = {};
  int out = 0;
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_fovtrg(inst.c_str(), target.c_str(), tshape.c_str(), tframe.c_str(), abcorr.c_str(),
                    observer.c_str(), et, &out, err, sizeof(err))) {
    ThrowSpiceError(env, "fovtrg", err);
    return env.Undefined();
  }
  return Napi::Boolean::New(env, out != 0);
}

static bool ReadGeometryNumber(Napi::Env env, const Napi::Value& value, double* result) {
  if (value.IsNumber()) {
    *result = value.As<Napi::Number>().DoubleValue();
    if (std::isfinite(*result)) return true;
  }
  ThrowSpiceError(Napi::TypeError::New(env, "Expected a finite geometry argument"));
  return false;
}
static Napi::Value Dnearp(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 4) {
    ThrowSpiceError(Napi::TypeError::New(env, "Expected state and three semiaxes"));
    return env.Undefined();
  }
  double state[6], a, b, c;
  if (!tspice_backend_node::ReadNumberArrayFixed(env, info[0], 6, state, "state") ||
      !ReadGeometryNumber(env, info[1], &a) || !ReadGeometryNumber(env, info[2], &b) ||
      !ReadGeometryNumber(env, info[3], &c))
    return env.Undefined();
  double near_state[6] = {}, altitude[2] = {};
  int found = 0;
  char err[tspice_backend_node::kErrMaxBytes] = {};
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_dnearp(state, a, b, c, near_state, altitude, &found, err, sizeof(err))) {
    ThrowSpiceError(env, "dnearp", err);
    return env.Undefined();
  }
  auto result = Napi::Object::New(env);
  result.Set("found", Napi::Boolean::New(env, found));
  result.Set("position", MakeNumberArray(env, near_state, 3));
  result.Set("altitude", altitude[0]);
  if (found) {
    result.Set("velocity", MakeNumberArray(env, near_state + 3, 3));
    result.Set("altitudeRate", altitude[1]);
  }
  return result;
}
static Napi::Value Surfpv(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 5) {
    ThrowSpiceError(
        Napi::TypeError::New(env, "Expected vertex state, direction state and three semiaxes"));
    return env.Undefined();
  }
  double vertex[6], direction[6], a, b, c;
  if (!tspice_backend_node::ReadNumberArrayFixed(env, info[0], 6, vertex, "vertex") ||
      !tspice_backend_node::ReadNumberArrayFixed(env, info[1], 6, direction, "direction") ||
      !ReadGeometryNumber(env, info[2], &a) || !ReadGeometryNumber(env, info[3], &b) ||
      !ReadGeometryNumber(env, info[4], &c))
    return env.Undefined();
  double intercept[6] = {};
  int found = 0;
  char err[tspice_backend_node::kErrMaxBytes] = {};
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_surfpv(vertex, direction, a, b, c, intercept, &found, err, sizeof(err))) {
    ThrowSpiceError(env, "surfpv", err);
    return env.Undefined();
  }
  if (!found) return MakeNotFound(env);
  auto result = Napi::Object::New(env);
  result.Set("found", true);
  result.Set("state", MakeNumberArray(env, intercept, 6));
  return result;
}
static Napi::Value Tangpt(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 9) {
    ThrowSpiceError(Napi::TypeError::New(env, "TANGPT expects nine inputs"));
    return env.Undefined();
  }
  std::string method, target, fixref, abcorr, corloc, observer, dref;
  double et, dvec[3];
  if (!ReadGeometryString(env, info[0], &method) || !ReadGeometryString(env, info[1], &target) ||
      !ReadGeometryNumber(env, info[2], &et) || !ReadGeometryString(env, info[3], &fixref) ||
      !ReadGeometryString(env, info[4], &abcorr) || !ReadGeometryString(env, info[5], &corloc) ||
      !ReadGeometryString(env, info[6], &observer) || !ReadGeometryString(env, info[7], &dref) ||
      !tspice_backend_node::ReadVec3(env, info[8], dvec, "dvec"))
    return env.Undefined();
  double tanpt[3] = {}, alt = 0, range = 0, srfpt[3] = {}, trgepc = 0, srfvec[3] = {};
  char err[tspice_backend_node::kErrMaxBytes] = {};
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_tangpt(method.c_str(), target.c_str(), et, fixref.c_str(), abcorr.c_str(),
                    corloc.c_str(), observer.c_str(), dref.c_str(), dvec, tanpt, &alt, &range,
                    srfpt, &trgepc, srfvec, err, sizeof(err))) {
    ThrowSpiceError(env, "tangpt", err);
    return env.Undefined();
  }
  auto result = Napi::Object::New(env);
  result.Set("tanpt", MakeNumberArray(env, tanpt, 3));
  result.Set("alt", alt);
  result.Set("range", range);
  result.Set("srfpt", MakeNumberArray(env, srfpt, 3));
  result.Set("trgepc", trgepc);
  result.Set("srfvec", MakeNumberArray(env, srfvec, 3));
  return result;
}
static bool LegacyStorage(const Napi::Value& value, size_t words) {
  if (!value.IsTypedArray()) return false;
  const auto array = value.As<Napi::TypedArray>();
  return array.TypedArrayType() == napi_float64_array && array.ElementLength() == words;
}

static Napi::Value LegacyInputError(Napi::Env env) {
  ThrowSpiceError(Napi::TypeError::New(env, "Invalid legacy geometry arguments or output storage"));
  return env.Undefined();
}

static Napi::Value Illum(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 6) return LegacyInputError(env);
  std::string target;
  if (!ReadGeometryString(env, info[0], &target)) return env.Undefined();
  if (!info[1].IsNumber()) return LegacyInputError(env);
  const double et = info[1].As<Napi::Number>().DoubleValue();
  std::string abcorr;
  if (!ReadGeometryString(env, info[2], &abcorr)) return env.Undefined();
  std::string observer;
  if (!ReadGeometryString(env, info[3], &observer)) return env.Undefined();
  if (!LegacyStorage(info[4], 3)) return LegacyInputError(env);
  const double *spoint = info[4].As<Napi::Float64Array>().Data();
  if (!LegacyStorage(info[5], 3)) return LegacyInputError(env);
  double *out = info[5].As<Napi::Float64Array>().Data();
  char error[tspice_backend_node::kErrMaxBytes] = {};
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_illum(
      target.c_str(), et, abcorr.c_str(), observer.c_str(), spoint, out, error, sizeof(error))) {
    ThrowSpiceError(env, "CSPICE failed while calling illum", error);
  }
  return env.Undefined();
}

static Napi::Value Srfxpt(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 8) return LegacyInputError(env);
  std::string method;
  if (!ReadGeometryString(env, info[0], &method)) return env.Undefined();
  std::string target;
  if (!ReadGeometryString(env, info[1], &target)) return env.Undefined();
  if (!info[2].IsNumber()) return LegacyInputError(env);
  const double et = info[2].As<Napi::Number>().DoubleValue();
  std::string abcorr;
  if (!ReadGeometryString(env, info[3], &abcorr)) return env.Undefined();
  std::string observer;
  if (!ReadGeometryString(env, info[4], &observer)) return env.Undefined();
  std::string dref;
  if (!ReadGeometryString(env, info[5], &dref)) return env.Undefined();
  if (!LegacyStorage(info[6], 3)) return LegacyInputError(env);
  const double *dvec = info[6].As<Napi::Float64Array>().Data();
  if (!LegacyStorage(info[7], 9)) return LegacyInputError(env);
  double *out = info[7].As<Napi::Float64Array>().Data();
  char error[tspice_backend_node::kErrMaxBytes] = {};
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_srfxpt(
      method.c_str(), target.c_str(), et, abcorr.c_str(), observer.c_str(), dref.c_str(), dvec, out, error, sizeof(error))) {
    ThrowSpiceError(env, "CSPICE failed while calling srfxpt", error);
  }
  return env.Undefined();
}

static Napi::Value Subpt(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 6) return LegacyInputError(env);
  std::string method;
  if (!ReadGeometryString(env, info[0], &method)) return env.Undefined();
  std::string target;
  if (!ReadGeometryString(env, info[1], &target)) return env.Undefined();
  if (!info[2].IsNumber()) return LegacyInputError(env);
  const double et = info[2].As<Napi::Number>().DoubleValue();
  std::string abcorr;
  if (!ReadGeometryString(env, info[3], &abcorr)) return env.Undefined();
  std::string observer;
  if (!ReadGeometryString(env, info[4], &observer)) return env.Undefined();
  if (!LegacyStorage(info[5], 4)) return LegacyInputError(env);
  double *out = info[5].As<Napi::Float64Array>().Data();
  char error[tspice_backend_node::kErrMaxBytes] = {};
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_subpt(
      method.c_str(), target.c_str(), et, abcorr.c_str(), observer.c_str(), out, error, sizeof(error))) {
    ThrowSpiceError(env, "CSPICE failed while calling subpt", error);
  }
  return env.Undefined();
}

static Napi::Value Subsol(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 6) return LegacyInputError(env);
  std::string method;
  if (!ReadGeometryString(env, info[0], &method)) return env.Undefined();
  std::string target;
  if (!ReadGeometryString(env, info[1], &target)) return env.Undefined();
  if (!info[2].IsNumber()) return LegacyInputError(env);
  const double et = info[2].As<Napi::Number>().DoubleValue();
  std::string abcorr;
  if (!ReadGeometryString(env, info[3], &abcorr)) return env.Undefined();
  std::string observer;
  if (!ReadGeometryString(env, info[4], &observer)) return env.Undefined();
  if (!LegacyStorage(info[5], 3)) return LegacyInputError(env);
  double *out = info[5].As<Napi::Float64Array>().Data();
  char error[tspice_backend_node::kErrMaxBytes] = {};
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_subsol(
      method.c_str(), target.c_str(), et, abcorr.c_str(), observer.c_str(), out, error, sizeof(error))) {
    ThrowSpiceError(env, "CSPICE failed while calling subsol", error);
  }
  return env.Undefined();
}

static Napi::Value Edterm(const Napi::CallbackInfo& info) {
  const auto env = info.Env();
  if (info.Length() != 9) return LegacyInputError(env);
  std::string trmtyp;
  if (!ReadGeometryString(env, info[0], &trmtyp)) return env.Undefined();
  std::string source;
  if (!ReadGeometryString(env, info[1], &source)) return env.Undefined();
  std::string target;
  if (!ReadGeometryString(env, info[2], &target)) return env.Undefined();
  if (!info[3].IsNumber()) return LegacyInputError(env);
  const double et = info[3].As<Napi::Number>().DoubleValue();
  std::string fixref;
  if (!ReadGeometryString(env, info[4], &fixref)) return env.Undefined();
  std::string abcorr;
  if (!ReadGeometryString(env, info[5], &abcorr)) return env.Undefined();
  std::string observer;
  if (!ReadGeometryString(env, info[6], &observer)) return env.Undefined();
  if (!info[7].IsNumber()) return LegacyInputError(env);
  const double count = info[7].As<Napi::Number>().DoubleValue();
  if (!std::isfinite(count) || std::trunc(count) != count || count < std::numeric_limits<int>::min() || count > 11184809) return LegacyInputError(env);
  const int npts = static_cast<int>(count);
  if (!LegacyStorage(info[8], 4 + 3 * static_cast<size_t>(npts > 0 ? npts : 1))) return LegacyInputError(env);
  double *out = info[8].As<Napi::Float64Array>().Data();
  char error[tspice_backend_node::kErrMaxBytes] = {};
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  if (tspice_edterm(
      trmtyp.c_str(), source.c_str(), target.c_str(), et, fixref.c_str(), abcorr.c_str(), observer.c_str(), npts, out, error, sizeof(error))) {
    ThrowSpiceError(env, "CSPICE failed while calling edterm", error);
  }
  return env.Undefined();
}

static Napi::Value Phaseq(const Napi::CallbackInfo& info) {
  const Napi::Env env = info.Env();
  if (info.Length() != 5 || !info[0].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(env, "phaseq() requires its complete argument list and a finite ET"));
    return env.Undefined();
  }
  const double et = info[0].As<Napi::Number>().DoubleValue();
  if (!std::isfinite(et)) {
    ThrowSpiceError(Napi::RangeError::New(env, "ET must be finite"));
    return env.Undefined();
  }
  std::string target;
  if (!ReadGeometryString(env, info[1], &target)) return env.Undefined();
  std::string illmn;
  if (!ReadGeometryString(env, info[2], &illmn)) return env.Undefined();
  std::string observer;
  if (!ReadGeometryString(env, info[3], &observer)) return env.Undefined();
  std::string abcorr;
  if (!ReadGeometryString(env, info[4], &abcorr)) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double out = 0;
  if (tspice_phaseq(et, target.c_str(), illmn.c_str(), observer.c_str(), abcorr.c_str(), &out, err, sizeof(err)) != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling phaseq", err);
    return env.Undefined();
  }
  return Napi::Number::New(env, out);
}

static Napi::Value Lspcn(const Napi::CallbackInfo& info) {
  const Napi::Env env = info.Env();
  if (info.Length() != 3 || !info[1].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(env, "lspcn() requires its complete argument list and a finite ET"));
    return env.Undefined();
  }
  const double et = info[1].As<Napi::Number>().DoubleValue();
  if (!std::isfinite(et)) {
    ThrowSpiceError(Napi::RangeError::New(env, "ET must be finite"));
    return env.Undefined();
  }
  std::string body;
  if (!ReadGeometryString(env, info[0], &body)) return env.Undefined();
  std::string abcorr;
  if (!ReadGeometryString(env, info[2], &abcorr)) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double out = 0;
  if (tspice_lspcn(body.c_str(), et, abcorr.c_str(), &out, err, sizeof(err)) != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling lspcn", err);
    return env.Undefined();
  }
  return Napi::Number::New(env, out);
}

static Napi::Value Trgsep(const Napi::CallbackInfo& info) {
  const Napi::Env env = info.Env();
  if (info.Length() != 9 || !info[0].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(env, "trgsep() requires its complete argument list and a finite ET"));
    return env.Undefined();
  }
  const double et = info[0].As<Napi::Number>().DoubleValue();
  if (!std::isfinite(et)) {
    ThrowSpiceError(Napi::RangeError::New(env, "ET must be finite"));
    return env.Undefined();
  }
  std::string targ1;
  if (!ReadGeometryString(env, info[1], &targ1)) return env.Undefined();
  std::string shape1;
  if (!ReadGeometryString(env, info[2], &shape1)) return env.Undefined();
  std::string frame1;
  if (!ReadGeometryString(env, info[3], &frame1)) return env.Undefined();
  std::string targ2;
  if (!ReadGeometryString(env, info[4], &targ2)) return env.Undefined();
  std::string shape2;
  if (!ReadGeometryString(env, info[5], &shape2)) return env.Undefined();
  std::string frame2;
  if (!ReadGeometryString(env, info[6], &frame2)) return env.Undefined();
  std::string observer;
  if (!ReadGeometryString(env, info[7], &observer)) return env.Undefined();
  std::string abcorr;
  if (!ReadGeometryString(env, info[8], &abcorr)) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double out = 0;
  if (tspice_trgsep(et, targ1.c_str(), shape1.c_str(), frame1.c_str(), targ2.c_str(), shape2.c_str(), frame2.c_str(), observer.c_str(), abcorr.c_str(), &out, err, sizeof(err)) != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling trgsep", err);
    return env.Undefined();
  }
  return Napi::Number::New(env, out);
}


constexpr size_t kSurfaceMaxRows = 268435456 / 24;

static bool SurfaceText(const Napi::Value& value, std::string* text) {
  if (!value.IsString()) return false;
  *text = value.As<Napi::String>().Utf8Value();
  return text->size() < 268435456 && text->find('\0') == std::string::npos;
}

static bool SurfaceInt(const Napi::Value& value, int* result) {
  if (!value.IsNumber()) return false;
  const double n = value.As<Napi::Number>().DoubleValue();
  if (!std::isfinite(n) || n != std::trunc(n) || n < INT32_MIN || n > INT32_MAX) return false;
  *result = static_cast<int>(n);
  return true;
}

static bool SurfaceBuffer(const Napi::Value& value, napi_typedarray_type kind, size_t length) {
  if (!value.IsTypedArray()) return false;
  const auto a = value.As<Napi::TypedArray>();
  return a.TypedArrayType() == kind && a.ElementLength() == length;
}

static Napi::Value SurfaceInputError(Napi::Env env) {
  ThrowSpiceError(Napi::TypeError::New(env, "Invalid bounded surface inputs or result buffers"));
  return env.Undefined();
}

static Napi::Value Latsrf(const Napi::CallbackInfo& info) {
  auto env = info.Env();
  if (info.Length() != 7) return SurfaceInputError(env);
  std::string method, target, fixref;
  int npts = 0;
  if (!SurfaceText(info[0], &method) ||
      !SurfaceText(info[1], &target) ||
      !info[2].IsNumber() ||
      !SurfaceText(info[3], &fixref) ||
      !SurfaceInt(info[4], &npts)) return SurfaceInputError(env);
  if (npts < 0 || static_cast<size_t>(npts) > kSurfaceMaxRows) return SurfaceInputError(env);
  const size_t rows = npts > 0 ? npts : 1;
  if (!SurfaceBuffer(info[5], napi_float64_array, rows * 2) ||
      !SurfaceBuffer(info[6], napi_float64_array, rows * 3)) return SurfaceInputError(env);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  tspice_backend_node::CspiceLock lock;
  if (tspice_latsrf(
      method.c_str(), target.c_str(), info[2].As<Napi::Number>().DoubleValue(), fixref.c_str(), npts, info[5].As<Napi::Float64Array>().Data(), info[6].As<Napi::Float64Array>().Data(), err, sizeof(err))) {
    ThrowSpiceError(env, "CSPICE failed while calling latsrf", err);
  }
  return env.Undefined();
}

static Napi::Value Srfnrm(const Napi::CallbackInfo& info) {
  auto env = info.Env();
  if (info.Length() != 7) return SurfaceInputError(env);
  std::string method, target, fixref;
  int npts = 0;
  if (!SurfaceText(info[0], &method) ||
      !SurfaceText(info[1], &target) ||
      !info[2].IsNumber() ||
      !SurfaceText(info[3], &fixref) ||
      !SurfaceInt(info[4], &npts)) return SurfaceInputError(env);
  if (npts < 0 || static_cast<size_t>(npts) > kSurfaceMaxRows) return SurfaceInputError(env);
  const size_t rows = npts > 0 ? npts : 1;
  if (!SurfaceBuffer(info[5], napi_float64_array, rows * 3) ||
      !SurfaceBuffer(info[6], napi_float64_array, rows * 3)) return SurfaceInputError(env);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  tspice_backend_node::CspiceLock lock;
  if (tspice_srfnrm(
      method.c_str(), target.c_str(), info[2].As<Napi::Number>().DoubleValue(), fixref.c_str(), npts, info[5].As<Napi::Float64Array>().Data(), info[6].As<Napi::Float64Array>().Data(), err, sizeof(err))) {
    ThrowSpiceError(env, "CSPICE failed while calling srfnrm", err);
  }
  return env.Undefined();
}

static Napi::Value Limbpt(const Napi::CallbackInfo& info) {
  auto env = info.Env();
  if (info.Length() != 17) return SurfaceInputError(env);
  std::string method, target, fixref, abcorr, corloc, observer;
  int ncuts = 0, maxn = 0;
  if (!SurfaceText(info[0], &method) ||
      !SurfaceText(info[1], &target) ||
      !info[2].IsNumber() ||
      !SurfaceText(info[3], &fixref) ||
      !SurfaceText(info[4], &abcorr) ||
      !SurfaceText(info[5], &corloc) ||
      !SurfaceText(info[6], &observer) ||
      !info[8].IsNumber() ||
      !SurfaceInt(info[9], &ncuts) ||
      !info[10].IsNumber() ||
      !info[11].IsNumber() ||
      !SurfaceInt(info[12], &maxn)) return SurfaceInputError(env);
  if (maxn > static_cast<int>(kSurfaceMaxRows)) return SurfaceInputError(env);
  const size_t rows = maxn > 0 ? maxn : 1;
  const size_t counts = ncuts > 0 && ncuts <= maxn ? ncuts : 1;
  if (!SurfaceBuffer(info[7], napi_float64_array, 3) ||
      !SurfaceBuffer(info[13], napi_int32_array, counts) ||
      !SurfaceBuffer(info[14], napi_float64_array, rows * 3) ||
      !SurfaceBuffer(info[15], napi_float64_array, rows) ||
      !SurfaceBuffer(info[16], napi_float64_array, rows * 3)) return SurfaceInputError(env);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  tspice_backend_node::CspiceLock lock;
  if (tspice_limbpt(
      method.c_str(), target.c_str(), info[2].As<Napi::Number>().DoubleValue(), fixref.c_str(), abcorr.c_str(), corloc.c_str(), observer.c_str(), info[7].As<Napi::Float64Array>().Data(), info[8].As<Napi::Number>().DoubleValue(), ncuts, info[10].As<Napi::Number>().DoubleValue(), info[11].As<Napi::Number>().DoubleValue(), maxn, info[13].As<Napi::Int32Array>().Data(), info[14].As<Napi::Float64Array>().Data(), info[15].As<Napi::Float64Array>().Data(), info[16].As<Napi::Float64Array>().Data(), err, sizeof(err))) {
    ThrowSpiceError(env, "CSPICE failed while calling limbpt", err);
  }
  return env.Undefined();
}

static Napi::Value Termpt(const Napi::CallbackInfo& info) {
  auto env = info.Env();
  if (info.Length() != 18) return SurfaceInputError(env);
  std::string method, ilusrc, target, fixref, abcorr, corloc, observer;
  int ncuts = 0, maxn = 0;
  if (!SurfaceText(info[0], &method) ||
      !SurfaceText(info[1], &ilusrc) ||
      !SurfaceText(info[2], &target) ||
      !info[3].IsNumber() ||
      !SurfaceText(info[4], &fixref) ||
      !SurfaceText(info[5], &abcorr) ||
      !SurfaceText(info[6], &corloc) ||
      !SurfaceText(info[7], &observer) ||
      !info[9].IsNumber() ||
      !SurfaceInt(info[10], &ncuts) ||
      !info[11].IsNumber() ||
      !info[12].IsNumber() ||
      !SurfaceInt(info[13], &maxn)) return SurfaceInputError(env);
  if (maxn > static_cast<int>(kSurfaceMaxRows)) return SurfaceInputError(env);
  const size_t rows = maxn > 0 ? maxn : 1;
  const size_t counts = ncuts > 0 && ncuts <= maxn ? ncuts : 1;
  if (!SurfaceBuffer(info[8], napi_float64_array, 3) ||
      !SurfaceBuffer(info[14], napi_int32_array, counts) ||
      !SurfaceBuffer(info[15], napi_float64_array, rows * 3) ||
      !SurfaceBuffer(info[16], napi_float64_array, rows) ||
      !SurfaceBuffer(info[17], napi_float64_array, rows * 3)) return SurfaceInputError(env);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  tspice_backend_node::CspiceLock lock;
  if (tspice_termpt(
      method.c_str(), ilusrc.c_str(), target.c_str(), info[3].As<Napi::Number>().DoubleValue(), fixref.c_str(), abcorr.c_str(), corloc.c_str(), observer.c_str(), info[8].As<Napi::Float64Array>().Data(), info[9].As<Napi::Number>().DoubleValue(), ncuts, info[11].As<Napi::Number>().DoubleValue(), info[12].As<Napi::Number>().DoubleValue(), maxn, info[14].As<Napi::Int32Array>().Data(), info[15].As<Napi::Float64Array>().Data(), info[16].As<Napi::Float64Array>().Data(), info[17].As<Napi::Float64Array>().Data(), err, sizeof(err))) {
    ThrowSpiceError(env, "CSPICE failed while calling termpt", err);
  }
  return env.Undefined();
}

static Napi::Object Subpnt(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 6 || !info[0].IsString() || !info[1].IsString() || !info[2].IsNumber() ||
      !info[3].IsString() || !info[4].IsString() || !info[5].IsString()) {
    ThrowSpiceError(Napi::TypeError::New(
        env,
        "subpnt(method: string, target: string, et: number, fixref: string, abcorr: string, observer: string) expects (string, string, number, string, string, string)"));
    return Napi::Object::New(env);
  }

  const std::string method = info[0].As<Napi::String>().Utf8Value();
  const std::string target = info[1].As<Napi::String>().Utf8Value();
  const double et = info[2].As<Napi::Number>().DoubleValue();
  const std::string fixref = info[3].As<Napi::String>().Utf8Value();
  const std::string abcorr = info[4].As<Napi::String>().Utf8Value();
  const std::string observer = info[5].As<Napi::String>().Utf8Value();

  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double spoint[3] = {0};
  double trgepc = 0.0;
  double srfvec[3] = {0};
  const int code = tspice_subpnt(
      method.c_str(),
      target.c_str(),
      et,
      fixref.c_str(),
      abcorr.c_str(),
      observer.c_str(),
      spoint,
      &trgepc,
      srfvec,
      err,
      (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling subpnt", err);
    return Napi::Object::New(env);
  }

  Napi::Object result = Napi::Object::New(env);
  result.Set("spoint", MakeNumberArray(env, spoint, 3));
  result.Set("trgepc", Napi::Number::New(env, trgepc));
  result.Set("srfvec", MakeNumberArray(env, srfvec, 3));
  return result;
}

static Napi::Object Subslr(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 6 || !info[0].IsString() || !info[1].IsString() || !info[2].IsNumber() ||
      !info[3].IsString() || !info[4].IsString() || !info[5].IsString()) {
    ThrowSpiceError(Napi::TypeError::New(
        env,
        "subslr(method: string, target: string, et: number, fixref: string, abcorr: string, observer: string) expects (string, string, number, string, string, string)"));
    return Napi::Object::New(env);
  }

  const std::string method = info[0].As<Napi::String>().Utf8Value();
  const std::string target = info[1].As<Napi::String>().Utf8Value();
  const double et = info[2].As<Napi::Number>().DoubleValue();
  const std::string fixref = info[3].As<Napi::String>().Utf8Value();
  const std::string abcorr = info[4].As<Napi::String>().Utf8Value();
  const std::string observer = info[5].As<Napi::String>().Utf8Value();

  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double spoint[3] = {0};
  double trgepc = 0.0;
  double srfvec[3] = {0};
  const int code = tspice_subslr(
      method.c_str(),
      target.c_str(),
      et,
      fixref.c_str(),
      abcorr.c_str(),
      observer.c_str(),
      spoint,
      &trgepc,
      srfvec,
      err,
      (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling subslr", err);
    return Napi::Object::New(env);
  }

  Napi::Object result = Napi::Object::New(env);
  result.Set("spoint", MakeNumberArray(env, spoint, 3));
  result.Set("trgepc", Napi::Number::New(env, trgepc));
  result.Set("srfvec", MakeNumberArray(env, srfvec, 3));
  return result;
}

static Napi::Object Sincpt(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 8 || !info[0].IsString() || !info[1].IsString() || !info[2].IsNumber() ||
      !info[3].IsString() || !info[4].IsString() || !info[5].IsString() || !info[6].IsString() ||
      !info[7].IsArray()) {
    ThrowSpiceError(Napi::TypeError::New(
        env,
        "sincpt(method: string, target: string, et: number, fixref: string, abcorr: string, observer: string, dref: string, dvec: number[3]) expects (string, string, number, string, string, string, string, number[])"));
    return Napi::Object::New(env);
  }

  const std::string method = info[0].As<Napi::String>().Utf8Value();
  const std::string target = info[1].As<Napi::String>().Utf8Value();
  const double et = info[2].As<Napi::Number>().DoubleValue();
  const std::string fixref = info[3].As<Napi::String>().Utf8Value();
  const std::string abcorr = info[4].As<Napi::String>().Utf8Value();
  const std::string observer = info[5].As<Napi::String>().Utf8Value();
  const std::string dref = info[6].As<Napi::String>().Utf8Value();

  double dvec[3] = {0};
  if (!tspice_backend_node::ReadVec3(env, info[7], dvec, "dvec")) {
    return Napi::Object::New(env);
  }

  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double spoint[3] = {0};
  double trgepc = 0.0;
  double srfvec[3] = {0};
  int found = 0;
  const int code = tspice_sincpt(
      method.c_str(),
      target.c_str(),
      et,
      fixref.c_str(),
      abcorr.c_str(),
      observer.c_str(),
      dref.c_str(),
      dvec,
      spoint,
      &trgepc,
      srfvec,
      &found,
      err,
      (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling sincpt", err);
    return Napi::Object::New(env);
  }

  if (!found) {
    return MakeNotFound(env);
  }

  Napi::Object result = Napi::Object::New(env);
  result.Set("found", Napi::Boolean::New(env, true));
  result.Set("spoint", MakeNumberArray(env, spoint, 3));
  result.Set("trgepc", Napi::Number::New(env, trgepc));
  result.Set("srfvec", MakeNumberArray(env, srfvec, 3));
  return result;
}

static Napi::Object Ilumin(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 7 || !info[0].IsString() || !info[1].IsString() || !info[2].IsNumber() ||
      !info[3].IsString() || !info[4].IsString() || !info[5].IsString() || !info[6].IsArray()) {
    ThrowSpiceError(Napi::TypeError::New(
        env,
        "ilumin(method: string, target: string, et: number, fixref: string, abcorr: string, observer: string, spoint: number[3]) expects (string, string, number, string, string, string, number[])"));
    return Napi::Object::New(env);
  }

  const std::string method = info[0].As<Napi::String>().Utf8Value();
  const std::string target = info[1].As<Napi::String>().Utf8Value();
  const double et = info[2].As<Napi::Number>().DoubleValue();
  const std::string fixref = info[3].As<Napi::String>().Utf8Value();
  const std::string abcorr = info[4].As<Napi::String>().Utf8Value();
  const std::string observer = info[5].As<Napi::String>().Utf8Value();

  double spoint[3] = {0};
  if (!tspice_backend_node::ReadVec3(env, info[6], spoint, "spoint")) {
    return Napi::Object::New(env);
  }

  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double trgepc = 0.0;
  double srfvec[3] = {0};
  double phase = 0.0;
  double incdnc = 0.0;
  double emissn = 0.0;
  const int code = tspice_ilumin(
      method.c_str(),
      target.c_str(),
      et,
      fixref.c_str(),
      abcorr.c_str(),
      observer.c_str(),
      spoint,
      &trgepc,
      srfvec,
      &phase,
      &incdnc,
      &emissn,
      err,
      (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling ilumin", err);
    return Napi::Object::New(env);
  }

  Napi::Object result = Napi::Object::New(env);
  result.Set("trgepc", Napi::Number::New(env, trgepc));
  result.Set("srfvec", MakeNumberArray(env, srfvec, 3));
  result.Set("phase", Napi::Number::New(env, phase));
  result.Set("incdnc", Napi::Number::New(env, incdnc));
  result.Set("emissn", Napi::Number::New(env, emissn));
  return result;
}

static Napi::Object Illumg(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 8 || !info[0].IsString() || !info[1].IsString() || !info[2].IsString() ||
      !info[3].IsNumber() || !info[4].IsString() || !info[5].IsString() || !info[6].IsString() ||
      !info[7].IsArray()) {
    ThrowSpiceError(Napi::TypeError::New(
        env,
        "illumg(method: string, target: string, ilusrc: string, et: number, fixref: string, abcorr: string, observer: string, spoint: number[3]) expects (string, string, string, number, string, string, string, number[])"));
    return Napi::Object::New(env);
  }

  const std::string method = info[0].As<Napi::String>().Utf8Value();
  const std::string target = info[1].As<Napi::String>().Utf8Value();
  const std::string ilusrc = info[2].As<Napi::String>().Utf8Value();
  const double et = info[3].As<Napi::Number>().DoubleValue();
  const std::string fixref = info[4].As<Napi::String>().Utf8Value();
  const std::string abcorr = info[5].As<Napi::String>().Utf8Value();
  const std::string observer = info[6].As<Napi::String>().Utf8Value();

  double spoint[3] = {0};
  if (!tspice_backend_node::ReadVec3(env, info[7], spoint, "spoint")) {
    return Napi::Object::New(env);
  }

  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double trgepc = 0.0;
  double srfvec[3] = {0};
  double phase = 0.0;
  double incdnc = 0.0;
  double emissn = 0.0;
  const int code = tspice_illumg(
      method.c_str(),
      target.c_str(),
      ilusrc.c_str(),
      et,
      fixref.c_str(),
      abcorr.c_str(),
      observer.c_str(),
      spoint,
      &trgepc,
      srfvec,
      &phase,
      &incdnc,
      &emissn,
      err,
      (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling illumg", err);
    return Napi::Object::New(env);
  }

  Napi::Object result = Napi::Object::New(env);
  result.Set("trgepc", Napi::Number::New(env, trgepc));
  result.Set("srfvec", MakeNumberArray(env, srfvec, 3));
  result.Set("phase", Napi::Number::New(env, phase));
  result.Set("incdnc", Napi::Number::New(env, incdnc));
  result.Set("emissn", Napi::Number::New(env, emissn));
  return result;
}

static Napi::Object Illumf(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 8 || !info[0].IsString() || !info[1].IsString() || !info[2].IsString() ||
      !info[3].IsNumber() || !info[4].IsString() || !info[5].IsString() || !info[6].IsString() ||
      !info[7].IsArray()) {
    ThrowSpiceError(Napi::TypeError::New(
        env,
        "illumf(method: string, target: string, ilusrc: string, et: number, fixref: string, abcorr: string, observer: string, spoint: number[3]) expects (string, string, string, number, string, string, string, number[])"));
    return Napi::Object::New(env);
  }

  const std::string method = info[0].As<Napi::String>().Utf8Value();
  const std::string target = info[1].As<Napi::String>().Utf8Value();
  const std::string ilusrc = info[2].As<Napi::String>().Utf8Value();
  const double et = info[3].As<Napi::Number>().DoubleValue();
  const std::string fixref = info[4].As<Napi::String>().Utf8Value();
  const std::string abcorr = info[5].As<Napi::String>().Utf8Value();
  const std::string observer = info[6].As<Napi::String>().Utf8Value();

  double spoint[3] = {0};
  if (!tspice_backend_node::ReadVec3(env, info[7], spoint, "spoint")) {
    return Napi::Object::New(env);
  }

  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double trgepc = 0.0;
  double srfvec[3] = {0};
  double phase = 0.0;
  double incdnc = 0.0;
  double emissn = 0.0;
  int visibl = 0;
  int lit = 0;
  const int code = tspice_illumf(
      method.c_str(),
      target.c_str(),
      ilusrc.c_str(),
      et,
      fixref.c_str(),
      abcorr.c_str(),
      observer.c_str(),
      spoint,
      &trgepc,
      srfvec,
      &phase,
      &incdnc,
      &emissn,
      &visibl,
      &lit,
      err,
      (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling illumf", err);
    return Napi::Object::New(env);
  }

  Napi::Object result = Napi::Object::New(env);
  result.Set("trgepc", Napi::Number::New(env, trgepc));
  result.Set("srfvec", MakeNumberArray(env, srfvec, 3));
  result.Set("phase", Napi::Number::New(env, phase));
  result.Set("incdnc", Napi::Number::New(env, incdnc));
  result.Set("emissn", Napi::Number::New(env, emissn));
  result.Set("visibl", Napi::Boolean::New(env, visibl != 0));
  result.Set("lit", Napi::Boolean::New(env, lit != 0));
  return result;
}

template <size_t N>
static bool ReadPlaneArgument(Napi::Env env, const Napi::Value& source,
                              double (&dest)[N], const char* name) {
  if (!tspice_backend_node::ReadNumberArrayFixed(env, source, N, dest, name)) return false;
  for (double value : dest) {
    if (!std::isfinite(value)) {
      ThrowSpiceError(Napi::RangeError::New(env, std::string(name) + " must contain finite numbers"));
      return false;
    }
  }
  return true;
}

static bool ReadEllipseScalar(Napi::Env env, const Napi::Value& value, double *out) {
  if (value.IsNumber()) {
    *out = value.As<Napi::Number>().DoubleValue();
    if (std::isfinite(*out)) return true;
  }
  ThrowSpiceError(Napi::TypeError::New(env, "Expected a finite ellipsoid radius"));
  return false;
}

static Napi::Value Cgv2el(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 3) {
    ThrowSpiceError(Napi::TypeError::New(env, "cgv2el: incorrect argument count"));
    return env.Undefined();
  }
  double center[3];
  if (!ReadPlaneArgument(env, info[0], center, "cgv2el(center)")) return env.Undefined();
  double vec1[3];
  if (!ReadPlaneArgument(env, info[1], vec1, "cgv2el(vec1)")) return env.Undefined();
  double vec2[3];
  if (!ReadPlaneArgument(env, info[2], vec2, "cgv2el(vec2)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double ellipse[9] = {};
  if (tspice_cgv2el(center, vec1, vec2, ellipse, err, sizeof(err))) {
    ThrowSpiceError(env, "cgv2el", err);
    return env.Undefined();
  }
  return MakeNumberArray(env, ellipse, 9);
}

static Napi::Value El2cgv(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 1) {
    ThrowSpiceError(Napi::TypeError::New(env, "el2cgv: incorrect argument count"));
    return env.Undefined();
  }
  double ellipse[9];
  if (!ReadPlaneArgument(env, info[0], ellipse, "el2cgv(ellipse)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double center[3] = {};
  double smajor[3] = {};
  double sminor[3] = {};
  if (tspice_el2cgv(ellipse, center, smajor, sminor, err, sizeof(err))) {
    ThrowSpiceError(env, "el2cgv", err);
    return env.Undefined();
  }
  Napi::Object out = Napi::Object::New(env);
  out.Set("center", MakeNumberArray(env, center, 3));
  out.Set("smajor", MakeNumberArray(env, smajor, 3));
  out.Set("sminor", MakeNumberArray(env, sminor, 3));
  return out;
}

static Napi::Value Saelgv(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 2) {
    ThrowSpiceError(Napi::TypeError::New(env, "saelgv: incorrect argument count"));
    return env.Undefined();
  }
  double vec1[3];
  if (!ReadPlaneArgument(env, info[0], vec1, "saelgv(vec1)")) return env.Undefined();
  double vec2[3];
  if (!ReadPlaneArgument(env, info[1], vec2, "saelgv(vec2)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double smajor[3] = {};
  double sminor[3] = {};
  if (tspice_saelgv(vec1, vec2, smajor, sminor, err, sizeof(err))) {
    ThrowSpiceError(env, "saelgv", err);
    return env.Undefined();
  }
  Napi::Object out = Napi::Object::New(env);
  out.Set("smajor", MakeNumberArray(env, smajor, 3));
  out.Set("sminor", MakeNumberArray(env, sminor, 3));
  return out;
}

static Napi::Value Pjelpl(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 2) {
    ThrowSpiceError(Napi::TypeError::New(env, "pjelpl: incorrect argument count"));
    return env.Undefined();
  }
  double ellipse[9];
  if (!ReadPlaneArgument(env, info[0], ellipse, "pjelpl(ellipse)")) return env.Undefined();
  double plane[4];
  if (!ReadPlaneArgument(env, info[1], plane, "pjelpl(plane)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double projected[9] = {};
  if (tspice_pjelpl(ellipse, plane, projected, err, sizeof(err))) {
    ThrowSpiceError(env, "pjelpl", err);
    return env.Undefined();
  }
  return MakeNumberArray(env, projected, 9);
}

static Napi::Value Inedpl(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 4) {
    ThrowSpiceError(Napi::TypeError::New(env, "inedpl: incorrect argument count"));
    return env.Undefined();
  }
  double a;
  if (!ReadEllipseScalar(env, info[0], &a)) return env.Undefined();
  double b;
  if (!ReadEllipseScalar(env, info[1], &b)) return env.Undefined();
  double c;
  if (!ReadEllipseScalar(env, info[2], &c)) return env.Undefined();
  double plane[4];
  if (!ReadPlaneArgument(env, info[3], plane, "inedpl(plane)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double ellipse[9] = {};
  int found = 0;
  if (tspice_inedpl(a, b, c, plane, ellipse, &found, err, sizeof(err))) {
    ThrowSpiceError(env, "inedpl", err);
    return env.Undefined();
  }
  if (!found) return MakeNotFound(env);
  Napi::Object out = Napi::Object::New(env);
  out.Set("ellipse", MakeNumberArray(env, ellipse, 9));
  out.Set("found", Napi::Boolean::New(env, true));
  return out;
}

static Napi::Value Inelpl(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 2) {
    ThrowSpiceError(Napi::TypeError::New(env, "inelpl: incorrect argument count"));
    return env.Undefined();
  }
  double ellipse[9];
  if (!ReadPlaneArgument(env, info[0], ellipse, "inelpl(ellipse)")) return env.Undefined();
  double plane[4];
  if (!ReadPlaneArgument(env, info[1], plane, "inelpl(plane)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  int nxpts = 0;
  double xpt1[3] = {};
  double xpt2[3] = {};
  if (tspice_inelpl(ellipse, plane, &nxpts, xpt1, xpt2, err, sizeof(err))) {
    ThrowSpiceError(env, "inelpl", err);
    return env.Undefined();
  }
  Napi::Object out = Napi::Object::New(env);
  out.Set("nxpts", Napi::Number::New(env, nxpts));
  if (nxpts != 1 && nxpts != 2) return out;
  out.Set("xpt1", MakeNumberArray(env, xpt1, 3));
  out.Set("xpt2", MakeNumberArray(env, xpt2, 3));
  return out;
}

static Napi::Value Npelpt(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 2) {
    ThrowSpiceError(Napi::TypeError::New(env, "npelpt: incorrect argument count"));
    return env.Undefined();
  }
  double point[3];
  if (!ReadPlaneArgument(env, info[0], point, "npelpt(point)")) return env.Undefined();
  double ellipse[9];
  if (!ReadPlaneArgument(env, info[1], ellipse, "npelpt(ellipse)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double pnear[3] = {};
  double dist = 0;
  if (tspice_npelpt(point, ellipse, pnear, &dist, err, sizeof(err))) {
    ThrowSpiceError(env, "npelpt", err);
    return env.Undefined();
  }
  Napi::Object out = Napi::Object::New(env);
  out.Set("pnear", MakeNumberArray(env, pnear, 3));
  out.Set("dist", Napi::Number::New(env, dist));
  return out;
}

static Napi::Value Nearpt(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 4) {
    ThrowSpiceError(Napi::TypeError::New(env, "nearpt: incorrect argument count"));
    return env.Undefined();
  }
  double position[3];
  if (!ReadPlaneArgument(env, info[0], position, "nearpt(position)")) return env.Undefined();
  double a;
  if (!ReadEllipseScalar(env, info[1], &a)) return env.Undefined();
  double b;
  if (!ReadEllipseScalar(env, info[2], &b)) return env.Undefined();
  double c;
  if (!ReadEllipseScalar(env, info[3], &c)) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double npoint[3] = {};
  double alt = 0;
  if (tspice_nearpt(position, a, b, c, npoint, &alt, err, sizeof(err))) {
    ThrowSpiceError(env, "nearpt", err);
    return env.Undefined();
  }
  Napi::Object out = Napi::Object::New(env);
  out.Set("npoint", MakeNumberArray(env, npoint, 3));
  out.Set("alt", Napi::Number::New(env, alt));
  return out;
}

static Napi::Value Npedln(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 5) {
    ThrowSpiceError(Napi::TypeError::New(env, "npedln: incorrect argument count"));
    return env.Undefined();
  }
  double a;
  if (!ReadEllipseScalar(env, info[0], &a)) return env.Undefined();
  double b;
  if (!ReadEllipseScalar(env, info[1], &b)) return env.Undefined();
  double c;
  if (!ReadEllipseScalar(env, info[2], &c)) return env.Undefined();
  double linept[3];
  if (!ReadPlaneArgument(env, info[3], linept, "npedln(linept)")) return env.Undefined();
  double linedr[3];
  if (!ReadPlaneArgument(env, info[4], linedr, "npedln(linedr)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double pnear[3] = {};
  double dist = 0;
  if (tspice_npedln(a, b, c, linept, linedr, pnear, &dist, err, sizeof(err))) {
    ThrowSpiceError(env, "npedln", err);
    return env.Undefined();
  }
  Napi::Object out = Napi::Object::New(env);
  out.Set("pnear", MakeNumberArray(env, pnear, 3));
  out.Set("dist", Napi::Number::New(env, dist));
  return out;
}

static Napi::Value Edlimb(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 4) {
    ThrowSpiceError(Napi::TypeError::New(env, "edlimb: incorrect argument count"));
    return env.Undefined();
  }
  double a;
  if (!ReadEllipseScalar(env, info[0], &a)) return env.Undefined();
  double b;
  if (!ReadEllipseScalar(env, info[1], &b)) return env.Undefined();
  double c;
  if (!ReadEllipseScalar(env, info[2], &c)) return env.Undefined();
  double viewpt[3];
  if (!ReadPlaneArgument(env, info[3], viewpt, "edlimb(viewpt)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double limb[9] = {};
  if (tspice_edlimb(a, b, c, viewpt, limb, err, sizeof(err))) {
    ThrowSpiceError(env, "edlimb", err);
    return env.Undefined();
  }
  return MakeNumberArray(env, limb, 9);
}

static Napi::Value Ednmpt(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 4) {
    ThrowSpiceError(Napi::TypeError::New(env, "ednmpt: incorrect argument count"));
    return env.Undefined();
  }
  double a;
  if (!ReadEllipseScalar(env, info[0], &a)) return env.Undefined();
  double b;
  if (!ReadEllipseScalar(env, info[1], &b)) return env.Undefined();
  double c;
  if (!ReadEllipseScalar(env, info[2], &c)) return env.Undefined();
  double normal[3];
  if (!ReadPlaneArgument(env, info[3], normal, "ednmpt(normal)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double point[3] = {};
  if (tspice_ednmpt(a, b, c, normal, point, err, sizeof(err))) {
    ThrowSpiceError(env, "ednmpt", err);
    return env.Undefined();
  }
  return MakeNumberArray(env, point, 3);
}

static Napi::Value Edpnt(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 4) {
    ThrowSpiceError(Napi::TypeError::New(env, "edpnt: incorrect argument count"));
    return env.Undefined();
  }
  double point[3];
  if (!ReadPlaneArgument(env, info[0], point, "edpnt(point)")) return env.Undefined();
  double a;
  if (!ReadEllipseScalar(env, info[1], &a)) return env.Undefined();
  double b;
  if (!ReadEllipseScalar(env, info[2], &b)) return env.Undefined();
  double c;
  if (!ReadEllipseScalar(env, info[3], &c)) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double surface[3] = {};
  if (tspice_edpnt(point, a, b, c, surface, err, sizeof(err))) {
    ThrowSpiceError(env, "edpnt", err);
    return env.Undefined();
  }
  return MakeNumberArray(env, surface, 3);
}

static Napi::Value Surfnm(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 4) {
    ThrowSpiceError(Napi::TypeError::New(env, "surfnm: incorrect argument count"));
    return env.Undefined();
  }
  double a;
  if (!ReadEllipseScalar(env, info[0], &a)) return env.Undefined();
  double b;
  if (!ReadEllipseScalar(env, info[1], &b)) return env.Undefined();
  double c;
  if (!ReadEllipseScalar(env, info[2], &c)) return env.Undefined();
  double point[3];
  if (!ReadPlaneArgument(env, info[3], point, "surfnm(point)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double normal[3] = {};
  if (tspice_surfnm(a, b, c, point, normal, err, sizeof(err))) {
    ThrowSpiceError(env, "surfnm", err);
    return env.Undefined();
  }
  return MakeNumberArray(env, normal, 3);
}

static Napi::Value Surfpt(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 5) {
    ThrowSpiceError(Napi::TypeError::New(env, "surfpt: incorrect argument count"));
    return env.Undefined();
  }
  double position[3];
  if (!ReadPlaneArgument(env, info[0], position, "surfpt(position)")) return env.Undefined();
  double direction[3];
  if (!ReadPlaneArgument(env, info[1], direction, "surfpt(direction)")) return env.Undefined();
  double a;
  if (!ReadEllipseScalar(env, info[2], &a)) return env.Undefined();
  double b;
  if (!ReadEllipseScalar(env, info[3], &b)) return env.Undefined();
  double c;
  if (!ReadEllipseScalar(env, info[4], &c)) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double point[3] = {};
  int found = 0;
  if (tspice_surfpt(position, direction, a, b, c, point, &found, err, sizeof(err))) {
    ThrowSpiceError(env, "surfpt", err);
    return env.Undefined();
  }
  if (!found) return MakeNotFound(env);
  Napi::Object out = Napi::Object::New(env);
  out.Set("point", MakeNumberArray(env, point, 3));
  out.Set("found", Napi::Boolean::New(env, true));
  return out;
}

static Napi::Value Nvp2pl(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 2) {
    ThrowSpiceError(Napi::TypeError::New(env, "nvp2pl: incorrect argument count"));
    return env.Undefined();
  }
  double normal[3];
  if (!ReadPlaneArgument(env, info[0], normal, "nvp2pl(normal)")) return env.Undefined();
  double point[3];
  if (!ReadPlaneArgument(env, info[1], point, "nvp2pl(point)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double result[4] = {};
  if (tspice_nvp2pl(normal, point, result, err, sizeof(err))) {
    ThrowSpiceError(env, "nvp2pl", err);
    return env.Undefined();
  }
  return MakeNumberArray(env, result, 4);
}

static Napi::Value Pl2nvp(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 1) {
    ThrowSpiceError(Napi::TypeError::New(env, "pl2nvp: incorrect argument count"));
    return env.Undefined();
  }
  double plane[4];
  if (!ReadPlaneArgument(env, info[0], plane, "pl2nvp(plane)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double normal[3] = {};
  double point[3] = {};
  if (tspice_pl2nvp(plane, normal, point, err, sizeof(err))) {
    ThrowSpiceError(env, "pl2nvp", err);
    return env.Undefined();
  }
  Napi::Object result = Napi::Object::New(env);
  result.Set("normal", MakeNumberArray(env, normal, 3));
  result.Set("point", MakeNumberArray(env, point, 3));
  return result;
}

static Napi::Value Pl2psv(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 1) {
    ThrowSpiceError(Napi::TypeError::New(env, "pl2psv: incorrect argument count"));
    return env.Undefined();
  }
  double plane[4];
  if (!ReadPlaneArgument(env, info[0], plane, "pl2psv(plane)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double point[3] = {};
  double span1[3] = {};
  double span2[3] = {};
  if (tspice_pl2psv(plane, point, span1, span2, err, sizeof(err))) {
    ThrowSpiceError(env, "pl2psv", err);
    return env.Undefined();
  }
  Napi::Object result = Napi::Object::New(env);
  result.Set("point", MakeNumberArray(env, point, 3));
  result.Set("span1", MakeNumberArray(env, span1, 3));
  result.Set("span2", MakeNumberArray(env, span2, 3));
  return result;
}

static Napi::Value Psv2pl(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 3) {
    ThrowSpiceError(Napi::TypeError::New(env, "psv2pl: incorrect argument count"));
    return env.Undefined();
  }
  double point[3];
  if (!ReadPlaneArgument(env, info[0], point, "psv2pl(point)")) return env.Undefined();
  double span1[3];
  if (!ReadPlaneArgument(env, info[1], span1, "psv2pl(span1)")) return env.Undefined();
  double span2[3];
  if (!ReadPlaneArgument(env, info[2], span2, "psv2pl(span2)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double result[4] = {};
  if (tspice_psv2pl(point, span1, span2, result, err, sizeof(err))) {
    ThrowSpiceError(env, "psv2pl", err);
    return env.Undefined();
  }
  return MakeNumberArray(env, result, 4);
}

static Napi::Value Inrypl(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 3) {
    ThrowSpiceError(Napi::TypeError::New(env, "inrypl: incorrect argument count"));
    return env.Undefined();
  }
  double vertex[3];
  if (!ReadPlaneArgument(env, info[0], vertex, "inrypl(vertex)")) return env.Undefined();
  double dir[3];
  if (!ReadPlaneArgument(env, info[1], dir, "inrypl(dir)")) return env.Undefined();
  double plane[4];
  if (!ReadPlaneArgument(env, info[2], plane, "inrypl(plane)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  int nxpts = 0;
  double xpt[3] = {};
  if (tspice_inrypl(vertex, dir, plane, &nxpts, xpt, err, sizeof(err))) {
    ThrowSpiceError(env, "inrypl", err);
    return env.Undefined();
  }
  Napi::Object result = Napi::Object::New(env);
  result.Set("nxpts", Napi::Number::New(env, nxpts));
  result.Set("xpt", MakeNumberArray(env, xpt, 3));
  return result;
}

static Napi::Value Vprjp(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 2) {
    ThrowSpiceError(Napi::TypeError::New(env, "vprjp: incorrect argument count"));
    return env.Undefined();
  }
  double vin[3];
  if (!ReadPlaneArgument(env, info[0], vin, "vprjp(vin)")) return env.Undefined();
  double plane[4];
  if (!ReadPlaneArgument(env, info[1], plane, "vprjp(plane)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double vout[3] = {};
  if (tspice_vprjp(vin, plane, vout, err, sizeof(err))) {
    ThrowSpiceError(env, "vprjp", err);
    return env.Undefined();
  }
  return MakeNumberArray(env, vout, 3);
}

static Napi::Value Vprjpi(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 3) {
    ThrowSpiceError(Napi::TypeError::New(env, "vprjpi: incorrect argument count"));
    return env.Undefined();
  }
  double vin[3];
  if (!ReadPlaneArgument(env, info[0], vin, "vprjpi(vin)")) return env.Undefined();
  double projpl[4];
  if (!ReadPlaneArgument(env, info[1], projpl, "vprjpi(projpl)")) return env.Undefined();
  double invpl[4];
  if (!ReadPlaneArgument(env, info[2], invpl, "vprjpi(invpl)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double vout[3] = {};
  int found = 0;
  if (tspice_vprjpi(vin, projpl, invpl, vout, &found, err, sizeof(err))) {
    ThrowSpiceError(env, "vprjpi", err);
    return env.Undefined();
  }
  if (!found) return MakeNotFound(env);
  Napi::Object result = Napi::Object::New(env);
  result.Set("vout", MakeNumberArray(env, vout, 3));
  result.Set("found", Napi::Boolean::New(env, true));
  return result;
}

static Napi::Value Nplnpt(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  if (info.Length() != 3) {
    ThrowSpiceError(Napi::TypeError::New(env, "nplnpt: incorrect argument count"));
    return env.Undefined();
  }
  double linpt[3];
  if (!ReadPlaneArgument(env, info[0], linpt, "nplnpt(linpt)")) return env.Undefined();
  double lindir[3];
  if (!ReadPlaneArgument(env, info[1], lindir, "nplnpt(lindir)")) return env.Undefined();
  double point[3];
  if (!ReadPlaneArgument(env, info[2], point, "nplnpt(point)")) return env.Undefined();
  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes] = {};
  double pnear[3] = {};
  double dist = 0;
  if (tspice_nplnpt(linpt, lindir, point, pnear, &dist, err, sizeof(err))) {
    ThrowSpiceError(env, "nplnpt", err);
    return env.Undefined();
  }
  Napi::Object result = Napi::Object::New(env);
  result.Set("pnear", MakeNumberArray(env, pnear, 3));
  result.Set("dist", Napi::Number::New(env, dist));
  return result;
}

static Napi::Array Nvc2pl(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 2 || !info[0].IsArray() || !info[1].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(env, "nvc2pl(normal: number[3], konst: number) expects (number[], number)"));
    return Napi::Array::New(env);
  }

  double normal[3] = {0};
  if (!tspice_backend_node::ReadVec3(env, info[0], normal, "normal")) {
    return Napi::Array::New(env);
  }
  const double konst = info[1].As<Napi::Number>().DoubleValue();

  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double plane[4] = {0};
  const int code = tspice_nvc2pl(normal, konst, plane, err, (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling nvc2pl", err);
    return Napi::Array::New(env);
  }

  return MakeNumberArray(env, plane, 4);
}

static Napi::Object Pl2nvc(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 1 || !info[0].IsArray()) {
    ThrowSpiceError(Napi::TypeError::New(env, "pl2nvc(plane: number[4]) expects 1 argument"));
    return Napi::Object::New(env);
  }

  double plane[4] = {0};
  if (!tspice_backend_node::ReadNumberArrayFixed(env, info[0], 4, plane, "plane")) {
    return Napi::Object::New(env);
  }

  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  double normal[3] = {0};
  double konst = 0.0;
  const int code = tspice_pl2nvc(plane, normal, &konst, err, (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling pl2nvc", err);
    return Napi::Object::New(env);
  }

  Napi::Object result = Napi::Object::New(env);
  result.Set("normal", MakeNumberArray(env, normal, 3));
  result.Set("konst", Napi::Number::New(env, konst));
  return result;
}

static Napi::Number Occult(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() != 9 || !info[0].IsString() || !info[1].IsString() || !info[2].IsString() ||
      !info[3].IsString() || !info[4].IsString() || !info[5].IsString() || !info[6].IsString() ||
      !info[7].IsString() || !info[8].IsNumber()) {
    ThrowSpiceError(Napi::TypeError::New(
        env,
        "occult(targ1: string, shape1: string, frame1: string, targ2: string, shape2: string, frame2: string, abcorr: string, observer: string, et: number) expects (string, string, string, string, string, string, string, string, number)"));
    return Napi::Number::New(env, 0);
  }

  const std::string targ1 = info[0].As<Napi::String>().Utf8Value();
  const std::string shape1 = info[1].As<Napi::String>().Utf8Value();
  const std::string frame1 = info[2].As<Napi::String>().Utf8Value();
  const std::string targ2 = info[3].As<Napi::String>().Utf8Value();
  const std::string shape2 = info[4].As<Napi::String>().Utf8Value();
  const std::string frame2 = info[5].As<Napi::String>().Utf8Value();
  const std::string abcorr = info[6].As<Napi::String>().Utf8Value();
  const std::string observer = info[7].As<Napi::String>().Utf8Value();
  const double et = info[8].As<Napi::Number>().DoubleValue();

  std::lock_guard<std::mutex> lock(tspice_backend_node::g_cspice_mutex);
  char err[tspice_backend_node::kErrMaxBytes];
  int ocltid = 0;
  const int code = tspice_occult(
      targ1.c_str(),
      shape1.c_str(),
      frame1.c_str(),
      targ2.c_str(),
      shape2.c_str(),
      frame2.c_str(),
      abcorr.c_str(),
      observer.c_str(),
      et,
      &ocltid,
      err,
      (int)sizeof(err));
  if (code != 0) {
    ThrowSpiceError(env, "CSPICE failed while calling occult", err);
    return Napi::Number::New(env, 0);
  }

  return Napi::Number::New(env, static_cast<double>(ocltid));
}

namespace tspice_backend_node {

void RegisterGeometry(Napi::Env env, Napi::Object exports) {
  if (!SetExportChecked(env, exports, "getfov", Napi::Function::New(env, Getfov), __func__)) return;
  if (!SetExportChecked(env, exports, "getfvn", Napi::Function::New(env, Getfvn), __func__)) return;
  if (!SetExportChecked(env, exports, "fovray", Napi::Function::New(env, Fovray), __func__)) return;
  if (!SetExportChecked(env, exports, "fovtrg", Napi::Function::New(env, Fovtrg), __func__)) return;
  if (!SetExportChecked(env, exports, "dnearp", Napi::Function::New(env, Dnearp), __func__)) return;
  if (!SetExportChecked(env, exports, "surfpv", Napi::Function::New(env, Surfpv), __func__)) return;
  if (!SetExportChecked(env, exports, "tangpt", Napi::Function::New(env, Tangpt), __func__)) return;
  if (!SetExportChecked(env, exports, "illum", Napi::Function::New(env, Illum), __func__)) return;
  if (!SetExportChecked(env, exports, "srfxpt", Napi::Function::New(env, Srfxpt), __func__)) return;
  if (!SetExportChecked(env, exports, "subpt", Napi::Function::New(env, Subpt), __func__)) return;
  if (!SetExportChecked(env, exports, "subsol", Napi::Function::New(env, Subsol), __func__)) return;
  if (!SetExportChecked(env, exports, "edterm", Napi::Function::New(env, Edterm), __func__)) return;
  if (!SetExportChecked(env, exports, "phaseq", Napi::Function::New(env, Phaseq), __func__)) return;
  if (!SetExportChecked(env, exports, "lspcn", Napi::Function::New(env, Lspcn), __func__)) return;
  if (!SetExportChecked(env, exports, "trgsep", Napi::Function::New(env, Trgsep), __func__)) return;
  if (!SetExportChecked(env, exports, "latsrf", Napi::Function::New(env, Latsrf), __func__)) return;
  if (!SetExportChecked(env, exports, "srfnrm", Napi::Function::New(env, Srfnrm), __func__)) return;
  if (!SetExportChecked(env, exports, "limbpt", Napi::Function::New(env, Limbpt), __func__)) return;
  if (!SetExportChecked(env, exports, "termpt", Napi::Function::New(env, Termpt), __func__)) return;
  if (!SetExportChecked(env, exports, "subpnt", Napi::Function::New(env, Subpnt), __func__)) return;
  if (!SetExportChecked(env, exports, "subslr", Napi::Function::New(env, Subslr), __func__)) return;
  if (!SetExportChecked(env, exports, "sincpt", Napi::Function::New(env, Sincpt), __func__)) return;
  if (!SetExportChecked(env, exports, "ilumin", Napi::Function::New(env, Ilumin), __func__)) return;
  if (!SetExportChecked(env, exports, "illumg", Napi::Function::New(env, Illumg), __func__)) return;
  if (!SetExportChecked(env, exports, "illumf", Napi::Function::New(env, Illumf), __func__)) return;
  if (!SetExportChecked(env, exports, "occult", Napi::Function::New(env, Occult), __func__)) return;
  if (!SetExportChecked(env, exports, "cgv2el", Napi::Function::New(env, Cgv2el), __func__)) return;
  if (!SetExportChecked(env, exports, "el2cgv", Napi::Function::New(env, El2cgv), __func__)) return;
  if (!SetExportChecked(env, exports, "saelgv", Napi::Function::New(env, Saelgv), __func__)) return;
  if (!SetExportChecked(env, exports, "pjelpl", Napi::Function::New(env, Pjelpl), __func__)) return;
  if (!SetExportChecked(env, exports, "inedpl", Napi::Function::New(env, Inedpl), __func__)) return;
  if (!SetExportChecked(env, exports, "inelpl", Napi::Function::New(env, Inelpl), __func__)) return;
  if (!SetExportChecked(env, exports, "npelpt", Napi::Function::New(env, Npelpt), __func__)) return;
  if (!SetExportChecked(env, exports, "nearpt", Napi::Function::New(env, Nearpt), __func__)) return;
  if (!SetExportChecked(env, exports, "npedln", Napi::Function::New(env, Npedln), __func__)) return;
  if (!SetExportChecked(env, exports, "edlimb", Napi::Function::New(env, Edlimb), __func__)) return;
  if (!SetExportChecked(env, exports, "ednmpt", Napi::Function::New(env, Ednmpt), __func__)) return;
  if (!SetExportChecked(env, exports, "edpnt", Napi::Function::New(env, Edpnt), __func__)) return;
  if (!SetExportChecked(env, exports, "surfnm", Napi::Function::New(env, Surfnm), __func__)) return;
  if (!SetExportChecked(env, exports, "surfpt", Napi::Function::New(env, Surfpt), __func__)) return;
  if (!SetExportChecked(env, exports, "nvp2pl", Napi::Function::New(env, Nvp2pl), __func__)) return;
  if (!SetExportChecked(env, exports, "pl2nvp", Napi::Function::New(env, Pl2nvp), __func__)) return;
  if (!SetExportChecked(env, exports, "pl2psv", Napi::Function::New(env, Pl2psv), __func__)) return;
  if (!SetExportChecked(env, exports, "psv2pl", Napi::Function::New(env, Psv2pl), __func__)) return;
  if (!SetExportChecked(env, exports, "inrypl", Napi::Function::New(env, Inrypl), __func__)) return;
  if (!SetExportChecked(env, exports, "vprjp", Napi::Function::New(env, Vprjp), __func__)) return;
  if (!SetExportChecked(env, exports, "vprjpi", Napi::Function::New(env, Vprjpi), __func__)) return;
  if (!SetExportChecked(env, exports, "nplnpt", Napi::Function::New(env, Nplnpt), __func__)) return;
  if (!SetExportChecked(env, exports, "nvc2pl", Napi::Function::New(env, Nvc2pl), __func__)) return;
  if (!SetExportChecked(env, exports, "pl2nvc", Napi::Function::New(env, Pl2nvc), __func__)) return;
}

}  // namespace tspice_backend_node
