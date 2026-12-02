import { copySpkPackedDescriptorWords } from "@rybosome/tspice-core";
import fs from "node:fs";
import path from "node:path";

import type {
  SpkPackedDescriptor,
  StepEphemerisSpkcls,
  StepEphemerisSpkcov,
  StepEphemerisSpkez,
  StepEphemerisSpkezp,
  StepEphemerisSpkezr,
  StepEphemerisConics,
  StepEphemerisEqncpv,
  StepEphemerisOscelt,
  StepEphemerisOscltx,
  StepEphemerisProp2b,
  StepEphemerisGetelm,
  StepEphemerisEvsgp4,
  StepEphemerisSpkcpo,
  StepEphemerisSpkcpt,
  StepEphemerisSpkcvo,
  StepEphemerisSpkcvt,
  StepEphemerisAzlcpo,
  StepEphemerisSpkacs,
  StepEphemerisSpkapo,
  StepEphemerisSpkapp,
  StepEphemerisSpkaps,
  StepEphemerisSpkltc,
  StepEphemerisStelab,
  StepEphemerisStlabx,
  StepEphemerisLtime,
  StepEphemerisSpkgeo,
  StepEphemerisSpkgps,
  StepEphemerisSpkobj,
  StepEphemerisSpkopa,
  StepEphemerisSpklef,
  StepEphemerisSpkuef,
  StepEphemerisSpkpvn,
  StepEphemerisSpksub,
  StepEphemerisSpkopn,
  StepEphemerisSpkpds,
  StepEphemerisSpkpos,
  StepEphemerisSpksfs,
  StepEphemerisSpkssb,
  StepEphemerisSpkuds,
  StepEphemerisSpkw02,
  StepEphemerisSpkw03,
  StepEphemerisSpkw20,
  StepEphemerisSpkw09,
  StepEphemerisSpkw12,
  StepEphemerisSpkw13,
  StepEphemerisSpkw18,
  StepEphemerisSpkw05,
  StepEphemerisSpkw10,
  StepEphemerisSpkw15,
  StepEphemerisSpkw17,
  StepEphemerisSpk14b,
  StepEphemerisSpk14a,
  StepEphemerisSpk14e,
  StepEphemerisSpkw08,
  StepOutput,
} from "../../case-types.js";
import {
  resolvePathRef,
  toPathRef,
  toVirtualKernelPath,
} from "../../fixtures.js";
import {
  registerFinalizer,
  deleteSpkHandle,
  getOrCreateEphemerisIntCell,
  getOrCreateWindow,
  requireSpkHandle,
  setSpkHandle,
  type RunTspiceContext,
} from "../context.js";

type EphemerisStep =
  | StepEphemerisSpkcls
  | StepEphemerisSpkcov
  | StepEphemerisSpkez
  | StepEphemerisSpkezp
  | StepEphemerisSpkezr
  | StepEphemerisConics
  | StepEphemerisEqncpv
  | StepEphemerisOscelt
  | StepEphemerisOscltx
  | StepEphemerisProp2b
  | StepEphemerisGetelm
  | StepEphemerisEvsgp4
  | StepEphemerisSpkcpo
  | StepEphemerisSpkcpt
  | StepEphemerisSpkcvo
  | StepEphemerisSpkcvt
  | StepEphemerisAzlcpo
  | StepEphemerisSpkacs
  | StepEphemerisSpkapo
  | StepEphemerisSpkapp
  | StepEphemerisSpkaps
  | StepEphemerisSpkltc
  | StepEphemerisStelab
  | StepEphemerisStlabx
  | StepEphemerisLtime
  | StepEphemerisSpkgeo
  | StepEphemerisSpkgps
  | StepEphemerisSpkobj
  | StepEphemerisSpkopa
  | StepEphemerisSpklef
  | StepEphemerisSpkuef
  | StepEphemerisSpkpvn
  | StepEphemerisSpksub
  | StepEphemerisSpkopn
  | StepEphemerisSpkpds
  | StepEphemerisSpkpos
  | StepEphemerisSpksfs
  | StepEphemerisSpkssb
  | StepEphemerisSpkuds
  | StepEphemerisSpkw02
  | StepEphemerisSpkw03
  | StepEphemerisSpkw20
  | StepEphemerisSpkw09
  | StepEphemerisSpkw12
  | StepEphemerisSpkw13
  | StepEphemerisSpkw18
  | StepEphemerisSpkw05
  | StepEphemerisSpkw10
  | StepEphemerisSpkw15
  | StepEphemerisSpkw17
  | StepEphemerisSpk14b
  | StepEphemerisSpk14a
  | StepEphemerisSpk14e
  | StepEphemerisSpkw08;

function toVec3(vec: readonly number[]): [number, number, number] {
  if (vec.length !== 3) {
    throw new Error(`Expected a length-3 vector, got length=${vec.length}`);
  }

  return [vec[0]!, vec[1]!, vec[2]!];
}

function toVec6(
  vec: readonly number[],
): [number, number, number, number, number, number] {
  if (vec.length !== 6) {
    throw new Error(`Expected a length-6 vector, got length=${vec.length}`);
  }

  return [vec[0]!, vec[1]!, vec[2]!, vec[3]!, vec[4]!, vec[5]!];
}

function resolveEphemerisPath(
  context: RunTspiceContext,
  pathRefLike:
    | StepEphemerisSpkcov["spk"]
    | StepEphemerisSpkobj["spk"]
    | StepEphemerisSpkopa["file"]
    | StepEphemerisSpkopn["file"],
  options?: { ensureParentDirectory?: boolean },
): string {
  const pathRef = toPathRef(pathRefLike);

  if (context.spice.raw.kind !== "node") {
    return toVirtualKernelPath(pathRef, context.paths);
  }

  const resolved = resolvePathRef(context.paths, pathRef);
  if (options?.ensureParentDirectory && pathRef.kind === "scratch") {
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
  }

  return resolved;
}

function lowLevelInput(
  context: RunTspiceContext,
  step: StepEphemerisSpkpvn | StepEphemerisSpksub,
) {
  const state = context.state.ephemeris;
  if (step.mode === "daf") {
    const entry = context.state.fileIo.handles.get(step.source);
    if (!entry?.isOpen) throw new Error("Missing owned DAF source");
    return {
      handle: entry.handle,
      descr: context.spice.raw.dafgs(entry.handle),
    };
  }
  const handle =
    step.mode === "borrowed"
      ? state.borrowedSpks.get(step.source)
      : state.directSpks.get(step.source);
  const descr = state.descriptors.get(step.descriptor);
  if (handle === undefined || !descr)
    throw new Error("Missing selected SPK source or descriptor");
  return { handle, descr };
}
function descriptorOutput(descr: Readonly<SpkPackedDescriptor>) {
  // Last three doubles hold six signed integer fields in native memory order.
  // Compare those fields as integers: floating tolerance hides subnormal changes.
  const packed = copySpkPackedDescriptorWords(descr);
  return {
    first: descr[0],
    last: descr[1],
    packedIntegers: Array.from(new Int32Array(packed.buffer, 16, 6)),
  };
}

/** Execute one `ephemeris.*` workflow step in tspice. */
export function runEphemerisStep(
  context: RunTspiceContext,
  step: EphemerisStep,
): StepOutput {
  switch (step.op) {
    case "ephemeris.spkcls": {
      const handle = requireSpkHandle(context, step.handleId);
      try {
        context.spice.raw.spkcls(handle);
      } catch (error) {
        if (!step.captureError) throw error;
        if (
          typeof error === "object" &&
          error !== null &&
          "spiceShort" in error &&
          typeof error.spiceShort === "string"
        )
          return { op: step.op, value: { short: error.spiceShort } };
        throw error;
      }
      if (step.captureError)
        throw new Error(
          "raw.spkcls did not throw the required structured SPICE error",
        );
      deleteSpkHandle(context, step.handleId);
      return { op: step.op, value: null };
    }

    case "ephemeris.spkcov": {
      const cover = getOrCreateWindow(
        context,
        step.coverWindowId,
        step.maxIntervals ?? 16,
      );
      context.spice.raw.spkcov(
        resolveEphemerisPath(context, step.spk),
        step.idcode,
        cover,
      );
      const count = context.spice.raw.wncard(cover);
      const intervals: [number, number][] = [];
      for (let i = 0; i < count; i++) {
        const [left, right] = context.spice.raw.wnfetd(cover, i);
        intervals.push([left, right]);
      }
      return { op: step.op, value: { intervals } };
    }

    case "ephemeris.spkez": {
      const out = context.spice.raw.spkez(
        step.target,
        step.et,
        step.ref,
        step.abcorr,
        step.observer,
      );
      return {
        op: step.op,
        value: {
          state: toVec6(out.state),
          lt: out.lt,
        },
      };
    }

    case "ephemeris.spkezp": {
      const out = context.spice.raw.spkezp(
        step.target,
        step.et,
        step.ref,
        step.abcorr,
        step.observer,
      );
      return {
        op: step.op,
        value: {
          pos: toVec3(out.pos),
          lt: out.lt,
        },
      };
    }

    case "ephemeris.spkezr": {
      const out = context.spice.raw.spkezr(
        step.target,
        step.et,
        step.ref,
        step.abcorr,
        step.observer,
      );
      return {
        op: step.op,
        value: {
          state: toVec6(out.state),
          lt: out.lt,
        },
      };
    }

    case "ephemeris.conics":
      return {
        op: step.op,
        value: context.spice.raw.conics(step.elts, step.et),
      };
    case "ephemeris.eqncpv":
      return {
        op: step.op,
        value: context.spice.raw.eqncpv(
          step.et,
          step.epoch,
          step.eqel,
          step.rapol,
          step.decpol,
        ),
      };
    case "ephemeris.oscelt":
      return {
        op: step.op,
        value: context.spice.raw.oscelt(step.state, step.et, step.mu),
      };
    case "ephemeris.oscltx":
      return {
        op: step.op,
        value: context.spice.raw.oscltx(step.state, step.et, step.mu),
      };
    case "ephemeris.prop2b":
      return {
        op: step.op,
        value: context.spice.raw.prop2b(step.gm, step.pvinit, step.dt),
      };
    case "ephemeris.getelm":
    case "ephemeris.evsgp4": {
      try {
        if (step.op === "ephemeris.getelm")
          return {
            op: step.op,
            value: context.spice.raw.getelm(step.firstYear, step.lines),
          };
        return {
          op: step.op,
          value: context.spice.raw.evsgp4(step.et, step.geophs, step.elems),
        };
      } catch (error) {
        if (
          !step.captureError ||
          typeof error !== "object" ||
          error === null ||
          !("spiceShort" in error) ||
          typeof error.spiceShort !== "string"
        )
          throw error;
        return { op: step.op, value: { short: error.spiceShort } };
      }
    }
    case "ephemeris.spkcpo":
      return {
        op: step.op,
        value: context.spice.raw.spkcpo(
          step.target,
          step.et,
          step.outref,
          step.refloc,
          step.abcorr,
          step.obspos,
          step.obsctr,
          step.obsref,
        ),
      };
    case "ephemeris.spkcpt":
      return {
        op: step.op,
        value: context.spice.raw.spkcpt(
          step.trgpos,
          step.trgctr,
          step.trgref,
          step.et,
          step.outref,
          step.refloc,
          step.abcorr,
          step.obsrvr,
        ),
      };
    case "ephemeris.spkcvo":
      return {
        op: step.op,
        value: context.spice.raw.spkcvo(
          step.target,
          step.et,
          step.outref,
          step.refloc,
          step.abcorr,
          step.obssta,
          step.obsepc,
          step.obsctr,
          step.obsref,
        ),
      };
    case "ephemeris.spkcvt":
      return {
        op: step.op,
        value: context.spice.raw.spkcvt(
          step.trgsta,
          step.trgepc,
          step.trgctr,
          step.trgref,
          step.et,
          step.outref,
          step.refloc,
          step.abcorr,
          step.obsrvr,
        ),
      };
    case "ephemeris.azlcpo":
      return {
        op: step.op,
        value: context.spice.raw.azlcpo(
          step.method,
          step.target,
          step.et,
          step.abcorr,
          step.azccw,
          step.elplsz,
          step.obspos,
          step.obsctr,
          step.obsref,
        ),
      };
    case "ephemeris.spkacs":
      return {
        op: step.op,
        value: context.spice.raw.spkacs(
          step.target,
          step.et,
          step.ref,
          step.abcorr,
          step.observer,
        ),
      };
    case "ephemeris.spkapo":
      return {
        op: step.op,
        value: context.spice.raw.spkapo(
          step.target,
          step.et,
          step.ref,
          step.observerState,
          step.abcorr,
        ),
      };
    case "ephemeris.spkapp":
      return {
        op: step.op,
        value: context.spice.raw.spkapp(
          step.target,
          step.et,
          step.ref,
          step.observerState,
          step.abcorr,
        ),
      };
    case "ephemeris.spkaps":
      return {
        op: step.op,
        value: context.spice.raw.spkaps(
          step.target,
          step.et,
          step.ref,
          step.abcorr,
          step.observerState,
          step.observerAcceleration,
        ),
      };
    case "ephemeris.spkltc":
      return {
        op: step.op,
        value: context.spice.raw.spkltc(
          step.target,
          step.et,
          step.ref,
          step.abcorr,
          step.observerState,
        ),
      };
    case "ephemeris.stelab":
      return {
        op: step.op,
        value: context.spice.raw.stelab(step.position, step.observerVelocity),
      };
    case "ephemeris.stlabx":
      return {
        op: step.op,
        value: context.spice.raw.stlabx(step.position, step.observerVelocity),
      };
    case "ephemeris.ltime":
      return {
        op: step.op,
        value: context.spice.raw.ltime(
          step.etobs,
          step.observer,
          step.dir,
          step.target,
        ),
      };
    case "ephemeris.spkgeo": {
      const out = context.spice.raw.spkgeo(
        step.target,
        step.et,
        step.ref,
        step.observer,
      );
      return {
        op: step.op,
        value: {
          state: toVec6(out.state),
          lt: out.lt,
        },
      };
    }

    case "ephemeris.spkgps": {
      const out = context.spice.raw.spkgps(
        step.target,
        step.et,
        step.ref,
        step.observer,
      );
      return {
        op: step.op,
        value: {
          pos: toVec3(out.pos),
          lt: out.lt,
        },
      };
    }

    case "ephemeris.spkobj": {
      const ids = getOrCreateEphemerisIntCell(
        context,
        step.idsCellId,
        step.maxCardinality ?? 1024,
      );
      context.spice.raw.spkobj(resolveEphemerisPath(context, step.spk), ids);
      const count = context.spice.raw.card(ids);
      const values: number[] = [];
      for (let i = 0; i < count; i++) {
        values.push(context.spice.kit.cellGeti(ids, i));
      }
      return {
        op: step.op,
        value: {
          ids: values,
        },
      };
    }

    case "ephemeris.spkopa": {
      if (context.state.ephemeris.spkHandles.has(step.handleId))
        throw new Error(`SPK handle already exists: ${step.handleId}`);
      const handle = context.spice.raw.spkopa(
        resolveEphemerisPath(context, step.file, {
          ensureParentDirectory: true,
        }),
      );
      setSpkHandle(context, step.handleId, handle);
      return {
        op: step.op,
        value: {
          handleId: step.handleId,
        },
      };
    }

    case "ephemeris.spklef": {
      const state = context.state.ephemeris;
      // FURNSH stages fixture bytes privately, including in the Node backend.
      // Resolve that same actual file for KEEPER/direct duplicate-load semantics.
      const ref = toPathRef(step.file),
        virtualPath = toVirtualKernelPath(ref);
      const sameStaged =
        ref.kind === "fixture" &&
        context.state.kernels.loadedVirtualKernelPaths.includes(virtualPath);
      const token = context.spice.raw.spklef(
        sameStaged ? virtualPath : resolveEphemerisPath(context, ref),
      );
      state.directSpks.set(step.id, token);
      registerFinalizer(context, "ephemeris.spkuef:" + step.id, () => {
        if (state.directSpks.get(step.id) === token) {
          context.spice.raw.spkuef(token);
          for (const [key, value] of state.directSpks)
            if (value === token) state.directSpks.delete(key);
        }
      });
      return { op: step.op, value: { id: step.id } };
    }
    case "ephemeris.spkuef": {
      const state = context.state.ephemeris,
        token = state.directSpks.get(step.id);
      if (token === undefined)
        throw new Error("Unknown direct SPK registration");
      context.spice.raw.spkuef(token);
      for (const [key, value] of state.directSpks)
        if (value === token) state.directSpks.delete(key);
      return { op: step.op, value: null };
    }
    case "ephemeris.spkpvn": {
      const { handle, descr } = lowLevelInput(context, step);
      const { ref, state, center } = context.spice.raw.spkpvn(
        handle,
        descr,
        step.et,
      );
      return { op: step.op, value: { ref, state: toVec6(state), center } };
    }
    case "ephemeris.spksub": {
      const { handle, descr } = lowLevelInput(context, step);
      context.spice.raw.spksub(
        handle,
        descr,
        step.ident,
        step.begin,
        step.end,
        requireSpkHandle(context, step.writer),
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkopn": {
      if (context.state.ephemeris.spkHandles.has(step.handleId))
        throw new Error(`SPK handle already exists: ${step.handleId}`);
      const handle = context.spice.raw.spkopn(
        resolveEphemerisPath(context, step.file, {
          ensureParentDirectory: true,
        }),
        step.ifname,
        step.ncomch,
      );
      setSpkHandle(context, step.handleId, handle);
      return {
        op: step.op,
        value: {
          handleId: step.handleId,
        },
      };
    }

    case "ephemeris.spkpds": {
      const out = context.spice.raw.spkpds(
        step.body,
        step.center,
        step.frame,
        step.type,
        step.first,
        step.last,
      );
      if (step.descrId !== undefined)
        context.state.ephemeris.descriptors.set(step.descrId, out);
      return {
        op: step.op,
        value: descriptorOutput(out),
      };
    }

    case "ephemeris.spkpos": {
      const out = context.spice.raw.spkpos(
        step.target,
        step.et,
        step.ref,
        step.abcorr,
        step.observer,
      );
      return {
        op: step.op,
        value: {
          pos: toVec3(out.pos),
          lt: out.lt,
        },
      };
    }

    case "ephemeris.spksfs": {
      const out = context.spice.raw.spksfs(step.body, step.et);
      if (!out.found) {
        return {
          op: step.op,
          value: {
            found: false,
          },
        };
      }

      if (step.descrId !== undefined) {
        context.state.ephemeris.descriptors.set(step.descrId, out.descr);
        context.state.ephemeris.borrowedSpks.set(step.descrId, out.handle);
      }
      return {
        op: step.op,
        value: {
          found: true,
          descr: descriptorOutput(out.descr),
          ident: out.ident,
        },
      };
    }

    case "ephemeris.spkssb": {
      const out = context.spice.raw.spkssb(step.target, step.et, step.ref);
      return {
        op: step.op,
        value: toVec6(out),
      };
    }

    case "ephemeris.spkuds": {
      const descriptor =
        step.descr ?? context.state.ephemeris.descriptors.get(step.descrId);
      if (!descriptor)
        throw new Error(`SPK descriptor does not exist: ${step.descrId}`);
      const out = context.spice.raw.spkuds(descriptor);
      return {
        op: step.op,
        value: {
          body: out.body,
          center: out.center,
          frame: out.frame,
          type: out.type,
          first: out.first,
          last: out.last,
          baddr: out.baddr,
          eaddr: out.eaddr,
        },
      };
    }

    case "ephemeris.spkw02": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw02(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.intlen,
        step.n,
        step.degree,
        step.cdata,
        step.btime,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw03": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw03(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.intlen,
        step.n,
        step.degree,
        step.cdata,
        step.btime,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw20": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw20(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.intlen,
        step.n,
        step.degree,
        step.cdata,
        step.dscale,
        step.tscale,
        step.initjd,
        step.initfr,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw09": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw09(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.degree,
        step.states,
        step.epochs,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw12": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw12(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.degree,
        step.states,
        step.epoch0,
        step.step,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw13": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw13(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.degree,
        step.states,
        step.epochs,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw18": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw18(
        handle,
        step.subtype,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.degree,
        step.packets,
        step.epochs,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw05": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw05(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.gm,
        step.states,
        step.epochs,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw10": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw10(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.consts,
        step.elems,
        step.epochs,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw15": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw15(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.epoch,
        step.tp,
        step.pa,
        step.p,
        step.ecc,
        step.j2flg,
        step.pv,
        step.gm,
        step.j2,
        step.radius,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw17": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw17(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.epoch,
        step.eqel,
        step.rapol,
        step.decpol,
      );
      return { op: step.op, value: null };
    }
    case "ephemeris.spk14b": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spk14b(
        handle,
        step.segid,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.degree,
      );
      context.state.ephemeris.openSpk14.add(handle);
      return { op: step.op, value: null };
    }
    case "ephemeris.spk14a": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spk14a(handle, step.count, step.records, step.epochs);
      return { op: step.op, value: null };
    }
    case "ephemeris.spk14e": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spk14e(handle);
      context.state.ephemeris.openSpk14.delete(handle);
      return { op: step.op, value: null };
    }
    case "ephemeris.spkw08": {
      const handle = requireSpkHandle(context, step.handleId);
      context.spice.raw.spkw08(
        handle,
        step.body,
        step.center,
        step.frame,
        step.first,
        step.last,
        step.segid,
        step.degree,
        step.states,
        step.epoch1,
        step.step,
      );
      return { op: step.op, value: null };
    }

    default: {
      const exhaustive: never = step;
      throw new Error(
        `Unhandled ephemeris step: ${JSON.stringify(exhaustive)}`,
      );
    }
  }
}
