import { surfaceVector } from "@rybosome/tspice-core";
import {
  legacySurfaceInput,
  legacySurfaceVector,
  edtermStorage,
} from "@rybosome/tspice-core";
import {
  dskRay,
  surfaceGrid,
  surfaceCutLimits,
  surfaceCutCount,
  surfaceVectors,
  surfaceTextBytes,
} from "@rybosome/tspice-core";
import type {
  Found,
  GeometryApi,
  IllumfResult,
  IllumgResult,
  IluminResult,
  Pl2nvcResult,
  SpicePlane,
  SpiceVector3,
  SubPointResult,
} from "@rybosome/tspice-backend-contract";
import {
  ellipseIntersectionCount,
  packEllipse,
  unpackEllipse,
  copyPlaneComponents,
  copyPlaneVector,
  planeComponent,
  planeIntersectionCount,
} from "@rybosome/tspice-core";
import {
  assertSpiceInt32,
  fovRayDirection,
  fovWorkspace,
  invariant,
  spiceStringByteLength,
} from "@rybosome/tspice-core";

import type { NativeAddon } from "../runtime/addon.js";

function assertFiniteNumberArrayFixed(
  value: unknown,
  expectedLength: number,
  label: string,
): asserts value is number[] {
  invariant(
    Array.isArray(value) && value.length === expectedLength,
    `Expected ${label} to be a length-${expectedLength} array`,
  );
  for (let i = 0; i < expectedLength; i++) {
    const v = value[i];
    invariant(
      typeof v === "number" && Number.isFinite(v),
      `Expected ${label}[${i}] to be a finite number`,
    );
  }
}

function geometryNumber(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isFinite(value))
    throw new RangeError(`${label} must be finite`);
  return value;
}
function readGeometryVector(value: unknown, label: string): SpiceVector3 {
  assertFiniteNumberArrayFixed(value, 3, label);
  return [
    geometryNumber(value[0], label),
    geometryNumber(value[1], label),
    geometryNumber(value[2], label),
  ];
}
function readGeometryPlane(value: unknown, label: string): SpicePlane {
  assertFiniteNumberArrayFixed(value, 4, label);
  return [
    geometryNumber(value[0], label),
    geometryNumber(value[1], label),
    geometryNumber(value[2], label),
    geometryNumber(value[3], label),
  ];
}
function geometryInputs(
  et: unknown,
  strings: readonly unknown[],
  label: string,
): void {
  if (typeof et !== "number" || !Number.isFinite(et))
    throw new RangeError(`${label}: ET must be finite`);
  for (const value of strings)
    if (typeof value !== "string")
      throw new TypeError(`${label}: inputs must be strings`);
}

/** Create a {@link GeometryApi} implementation backed by the native Node addon. */
export function createGeometryApi(native: NativeAddon): GeometryApi {
  return {
    getfov: (id, room, shapelen = 81, framelen = 81) => {
      assertSpiceInt32(id, "instid");
      const w = fovWorkspace(room, shapelen, framelen);
      return native.getfov(id, w.room, w.shapelen, w.framelen);
    },
    getfvn: (name, room, shapelen = 81, framelen = 81) => {
      spiceStringByteLength(name, "inst");
      const w = fovWorkspace(room, shapelen, framelen);
      return native.getfvn(name, w.room, w.shapelen, w.framelen);
    },
    fovray: (inst, raydir, rframe, abcorr, observer, et) => {
      const dir = fovRayDirection(raydir);
      for (const text of [inst, rframe, abcorr, observer])
        spiceStringByteLength(text, "fovray argument");
      geometryNumber(et, "et");
      return native.fovray(inst, dir, rframe, abcorr, observer, et);
    },
    fovtrg: (inst, target, tshape, tframe, abcorr, observer, et) => {
      for (const text of [inst, target, tshape, tframe, abcorr, observer])
        spiceStringByteLength(text, "fovtrg argument");
      geometryNumber(et, "et");
      return native.fovtrg(inst, target, tshape, tframe, abcorr, observer, et);
    },
    dnearp: (state, a, b, c) =>
      native.dnearp(
        surfaceVector(state, 6, "state"),
        geometryNumber(a, "a"),
        geometryNumber(b, "b"),
        geometryNumber(c, "c"),
      ),
    surfpv: (vertex, direction, a, b, c) =>
      native.surfpv(
        surfaceVector(vertex, 6, "vertex"),
        surfaceVector(direction, 6, "direction"),
        geometryNumber(a, "a"),
        geometryNumber(b, "b"),
        geometryNumber(c, "c"),
      ),
    tangpt: (
      method,
      target,
      et,
      fixref,
      abcorr,
      corloc,
      observer,
      dref,
      dvec,
    ) => {
      for (const s of [method, target, fixref, abcorr, corloc, observer, dref])
        spiceStringByteLength(s, "tangpt");
      return native.tangpt(
        method,
        target,
        geometryNumber(et, "et"),
        fixref,
        abcorr,
        corloc,
        observer,
        dref,
        surfaceVector(dvec, 3, "dvec"),
      );
    },
    illum: (target, et, abcorr, observer, spoint) => {
      geometryNumber(et, "et");
      spiceStringByteLength(target, "target");
      spiceStringByteLength(abcorr, "abcorr");
      spiceStringByteLength(observer, "observer");
      const input = legacySurfaceInput(spoint);
      const count = 3;
      const out = new Float64Array(count);
      native.illum(target, et, abcorr, observer, input, out);
      return { phase: out[0]!, solar: out[1]!, emissn: out[2]! };
    },
    srfxpt: (method, target, et, abcorr, observer, dref, dvec) => {
      geometryNumber(et, "et");
      spiceStringByteLength(method, "method");
      spiceStringByteLength(target, "target");
      spiceStringByteLength(abcorr, "abcorr");
      spiceStringByteLength(observer, "observer");
      spiceStringByteLength(dref, "dref");
      const input = legacySurfaceInput(dvec);
      const count = 9;
      const out = new Float64Array(count);
      native.srfxpt(method, target, et, abcorr, observer, dref, input, out);
      if (out[0] === 0) return { found: false };
      if (out[0] !== 1) throw new TypeError("Invalid SRFXPT found flag");
      return {
        found: true,
        spoint: legacySurfaceVector(out, 1),
        dist: out[4]!,
        trgepc: out[5]!,
        obspos: legacySurfaceVector(out, 6),
      };
    },
    subpt: (method, target, et, abcorr, observer) => {
      geometryNumber(et, "et");
      spiceStringByteLength(method, "method");
      spiceStringByteLength(target, "target");
      spiceStringByteLength(abcorr, "abcorr");
      spiceStringByteLength(observer, "observer");
      const count = 4;
      const out = new Float64Array(count);
      native.subpt(method, target, et, abcorr, observer, out);
      return { spoint: legacySurfaceVector(out, 0), alt: out[3]! };
    },
    subsol: (method, target, et, abcorr, observer) => {
      geometryNumber(et, "et");
      spiceStringByteLength(method, "method");
      spiceStringByteLength(target, "target");
      spiceStringByteLength(abcorr, "abcorr");
      spiceStringByteLength(observer, "observer");
      const count = 3;
      const out = new Float64Array(count);
      native.subsol(method, target, et, abcorr, observer, out);
      return legacySurfaceVector(out, 0);
    },
    edterm: (trmtyp, source, target, et, fixref, abcorr, observer, npts) => {
      geometryNumber(et, "et");
      spiceStringByteLength(trmtyp, "trmtyp");
      spiceStringByteLength(source, "source");
      spiceStringByteLength(target, "target");
      spiceStringByteLength(fixref, "fixref");
      spiceStringByteLength(abcorr, "abcorr");
      spiceStringByteLength(observer, "observer");
      const count = edtermStorage(npts);
      const out = new Float64Array(count);
      native.edterm(
        trmtyp,
        source,
        target,
        et,
        fixref,
        abcorr,
        observer,
        npts,
        out,
      );
      return {
        trgepc: out[0]!,
        obspos: legacySurfaceVector(out, 1),
        trmpts: Array.from({ length: npts }, (_, i) =>
          legacySurfaceVector(out, 4 + 3 * i),
        ),
      };
    },
    phaseq: (et, target, illmn, observer, abcorr) => {
      geometryNumber(et, "phaseq(et)");
      spiceStringByteLength(target, "phaseq(target)");
      spiceStringByteLength(illmn, "phaseq(illmn)");
      spiceStringByteLength(observer, "phaseq(observer)");
      spiceStringByteLength(abcorr, "phaseq(abcorr)");
      const result = native.phaseq(et, target, illmn, observer, abcorr);
      invariant(typeof result === "number", "Expected a numeric phaseq result");
      return result;
    },
    lspcn: (body, et, abcorr) => {
      geometryNumber(et, "lspcn(et)");
      spiceStringByteLength(body, "lspcn(body)");
      spiceStringByteLength(abcorr, "lspcn(abcorr)");
      const result = native.lspcn(body, et, abcorr);
      invariant(typeof result === "number", "Expected a numeric lspcn result");
      return result;
    },
    trgsep: (
      et,
      targ1,
      shape1,
      frame1,
      targ2,
      shape2,
      frame2,
      observer,
      abcorr,
    ) => {
      geometryNumber(et, "trgsep(et)");
      spiceStringByteLength(targ1, "trgsep(targ1)");
      spiceStringByteLength(shape1, "trgsep(shape1)");
      spiceStringByteLength(frame1, "trgsep(frame1)");
      spiceStringByteLength(targ2, "trgsep(targ2)");
      spiceStringByteLength(shape2, "trgsep(shape2)");
      spiceStringByteLength(frame2, "trgsep(frame2)");
      spiceStringByteLength(observer, "trgsep(observer)");
      spiceStringByteLength(abcorr, "trgsep(abcorr)");
      const result = native.trgsep(
        et,
        targ1,
        shape1,
        frame1,
        targ2,
        shape2,
        frame2,
        observer,
        abcorr,
      );
      invariant(typeof result === "number", "Expected a numeric trgsep result");
      return result;
    },
    latsrf: (method, target, et, fixref, rows) => {
      const { count, words } = surfaceGrid(rows, 2);
      if (![et].every(Number.isFinite))
        throw new TypeError("Expected finite geometry parameters");
      for (const text of [method, target, fixref]) surfaceTextBytes(text);
      const out = new Float64Array(Math.max(1, count) * 3);
      native.latsrf(method, target, et, fixref, count, words, out);
      return surfaceVectors(out, count);
    },
    srfnrm: (method, target, et, fixref, rows) => {
      const { count, words } = surfaceGrid(rows, 3);
      if (![et].every(Number.isFinite))
        throw new TypeError("Expected finite geometry parameters");
      for (const text of [method, target, fixref]) surfaceTextBytes(text);
      const out = new Float64Array(Math.max(1, count) * 3);
      native.srfnrm(method, target, et, fixref, count, words, out);
      return surfaceVectors(out, count);
    },
    limbpt: (
      method,
      target,
      et,
      fixref,
      abcorr,
      corloc,
      observer,
      refvec,
      rolstp,
      ncuts,
      schstp,
      soltol,
      maxn,
    ) => {
      const sizes = surfaceCutLimits(ncuts, maxn);
      const ref = dskRay(refvec);
      if (![et, rolstp, schstp, soltol].every(Number.isFinite))
        throw new TypeError("Expected finite geometry parameters");
      for (const text of [method, target, fixref, abcorr, corloc, observer])
        surfaceTextBytes(text);
      const npts = new Int32Array(sizes.counts),
        points = new Float64Array(sizes.rows * 3),
        epochs = new Float64Array(sizes.rows),
        vectors = new Float64Array(sizes.rows * 3);
      native.limbpt(
        method,
        target,
        et,
        fixref,
        abcorr,
        corloc,
        observer,
        ref,
        rolstp,
        ncuts,
        schstp,
        soltol,
        maxn,
        npts,
        points,
        epochs,
        vectors,
      );
      const counts = npts.subarray(0, ncuts);
      const total = surfaceCutCount(counts, maxn);
      return {
        npts: Array.from(counts),
        points: surfaceVectors(points, total),
        epochs: Array.from(epochs.subarray(0, total)),
        tangts: surfaceVectors(vectors, total),
      };
    },
    termpt: (
      method,
      ilusrc,
      target,
      et,
      fixref,
      abcorr,
      corloc,
      observer,
      refvec,
      rolstp,
      ncuts,
      schstp,
      soltol,
      maxn,
    ) => {
      const sizes = surfaceCutLimits(ncuts, maxn);
      const ref = dskRay(refvec);
      if (![et, rolstp, schstp, soltol].every(Number.isFinite))
        throw new TypeError("Expected finite geometry parameters");
      for (const text of [
        method,
        ilusrc,
        target,
        fixref,
        abcorr,
        corloc,
        observer,
      ])
        surfaceTextBytes(text);
      const npts = new Int32Array(sizes.counts),
        points = new Float64Array(sizes.rows * 3),
        epochs = new Float64Array(sizes.rows),
        vectors = new Float64Array(sizes.rows * 3);
      native.termpt(
        method,
        ilusrc,
        target,
        et,
        fixref,
        abcorr,
        corloc,
        observer,
        ref,
        rolstp,
        ncuts,
        schstp,
        soltol,
        maxn,
        npts,
        points,
        epochs,
        vectors,
      );
      const counts = npts.subarray(0, ncuts);
      const total = surfaceCutCount(counts, maxn);
      return {
        npts: Array.from(counts),
        points: surfaceVectors(points, total),
        epochs: Array.from(epochs.subarray(0, total)),
        trmvcs: surfaceVectors(vectors, total),
      };
    },
    subpnt: (method, target, et, fixref, abcorr, observer) => {
      geometryInputs(et, [method, target, fixref, abcorr, observer], "subpnt");
      const out = native.subpnt(method, target, et, fixref, abcorr, observer);
      invariant(
        out && typeof out === "object",
        "Expected subpnt() to return an object",
      );
      invariant(
        Array.isArray(out.spoint) && out.spoint.length === 3,
        "Expected subpnt().spoint to be a length-3 array",
      );
      invariant(
        typeof out.trgepc === "number",
        "Expected subpnt().trgepc to be a number",
      );
      invariant(
        Array.isArray(out.srfvec) && out.srfvec.length === 3,
        "Expected subpnt().srfvec to be a length-3 array",
      );
      return {
        spoint: readGeometryVector(out.spoint, "spoint"),
        trgepc: geometryNumber(out.trgepc, "trgepc"),
        srfvec: readGeometryVector(out.srfvec, "srfvec"),
      } satisfies SubPointResult;
    },

    subslr: (method, target, et, fixref, abcorr, observer) => {
      geometryInputs(et, [method, target, fixref, abcorr, observer], "subslr");
      const out = native.subslr(method, target, et, fixref, abcorr, observer);
      invariant(
        out && typeof out === "object",
        "Expected subslr() to return an object",
      );
      invariant(
        Array.isArray(out.spoint) && out.spoint.length === 3,
        "Expected subslr().spoint to be a length-3 array",
      );
      invariant(
        typeof out.trgepc === "number",
        "Expected subslr().trgepc to be a number",
      );
      invariant(
        Array.isArray(out.srfvec) && out.srfvec.length === 3,
        "Expected subslr().srfvec to be a length-3 array",
      );
      return {
        spoint: readGeometryVector(out.spoint, "spoint"),
        trgepc: geometryNumber(out.trgepc, "trgepc"),
        srfvec: readGeometryVector(out.srfvec, "srfvec"),
      } satisfies SubPointResult;
    },

    sincpt: (method, target, et, fixref, abcorr, observer, dref, dvec) => {
      geometryInputs(
        et,
        [method, target, fixref, abcorr, observer, dref],
        "sincpt",
      );
      assertFiniteNumberArrayFixed(dvec, 3, "sincpt(dvec)");
      const out = native.sincpt(
        method,
        target,
        et,
        fixref,
        abcorr,
        observer,
        dref,
        dvec,
      );
      if (!out.found) {
        return { found: false };
      }

      invariant(
        out && typeof out === "object",
        "Expected sincpt() to return an object",
      );
      invariant(
        Array.isArray(out.spoint) && out.spoint.length === 3,
        "Expected sincpt().spoint to be a length-3 array",
      );
      invariant(
        typeof out.trgepc === "number",
        "Expected sincpt().trgepc to be a number",
      );
      invariant(
        Array.isArray(out.srfvec) && out.srfvec.length === 3,
        "Expected sincpt().srfvec to be a length-3 array",
      );
      return {
        found: true,
        spoint: readGeometryVector(out.spoint, "spoint"),
        trgepc: geometryNumber(out.trgepc, "trgepc"),
        srfvec: readGeometryVector(out.srfvec, "srfvec"),
      } satisfies Found<SubPointResult>;
    },

    ilumin: (method, target, et, fixref, abcorr, observer, spoint) => {
      geometryInputs(et, [method, target, fixref, abcorr, observer], "ilumin");
      assertFiniteNumberArrayFixed(spoint, 3, "ilumin(spoint)");
      const out = native.ilumin(
        method,
        target,
        et,
        fixref,
        abcorr,
        observer,
        spoint,
      );
      invariant(
        out && typeof out === "object",
        "Expected ilumin() to return an object",
      );
      invariant(
        typeof out.trgepc === "number",
        "Expected ilumin().trgepc to be a number",
      );
      invariant(
        Array.isArray(out.srfvec) && out.srfvec.length === 3,
        "Expected ilumin().srfvec to be a length-3 array",
      );
      invariant(
        typeof out.phase === "number",
        "Expected ilumin().phase to be a number",
      );
      invariant(
        typeof out.incdnc === "number",
        "Expected ilumin().incdnc to be a number",
      );
      invariant(
        typeof out.emissn === "number",
        "Expected ilumin().emissn to be a number",
      );
      return {
        trgepc: geometryNumber(out.trgepc, "trgepc"),
        srfvec: readGeometryVector(out.srfvec, "srfvec"),
        phase: geometryNumber(out.phase, "phase"),
        incdnc: geometryNumber(out.incdnc, "incdnc"),
        emissn: geometryNumber(out.emissn, "emissn"),
      } satisfies IluminResult;
    },

    illumg: (method, target, ilusrc, et, fixref, abcorr, observer, spoint) => {
      geometryInputs(
        et,
        [method, target, ilusrc, fixref, abcorr, observer],
        "illumg",
      );
      assertFiniteNumberArrayFixed(spoint, 3, "illumg(spoint)");
      const out = native.illumg(
        method,
        target,
        ilusrc,
        et,
        fixref,
        abcorr,
        observer,
        spoint,
      );
      invariant(
        out && typeof out === "object",
        "Expected illumg() to return an object",
      );
      invariant(
        typeof out.trgepc === "number",
        "Expected illumg().trgepc to be a number",
      );
      invariant(
        Array.isArray(out.srfvec) && out.srfvec.length === 3,
        "Expected illumg().srfvec to be a length-3 array",
      );
      invariant(
        typeof out.phase === "number",
        "Expected illumg().phase to be a number",
      );
      invariant(
        typeof out.incdnc === "number",
        "Expected illumg().incdnc to be a number",
      );
      invariant(
        typeof out.emissn === "number",
        "Expected illumg().emissn to be a number",
      );

      return {
        trgepc: geometryNumber(out.trgepc, "trgepc"),
        srfvec: readGeometryVector(out.srfvec, "srfvec"),
        phase: geometryNumber(out.phase, "phase"),
        incdnc: geometryNumber(out.incdnc, "incdnc"),
        emissn: geometryNumber(out.emissn, "emissn"),
      } satisfies IllumgResult;
    },

    illumf: (method, target, ilusrc, et, fixref, abcorr, observer, spoint) => {
      geometryInputs(
        et,
        [method, target, ilusrc, fixref, abcorr, observer],
        "illumf",
      );
      assertFiniteNumberArrayFixed(spoint, 3, "illumf(spoint)");
      const out = native.illumf(
        method,
        target,
        ilusrc,
        et,
        fixref,
        abcorr,
        observer,
        spoint,
      );
      invariant(
        out && typeof out === "object",
        "Expected illumf() to return an object",
      );
      invariant(
        typeof out.trgepc === "number",
        "Expected illumf().trgepc to be a number",
      );
      invariant(
        Array.isArray(out.srfvec) && out.srfvec.length === 3,
        "Expected illumf().srfvec to be a length-3 array",
      );
      invariant(
        typeof out.phase === "number",
        "Expected illumf().phase to be a number",
      );
      invariant(
        typeof out.incdnc === "number",
        "Expected illumf().incdnc to be a number",
      );
      invariant(
        typeof out.emissn === "number",
        "Expected illumf().emissn to be a number",
      );
      invariant(
        typeof out.visibl === "boolean",
        "Expected illumf().visibl to be a boolean",
      );
      invariant(
        typeof out.lit === "boolean",
        "Expected illumf().lit to be a boolean",
      );

      return {
        trgepc: geometryNumber(out.trgepc, "trgepc"),
        srfvec: readGeometryVector(out.srfvec, "srfvec"),
        phase: geometryNumber(out.phase, "phase"),
        incdnc: geometryNumber(out.incdnc, "incdnc"),
        emissn: geometryNumber(out.emissn, "emissn"),
        visibl: out.visibl,
        lit: out.lit,
      } satisfies IllumfResult;
    },

    occult: (
      targ1,
      shape1,
      frame1,
      targ2,
      shape2,
      frame2,
      abcorr,
      observer,
      et,
    ) => {
      geometryInputs(
        et,
        [targ1, shape1, frame1, targ2, shape2, frame2, abcorr, observer],
        "occult",
      );
      const out = native.occult(
        targ1,
        shape1,
        frame1,
        targ2,
        shape2,
        frame2,
        abcorr,
        observer,
        et,
      );
      invariant(
        typeof out === "number",
        "Expected occult() to return a number",
      );
      return out;
    },

    cgv2el: (center, vec1, vec2) => {
      const out = native.cgv2el(
        copyPlaneVector(center, "cgv2el(center)", true),
        copyPlaneVector(vec1, "cgv2el(vec1)", true),
        copyPlaneVector(vec2, "cgv2el(vec2)", true),
      );
      return unpackEllipse(out, "cgv2el result");
    },
    el2cgv: (ellipse) => {
      const out = native.el2cgv(packEllipse(ellipse, "el2cgv(ellipse)"));
      return {
        center: copyPlaneVector(out.center, "el2cgv(center)", false),
        smajor: copyPlaneVector(out.smajor, "el2cgv(smajor)", false),
        sminor: copyPlaneVector(out.sminor, "el2cgv(sminor)", false),
      };
    },
    saelgv: (vec1, vec2) => {
      const out = native.saelgv(
        copyPlaneVector(vec1, "saelgv(vec1)", true),
        copyPlaneVector(vec2, "saelgv(vec2)", true),
      );
      return {
        smajor: copyPlaneVector(out.smajor, "saelgv(smajor)", false),
        sminor: copyPlaneVector(out.sminor, "saelgv(sminor)", false),
      };
    },
    pjelpl: (ellipse, plane) => {
      const out = native.pjelpl(
        packEllipse(ellipse, "pjelpl(ellipse)"),
        copyPlaneComponents(plane, "pjelpl(plane)", true),
      );
      return unpackEllipse(out, "pjelpl result");
    },
    inedpl: (a, b, c, plane) => {
      const out = native.inedpl(
        planeComponent(a, "inedpl(a)", true),
        planeComponent(b, "inedpl(b)", true),
        planeComponent(c, "inedpl(c)", true),
        copyPlaneComponents(plane, "inedpl(plane)", true),
      );
      const found = out.found;
      if (found === false) return { found: false };
      if (found !== true) throw new TypeError("Invalid INEDPL found flag");
      return {
        ellipse: unpackEllipse(out.ellipse, "inedpl result"),
        found: true,
      };
    },
    inelpl: (ellipse, plane) => {
      const out = native.inelpl(
        packEllipse(ellipse, "inelpl(ellipse)"),
        copyPlaneComponents(plane, "inelpl(plane)", true),
      );
      const nxpts = ellipseIntersectionCount(out.nxpts);
      if (nxpts === -1 || nxpts === 0) return { nxpts };
      return {
        nxpts,
        xpt1: copyPlaneVector(out.xpt1, "inelpl(xpt1)", false),
        xpt2: copyPlaneVector(out.xpt2, "inelpl(xpt2)", false),
      };
    },
    npelpt: (point, ellipse) => {
      const out = native.npelpt(
        copyPlaneVector(point, "npelpt(point)", true),
        packEllipse(ellipse, "npelpt(ellipse)"),
      );
      return {
        pnear: copyPlaneVector(out.pnear, "npelpt(pnear)", false),
        dist: planeComponent(out.dist, "npelpt(dist)", false),
      };
    },
    nearpt: (position, a, b, c) => {
      const out = native.nearpt(
        copyPlaneVector(position, "nearpt(position)", true),
        planeComponent(a, "nearpt(a)", true),
        planeComponent(b, "nearpt(b)", true),
        planeComponent(c, "nearpt(c)", true),
      );
      return {
        npoint: copyPlaneVector(out.npoint, "nearpt(npoint)", false),
        alt: planeComponent(out.alt, "nearpt(alt)", false),
      };
    },
    npedln: (a, b, c, linept, linedr) => {
      const out = native.npedln(
        planeComponent(a, "npedln(a)", true),
        planeComponent(b, "npedln(b)", true),
        planeComponent(c, "npedln(c)", true),
        copyPlaneVector(linept, "npedln(linept)", true),
        copyPlaneVector(linedr, "npedln(linedr)", true),
      );
      return {
        pnear: copyPlaneVector(out.pnear, "npedln(pnear)", false),
        dist: planeComponent(out.dist, "npedln(dist)", false),
      };
    },
    edlimb: (a, b, c, viewpt) => {
      const out = native.edlimb(
        planeComponent(a, "edlimb(a)", true),
        planeComponent(b, "edlimb(b)", true),
        planeComponent(c, "edlimb(c)", true),
        copyPlaneVector(viewpt, "edlimb(viewpt)", true),
      );
      return unpackEllipse(out, "edlimb result");
    },
    ednmpt: (a, b, c, normal) => {
      const out = native.ednmpt(
        planeComponent(a, "ednmpt(a)", true),
        planeComponent(b, "ednmpt(b)", true),
        planeComponent(c, "ednmpt(c)", true),
        copyPlaneVector(normal, "ednmpt(normal)", true),
      );
      return copyPlaneVector(out, "ednmpt(point)", false);
    },
    edpnt: (point, a, b, c) => {
      const out = native.edpnt(
        copyPlaneVector(point, "edpnt(point)", true),
        planeComponent(a, "edpnt(a)", true),
        planeComponent(b, "edpnt(b)", true),
        planeComponent(c, "edpnt(c)", true),
      );
      return copyPlaneVector(out, "edpnt(surface)", false);
    },
    surfnm: (a, b, c, point) => {
      const out = native.surfnm(
        planeComponent(a, "surfnm(a)", true),
        planeComponent(b, "surfnm(b)", true),
        planeComponent(c, "surfnm(c)", true),
        copyPlaneVector(point, "surfnm(point)", true),
      );
      return copyPlaneVector(out, "surfnm(normal)", false);
    },
    surfpt: (position, direction, a, b, c) => {
      const out = native.surfpt(
        copyPlaneVector(position, "surfpt(position)", true),
        copyPlaneVector(direction, "surfpt(direction)", true),
        planeComponent(a, "surfpt(a)", true),
        planeComponent(b, "surfpt(b)", true),
        planeComponent(c, "surfpt(c)", true),
      );
      const found = out.found;
      if (found === false) return { found: false };
      if (found !== true) throw new TypeError("Invalid SURFPT found flag");
      return {
        point: copyPlaneVector(out.point, "surfpt(point)", false),
        found: true,
      };
    },
    nvp2pl: (normal, point) => {
      const out = native.nvp2pl(
        copyPlaneVector(normal, "nvp2pl(normal)", true),
        copyPlaneVector(point, "nvp2pl(point)", true),
      );
      return copyPlaneComponents(out, "nvp2pl result", false);
    },
    pl2nvp: (plane) => {
      const out = native.pl2nvp(
        copyPlaneComponents(plane, "pl2nvp(plane)", true),
      );
      return {
        normal: copyPlaneVector(out.normal, "pl2nvp result", false),
        point: copyPlaneVector(out.point, "pl2nvp result", false),
      };
    },
    pl2psv: (plane) => {
      const out = native.pl2psv(
        copyPlaneComponents(plane, "pl2psv(plane)", true),
      );
      return {
        point: copyPlaneVector(out.point, "pl2psv result", false),
        span1: copyPlaneVector(out.span1, "pl2psv result", false),
        span2: copyPlaneVector(out.span2, "pl2psv result", false),
      };
    },
    psv2pl: (point, span1, span2) => {
      const out = native.psv2pl(
        copyPlaneVector(point, "psv2pl(point)", true),
        copyPlaneVector(span1, "psv2pl(span1)", true),
        copyPlaneVector(span2, "psv2pl(span2)", true),
      );
      return copyPlaneComponents(out, "psv2pl result", false);
    },
    inrypl: (vertex, dir, plane) => {
      const out = native.inrypl(
        copyPlaneVector(vertex, "inrypl(vertex)", true),
        copyPlaneVector(dir, "inrypl(dir)", true),
        copyPlaneComponents(plane, "inrypl(plane)", true),
      );
      return {
        nxpts: planeIntersectionCount(out.nxpts),
        xpt: copyPlaneVector(out.xpt, "inrypl result", false),
      };
    },
    vprjp: (vin, plane) => {
      const out = native.vprjp(
        copyPlaneVector(vin, "vprjp(vin)", true),
        copyPlaneComponents(plane, "vprjp(plane)", true),
      );
      return copyPlaneVector(out, "vprjp result", false);
    },
    vprjpi: (vin, projpl, invpl) => {
      const out = native.vprjpi(
        copyPlaneVector(vin, "vprjpi(vin)", true),
        copyPlaneComponents(projpl, "vprjpi(projpl)", true),
        copyPlaneComponents(invpl, "vprjpi(invpl)", true),
      );
      if (out.found === false) return { found: false };
      if (out.found !== true)
        throw new TypeError("Invalid VPRJPI found result");
      return {
        vout: copyPlaneVector(out.vout, "vprjpi result", false),
        found: true,
      };
    },
    nplnpt: (linpt, lindir, point) => {
      const out = native.nplnpt(
        copyPlaneVector(linpt, "nplnpt(linpt)", true),
        copyPlaneVector(lindir, "nplnpt(lindir)", true),
        copyPlaneVector(point, "nplnpt(point)", true),
      );
      return {
        pnear: copyPlaneVector(out.pnear, "nplnpt result", false),
        dist: planeComponent(out.dist, "nplnpt(dist)", false),
      };
    },
    nvc2pl: (normal, konst) => {
      assertFiniteNumberArrayFixed(normal, 3, "nvc2pl(): normal");
      invariant(
        typeof konst === "number" && Number.isFinite(konst),
        "Expected nvc2pl(): konst to be a finite number",
      );

      const out = native.nvc2pl(normal, konst);
      assertFiniteNumberArrayFixed(out, 4, "nvc2pl(): result");
      return readGeometryPlane(out, "nvc2pl(result)");
    },

    pl2nvc: (plane) => {
      assertFiniteNumberArrayFixed(plane, 4, "pl2nvc(): plane");

      const out = native.pl2nvc(plane);
      invariant(
        out && typeof out === "object",
        "Expected pl2nvc() to return an object",
      );
      assertFiniteNumberArrayFixed(out.normal, 3, "pl2nvc(): normal");
      invariant(
        typeof out.konst === "number" && Number.isFinite(out.konst),
        "Expected pl2nvc().konst to be a finite number",
      );
      return {
        normal: readGeometryVector(out.normal, "normal"),
        konst: out.konst,
      } satisfies Pl2nvcResult;
    },
  };
}
