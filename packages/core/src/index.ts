export {
  poolLineTable,
  poolTypeChar,
  poolSourceBytes,
} from "./spice-runtime/domains/pool-inputs.js";

export {
  dasCommentTable,
  dasCommentPageBytes,
  dasCommentPage,
  copyDasBytes,
  copyDasValues,
  dasReadCount,
  dasFileTarget,
  copyDlaDescriptor,
  dasText,
  decodeDasSummary,
  decodeDasAddresses,
  decodeDasFileRecord,
} from "./spice-runtime/domains/das-files.js";
export {
  ekEntryColumn,
  packEkEntry,
  unpackEkEntry,
  checkEkRecordIndex,
  packEkRecordSchema,
} from "./spice-runtime/domains/ek-records.js";
/** Error thrown when an internal invariant is violated (should never happen in correct usage). */
export class InvariantError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvariantError";
  }
}

/**
 * Assert that a condition is truthy.
 *
 * Throws {@link InvariantError} when the assertion fails.
 */
export function invariant(
  condition: unknown,
  message = "Invariant violation",
): asserts condition {
  if (!condition) {
    throw new InvariantError(message);
  }
}

/**
 * Exhaustiveness helper for `switch` statements.
 *
 * Throws an error if called.
 */
export function assertNever(value: never, message = "Unexpected value"): never {
  throw new Error(`${message}: ${String(value)}`);
}

/**
 * Normalize a *virtual* kernel identifier so the same `path` works across backends
 * (Node temp-file staging vs WASM `/kernels/...` FS).
 *
 * This is intentionally stricter than general filesystem normalization:
 * - `..` is rejected
 * - leading slashes and `kernels/` prefixes are stripped
 * - repeated slashes and `.` segments are collapsed
 */
export function normalizeVirtualKernelPath(input: string): string {
  // NOTE: Avoid `String.prototype.replaceAll` for compatibility with older
  // JS runtimes / conservative build targets.
  const raw = input.replace(/\\/g, "/").trim();
  if (!raw) {
    throw new Error("Kernel path must be non-empty");
  }

  // Strip leading slashes so `/kernels/foo.tls` behaves like `kernels/foo.tls`.
  let rel = raw.replace(/^\/+/, "");

  // Strip leading `./` segments.
  while (rel.startsWith("./")) {
    rel = rel.slice(2);
  }

  // Strip a leading `kernels/` directory to keep user input flexible.
  // Treat a bare `kernels` segment as equivalent to `kernels/`.
  if (rel === "kernels") {
    rel = "";
  }
  while (rel.startsWith("kernels/")) {
    rel = rel.replace(/^kernels\/+/, "");
  }

  const segments = rel.split("/");
  const out: string[] = [];
  for (const seg of segments) {
    if (!seg || seg === ".") {
      continue;
    }
    if (seg === "..") {
      throw new Error(`Invalid kernel path (.. not allowed): ${input}`);
    }
    out.push(seg);
  }

  if (out.length === 0) {
    throw new Error(`Invalid kernel path: ${input}`);
  }

  return out.join("/");
}

export type { BrandMat3Options } from "./spice-runtime/shared/mat3.js";
export {
  assertMat3ArrayLike9,
  isMat3ArrayLike9,
  brandMat3ColMajor,
  brandMat3RowMajorResult,
  brandMat3RowMajor,
  isBrandedMat3ColMajor,
  isBrandedMat3RowMajor,
} from "./spice-runtime/shared/mat3.js";

export type { BrandVecOptions } from "./spice-runtime/shared/vec.js";
export {
  assertVec3ArrayLike3,
  assertVec6ArrayLike6,
  isVec3ArrayLike3,
  isVec6ArrayLike6,
  brandVec3,
  brandVec6,
  isBrandedVec3,
  isBrandedVec6,
} from "./spice-runtime/shared/vec.js";

export type { BrandMat6Options } from "./spice-runtime/shared/mat6.js";
export {
  assertMat6ArrayLike36,
  isMat6ArrayLike36,
  brandMat6RowMajor,
  isBrandedMat6RowMajor,
} from "./spice-runtime/shared/mat6.js";

export {
  createSpkReaders,
  releaseSpkLoads,
  spkSegmentBytes,
  spkInputText,
  spkStateComponents,
  copySpkPackedDescriptor,
  copySpkPackedDescriptorWords,
  hasSpkPackedDescriptorStorage,
} from "./spice-runtime/shared/spk-descriptor.js";

export {
  decodeEkColumn,
  decodeEkSummary,
  decodeEkSelect,
  ekMetadataLayout,
  ekMetadataText,
  ekMetadataOrdinal,
  type EkMetadataBuffers,
} from "./spice-runtime/domains/ek-metadata.js";
export {
  releaseTextReaders,
  textBytes,
  textWidth,
  readTextResult,
  packCommandArgs,
  verifyCommandArgs,
} from "./spice-runtime/domains/text-command.js";
export type { AssertSpiceInt32Options } from "./spice-runtime/shared/spice-int.js";
export {
  SPICE_INT32_MIN,
  SPICE_INT32_MAX,
  assertSpiceInt32,
  assertSpiceInt32NonNegative,
} from "./spice-runtime/shared/spice-int.js";

export { SpiceBackendContractError } from "./spice-runtime/shared/errors.js";
export type {
  Found,
  KernelData,
  KernelKind,
  KernelKindInput,
  Mat3ColMajor,
  Mat3RowMajor,
  Mat6RowMajor,
  SpiceHandle,
  SpiceHandleEntry,
  SpiceHandleKind,
  SpiceHandleRegistry,
  Vec3,
  Vec6,
} from "./spice-runtime/shared/types.js";
export {
  copyPckCoefficients,
  requirePckString,
} from "./spice-runtime/shared/pck.js";
export {
  packCkWriterData,
  checkCkWriter,
} from "./spice-runtime/shared/ck-writers.js";
export { createSpiceHandleRegistry } from "./spice-runtime/shared/spice-handles.js";

export { policyArguments } from "./spice-runtime/domains/error-policy.js";
export type { GetmsgWhich } from "./spice-runtime/domains/error.js";
export {
  GETMSG_WHICH_VALUES,
  isGetmsgWhich,
  assertGetmsgWhich,
} from "./spice-runtime/domains/error.js";

export {
  snapshotSearchRows,
  spiceStringByteLength,
  spiceAsciiChar,
  spiceTokenTable,
  spiceStringOutputCapacity,
} from "./spice-runtime/domains/string-bytes.js";

export { normalizeBodItem } from "./spice-runtime/domains/ids-names-normalize.js";

export {
  kxtrctJs,
  normalizeKindInput,
  nativeKindQueryOrNull,
  matchesKernelKind,
} from "./spice-runtime/domains/kernels-utils.js";

export { issueOpaqueSpiceHandle } from "./spice-runtime/shared/opaque-handles.js";

export {
  spiceStorageLength,
  copySpiceStorage,
  assertSpiceStorageFits,
} from "./spice-runtime/shared/array-storage.js";

export {
  matrixDimension,
  matrixElementCount,
  checkMatrixProductRows,
  checkMatrixInputLength,
} from "./spice-runtime/domains/general-matrices.js";

export {
  frameOperand,
  frameVectorResult,
  frameStateResult,
  frameMatrixResult,
} from "./spice-runtime/domains/frame-algebra.js";

export {
  searchOrderInput,
  sortedNumericInputs,
  sortedCharacterInputs,
  sortedBoundResult,
} from "./spice-runtime/domains/sorted-bounds.js";

export {
  assertWindowScalar,
  windowSideByte,
  windowOperatorBytes,
  windowSummaryIndex,
} from "./spice-runtime/domains/window-algebra.js";

export {
  orderDoubles,
  orderIntegers,
  orderLogicals,
  orderPermutation,
  orderRows,
  readOrderRows,
} from "./spice-runtime/domains/array-order.js";

export {
  checkTimeText,
  checkTimeNumber,
  checkTimeYearWindow,
  timeOutputCapacity,
} from "./spice-runtime/domains/time-inputs.js";

export {
  dafCommentTable,
  dafCommentPageBytes,
  dafCommentPage,
  dafReplacementBytes,
  dafComponentLayout,
  dafComponents,
  dafBytes,
  dafRecordBytes,
  dafAddressWords,
  dafFileNameCapacity,
  DAF_MAX_SUMMARY_BYTES,
  dafPathByteLength,
  dafSummaryFormat,
} from "./spice-runtime/shared/daf.js";

export {
  ckType2Record,
  ckType3Record,
  ckStateResult,
} from "./spice-runtime/shared/ck-records.js";

export { copyOrbitalTuple } from "./spice-runtime/domains/orbital-elements.js";

export { copyTleLines, copyTleTuple } from "./spice-runtime/domains/tle.js";

export {
  copySpkChebyshevData,
  validateSpkWriterFields,
} from "./spice-runtime/domains/spk-chebyshev.js";

export { validateSpkWriterFields as validateSpkChebyshevFields } from "./spice-runtime/domains/spk-chebyshev.js";

export { snapshotSpkInterpolation } from "./spice-runtime/domains/spk-interpolation.js";
export {
  packSpk05,
  packSpk10,
  packSpk15,
  packSpk17,
} from "./spice-runtime/domains/spk-analytic.js";

export { copySpk14Packets } from "./spice-runtime/domains/spk-streaming.js";

export {
  validateCorrectionString,
  copyCorrectionInput,
  decodeCorrectionResult,
} from "./spice-runtime/domains/spk-corrections.js";

export {
  ellipseIntersectionCount,
  packEllipse,
  unpackEllipse,
  copyPlaneComponents,
  copyPlaneVector,
  planeComponent,
  planeIntersectionCount,
} from "./spice-runtime/domains/plane-geometry.js";

export {
  snapshotPlateInput,
  readPlateResult,
} from "./spice-runtime/domains/plate-math.js";

export {
  finiteGeometryVector,
  fovRayDirection,
  fovWorkspace,
} from "./spice-runtime/domains/field-of-view.js";

export { surfaceVector } from "./spice-runtime/domains/surface-derivatives.js";

export {
  legacySurfaceInput,
  legacySurfaceVector,
  edtermStorage,
} from "./spice-runtime/domains/legacy-surface.js";

export {
  snapshotDskDataDescriptor,
  dskPageStorage,
  dskDataRows,
} from "./spice-runtime/domains/dsk-data.js";

export {
  legacyPlateRows,
  maxLegacyPlateRows,
  surfaceGrid,
  surfaceCutLimits,
  surfaceVectors,
  surfaceCutCount,
} from "./spice-runtime/domains/surface-grid.js";
export {
  dskRay,
  dskRayBatch,
  surfaceTextBytes,
  dskRaySelection,
  dskPoint,
  dskRaySource,
} from "./spice-runtime/domains/dsk-rays.js";

export { bindConfiguredGfControl } from "./spice-runtime/domains/configured-gf.js";
export type {
  GfControl,
  GfControlEvent,
} from "./spice-runtime/domains/configured-gf.js";
