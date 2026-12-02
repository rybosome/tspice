import {
  assertSpiceInt32,
  fovRayDirection,
  fovWorkspace,
  spiceStringByteLength,
  surfaceVector,
} from "@rybosome/tspice-core";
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
  AbCorr,
  Found,
  GeometryApi,
  FieldOfView,
  IllumfResult,
  IllumgResult,
  IluminResult,
  Pl2nvcResult,
  SpiceEllipse,
  SpicePlane,
  SpiceVector3,
  SpiceStateVector,
  SubPointResult,
} from "@rybosome/tspice-backend-contract";

import {
  ellipseIntersectionCount,
  packEllipse,
  copyPlaneComponents,
  copyPlaneVector,
  planeComponent,
  planeIntersectionCount,
} from "@rybosome/tspice-core";
import type { EmscriptenModule } from "../lowlevel/exports.js";

import {
  WASM_ERR_MAX_BYTES,
  WASM_MAX_ALLOC_BYTES,
  withAllocs,
} from "../codec/alloc.js";
import { throwWasmSpiceError } from "../codec/errors.js";
import { writeUtf8CString } from "../codec/strings.js";

function readPlaneResultVector(
  module: EmscriptenModule,
  ptr: number,
): SpiceVector3 {
  const base = ptr / 8;
  return [
    planeComponent(module.HEAPF64[base], "result[0]", false),
    planeComponent(module.HEAPF64[base + 1], "result[1]", false),
    planeComponent(module.HEAPF64[base + 2], "result[2]", false),
  ];
}

function readEllipseResult(
  module: EmscriptenModule,
  ptr: number,
): SpiceEllipse {
  return {
    center: readPlaneResultVector(module, ptr),
    semiMajor: readPlaneResultVector(module, ptr + 24),
    semiMinor: readPlaneResultVector(module, ptr + 48),
  };
}

function readPlaneResult(module: EmscriptenModule, ptr: number): SpicePlane {
  return [
    ...readPlaneResultVector(module, ptr),
    planeComponent(module.HEAPF64[ptr / 8 + 3], "result[3]", false),
  ];
}

const geometryTextEncoder = new TextEncoder();

function writeGeometryText(
  module: EmscriptenModule,
  ptr: number,
  bytes: number,
  value: string,
): void {
  const start = ptr >>> 0;
  geometryTextEncoder.encodeInto(
    value,
    module.HEAPU8.subarray(start, start + bytes),
  );
  module.HEAPU8[start + bytes] = 0;
}

const surfaceEncoder = new TextEncoder();
function writeSurfaceText(module: EmscriptenModule, text: string, ptr: number) {
  const encoded = surfaceEncoder.encode(text);
  module.HEAPU8.set(encoded, ptr >>> 0);
  module.HEAPU8[(ptr >>> 0) + encoded.length] = 0;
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

function geometryNumber(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isFinite(value))
    throw new RangeError(`${label} must be finite`);
  return value;
}
function readGeometryVector(
  module: EmscriptenModule,
  ptr: number,
): SpiceVector3 {
  const i = ptr >> 3;
  return [
    geometryNumber(module.HEAPF64[i], "vector[0]"),
    geometryNumber(module.HEAPF64[i + 1], "vector[1]"),
    geometryNumber(module.HEAPF64[i + 2], "vector[2]"),
  ];
}
function readGeometryPlane(module: EmscriptenModule, ptr: number): SpicePlane {
  const i = ptr >> 3;
  return [
    geometryNumber(module.HEAPF64[i], "plane[0]"),
    geometryNumber(module.HEAPF64[i + 1], "plane[1]"),
    geometryNumber(module.HEAPF64[i + 2], "plane[2]"),
    geometryNumber(module.HEAPF64[i + 3], "plane[3]"),
  ];
}

function tspiceCallSubpnt(
  module: EmscriptenModule,
  method: string,
  target: string,
  et: number,
  fixref: string,
  abcorr: string,
  observer: string,
): SubPointResult {
  geometryInputs(et, [method, target, fixref, abcorr, observer], "subpnt");
  const errMaxBytes = 2048;
  return withAllocs(
    module,
    [errMaxBytes, 3 * 8, 8, 3 * 8],
    (errPtr, outSpointPtr, outTrgepcPtr, outSrfvecPtr) => {
      let methodPtr = 0,
        targetPtr = 0,
        fixrefPtr = 0,
        abcorrPtr = 0,
        observerPtr = 0;
      try {
        methodPtr = writeUtf8CString(module, method);
        targetPtr = writeUtf8CString(module, target);
        fixrefPtr = writeUtf8CString(module, fixref);
        abcorrPtr = writeUtf8CString(module, abcorr);
        observerPtr = writeUtf8CString(module, observer);

        module.HEAPF64[outTrgepcPtr >> 3] = 0;

        const result = module._tspice_subpnt(
          methodPtr,
          targetPtr,
          et,
          fixrefPtr,
          abcorrPtr,
          observerPtr,
          outSpointPtr,
          outTrgepcPtr,
          outSrfvecPtr,
          errPtr,
          errMaxBytes,
        );
        if (result !== 0) {
          throwWasmSpiceError(module, errPtr, errMaxBytes, result);
        }

        const spoint = readGeometryVector(module, outSpointPtr);
        const trgepc = module.HEAPF64[outTrgepcPtr >> 3] ?? 0;
        const srfvec = readGeometryVector(module, outSrfvecPtr);

        return { spoint, trgepc, srfvec };
      } finally {
        if (observerPtr) module._free(observerPtr);
        if (abcorrPtr) module._free(abcorrPtr);
        if (fixrefPtr) module._free(fixrefPtr);
        if (targetPtr) module._free(targetPtr);
        if (methodPtr) module._free(methodPtr);
      }
    },
  );
}

function tspiceCallSubslr(
  module: EmscriptenModule,
  method: string,
  target: string,
  et: number,
  fixref: string,
  abcorr: string,
  observer: string,
): SubPointResult {
  geometryInputs(et, [method, target, fixref, abcorr, observer], "subslr");
  const errMaxBytes = 2048;
  return withAllocs(
    module,
    [errMaxBytes, 3 * 8, 8, 3 * 8],
    (errPtr, outSpointPtr, outTrgepcPtr, outSrfvecPtr) => {
      let methodPtr = 0,
        targetPtr = 0,
        fixrefPtr = 0,
        abcorrPtr = 0,
        observerPtr = 0;
      try {
        methodPtr = writeUtf8CString(module, method);
        targetPtr = writeUtf8CString(module, target);
        fixrefPtr = writeUtf8CString(module, fixref);
        abcorrPtr = writeUtf8CString(module, abcorr);
        observerPtr = writeUtf8CString(module, observer);

        module.HEAPF64[outTrgepcPtr >> 3] = 0;

        const result = module._tspice_subslr(
          methodPtr,
          targetPtr,
          et,
          fixrefPtr,
          abcorrPtr,
          observerPtr,
          outSpointPtr,
          outTrgepcPtr,
          outSrfvecPtr,
          errPtr,
          errMaxBytes,
        );
        if (result !== 0) {
          throwWasmSpiceError(module, errPtr, errMaxBytes, result);
        }

        const spoint = readGeometryVector(module, outSpointPtr);
        const trgepc = module.HEAPF64[outTrgepcPtr >> 3] ?? 0;
        const srfvec = readGeometryVector(module, outSrfvecPtr);

        return { spoint, trgepc, srfvec };
      } finally {
        if (observerPtr) module._free(observerPtr);
        if (abcorrPtr) module._free(abcorrPtr);
        if (fixrefPtr) module._free(fixrefPtr);
        if (targetPtr) module._free(targetPtr);
        if (methodPtr) module._free(methodPtr);
      }
    },
  );
}

function tspiceCallSincpt(
  module: EmscriptenModule,
  method: string,
  target: string,
  et: number,
  fixref: string,
  abcorr: string,
  observer: string,
  dref: string,
  dvec: SpiceVector3,
): Found<SubPointResult> {
  geometryInputs(
    et,
    [method, target, fixref, abcorr, observer, dref],
    "sincpt",
  );
  assertFiniteNumberArrayFixed(dvec, 3, "sincpt(dvec)");
  const errMaxBytes = 2048;
  return withAllocs(
    module,
    [errMaxBytes, 3 * 8, 3 * 8, 8, 3 * 8, 4],
    (
      errPtr,
      dvecPtr,
      outSpointPtr,
      outTrgepcPtr,
      outSrfvecPtr,
      outFoundPtr,
    ) => {
      let methodPtr = 0,
        targetPtr = 0,
        fixrefPtr = 0,
        abcorrPtr = 0,
        observerPtr = 0,
        drefPtr = 0;
      try {
        methodPtr = writeUtf8CString(module, method);
        targetPtr = writeUtf8CString(module, target);
        fixrefPtr = writeUtf8CString(module, fixref);
        abcorrPtr = writeUtf8CString(module, abcorr);
        observerPtr = writeUtf8CString(module, observer);
        drefPtr = writeUtf8CString(module, dref);

        module.HEAPF64.set(dvec, dvecPtr >> 3);
        module.HEAPF64[outTrgepcPtr >> 3] = 0;
        module.HEAP32[outFoundPtr >> 2] = 0;

        const result = module._tspice_sincpt(
          methodPtr,
          targetPtr,
          et,
          fixrefPtr,
          abcorrPtr,
          observerPtr,
          drefPtr,
          dvecPtr,
          outSpointPtr,
          outTrgepcPtr,
          outSrfvecPtr,
          outFoundPtr,
          errPtr,
          errMaxBytes,
        );
        if (result !== 0) {
          throwWasmSpiceError(module, errPtr, errMaxBytes, result);
        }

        const found = module.HEAP32[outFoundPtr >> 2] ?? 0;
        if (!found) {
          return { found: false };
        }

        const spoint = readGeometryVector(module, outSpointPtr);
        const trgepc = module.HEAPF64[outTrgepcPtr >> 3] ?? 0;
        const srfvec = readGeometryVector(module, outSrfvecPtr);

        return { found: true, spoint, trgepc, srfvec };
      } finally {
        if (drefPtr) module._free(drefPtr);
        if (observerPtr) module._free(observerPtr);
        if (abcorrPtr) module._free(abcorrPtr);
        if (fixrefPtr) module._free(fixrefPtr);
        if (targetPtr) module._free(targetPtr);
        if (methodPtr) module._free(methodPtr);
      }
    },
  );
}

function tspiceCallIlumin(
  module: EmscriptenModule,
  method: string,
  target: string,
  et: number,
  fixref: string,
  abcorr: string,
  observer: string,
  spoint: SpiceVector3,
): IluminResult {
  geometryInputs(et, [method, target, fixref, abcorr, observer], "ilumin");
  assertFiniteNumberArrayFixed(spoint, 3, "ilumin(spoint)");
  const errMaxBytes = 2048;
  return withAllocs(
    module,
    [errMaxBytes, 3 * 8, 8, 3 * 8, 8, 8, 8],
    (
      errPtr,
      spointPtr,
      outTrgepcPtr,
      outSrfvecPtr,
      outPhasePtr,
      outIncdncPtr,
      outEmissnPtr,
    ) => {
      let methodPtr = 0,
        targetPtr = 0,
        fixrefPtr = 0,
        abcorrPtr = 0,
        observerPtr = 0;
      try {
        methodPtr = writeUtf8CString(module, method);
        targetPtr = writeUtf8CString(module, target);
        fixrefPtr = writeUtf8CString(module, fixref);
        abcorrPtr = writeUtf8CString(module, abcorr);
        observerPtr = writeUtf8CString(module, observer);

        module.HEAPF64.set(spoint, spointPtr >> 3);
        module.HEAPF64[outTrgepcPtr >> 3] = 0;
        module.HEAPF64[outPhasePtr >> 3] = 0;
        module.HEAPF64[outIncdncPtr >> 3] = 0;
        module.HEAPF64[outEmissnPtr >> 3] = 0;

        const result = module._tspice_ilumin(
          methodPtr,
          targetPtr,
          et,
          fixrefPtr,
          abcorrPtr,
          observerPtr,
          spointPtr,
          outTrgepcPtr,
          outSrfvecPtr,
          outPhasePtr,
          outIncdncPtr,
          outEmissnPtr,
          errPtr,
          errMaxBytes,
        );
        if (result !== 0) {
          throwWasmSpiceError(module, errPtr, errMaxBytes, result);
        }

        const trgepc = module.HEAPF64[outTrgepcPtr >> 3] ?? 0;
        const srfvec = readGeometryVector(module, outSrfvecPtr);
        const phase = module.HEAPF64[outPhasePtr >> 3] ?? 0;
        const incdnc = module.HEAPF64[outIncdncPtr >> 3] ?? 0;
        const emissn = module.HEAPF64[outEmissnPtr >> 3] ?? 0;

        return { trgepc, srfvec, phase, incdnc, emissn };
      } finally {
        if (observerPtr) module._free(observerPtr);
        if (abcorrPtr) module._free(abcorrPtr);
        if (fixrefPtr) module._free(fixrefPtr);
        if (targetPtr) module._free(targetPtr);
        if (methodPtr) module._free(methodPtr);
      }
    },
  );
}

function tspiceCallIllumg(
  module: EmscriptenModule,
  method: string,
  target: string,
  ilusrc: string,
  et: number,
  fixref: string,
  abcorr: string,
  observer: string,
  spoint: SpiceVector3,
): IllumgResult {
  geometryInputs(
    et,
    [method, target, ilusrc, fixref, abcorr, observer],
    "illumg",
  );
  assertFiniteNumberArrayFixed(spoint, 3, "illumg(spoint)");
  const errMaxBytes = 2048;
  return withAllocs(
    module,
    [errMaxBytes, 3 * 8, 8, 3 * 8, 8, 8, 8],
    (
      errPtr,
      spointPtr,
      outTrgepcPtr,
      outSrfvecPtr,
      outPhasePtr,
      outIncdncPtr,
      outEmissnPtr,
    ) => {
      let methodPtr = 0,
        targetPtr = 0,
        ilusrcPtr = 0,
        fixrefPtr = 0,
        abcorrPtr = 0,
        observerPtr = 0;
      try {
        methodPtr = writeUtf8CString(module, method);
        targetPtr = writeUtf8CString(module, target);
        ilusrcPtr = writeUtf8CString(module, ilusrc);
        fixrefPtr = writeUtf8CString(module, fixref);
        abcorrPtr = writeUtf8CString(module, abcorr);
        observerPtr = writeUtf8CString(module, observer);

        module.HEAPF64.set(spoint, spointPtr >> 3);
        module.HEAPF64[outTrgepcPtr >> 3] = 0;
        module.HEAPF64[outPhasePtr >> 3] = 0;
        module.HEAPF64[outIncdncPtr >> 3] = 0;
        module.HEAPF64[outEmissnPtr >> 3] = 0;

        const result = module._tspice_illumg(
          methodPtr,
          targetPtr,
          ilusrcPtr,
          et,
          fixrefPtr,
          abcorrPtr,
          observerPtr,
          spointPtr,
          outTrgepcPtr,
          outSrfvecPtr,
          outPhasePtr,
          outIncdncPtr,
          outEmissnPtr,
          errPtr,
          errMaxBytes,
        );
        if (result !== 0) {
          throwWasmSpiceError(module, errPtr, errMaxBytes, result);
        }

        const trgepc = module.HEAPF64[outTrgepcPtr >> 3] ?? 0;
        const srfvec = readGeometryVector(module, outSrfvecPtr);
        const phase = module.HEAPF64[outPhasePtr >> 3] ?? 0;
        const incdnc = module.HEAPF64[outIncdncPtr >> 3] ?? 0;
        const emissn = module.HEAPF64[outEmissnPtr >> 3] ?? 0;

        return { trgepc, srfvec, phase, incdnc, emissn };
      } finally {
        if (observerPtr) module._free(observerPtr);
        if (abcorrPtr) module._free(abcorrPtr);
        if (fixrefPtr) module._free(fixrefPtr);
        if (ilusrcPtr) module._free(ilusrcPtr);
        if (targetPtr) module._free(targetPtr);
        if (methodPtr) module._free(methodPtr);
      }
    },
  );
}

function tspiceCallIllumf(
  module: EmscriptenModule,
  method: string,
  target: string,
  ilusrc: string,
  et: number,
  fixref: string,
  abcorr: string,
  observer: string,
  spoint: SpiceVector3,
): IllumfResult {
  geometryInputs(
    et,
    [method, target, ilusrc, fixref, abcorr, observer],
    "illumf",
  );
  assertFiniteNumberArrayFixed(spoint, 3, "illumf(spoint)");
  const errMaxBytes = 2048;
  return withAllocs(
    module,
    [errMaxBytes, 3 * 8, 8, 3 * 8, 8, 8, 8, 4, 4],
    (
      errPtr,
      spointPtr,
      outTrgepcPtr,
      outSrfvecPtr,
      outPhasePtr,
      outIncdncPtr,
      outEmissnPtr,
      outVisiblPtr,
      outLitPtr,
    ) => {
      let methodPtr = 0,
        targetPtr = 0,
        ilusrcPtr = 0,
        fixrefPtr = 0,
        abcorrPtr = 0,
        observerPtr = 0;
      try {
        methodPtr = writeUtf8CString(module, method);
        targetPtr = writeUtf8CString(module, target);
        ilusrcPtr = writeUtf8CString(module, ilusrc);
        fixrefPtr = writeUtf8CString(module, fixref);
        abcorrPtr = writeUtf8CString(module, abcorr);
        observerPtr = writeUtf8CString(module, observer);

        module.HEAPF64.set(spoint, spointPtr >> 3);
        module.HEAPF64[outTrgepcPtr >> 3] = 0;
        module.HEAPF64[outPhasePtr >> 3] = 0;
        module.HEAPF64[outIncdncPtr >> 3] = 0;
        module.HEAPF64[outEmissnPtr >> 3] = 0;
        module.HEAP32[outVisiblPtr >> 2] = 0;
        module.HEAP32[outLitPtr >> 2] = 0;

        const result = module._tspice_illumf(
          methodPtr,
          targetPtr,
          ilusrcPtr,
          et,
          fixrefPtr,
          abcorrPtr,
          observerPtr,
          spointPtr,
          outTrgepcPtr,
          outSrfvecPtr,
          outPhasePtr,
          outIncdncPtr,
          outEmissnPtr,
          outVisiblPtr,
          outLitPtr,
          errPtr,
          errMaxBytes,
        );
        if (result !== 0) {
          throwWasmSpiceError(module, errPtr, errMaxBytes, result);
        }

        const trgepc = module.HEAPF64[outTrgepcPtr >> 3] ?? 0;
        const srfvec = readGeometryVector(module, outSrfvecPtr);
        const phase = module.HEAPF64[outPhasePtr >> 3] ?? 0;
        const incdnc = module.HEAPF64[outIncdncPtr >> 3] ?? 0;
        const emissn = module.HEAPF64[outEmissnPtr >> 3] ?? 0;
        const visibl = module.HEAP32[outVisiblPtr >> 2] ?? 0;
        const lit = module.HEAP32[outLitPtr >> 2] ?? 0;

        return {
          trgepc,
          srfvec,
          phase,
          incdnc,
          emissn,
          visibl: Boolean(visibl),
          lit: Boolean(lit),
        };
      } finally {
        if (observerPtr) module._free(observerPtr);
        if (abcorrPtr) module._free(abcorrPtr);
        if (fixrefPtr) module._free(fixrefPtr);
        if (ilusrcPtr) module._free(ilusrcPtr);
        if (targetPtr) module._free(targetPtr);
        if (methodPtr) module._free(methodPtr);
      }
    },
  );
}

function tspiceCallNvc2pl(
  module: EmscriptenModule,
  normal: SpiceVector3,
  konst: number,
): SpicePlane {
  const errMaxBytes = 2048;
  return withAllocs(
    module,
    [errMaxBytes, 3 * 8, 4 * 8],
    (errPtr, normalPtr, outPlanePtr) => {
      module.HEAPF64.set(normal, normalPtr >> 3);

      const result = module._tspice_nvc2pl(
        normalPtr,
        konst,
        outPlanePtr,
        errPtr,
        errMaxBytes,
      );
      if (result !== 0) {
        throwWasmSpiceError(module, errPtr, errMaxBytes, result);
      }

      return readGeometryPlane(module, outPlanePtr);
    },
  );
}

function tspiceCallPl2nvc(
  module: EmscriptenModule,
  plane: SpicePlane,
): Pl2nvcResult {
  const errMaxBytes = 2048;
  return withAllocs(
    module,
    [errMaxBytes, 4 * 8, 3 * 8, 8],
    (errPtr, planePtr, outNormalPtr, outKonstPtr) => {
      module.HEAPF64.set(plane, planePtr >> 3);
      module.HEAPF64[outKonstPtr >> 3] = 0;

      const result = module._tspice_pl2nvc(
        planePtr,
        outNormalPtr,
        outKonstPtr,
        errPtr,
        errMaxBytes,
      );
      if (result !== 0) {
        throwWasmSpiceError(module, errPtr, errMaxBytes, result);
      }

      const normal = readGeometryVector(module, outNormalPtr);
      const konst = module.HEAPF64[outKonstPtr >> 3] ?? 0;

      return { normal, konst };
    },
  );
}

function tspiceCallOccult(
  module: EmscriptenModule,
  targ1: string,
  shape1: string,
  frame1: string,
  targ2: string,
  shape2: string,
  frame2: string,
  abcorr: string,
  observer: string,
  et: number,
): number {
  geometryInputs(
    et,
    [targ1, shape1, frame1, targ2, shape2, frame2, abcorr, observer],
    "occult",
  );
  const errMaxBytes = 2048;
  return withAllocs(module, [errMaxBytes, 4], (errPtr, outOcltidPtr) => {
    let targ1Ptr = 0,
      shape1Ptr = 0,
      frame1Ptr = 0,
      targ2Ptr = 0,
      shape2Ptr = 0,
      frame2Ptr = 0,
      abcorrPtr = 0,
      observerPtr = 0;
    try {
      targ1Ptr = writeUtf8CString(module, targ1);
      shape1Ptr = writeUtf8CString(module, shape1);
      frame1Ptr = writeUtf8CString(module, frame1);
      targ2Ptr = writeUtf8CString(module, targ2);
      shape2Ptr = writeUtf8CString(module, shape2);
      frame2Ptr = writeUtf8CString(module, frame2);
      abcorrPtr = writeUtf8CString(module, abcorr);
      observerPtr = writeUtf8CString(module, observer);

      module.HEAP32[outOcltidPtr >> 2] = 0;

      const result = module._tspice_occult(
        targ1Ptr,
        shape1Ptr,
        frame1Ptr,
        targ2Ptr,
        shape2Ptr,
        frame2Ptr,
        abcorrPtr,
        observerPtr,
        et,
        outOcltidPtr,
        errPtr,
        errMaxBytes,
      );
      if (result !== 0) {
        throwWasmSpiceError(module, errPtr, errMaxBytes, result);
      }

      return module.HEAP32[outOcltidPtr >> 2] ?? 0;
    } finally {
      if (observerPtr) module._free(observerPtr);
      if (abcorrPtr) module._free(abcorrPtr);
      if (frame2Ptr) module._free(frame2Ptr);
      if (shape2Ptr) module._free(shape2Ptr);
      if (targ2Ptr) module._free(targ2Ptr);
      if (frame1Ptr) module._free(frame1Ptr);
      if (shape1Ptr) module._free(shape1Ptr);
      if (targ1Ptr) module._free(targ1Ptr);
    }
  });
}

function assertFiniteNumberArrayFixed(
  value: unknown,
  expectedLength: number,
  label: string,
): asserts value is number[] {
  if (!Array.isArray(value) || value.length !== expectedLength) {
    throw new TypeError(`${label}: expected a length-${expectedLength} array`);
  }
  for (let i = 0; i < expectedLength; i++) {
    const v = value[i];
    if (typeof v !== "number") {
      throw new TypeError(`${label}[${i}]: expected a number`);
    }
    if (!Number.isFinite(v)) {
      throw new RangeError(`${label}[${i}]: expected a finite number`);
    }
  }
}

const fovDecoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
function readFovText(
  module: EmscriptenModule,
  ptr: number,
  capacity: number,
): string {
  const start = ptr >>> 0;
  const view = module.HEAPU8.subarray(start, start + capacity),
    end = view.indexOf(0);
  if (end < 0) throw new Error("FOV text has no NUL terminator");
  return fovDecoder.decode(view.subarray(0, end));
}

function readFovVector(module: EmscriptenModule, ptr: number): SpiceVector3 {
  const i = ptr >>> 3;
  return [module.HEAPF64[i]!, module.HEAPF64[i + 1]!, module.HEAPF64[i + 2]!];
}

function getFov(
  module: EmscriptenModule,
  inst: string | number,
  room: number,
  shapelen: number,
  framelen: number,
): FieldOfView {
  const w = fovWorkspace(room, shapelen, framelen);
  if (typeof inst === "number") assertSpiceInt32(inst, "instid");
  const nameBytes =
    typeof inst === "string" ? spiceStringByteLength(inst, "inst") : 0;
  const sizes = [
    Math.max(1, w.shapelen),
    Math.max(1, w.framelen),
    24,
    4,
    24 * Math.max(1, w.room),
    WASM_ERR_MAX_BYTES,
  ];
  if (typeof inst === "string") sizes.push(nameBytes + 1);
  return withAllocs(
    module,
    sizes,
    (shape, frame, bsight, nPtr, bounds, err, namePtr) => {
      let status: number;
      if (typeof inst === "number")
        status = module._tspice_getfov(
          inst,
          w.room,
          w.shapelen,
          w.framelen,
          shape,
          frame,
          bsight,
          nPtr,
          bounds,
          err,
          WASM_ERR_MAX_BYTES,
        );
      else {
        writeGeometryText(module, namePtr, nameBytes, inst);
        status = module._tspice_getfvn(
          namePtr,
          w.room,
          w.shapelen,
          w.framelen,
          shape,
          frame,
          bsight,
          nPtr,
          bounds,
          err,
          WASM_ERR_MAX_BYTES,
        );
      }
      if (status) throwWasmSpiceError(module, err, WASM_ERR_MAX_BYTES, status);
      const n = module.HEAP32[nPtr >>> 2]!;
      if (n < 0 || n > w.room)
        throw new Error("Invalid instrument boundary count");
      return {
        shape: readFovText(module, shape, w.shapelen),
        frame: readFovText(module, frame, w.framelen),
        bsight: readFovVector(module, bsight),
        n,
        bounds: Array.from({ length: n }, (_, i) =>
          readFovVector(module, bounds + 24 * i),
        ),
      };
    },
  );
}

function copySurfaceVector(
  module: EmscriptenModule,
  ptr: number,
): SpiceVector3 {
  const i = ptr >>> 3,
    h = module.HEAPF64;
  return [h[i]!, h[i + 1]!, h[i + 2]!];
}
function copySurfaceState(
  module: EmscriptenModule,
  ptr: number,
): SpiceStateVector {
  return [
    ...copySurfaceVector(module, ptr),
    ...copySurfaceVector(module, ptr + 24),
  ];
}
/** Create a {@link GeometryApi} implementation backed by a WASM Emscripten module. */
export function createGeometryApi(module: EmscriptenModule): GeometryApi {
  return {
    getfov: (id, room, shapelen = 81, framelen = 81) => {
      assertSpiceInt32(id, "instid");
      return getFov(module, id, room, shapelen, framelen);
    },
    getfvn: (inst, room, shapelen = 81, framelen = 81) => {
      if (typeof inst !== "string")
        throw new TypeError("inst must be a string");
      return getFov(module, inst, room, shapelen, framelen);
    },
    fovray: (inst, raydir, rframe, abcorr, observer, et) => {
      geometryNumber(et, "et");
      const texts = [inst, rframe, abcorr, observer];
      const sizes = texts.map(
        (t) => spiceStringByteLength(t, "fovray argument") + 1,
      );
      const dir = fovRayDirection(raydir);
      return withAllocs(
        module,
        [...sizes, 24, 4, WASM_ERR_MAX_BYTES],
        (name, frame, cor, obs, ray, out, err) => {
          [name, frame, cor, obs].forEach((p, i) =>
            writeGeometryText(module, p, sizes[i]! - 1, texts[i]!),
          );
          module.HEAPF64.set(dir, ray >>> 3);
          const status = module._tspice_fovray(
            name,
            ray,
            frame,
            cor,
            obs,
            et,
            out,
            err,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, err, WASM_ERR_MAX_BYTES, status);
          return module.HEAP32[out >>> 2] !== 0;
        },
      );
    },
    fovtrg: (inst, target, tshape, tframe, abcorr, observer, et) => {
      geometryNumber(et, "et");
      const texts = [inst, target, tshape, tframe, abcorr, observer];
      const sizes = texts.map(
        (t) => spiceStringByteLength(t, "fovtrg argument") + 1,
      );
      return withAllocs(
        module,
        [...sizes, 4, WASM_ERR_MAX_BYTES],
        (name, tgt, shape, frame, cor, obs, out, err) => {
          [name, tgt, shape, frame, cor, obs].forEach((p, i) =>
            writeGeometryText(module, p, sizes[i]! - 1, texts[i]!),
          );
          const status = module._tspice_fovtrg(
            name,
            tgt,
            shape,
            frame,
            cor,
            obs,
            et,
            out,
            err,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, err, WASM_ERR_MAX_BYTES, status);
          return module.HEAP32[out >>> 2] !== 0;
        },
      );
    },
    dnearp: (state, a, b, c) => {
      const x = surfaceVector(state, 6, "state");
      geometryNumber(a, "a");
      geometryNumber(b, "b");
      geometryNumber(c, "c");
      return withAllocs(
        module,
        [48, 48, 16, 4, WASM_ERR_MAX_BYTES],
        (input, near, alt, found, err) => {
          module.HEAPF64.set(x, input >>> 3);
          const status = module._tspice_dnearp(
            input,
            a,
            b,
            c,
            near,
            alt,
            found,
            err,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, err, WASM_ERR_MAX_BYTES, status);
          const position = copySurfaceVector(module, near),
            altitude = module.HEAPF64[alt >>> 3]!;
          if (!module.HEAP32[found >>> 2])
            return { found: false, position, altitude };
          return {
            found: true,
            position,
            altitude,
            velocity: copySurfaceVector(module, near + 24),
            altitudeRate: module.HEAPF64[(alt >>> 3) + 1]!,
          };
        },
      );
    },
    surfpv: (vertex, direction, a, b, c) => {
      const x = surfaceVector(vertex, 6, "vertex"),
        d = surfaceVector(direction, 6, "direction");
      geometryNumber(a, "a");
      geometryNumber(b, "b");
      geometryNumber(c, "c");
      return withAllocs(
        module,
        [48, 48, 48, 4, WASM_ERR_MAX_BYTES],
        (v, dir, out, found, err) => {
          module.HEAPF64.set(x, v >>> 3);
          module.HEAPF64.set(d, dir >>> 3);
          const status = module._tspice_surfpv(
            v,
            dir,
            a,
            b,
            c,
            out,
            found,
            err,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, err, WASM_ERR_MAX_BYTES, status);
          return module.HEAP32[found >>> 2]
            ? { found: true, state: copySurfaceState(module, out) }
            : { found: false };
        },
      );
    },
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
      geometryNumber(et, "et");
      const v = surfaceVector(dvec, 3, "dvec");
      const strings = [method, target, fixref, abcorr, corloc, observer, dref];
      const sizes = strings.map(
        (s) => spiceStringByteLength(s, "tangpt", WASM_MAX_ALLOC_BYTES - 1) + 1,
      );
      return withAllocs(
        module,
        [...sizes, 24, 24, 8, 8, 24, 8, 24, WASM_ERR_MAX_BYTES],
        (
          m,
          t,
          f,
          ab,
          loc,
          obs,
          df,
          d,
          tanpt,
          alt,
          range,
          srfpt,
          epoch,
          srfvec,
          err,
        ) => {
          [m, t, f, ab, loc, obs, df].forEach((ptr, i) =>
            writeGeometryText(module, ptr, sizes[i]! - 1, strings[i]!),
          );
          module.HEAPF64.set(v, d >>> 3);
          const status = module._tspice_tangpt(
            m,
            t,
            et,
            f,
            ab,
            loc,
            obs,
            df,
            d,
            tanpt,
            alt,
            range,
            srfpt,
            epoch,
            srfvec,
            err,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, err, WASM_ERR_MAX_BYTES, status);
          return {
            tanpt: copySurfaceVector(module, tanpt),
            alt: module.HEAPF64[alt >>> 3]!,
            range: module.HEAPF64[range >>> 3]!,
            srfpt: copySurfaceVector(module, srfpt),
            trgepc: module.HEAPF64[epoch >>> 3]!,
            srfvec: copySurfaceVector(module, srfvec),
          };
        },
      );
    },
    illum: (target, et, abcorr, observer, spoint) => {
      geometryNumber(et, "et");
      const targetBytes = spiceStringByteLength(
        target,
        "target",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const abcorrBytes = spiceStringByteLength(
        abcorr,
        "abcorr",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const observerBytes = spiceStringByteLength(
        observer,
        "observer",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const input = legacySurfaceInput(spoint);
      const count = 3;
      return withAllocs(
        module,
        [
          WASM_ERR_MAX_BYTES,
          targetBytes + 1,
          abcorrBytes + 1,
          observerBytes + 1,
          24,
          8 * count,
        ],
        (errPtr, targetPtr, abcorrPtr, observerPtr, inputPtr, outPtr) => {
          writeGeometryText(module, targetPtr, targetBytes, target);
          writeGeometryText(module, abcorrPtr, abcorrBytes, abcorr);
          writeGeometryText(module, observerPtr, observerBytes, observer);
          module.HEAPF64.set(input, inputPtr >>> 3);
          const status = module._tspice_illum(
            targetPtr,
            et,
            abcorrPtr,
            observerPtr,
            inputPtr,
            outPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const start = outPtr >>> 3;
          const out = module.HEAPF64.subarray(start, start + count);
          return { phase: out[0]!, solar: out[1]!, emissn: out[2]! };
        },
      );
    },
    srfxpt: (method, target, et, abcorr, observer, dref, dvec) => {
      geometryNumber(et, "et");
      const methodBytes = spiceStringByteLength(
        method,
        "method",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const targetBytes = spiceStringByteLength(
        target,
        "target",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const abcorrBytes = spiceStringByteLength(
        abcorr,
        "abcorr",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const observerBytes = spiceStringByteLength(
        observer,
        "observer",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const drefBytes = spiceStringByteLength(
        dref,
        "dref",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const input = legacySurfaceInput(dvec);
      const count = 9;
      return withAllocs(
        module,
        [
          WASM_ERR_MAX_BYTES,
          methodBytes + 1,
          targetBytes + 1,
          abcorrBytes + 1,
          observerBytes + 1,
          drefBytes + 1,
          24,
          8 * count,
        ],
        (
          errPtr,
          methodPtr,
          targetPtr,
          abcorrPtr,
          observerPtr,
          drefPtr,
          inputPtr,
          outPtr,
        ) => {
          writeGeometryText(module, methodPtr, methodBytes, method);
          writeGeometryText(module, targetPtr, targetBytes, target);
          writeGeometryText(module, abcorrPtr, abcorrBytes, abcorr);
          writeGeometryText(module, observerPtr, observerBytes, observer);
          writeGeometryText(module, drefPtr, drefBytes, dref);
          module.HEAPF64.set(input, inputPtr >>> 3);
          const status = module._tspice_srfxpt(
            methodPtr,
            targetPtr,
            et,
            abcorrPtr,
            observerPtr,
            drefPtr,
            inputPtr,
            outPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const start = outPtr >>> 3;
          const out = module.HEAPF64.subarray(start, start + count);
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
      );
    },
    subpt: (method, target, et, abcorr, observer) => {
      geometryNumber(et, "et");
      const methodBytes = spiceStringByteLength(
        method,
        "method",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const targetBytes = spiceStringByteLength(
        target,
        "target",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const abcorrBytes = spiceStringByteLength(
        abcorr,
        "abcorr",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const observerBytes = spiceStringByteLength(
        observer,
        "observer",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const count = 4;
      return withAllocs(
        module,
        [
          WASM_ERR_MAX_BYTES,
          methodBytes + 1,
          targetBytes + 1,
          abcorrBytes + 1,
          observerBytes + 1,
          8 * count,
        ],
        (errPtr, methodPtr, targetPtr, abcorrPtr, observerPtr, outPtr) => {
          writeGeometryText(module, methodPtr, methodBytes, method);
          writeGeometryText(module, targetPtr, targetBytes, target);
          writeGeometryText(module, abcorrPtr, abcorrBytes, abcorr);
          writeGeometryText(module, observerPtr, observerBytes, observer);
          const status = module._tspice_subpt(
            methodPtr,
            targetPtr,
            et,
            abcorrPtr,
            observerPtr,
            outPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const start = outPtr >>> 3;
          const out = module.HEAPF64.subarray(start, start + count);
          return { spoint: legacySurfaceVector(out, 0), alt: out[3]! };
        },
      );
    },
    subsol: (method, target, et, abcorr, observer) => {
      geometryNumber(et, "et");
      const methodBytes = spiceStringByteLength(
        method,
        "method",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const targetBytes = spiceStringByteLength(
        target,
        "target",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const abcorrBytes = spiceStringByteLength(
        abcorr,
        "abcorr",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const observerBytes = spiceStringByteLength(
        observer,
        "observer",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const count = 3;
      return withAllocs(
        module,
        [
          WASM_ERR_MAX_BYTES,
          methodBytes + 1,
          targetBytes + 1,
          abcorrBytes + 1,
          observerBytes + 1,
          8 * count,
        ],
        (errPtr, methodPtr, targetPtr, abcorrPtr, observerPtr, outPtr) => {
          writeGeometryText(module, methodPtr, methodBytes, method);
          writeGeometryText(module, targetPtr, targetBytes, target);
          writeGeometryText(module, abcorrPtr, abcorrBytes, abcorr);
          writeGeometryText(module, observerPtr, observerBytes, observer);
          const status = module._tspice_subsol(
            methodPtr,
            targetPtr,
            et,
            abcorrPtr,
            observerPtr,
            outPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const start = outPtr >>> 3;
          const out = module.HEAPF64.subarray(start, start + count);
          return legacySurfaceVector(out, 0);
        },
      );
    },
    edterm: (trmtyp, source, target, et, fixref, abcorr, observer, npts) => {
      geometryNumber(et, "et");
      const trmtypBytes = spiceStringByteLength(
        trmtyp,
        "trmtyp",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const sourceBytes = spiceStringByteLength(
        source,
        "source",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const targetBytes = spiceStringByteLength(
        target,
        "target",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const fixrefBytes = spiceStringByteLength(
        fixref,
        "fixref",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const abcorrBytes = spiceStringByteLength(
        abcorr,
        "abcorr",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const observerBytes = spiceStringByteLength(
        observer,
        "observer",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const count = edtermStorage(npts);
      return withAllocs(
        module,
        [
          WASM_ERR_MAX_BYTES,
          trmtypBytes + 1,
          sourceBytes + 1,
          targetBytes + 1,
          fixrefBytes + 1,
          abcorrBytes + 1,
          observerBytes + 1,
          8 * count,
        ],
        (
          errPtr,
          trmtypPtr,
          sourcePtr,
          targetPtr,
          fixrefPtr,
          abcorrPtr,
          observerPtr,
          outPtr,
        ) => {
          writeGeometryText(module, trmtypPtr, trmtypBytes, trmtyp);
          writeGeometryText(module, sourcePtr, sourceBytes, source);
          writeGeometryText(module, targetPtr, targetBytes, target);
          writeGeometryText(module, fixrefPtr, fixrefBytes, fixref);
          writeGeometryText(module, abcorrPtr, abcorrBytes, abcorr);
          writeGeometryText(module, observerPtr, observerBytes, observer);
          const status = module._tspice_edterm(
            trmtypPtr,
            sourcePtr,
            targetPtr,
            et,
            fixrefPtr,
            abcorrPtr,
            observerPtr,
            npts,
            outPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const start = outPtr >>> 3;
          const out = module.HEAPF64.subarray(start, start + count);
          return {
            trgepc: out[0]!,
            obspos: legacySurfaceVector(out, 1),
            trmpts: Array.from({ length: npts }, (_, i) =>
              legacySurfaceVector(out, 4 + 3 * i),
            ),
          };
        },
      );
    },
    phaseq: (et, target, illmn, observer, abcorr) => {
      geometryNumber(et, "phaseq(et)");
      const targetBytes = spiceStringByteLength(
        target,
        "phaseq(target)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const illmnBytes = spiceStringByteLength(
        illmn,
        "phaseq(illmn)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const observerBytes = spiceStringByteLength(
        observer,
        "phaseq(observer)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const abcorrBytes = spiceStringByteLength(
        abcorr,
        "phaseq(abcorr)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      return withAllocs(
        module,
        [
          WASM_ERR_MAX_BYTES,
          targetBytes + 1,
          illmnBytes + 1,
          observerBytes + 1,
          abcorrBytes + 1,
          8,
        ],
        (errPtr, targetPtr, illmnPtr, observerPtr, abcorrPtr, outPtr) => {
          writeGeometryText(module, targetPtr, targetBytes, target);
          writeGeometryText(module, illmnPtr, illmnBytes, illmn);
          writeGeometryText(module, observerPtr, observerBytes, observer);
          writeGeometryText(module, abcorrPtr, abcorrBytes, abcorr);
          const status = module._tspice_phaseq(
            et,
            targetPtr,
            illmnPtr,
            observerPtr,
            abcorrPtr,
            outPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const result = module.HEAPF64[outPtr >>> 3];
          if (result === undefined)
            throw new TypeError("Missing geometry result");
          return result;
        },
      );
    },
    lspcn: (body, et, abcorr) => {
      geometryNumber(et, "lspcn(et)");
      const bodyBytes = spiceStringByteLength(
        body,
        "lspcn(body)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const abcorrBytes = spiceStringByteLength(
        abcorr,
        "lspcn(abcorr)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      return withAllocs(
        module,
        [WASM_ERR_MAX_BYTES, bodyBytes + 1, abcorrBytes + 1, 8],
        (errPtr, bodyPtr, abcorrPtr, outPtr) => {
          writeGeometryText(module, bodyPtr, bodyBytes, body);
          writeGeometryText(module, abcorrPtr, abcorrBytes, abcorr);
          const status = module._tspice_lspcn(
            bodyPtr,
            et,
            abcorrPtr,
            outPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const result = module.HEAPF64[outPtr >>> 3];
          if (result === undefined)
            throw new TypeError("Missing geometry result");
          return result;
        },
      );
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
      const targ1Bytes = spiceStringByteLength(
        targ1,
        "trgsep(targ1)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const shape1Bytes = spiceStringByteLength(
        shape1,
        "trgsep(shape1)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const frame1Bytes = spiceStringByteLength(
        frame1,
        "trgsep(frame1)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const targ2Bytes = spiceStringByteLength(
        targ2,
        "trgsep(targ2)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const shape2Bytes = spiceStringByteLength(
        shape2,
        "trgsep(shape2)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const frame2Bytes = spiceStringByteLength(
        frame2,
        "trgsep(frame2)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const observerBytes = spiceStringByteLength(
        observer,
        "trgsep(observer)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      const abcorrBytes = spiceStringByteLength(
        abcorr,
        "trgsep(abcorr)",
        WASM_MAX_ALLOC_BYTES - 1,
      );
      return withAllocs(
        module,
        [
          WASM_ERR_MAX_BYTES,
          targ1Bytes + 1,
          shape1Bytes + 1,
          frame1Bytes + 1,
          targ2Bytes + 1,
          shape2Bytes + 1,
          frame2Bytes + 1,
          observerBytes + 1,
          abcorrBytes + 1,
          8,
        ],
        (
          errPtr,
          targ1Ptr,
          shape1Ptr,
          frame1Ptr,
          targ2Ptr,
          shape2Ptr,
          frame2Ptr,
          observerPtr,
          abcorrPtr,
          outPtr,
        ) => {
          writeGeometryText(module, targ1Ptr, targ1Bytes, targ1);
          writeGeometryText(module, shape1Ptr, shape1Bytes, shape1);
          writeGeometryText(module, frame1Ptr, frame1Bytes, frame1);
          writeGeometryText(module, targ2Ptr, targ2Bytes, targ2);
          writeGeometryText(module, shape2Ptr, shape2Bytes, shape2);
          writeGeometryText(module, frame2Ptr, frame2Bytes, frame2);
          writeGeometryText(module, observerPtr, observerBytes, observer);
          writeGeometryText(module, abcorrPtr, abcorrBytes, abcorr);
          const status = module._tspice_trgsep(
            et,
            targ1Ptr,
            shape1Ptr,
            frame1Ptr,
            targ2Ptr,
            shape2Ptr,
            frame2Ptr,
            observerPtr,
            abcorrPtr,
            outPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const result = module.HEAPF64[outPtr >>> 3];
          if (result === undefined)
            throw new TypeError("Missing geometry result");
          return result;
        },
      );
    },
    latsrf: (method, target, et, fixref, rows) => {
      const { count, words } = surfaceGrid(rows, 2);
      if (![et].every(Number.isFinite))
        throw new TypeError("Expected finite geometry parameters");
      return withAllocs(
        module,
        [
          2048,
          surfaceTextBytes(method),
          surfaceTextBytes(target),
          surfaceTextBytes(fixref),
          words.byteLength,
          Math.max(1, count) * 24,
        ],
        (errPtr, methodPtr, targetPtr, fixrefPtr, inputPtr, outPtr) => {
          writeSurfaceText(module, method, methodPtr);
          writeSurfaceText(module, target, targetPtr);
          writeSurfaceText(module, fixref, fixrefPtr);
          module.HEAPF64.set(words, inputPtr >>> 3);
          const rc = module._tspice_latsrf(
            methodPtr,
            targetPtr,
            et,
            fixrefPtr,
            count,
            inputPtr,
            outPtr,
            errPtr,
            2048,
          );
          if (rc !== 0) throwWasmSpiceError(module, errPtr, 2048, rc);
          return surfaceVectors(
            module.HEAPF64.subarray(outPtr >>> 3, (outPtr >>> 3) + count * 3),
            count,
          );
        },
      );
    },
    srfnrm: (method, target, et, fixref, rows) => {
      const { count, words } = surfaceGrid(rows, 3);
      if (![et].every(Number.isFinite))
        throw new TypeError("Expected finite geometry parameters");
      return withAllocs(
        module,
        [
          2048,
          surfaceTextBytes(method),
          surfaceTextBytes(target),
          surfaceTextBytes(fixref),
          words.byteLength,
          Math.max(1, count) * 24,
        ],
        (errPtr, methodPtr, targetPtr, fixrefPtr, inputPtr, outPtr) => {
          writeSurfaceText(module, method, methodPtr);
          writeSurfaceText(module, target, targetPtr);
          writeSurfaceText(module, fixref, fixrefPtr);
          module.HEAPF64.set(words, inputPtr >>> 3);
          const rc = module._tspice_srfnrm(
            methodPtr,
            targetPtr,
            et,
            fixrefPtr,
            count,
            inputPtr,
            outPtr,
            errPtr,
            2048,
          );
          if (rc !== 0) throwWasmSpiceError(module, errPtr, 2048, rc);
          return surfaceVectors(
            module.HEAPF64.subarray(outPtr >>> 3, (outPtr >>> 3) + count * 3),
            count,
          );
        },
      );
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
      return withAllocs(
        module,
        [
          2048,
          surfaceTextBytes(method),
          surfaceTextBytes(target),
          surfaceTextBytes(fixref),
          surfaceTextBytes(abcorr),
          surfaceTextBytes(corloc),
          surfaceTextBytes(observer),
          24,
          sizes.counts * 4,
          sizes.rows * 24,
          sizes.rows * 8,
          sizes.rows * 24,
        ],
        (
          errPtr,
          methodPtr,
          targetPtr,
          fixrefPtr,
          abcorrPtr,
          corlocPtr,
          observerPtr,
          refPtr,
          nptsPtr,
          pointsPtr,
          epochsPtr,
          vectorsPtr,
        ) => {
          writeSurfaceText(module, method, methodPtr);
          writeSurfaceText(module, target, targetPtr);
          writeSurfaceText(module, fixref, fixrefPtr);
          writeSurfaceText(module, abcorr, abcorrPtr);
          writeSurfaceText(module, corloc, corlocPtr);
          writeSurfaceText(module, observer, observerPtr);
          module.HEAPF64.set(ref, refPtr >>> 3);
          const rc = module._tspice_limbpt(
            methodPtr,
            targetPtr,
            et,
            fixrefPtr,
            abcorrPtr,
            corlocPtr,
            observerPtr,
            refPtr,
            rolstp,
            ncuts,
            schstp,
            soltol,
            maxn,
            nptsPtr,
            pointsPtr,
            epochsPtr,
            vectorsPtr,
            errPtr,
            2048,
          );
          if (rc !== 0) throwWasmSpiceError(module, errPtr, 2048, rc);
          const counts = module.HEAP32.subarray(
            nptsPtr >>> 2,
            (nptsPtr >>> 2) + ncuts,
          );
          const total = surfaceCutCount(counts, maxn);
          return {
            npts: Array.from(counts),
            points: surfaceVectors(
              module.HEAPF64.subarray(
                pointsPtr >>> 3,
                (pointsPtr >>> 3) + total * 3,
              ),
              total,
            ),
            epochs: Array.from(
              module.HEAPF64.subarray(
                epochsPtr >>> 3,
                (epochsPtr >>> 3) + total,
              ),
            ),
            tangts: surfaceVectors(
              module.HEAPF64.subarray(
                vectorsPtr >>> 3,
                (vectorsPtr >>> 3) + total * 3,
              ),
              total,
            ),
          };
        },
      );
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
      return withAllocs(
        module,
        [
          2048,
          surfaceTextBytes(method),
          surfaceTextBytes(ilusrc),
          surfaceTextBytes(target),
          surfaceTextBytes(fixref),
          surfaceTextBytes(abcorr),
          surfaceTextBytes(corloc),
          surfaceTextBytes(observer),
          24,
          sizes.counts * 4,
          sizes.rows * 24,
          sizes.rows * 8,
          sizes.rows * 24,
        ],
        (
          errPtr,
          methodPtr,
          ilusrcPtr,
          targetPtr,
          fixrefPtr,
          abcorrPtr,
          corlocPtr,
          observerPtr,
          refPtr,
          nptsPtr,
          pointsPtr,
          epochsPtr,
          vectorsPtr,
        ) => {
          writeSurfaceText(module, method, methodPtr);
          writeSurfaceText(module, ilusrc, ilusrcPtr);
          writeSurfaceText(module, target, targetPtr);
          writeSurfaceText(module, fixref, fixrefPtr);
          writeSurfaceText(module, abcorr, abcorrPtr);
          writeSurfaceText(module, corloc, corlocPtr);
          writeSurfaceText(module, observer, observerPtr);
          module.HEAPF64.set(ref, refPtr >>> 3);
          const rc = module._tspice_termpt(
            methodPtr,
            ilusrcPtr,
            targetPtr,
            et,
            fixrefPtr,
            abcorrPtr,
            corlocPtr,
            observerPtr,
            refPtr,
            rolstp,
            ncuts,
            schstp,
            soltol,
            maxn,
            nptsPtr,
            pointsPtr,
            epochsPtr,
            vectorsPtr,
            errPtr,
            2048,
          );
          if (rc !== 0) throwWasmSpiceError(module, errPtr, 2048, rc);
          const counts = module.HEAP32.subarray(
            nptsPtr >>> 2,
            (nptsPtr >>> 2) + ncuts,
          );
          const total = surfaceCutCount(counts, maxn);
          return {
            npts: Array.from(counts),
            points: surfaceVectors(
              module.HEAPF64.subarray(
                pointsPtr >>> 3,
                (pointsPtr >>> 3) + total * 3,
              ),
              total,
            ),
            epochs: Array.from(
              module.HEAPF64.subarray(
                epochsPtr >>> 3,
                (epochsPtr >>> 3) + total,
              ),
            ),
            trmvcs: surfaceVectors(
              module.HEAPF64.subarray(
                vectorsPtr >>> 3,
                (vectorsPtr >>> 3) + total * 3,
              ),
              total,
            ),
          };
        },
      );
    },
    subpnt: (
      method: string,
      target: string,
      et: number,
      fixref: string,
      abcorr: AbCorr | string,
      observer: string,
    ) => tspiceCallSubpnt(module, method, target, et, fixref, abcorr, observer),
    subslr: (
      method: string,
      target: string,
      et: number,
      fixref: string,
      abcorr: AbCorr | string,
      observer: string,
    ) => tspiceCallSubslr(module, method, target, et, fixref, abcorr, observer),
    sincpt: (
      method: string,
      target: string,
      et: number,
      fixref: string,
      abcorr: AbCorr | string,
      observer: string,
      dref: string,
      dvec: SpiceVector3,
    ) =>
      tspiceCallSincpt(
        module,
        method,
        target,
        et,
        fixref,
        abcorr,
        observer,
        dref,
        dvec,
      ),
    ilumin: (
      method: string,
      target: string,
      et: number,
      fixref: string,
      abcorr: AbCorr | string,
      observer: string,
      spoint: SpiceVector3,
    ) =>
      tspiceCallIlumin(
        module,
        method,
        target,
        et,
        fixref,
        abcorr,
        observer,
        spoint,
      ),
    illumg: (
      method: string,
      target: string,
      ilusrc: string,
      et: number,
      fixref: string,
      abcorr: AbCorr | string,
      observer: string,
      spoint: SpiceVector3,
    ) =>
      tspiceCallIllumg(
        module,
        method,
        target,
        ilusrc,
        et,
        fixref,
        abcorr,
        observer,
        spoint,
      ),
    illumf: (
      method: string,
      target: string,
      ilusrc: string,
      et: number,
      fixref: string,
      abcorr: AbCorr | string,
      observer: string,
      spoint: SpiceVector3,
    ) =>
      tspiceCallIllumf(
        module,
        method,
        target,
        ilusrc,
        et,
        fixref,
        abcorr,
        observer,
        spoint,
      ),
    occult: (
      targ1: string,
      shape1: string,
      frame1: string,
      targ2: string,
      shape2: string,
      frame2: string,
      abcorr: AbCorr | string,
      observer: string,
      et: number,
    ) =>
      tspiceCallOccult(
        module,
        targ1,
        shape1,
        frame1,
        targ2,
        shape2,
        frame2,
        abcorr,
        observer,
        et,
      ),
    cgv2el: (center, vec1, vec2) => {
      const centerCopy = copyPlaneVector(center, "cgv2el(center)", true);
      const vec1Copy = copyPlaneVector(vec1, "cgv2el(vec1)", true);
      const vec2Copy = copyPlaneVector(vec2, "cgv2el(vec2)", true);
      return withAllocs(
        module,
        [24, 24, 24, 72, WASM_ERR_MAX_BYTES],
        (centerPtr, vec1Ptr, vec2Ptr, ellipsePtr, errPtr) => {
          module.HEAPF64.set(centerCopy, centerPtr / 8);
          module.HEAPF64.set(vec1Copy, vec1Ptr / 8);
          module.HEAPF64.set(vec2Copy, vec2Ptr / 8);
          const status = module._tspice_cgv2el(
            centerPtr,
            vec1Ptr,
            vec2Ptr,
            ellipsePtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return readEllipseResult(module, ellipsePtr);
        },
      );
    },
    el2cgv: (ellipse) => {
      const ellipseCopy = packEllipse(ellipse, "el2cgv(ellipse)");
      return withAllocs(
        module,
        [72, 24, 24, 24, WASM_ERR_MAX_BYTES],
        (ellipsePtr, centerPtr, smajorPtr, sminorPtr, errPtr) => {
          module.HEAPF64.set(ellipseCopy, ellipsePtr / 8);
          const status = module._tspice_el2cgv(
            ellipsePtr,
            centerPtr,
            smajorPtr,
            sminorPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return {
            center: readPlaneResultVector(module, centerPtr),
            smajor: readPlaneResultVector(module, smajorPtr),
            sminor: readPlaneResultVector(module, sminorPtr),
          };
        },
      );
    },
    saelgv: (vec1, vec2) => {
      const vec1Copy = copyPlaneVector(vec1, "saelgv(vec1)", true);
      const vec2Copy = copyPlaneVector(vec2, "saelgv(vec2)", true);
      return withAllocs(
        module,
        [24, 24, 24, 24, WASM_ERR_MAX_BYTES],
        (vec1Ptr, vec2Ptr, smajorPtr, sminorPtr, errPtr) => {
          module.HEAPF64.set(vec1Copy, vec1Ptr / 8);
          module.HEAPF64.set(vec2Copy, vec2Ptr / 8);
          const status = module._tspice_saelgv(
            vec1Ptr,
            vec2Ptr,
            smajorPtr,
            sminorPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return {
            smajor: readPlaneResultVector(module, smajorPtr),
            sminor: readPlaneResultVector(module, sminorPtr),
          };
        },
      );
    },
    pjelpl: (ellipse, plane) => {
      const ellipseCopy = packEllipse(ellipse, "pjelpl(ellipse)");
      const planeCopy = copyPlaneComponents(plane, "pjelpl(plane)", true);
      return withAllocs(
        module,
        [72, 32, 72, WASM_ERR_MAX_BYTES],
        (ellipsePtr, planePtr, projectedPtr, errPtr) => {
          module.HEAPF64.set(ellipseCopy, ellipsePtr / 8);
          module.HEAPF64.set(planeCopy, planePtr / 8);
          const status = module._tspice_pjelpl(
            ellipsePtr,
            planePtr,
            projectedPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return readEllipseResult(module, projectedPtr);
        },
      );
    },
    inedpl: (a, b, c, plane) => {
      const aCopy = planeComponent(a, "inedpl(a)", true);
      const bCopy = planeComponent(b, "inedpl(b)", true);
      const cCopy = planeComponent(c, "inedpl(c)", true);
      const planeCopy = copyPlaneComponents(plane, "inedpl(plane)", true);
      return withAllocs(
        module,
        [32, 72, 4, WASM_ERR_MAX_BYTES],
        (planePtr, ellipsePtr, foundPtr, errPtr) => {
          module.HEAPF64.set(planeCopy, planePtr / 8);
          const status = module._tspice_inedpl(
            aCopy,
            bCopy,
            cCopy,
            planePtr,
            ellipsePtr,
            foundPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const found = module.HEAP32[foundPtr / 4];
          if (found === 0) return { found: false };
          if (found !== 1) throw new TypeError("Invalid INEDPL found flag");
          return {
            ellipse: readEllipseResult(module, ellipsePtr),
            found: true,
          };
        },
      );
    },
    inelpl: (ellipse, plane) => {
      const ellipseCopy = packEllipse(ellipse, "inelpl(ellipse)");
      const planeCopy = copyPlaneComponents(plane, "inelpl(plane)", true);
      return withAllocs(
        module,
        [72, 32, 4, 24, 24, WASM_ERR_MAX_BYTES],
        (ellipsePtr, planePtr, nxptsPtr, xpt1Ptr, xpt2Ptr, errPtr) => {
          module.HEAPF64.set(ellipseCopy, ellipsePtr / 8);
          module.HEAPF64.set(planeCopy, planePtr / 8);
          const status = module._tspice_inelpl(
            ellipsePtr,
            planePtr,
            nxptsPtr,
            xpt1Ptr,
            xpt2Ptr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const nxpts = ellipseIntersectionCount(module.HEAP32[nxptsPtr / 4]);
          if (nxpts === -1 || nxpts === 0) return { nxpts };
          return {
            nxpts,
            xpt1: readPlaneResultVector(module, xpt1Ptr),
            xpt2: readPlaneResultVector(module, xpt2Ptr),
          };
        },
      );
    },
    npelpt: (point, ellipse) => {
      const pointCopy = copyPlaneVector(point, "npelpt(point)", true);
      const ellipseCopy = packEllipse(ellipse, "npelpt(ellipse)");
      return withAllocs(
        module,
        [24, 72, 24, 8, WASM_ERR_MAX_BYTES],
        (pointPtr, ellipsePtr, pnearPtr, distPtr, errPtr) => {
          module.HEAPF64.set(pointCopy, pointPtr / 8);
          module.HEAPF64.set(ellipseCopy, ellipsePtr / 8);
          const status = module._tspice_npelpt(
            pointPtr,
            ellipsePtr,
            pnearPtr,
            distPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return {
            pnear: readPlaneResultVector(module, pnearPtr),
            dist: planeComponent(
              module.HEAPF64[distPtr / 8],
              "npelpt(dist)",
              false,
            ),
          };
        },
      );
    },
    nearpt: (position, a, b, c) => {
      const positionCopy = copyPlaneVector(position, "nearpt(position)", true);
      const aCopy = planeComponent(a, "nearpt(a)", true);
      const bCopy = planeComponent(b, "nearpt(b)", true);
      const cCopy = planeComponent(c, "nearpt(c)", true);
      return withAllocs(
        module,
        [24, 24, 8, WASM_ERR_MAX_BYTES],
        (positionPtr, npointPtr, altPtr, errPtr) => {
          module.HEAPF64.set(positionCopy, positionPtr / 8);
          const status = module._tspice_nearpt(
            positionPtr,
            aCopy,
            bCopy,
            cCopy,
            npointPtr,
            altPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return {
            npoint: readPlaneResultVector(module, npointPtr),
            alt: planeComponent(
              module.HEAPF64[altPtr / 8],
              "nearpt(alt)",
              false,
            ),
          };
        },
      );
    },
    npedln: (a, b, c, linept, linedr) => {
      const aCopy = planeComponent(a, "npedln(a)", true);
      const bCopy = planeComponent(b, "npedln(b)", true);
      const cCopy = planeComponent(c, "npedln(c)", true);
      const lineptCopy = copyPlaneVector(linept, "npedln(linept)", true);
      const linedrCopy = copyPlaneVector(linedr, "npedln(linedr)", true);
      return withAllocs(
        module,
        [24, 24, 24, 8, WASM_ERR_MAX_BYTES],
        (lineptPtr, linedrPtr, pnearPtr, distPtr, errPtr) => {
          module.HEAPF64.set(lineptCopy, lineptPtr / 8);
          module.HEAPF64.set(linedrCopy, linedrPtr / 8);
          const status = module._tspice_npedln(
            aCopy,
            bCopy,
            cCopy,
            lineptPtr,
            linedrPtr,
            pnearPtr,
            distPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return {
            pnear: readPlaneResultVector(module, pnearPtr),
            dist: planeComponent(
              module.HEAPF64[distPtr / 8],
              "npedln(dist)",
              false,
            ),
          };
        },
      );
    },
    edlimb: (a, b, c, viewpt) => {
      const aCopy = planeComponent(a, "edlimb(a)", true);
      const bCopy = planeComponent(b, "edlimb(b)", true);
      const cCopy = planeComponent(c, "edlimb(c)", true);
      const viewptCopy = copyPlaneVector(viewpt, "edlimb(viewpt)", true);
      return withAllocs(
        module,
        [24, 72, WASM_ERR_MAX_BYTES],
        (viewptPtr, limbPtr, errPtr) => {
          module.HEAPF64.set(viewptCopy, viewptPtr / 8);
          const status = module._tspice_edlimb(
            aCopy,
            bCopy,
            cCopy,
            viewptPtr,
            limbPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return readEllipseResult(module, limbPtr);
        },
      );
    },
    ednmpt: (a, b, c, normal) => {
      const aCopy = planeComponent(a, "ednmpt(a)", true);
      const bCopy = planeComponent(b, "ednmpt(b)", true);
      const cCopy = planeComponent(c, "ednmpt(c)", true);
      const normalCopy = copyPlaneVector(normal, "ednmpt(normal)", true);
      return withAllocs(
        module,
        [24, 24, WASM_ERR_MAX_BYTES],
        (normalPtr, pointPtr, errPtr) => {
          module.HEAPF64.set(normalCopy, normalPtr / 8);
          const status = module._tspice_ednmpt(
            aCopy,
            bCopy,
            cCopy,
            normalPtr,
            pointPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return readPlaneResultVector(module, pointPtr);
        },
      );
    },
    edpnt: (point, a, b, c) => {
      const pointCopy = copyPlaneVector(point, "edpnt(point)", true);
      const aCopy = planeComponent(a, "edpnt(a)", true);
      const bCopy = planeComponent(b, "edpnt(b)", true);
      const cCopy = planeComponent(c, "edpnt(c)", true);
      return withAllocs(
        module,
        [24, 24, WASM_ERR_MAX_BYTES],
        (pointPtr, surfacePtr, errPtr) => {
          module.HEAPF64.set(pointCopy, pointPtr / 8);
          const status = module._tspice_edpnt(
            pointPtr,
            aCopy,
            bCopy,
            cCopy,
            surfacePtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return readPlaneResultVector(module, surfacePtr);
        },
      );
    },
    surfnm: (a, b, c, point) => {
      const aCopy = planeComponent(a, "surfnm(a)", true);
      const bCopy = planeComponent(b, "surfnm(b)", true);
      const cCopy = planeComponent(c, "surfnm(c)", true);
      const pointCopy = copyPlaneVector(point, "surfnm(point)", true);
      return withAllocs(
        module,
        [24, 24, WASM_ERR_MAX_BYTES],
        (pointPtr, normalPtr, errPtr) => {
          module.HEAPF64.set(pointCopy, pointPtr / 8);
          const status = module._tspice_surfnm(
            aCopy,
            bCopy,
            cCopy,
            pointPtr,
            normalPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          return readPlaneResultVector(module, normalPtr);
        },
      );
    },
    surfpt: (position, direction, a, b, c) => {
      const positionCopy = copyPlaneVector(position, "surfpt(position)", true);
      const directionCopy = copyPlaneVector(
        direction,
        "surfpt(direction)",
        true,
      );
      const aCopy = planeComponent(a, "surfpt(a)", true);
      const bCopy = planeComponent(b, "surfpt(b)", true);
      const cCopy = planeComponent(c, "surfpt(c)", true);
      return withAllocs(
        module,
        [24, 24, 24, 4, WASM_ERR_MAX_BYTES],
        (positionPtr, directionPtr, pointPtr, foundPtr, errPtr) => {
          module.HEAPF64.set(positionCopy, positionPtr / 8);
          module.HEAPF64.set(directionCopy, directionPtr / 8);
          const status = module._tspice_surfpt(
            positionPtr,
            directionPtr,
            aCopy,
            bCopy,
            cCopy,
            pointPtr,
            foundPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (status !== 0)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, status);
          const found = module.HEAP32[foundPtr / 4];
          if (found === 0) return { found: false };
          if (found !== 1) throw new TypeError("Invalid SURFPT found flag");
          return {
            point: readPlaneResultVector(module, pointPtr),
            found: true,
          };
        },
      );
    },
    nvp2pl: (normal, point) => {
      const normalCopy = copyPlaneVector(normal, "nvp2pl(normal)", true);
      const pointCopy = copyPlaneVector(point, "nvp2pl(point)", true);
      return withAllocs(
        module,
        [24, 24, 32, WASM_ERR_MAX_BYTES],
        (normalPtr, pointPtr, resultPtr, errPtr) => {
          module.HEAPF64.set(normalCopy, normalPtr / 8);
          module.HEAPF64.set(pointCopy, pointPtr / 8);
          const code = module._tspice_nvp2pl(
            normalPtr,
            pointPtr,
            resultPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (code)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, code);
          return readPlaneResult(module, resultPtr);
        },
      );
    },
    pl2nvp: (plane) => {
      const planeCopy = copyPlaneComponents(plane, "pl2nvp(plane)", true);
      return withAllocs(
        module,
        [32, 24, 24, WASM_ERR_MAX_BYTES],
        (planePtr, normalPtr, pointPtr, errPtr) => {
          module.HEAPF64.set(planeCopy, planePtr / 8);
          const code = module._tspice_pl2nvp(
            planePtr,
            normalPtr,
            pointPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (code)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, code);
          return {
            normal: readPlaneResultVector(module, normalPtr),
            point: readPlaneResultVector(module, pointPtr),
          };
        },
      );
    },
    pl2psv: (plane) => {
      const planeCopy = copyPlaneComponents(plane, "pl2psv(plane)", true);
      return withAllocs(
        module,
        [32, 24, 24, 24, WASM_ERR_MAX_BYTES],
        (planePtr, pointPtr, span1Ptr, span2Ptr, errPtr) => {
          module.HEAPF64.set(planeCopy, planePtr / 8);
          const code = module._tspice_pl2psv(
            planePtr,
            pointPtr,
            span1Ptr,
            span2Ptr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (code)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, code);
          return {
            point: readPlaneResultVector(module, pointPtr),
            span1: readPlaneResultVector(module, span1Ptr),
            span2: readPlaneResultVector(module, span2Ptr),
          };
        },
      );
    },
    psv2pl: (point, span1, span2) => {
      const pointCopy = copyPlaneVector(point, "psv2pl(point)", true);
      const span1Copy = copyPlaneVector(span1, "psv2pl(span1)", true);
      const span2Copy = copyPlaneVector(span2, "psv2pl(span2)", true);
      return withAllocs(
        module,
        [24, 24, 24, 32, WASM_ERR_MAX_BYTES],
        (pointPtr, span1Ptr, span2Ptr, resultPtr, errPtr) => {
          module.HEAPF64.set(pointCopy, pointPtr / 8);
          module.HEAPF64.set(span1Copy, span1Ptr / 8);
          module.HEAPF64.set(span2Copy, span2Ptr / 8);
          const code = module._tspice_psv2pl(
            pointPtr,
            span1Ptr,
            span2Ptr,
            resultPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (code)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, code);
          return readPlaneResult(module, resultPtr);
        },
      );
    },
    inrypl: (vertex, dir, plane) => {
      const vertexCopy = copyPlaneVector(vertex, "inrypl(vertex)", true);
      const dirCopy = copyPlaneVector(dir, "inrypl(dir)", true);
      const planeCopy = copyPlaneComponents(plane, "inrypl(plane)", true);
      return withAllocs(
        module,
        [24, 24, 32, 4, 24, WASM_ERR_MAX_BYTES],
        (vertexPtr, dirPtr, planePtr, nxptsPtr, xptPtr, errPtr) => {
          module.HEAPF64.set(vertexCopy, vertexPtr / 8);
          module.HEAPF64.set(dirCopy, dirPtr / 8);
          module.HEAPF64.set(planeCopy, planePtr / 8);
          const code = module._tspice_inrypl(
            vertexPtr,
            dirPtr,
            planePtr,
            nxptsPtr,
            xptPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (code)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, code);
          return {
            nxpts: planeIntersectionCount(module.HEAP32[nxptsPtr / 4]),
            xpt: readPlaneResultVector(module, xptPtr),
          };
        },
      );
    },
    vprjp: (vin, plane) => {
      const vinCopy = copyPlaneVector(vin, "vprjp(vin)", true);
      const planeCopy = copyPlaneComponents(plane, "vprjp(plane)", true);
      return withAllocs(
        module,
        [24, 32, 24, WASM_ERR_MAX_BYTES],
        (vinPtr, planePtr, voutPtr, errPtr) => {
          module.HEAPF64.set(vinCopy, vinPtr / 8);
          module.HEAPF64.set(planeCopy, planePtr / 8);
          const code = module._tspice_vprjp(
            vinPtr,
            planePtr,
            voutPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (code)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, code);
          return readPlaneResultVector(module, voutPtr);
        },
      );
    },
    vprjpi: (vin, projpl, invpl) => {
      const vinCopy = copyPlaneVector(vin, "vprjpi(vin)", true);
      const projplCopy = copyPlaneComponents(projpl, "vprjpi(projpl)", true);
      const invplCopy = copyPlaneComponents(invpl, "vprjpi(invpl)", true);
      return withAllocs(
        module,
        [24, 32, 32, 24, 4, WASM_ERR_MAX_BYTES],
        (vinPtr, projplPtr, invplPtr, voutPtr, foundPtr, errPtr) => {
          module.HEAPF64.set(vinCopy, vinPtr / 8);
          module.HEAPF64.set(projplCopy, projplPtr / 8);
          module.HEAPF64.set(invplCopy, invplPtr / 8);
          const code = module._tspice_vprjpi(
            vinPtr,
            projplPtr,
            invplPtr,
            voutPtr,
            foundPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (code)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, code);
          const found = module.HEAP32[foundPtr / 4];
          if (found === 0) return { found: false };
          if (found !== 1) throw new TypeError("Invalid VPRJPI found result");
          return { vout: readPlaneResultVector(module, voutPtr), found: true };
        },
      );
    },
    nplnpt: (linpt, lindir, point) => {
      const linptCopy = copyPlaneVector(linpt, "nplnpt(linpt)", true);
      const lindirCopy = copyPlaneVector(lindir, "nplnpt(lindir)", true);
      const pointCopy = copyPlaneVector(point, "nplnpt(point)", true);
      return withAllocs(
        module,
        [24, 24, 24, 24, 8, WASM_ERR_MAX_BYTES],
        (linptPtr, lindirPtr, pointPtr, pnearPtr, distPtr, errPtr) => {
          module.HEAPF64.set(linptCopy, linptPtr / 8);
          module.HEAPF64.set(lindirCopy, lindirPtr / 8);
          module.HEAPF64.set(pointCopy, pointPtr / 8);
          const code = module._tspice_nplnpt(
            linptPtr,
            lindirPtr,
            pointPtr,
            pnearPtr,
            distPtr,
            errPtr,
            WASM_ERR_MAX_BYTES,
          );
          if (code)
            throwWasmSpiceError(module, errPtr, WASM_ERR_MAX_BYTES, code);
          return {
            pnear: readPlaneResultVector(module, pnearPtr),
            dist: planeComponent(
              module.HEAPF64[distPtr / 8],
              "nplnpt(dist)",
              false,
            ),
          };
        },
      );
    },
    nvc2pl: (normal: SpiceVector3, konst: number) => {
      assertFiniteNumberArrayFixed(normal, 3, "nvc2pl(): normal");
      if (!Number.isFinite(konst)) {
        throw new RangeError("nvc2pl(): konst must be a finite number");
      }
      const out = tspiceCallNvc2pl(module, normal, konst);
      assertFiniteNumberArrayFixed(out, 4, "nvc2pl(): result");
      return out;
    },

    pl2nvc: (plane: SpicePlane) => {
      assertFiniteNumberArrayFixed(plane, 4, "pl2nvc(): plane");
      const out = tspiceCallPl2nvc(module, plane);
      assertFiniteNumberArrayFixed(out.normal, 3, "pl2nvc(): normal");
      if (!Number.isFinite(out.konst)) {
        throw new RangeError("pl2nvc(): konst must be a finite number");
      }
      return out;
    },
  };
}
