import type {
  AbCorr,
  DlaDescriptor,
  Found,
  IllumfResult,
  IllumgResult,
  IluminResult,
  KernelData,
  KernelInfo,
  KernelKind,
  KernelKindInput,
  KernelSource,
  VirtualOutput,
  KernelPoolVarType,
  Pl2nvcResult,
  SpiceBackend,
  FileIoKitApi,
  SpiceKitBackend,
  SpiceRawBackend,
  SpiceHandle,
  SpiceIntCell,
  SpiceWindow,
  Mat3RowMajor,
  SpiceMatrix6x6,
  SpicePlane,
  SpiceStateVector,
  SpiceVector3,
  SpkposResult,
  SpkezrResult,
  SubPointResult,
  TimeKitApi,
} from "@rybosome/tspice-backend-contract";
import {
  assertGetmsgWhich,
  assertSpiceInt32,
  brandMat3RowMajor,
  brandMat3RowMajorResult,
  kxtrctJs,
  matchesKernelKind,
  normalizeBodItem,
  normalizeKindInput,
} from "@rybosome/tspice-core";

/**
 * A deterministic, pure-TS "toy" backend.
 *
 * This backend exists for:
 * - tests
 * - demos (e.g. viewer smoke tests)
 * - environments where native + WASM backends are unavailable
 *
 * It is intentionally **not** a physically-accurate ephemeris.
 *
 * Time conversion notes:
 * - `str2et` supports ISO-8601 / RFC3339-style UTC timestamps only.
 * - Leap seconds are ignored.
 * - The J2000 epoch is treated as `2000-01-01T12:00:00Z`.
 */

const TWO_PI = Math.PI * 2;

export const FAKE_SPICE_VERSION = "tspice-fake-backend@0.0.0";

export type FakeBackendOptions = {
  /**
   * How to handle `furnsh()` calls with unrecognized kernel filename extensions.
   *
   * - `"throw"` (default): throw a RangeError
   * - `"assume-text"`: treat unknown extensions as a TEXT kernel
   *
   * Note: with `"assume-text"`, TEXT subtype queries (`"LSK"`, `"FK"`, `"IK"`, `"SCLK"`) depend on
   * the `file` identifier having a recognizable extension. If subtype queries matter for a test/demo,
   * prefer naming virtual ids with `.tls/.tf/.ti/.tsc` (or keep the default `"throw"`).
   */
  unknownExtension?: "throw" | "assume-text";
};

const J2000_UTC_MS = Date.parse("2000-01-01T12:00:00.000Z");

const BODY_IDS = {
  SUN: 10,
  EARTH: 399,
  MOON: 301,
} as const;

type SupportedBodyName = keyof typeof BODY_IDS;

type BodyMeta = {
  id: number;
  name: SupportedBodyName;
  meanRadiusKm: number;
};

const BODY_META: readonly BodyMeta[] = [
  { id: BODY_IDS.SUN, name: "SUN", meanRadiusKm: 695_700 },
  { id: BODY_IDS.EARTH, name: "EARTH", meanRadiusKm: 6_371 },
  { id: BODY_IDS.MOON, name: "MOON", meanRadiusKm: 1_737.4 },
];

const ID_TO_BODY = new Map<number, BodyMeta>(BODY_META.map((b) => [b.id, b]));
const NAME_TO_ID = new Map<string, number>(
  BODY_META.flatMap((b) => [
    [b.name, b.id],
    [b.name.toLowerCase(), b.id],
  ]),
);

const FRAME_CODES = {
  J2000: 1,
  IAU_EARTH: 10013,
  IAU_MOON: 10020,
} as const;

type SupportedFrameName = keyof typeof FRAME_CODES;

const FRAME_NAME_TO_CODE = new Map<string, number>([
  ["J2000", FRAME_CODES.J2000],
  ["j2000", FRAME_CODES.J2000],
  ["IAU_EARTH", FRAME_CODES.IAU_EARTH],
  ["iau_earth", FRAME_CODES.IAU_EARTH],
  ["IAU_MOON", FRAME_CODES.IAU_MOON],
  ["iau_moon", FRAME_CODES.IAU_MOON],
]);

const FRAME_CODE_TO_NAME = new Map<number, SupportedFrameName>([
  [FRAME_CODES.J2000, "J2000"],
  [FRAME_CODES.IAU_EARTH, "IAU_EARTH"],
  [FRAME_CODES.IAU_MOON, "IAU_MOON"],
]);

/**
 * Frame spin rates (rad/s) relative to J2000.
 *
 * Used for deterministic `pxform`/`sxform`. These are not intended to be
 * authoritative values.
 */
const FRAME_SPIN_RATE_RAD_PER_SEC: Record<SupportedFrameName, number> = {
  J2000: 0,
  // Approx sidereal rotation (deterministic constant).
  IAU_EARTH: TWO_PI / 86164.0905,
  // Approx synchronous rotation with orbital period (deterministic constant).
  IAU_MOON: TWO_PI / (27.321661 * 24 * 60 * 60),
};

function normalizeName(name: string): string {
  return name.trim();
}

// Toy general-vector helpers for facade tests, not CSPICE numerical oracles.
function fakeGeneralNorm(v: readonly number[]): number {
  return Math.sqrt(v.reduce((sum, value) => sum + value * value, 0));
}

function fakeGeneralDimensions(
  a: readonly number[],
  b: readonly number[],
): void {
  if (a.length !== b.length)
    throw new RangeError("General vectors must have equal lengths");
}

function parseBodyRef(ref: string): number {
  const trimmed = normalizeName(ref);

  // Accept numeric IDs as strings.
  if (/^-?\d+$/.test(trimmed)) {
    return Number(trimmed);
  }

  const id = NAME_TO_ID.get(trimmed) ?? NAME_TO_ID.get(trimmed.toLowerCase());
  if (id === undefined) {
    throw new Error(`Fake backend: unsupported body: ${JSON.stringify(ref)}`);
  }
  return id;
}

function parseFrameName(ref: string): SupportedFrameName {
  const trimmed = normalizeName(ref);
  const code =
    FRAME_NAME_TO_CODE.get(trimmed) ??
    FRAME_NAME_TO_CODE.get(trimmed.toLowerCase());
  const name = code === undefined ? undefined : FRAME_CODE_TO_NAME.get(code);
  if (!name) {
    throw new Error(`Fake backend: unsupported frame: ${JSON.stringify(ref)}`);
  }
  return name;
}

function getBodyRadiusKm(bodyId: number): number {
  return ID_TO_BODY.get(bodyId)?.meanRadiusKm ?? 1;
}

function vadd(a: SpiceVector3, b: SpiceVector3): SpiceVector3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function vsub(a: SpiceVector3, b: SpiceVector3): SpiceVector3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function vscale(s: number, v: SpiceVector3): SpiceVector3 {
  return [s * v[0], s * v[1], s * v[2]];
}

function vdot(a: SpiceVector3, b: SpiceVector3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vcrss(a: SpiceVector3, b: SpiceVector3): SpiceVector3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function vnorm(v: SpiceVector3): number {
  return Math.sqrt(vdot(v, v));
}

function vhat(v: SpiceVector3): SpiceVector3 {
  const n = vnorm(v);
  if (n === 0) return [0, 0, 0];
  return vscale(1 / n, v);
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x));
}

// Toy state-derivative helpers for facade tests, not CSPICE numerical oracles.
function fakeStateCross(
  a: Readonly<SpiceStateVector>,
  b: Readonly<SpiceStateVector>,
): SpiceStateVector {
  const p1: SpiceVector3 = [a[0], a[1], a[2]];
  const p2: SpiceVector3 = [b[0], b[1], b[2]];
  const v1: SpiceVector3 = [a[3], a[4], a[5]];
  const v2: SpiceVector3 = [b[3], b[4], b[5]];
  return [...vcrss(p1, p2), ...vadd(vcrss(v1, p2), vcrss(p1, v2))];
}

function fakeStateUnit(state: Readonly<SpiceStateVector>): SpiceStateVector {
  const position: SpiceVector3 = [state[0], state[1], state[2]];
  const velocity: SpiceVector3 = [state[3], state[4], state[5]];
  const norm = vnorm(position);
  if (norm === 0) return [0, 0, 0, ...velocity];
  const unit = vscale(1 / norm, position);
  const derivative = vscale(
    1 / norm,
    vsub(velocity, vscale(vdot(unit, velocity), unit)),
  );
  return [...unit, ...derivative];
}

function fakeScaledState(state: Readonly<SpiceStateVector>): SpiceStateVector {
  const largest = Math.max(
    Math.abs(state[0]),
    Math.abs(state[1]),
    Math.abs(state[2]),
  );
  const scale = largest === 0 ? 1 : 1 / largest;
  return [
    state[0] * scale,
    state[1] * scale,
    state[2] * scale,
    state[3] * scale,
    state[4] * scale,
    state[5] * scale,
  ];
}

function angleBetween(a: SpiceVector3, b: SpiceVector3): number {
  const na = vnorm(a);
  const nb = vnorm(b);
  if (na === 0 || nb === 0) return 0;
  const c = clamp(vdot(a, b) / (na * nb), -1, 1);
  return Math.acos(c);
}

function ellipsoidSurfaceNormal(
  spoint: SpiceVector3,
  radii: SpiceVector3,
): SpiceVector3 {
  const [x, y, z] = spoint;
  const [a, b, c] = radii;

  // Gradient of x^2/a^2 + y^2/b^2 + z^2/c^2 = 1 is [x/a^2, y/b^2, z/c^2]
  if (
    !Number.isFinite(a) ||
    !Number.isFinite(b) ||
    !Number.isFinite(c) ||
    a === 0 ||
    b === 0 ||
    c === 0
  ) {
    // If we don't have radii, fall back to the sphere assumption.
    return vhat(spoint);
  }

  return vhat([x / (a * a), y / (b * b), z / (c * c)]);
}

function canonicalizeZero(n: number): number {
  return Object.is(n, -0) ? 0 : n;
}

function rotZRowMajor(theta: number): Mat3RowMajor {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return brandMat3RowMajor(
    [
      canonicalizeZero(c),
      canonicalizeZero(-s),
      0,
      canonicalizeZero(s),
      canonicalizeZero(c),
      0,
      0,
      0,
      1,
    ] as const,
    { label: "fake.rotZRowMajor" },
  );
}

function drotZRowMajor(theta: number, w: number): Mat3RowMajor {
  // d/dt rotZ(theta) = w * d/dtheta rotZ(theta)
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return brandMat3RowMajor(
    [
      canonicalizeZero(-w * s),
      canonicalizeZero(-w * c),
      0,
      canonicalizeZero(w * c),
      canonicalizeZero(-w * s),
      0,
      0,
      0,
      0,
    ] as const,
    { label: "fake.drotZRowMajor" },
  );
}

function fakeMatrixDet(m: Mat3RowMajor): number {
  return (
    m[0] * (m[4] * m[8] - m[5] * m[7]) -
    m[1] * (m[3] * m[8] - m[5] * m[6]) +
    m[2] * (m[3] * m[7] - m[4] * m[6])
  );
}

function fakeMatrixTranspose(m: Mat3RowMajor): Mat3RowMajor {
  return brandMat3RowMajorResult([
    m[0],
    m[3],
    m[6],
    m[1],
    m[4],
    m[7],
    m[2],
    m[5],
    m[8],
  ]);
}

function mmul3(a: Mat3RowMajor, b: Mat3RowMajor): Mat3RowMajor {
  // Row-major 3x3 multiply: out = a*b
  const out: number[] = new Array(9).fill(0);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      let sum = 0;
      for (let k = 0; k < 3; k++) {
        sum += a[r * 3 + k]! * b[k * 3 + c]!;
      }
      out[r * 3 + c] = sum;
    }
  }
  // Return a real tuple (and brand) instead of exposing a mutable `number[]`.
  return brandMat3RowMajor(
    [
      out[0]!,
      out[1]!,
      out[2]!,
      out[3]!,
      out[4]!,
      out[5]!,
      out[6]!,
      out[7]!,
      out[8]!,
    ] as const,
    {
      label: "fake.mmul3",
    },
  );
}

function rotateRowMajor(angle: number, axis: number): Mat3RowMajor {
  // CSPICE reduces `iaxis` mod 3 (treating 0 as 3). Mirror that for parity.
  if (!Number.isFinite(axis) || !Number.isInteger(axis)) {
    throw new Error(
      `Fake backend: rotate(): invalid axis: ${axis} (expected a finite integer)`,
    );
  }
  const iaxis = axis;
  const reduced = ((iaxis % 3) + 3) % 3;
  const spiceAxis = (reduced === 0 ? 3 : reduced) as 1 | 2 | 3;

  const c = Math.cos(angle);
  const s = Math.sin(angle);

  switch (spiceAxis) {
    case 1:
      return brandMat3RowMajor(
        [
          1,
          0,
          0,
          0,
          canonicalizeZero(c),
          canonicalizeZero(-s),
          0,
          canonicalizeZero(s),
          canonicalizeZero(c),
        ] as const,
        { label: "fake.rotate" },
      );
    case 2:
      return brandMat3RowMajor(
        [
          canonicalizeZero(c),
          0,
          canonicalizeZero(s),
          0,
          1,
          0,
          canonicalizeZero(-s),
          0,
          canonicalizeZero(c),
        ] as const,
        { label: "fake.rotate" },
      );
    case 3:
      return brandMat3RowMajor(
        [
          canonicalizeZero(c),
          canonicalizeZero(-s),
          0,
          canonicalizeZero(s),
          canonicalizeZero(c),
          0,
          0,
          0,
          1,
        ] as const,
        { label: "fake.rotate" },
      );
    default: {
      const _exhaustive: never = spiceAxis;
      throw new Error(
        `Fake backend: rotate(): unreachable axis: ${String(_exhaustive)}`,
      );
    }
  }
}

function axisAngleToRotationRowMajor(
  axis: SpiceVector3,
  angle: number,
): Mat3RowMajor {
  const u = vhat(axis);
  const ux = u[0];
  const uy = u[1];
  const uz = u[2];

  // Parity with CSPICE axisar_c: if axis is zero, return identity rotation.
  if (ux === 0 && uy === 0 && uz === 0) {
    return brandMat3RowMajor([1, 0, 0, 0, 1, 0, 0, 0, 1] as const, {
      label: "fake.axisar",
    });
  }

  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const t = 1 - c;

  return brandMat3RowMajor(
    [
      canonicalizeZero(t * ux * ux + c),
      canonicalizeZero(t * ux * uy - s * uz),
      canonicalizeZero(t * ux * uz + s * uy),

      canonicalizeZero(t * ux * uy + s * uz),
      canonicalizeZero(t * uy * uy + c),
      canonicalizeZero(t * uy * uz - s * ux),

      canonicalizeZero(t * ux * uz - s * uy),
      canonicalizeZero(t * uy * uz + s * ux),
      canonicalizeZero(t * uz * uz + c),
    ] as const,
    { label: "fake.axisar" },
  );
}

function georec(
  lon: number,
  lat: number,
  alt: number,
  re: number,
  f: number,
): SpiceVector3 {
  // Match CSPICE validation semantics where feasible.
  if (!Number.isFinite(re) || re <= 0) {
    throw new Error(`Fake backend: georec(): invalid re: ${re} (expected > 0)`);
  }
  if (!Number.isFinite(f) || f >= 1) {
    throw new Error(`Fake backend: georec(): invalid f: ${f} (expected < 1)`);
  }

  // Standard geodetic-to-rectangular conversion.
  const rp = re * (1 - f);
  const e2 = 1 - (rp * rp) / (re * re);

  const slat = Math.sin(lat);
  const clat = Math.cos(lat);
  const slon = Math.sin(lon);
  const clon = Math.cos(lon);

  const n = re / Math.sqrt(1 - e2 * slat * slat);

  const x = (n + alt) * clat * clon;
  const y = (n + alt) * clat * slon;
  const z = (n * (1 - e2) + alt) * slat;

  return [x, y, z];
}

function recgeo(
  rect: SpiceVector3,
  re: number,
  f: number,
): { lon: number; lat: number; alt: number } {
  // Match CSPICE validation semantics where feasible.
  if (!Number.isFinite(re) || re <= 0) {
    throw new Error(`Fake backend: recgeo(): invalid re: ${re} (expected > 0)`);
  }
  if (!Number.isFinite(f) || f >= 1) {
    throw new Error(`Fake backend: recgeo(): invalid f: ${f} (expected < 1)`);
  }

  // Bowring's method (non-iterative) for rectangular to geodetic.
  const x = rect[0];
  const y = rect[1];
  const z = rect[2];

  const rp = re * (1 - f);
  const e2 = 1 - (rp * rp) / (re * re);
  const ep2 = (re * re - rp * rp) / (rp * rp);

  const lon = Math.atan2(y, x);
  const p = Math.sqrt(x * x + y * y);

  // Handle poles / near-pole numerical stability.
  // Avoid the general-case `alt = p / cos(lat) - n` path when `p` is tiny.
  // (Near-pole cases are extremely sensitive as `cos(lat) -> 0`.)
  const poleTol = 1e-14 * re;
  if (p <= poleTol) {
    const poleLon = 0;
    const poleLat = z >= 0 ? Math.PI / 2 : -Math.PI / 2;
    const poleAlt = Math.abs(z) - rp;
    return { lon: poleLon, lat: poleLat, alt: poleAlt };
  }

  const theta = Math.atan2(z * re, p * rp);
  const st = Math.sin(theta);
  const ct = Math.cos(theta);

  const lat = Math.atan2(
    z + ep2 * rp * st * st * st,
    p - e2 * re * ct * ct * ct,
  );

  const slat = Math.sin(lat);
  const n = re / Math.sqrt(1 - e2 * slat * slat);
  const alt = p / Math.cos(lat) - n;

  return { lon, lat, alt };
}

function mtx3(m: Mat3RowMajor): Mat3RowMajor {
  return brandMat3RowMajor(
    [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]] as const,
    { label: "fake.mtx3" },
  );
}

function mxv(m: Mat3RowMajor, v: SpiceVector3): SpiceVector3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

function mtxv(m: Mat3RowMajor, v: SpiceVector3): SpiceVector3 {
  // (m^T) * v
  return mxv(mtx3(m), v);
}

function sxformRowMajor(
  from: SupportedFrameName,
  to: SupportedFrameName,
  et: number,
): SpiceMatrix6x6 {
  const wFrom = FRAME_SPIN_RATE_RAD_PER_SEC[from];
  const wTo = FRAME_SPIN_RATE_RAD_PER_SEC[to];
  const wDelta = wFrom - wTo;

  const theta = wDelta * et;
  const r = rotZRowMajor(theta);
  const dr = drotZRowMajor(theta, wDelta);

  // [ R 0 ; dR R ]
  return [
    // row 0
    r[0],
    r[1],
    r[2],
    0,
    0,
    0,
    // row 1
    r[3],
    r[4],
    r[5],
    0,
    0,
    0,
    // row 2
    r[6],
    r[7],
    r[8],
    0,
    0,
    0,

    // row 3
    dr[0],
    dr[1],
    dr[2],
    r[0],
    r[1],
    r[2],
    // row 4
    dr[3],
    dr[4],
    dr[5],
    r[3],
    r[4],
    r[5],
    // row 5
    dr[6],
    dr[7],
    dr[8],
    r[6],
    r[7],
    r[8],
  ];
}

function mxv6(m: SpiceMatrix6x6, v: SpiceStateVector): SpiceStateVector {
  const out: number[] = new Array(6).fill(0);
  for (let r = 0; r < 6; r++) {
    let sum = 0;
    for (let c = 0; c < 6; c++) {
      sum += m[r * 6 + c]! * v[c]!;
    }
    out[r] = sum;
  }
  return out as SpiceStateVector;
}

/**
 * Deterministic toy ephemerides in J2000.
 */
function getAbsoluteStateInJ2000(
  bodyId: number,
  et: number,
): { posKm: SpiceVector3; velKmPerSec: SpiceVector3 } {
  switch (bodyId) {
    case BODY_IDS.SUN:
      return { posKm: [0, 0, 0], velKmPerSec: [0, 0, 0] };

    case BODY_IDS.EARTH: {
      const rKm = 149_597_870.7; // 1 AU
      const periodSec = 365.25 * 24 * 60 * 60;
      const w = TWO_PI / periodSec;
      const t = w * et;

      const c = Math.cos(t);
      const s = Math.sin(t);

      const x = rKm * c;
      const y = rKm * s;
      const vx = -rKm * w * s;
      const vy = rKm * w * c;

      return { posKm: [x, y, 0], velKmPerSec: [vx, vy, 0] };
    }

    case BODY_IDS.MOON: {
      const earth = getAbsoluteStateInJ2000(BODY_IDS.EARTH, et);

      const rKm = 384_400;
      const periodSec = 27.321661 * 24 * 60 * 60;
      const w = TWO_PI / periodSec;
      const t = w * et;

      const c = Math.cos(t);
      const s = Math.sin(t);

      const xRel = rKm * c;
      const yRel = rKm * s;
      const vxRel = -rKm * w * s;
      const vyRel = rKm * w * c;

      return {
        posKm: [earth.posKm[0] + xRel, earth.posKm[1] + yRel, 0],
        velKmPerSec: [
          earth.velKmPerSec[0] + vxRel,
          earth.velKmPerSec[1] + vyRel,
          0,
        ],
      };
    }

    default:
      throw new Error(`Fake backend: unsupported body id: ${bodyId}`);
  }
}

function getRelativeStateInJ2000(
  target: string,
  observer: string,
  et: number,
): SpiceStateVector {
  const targetId = parseBodyRef(target);
  const observerId = parseBodyRef(observer);

  const t = getAbsoluteStateInJ2000(targetId, et);
  const o = getAbsoluteStateInJ2000(observerId, et);

  const relPos = vsub(t.posKm, o.posKm);
  const relVel = vsub(t.velKmPerSec, o.velKmPerSec);

  return [relPos[0], relPos[1], relPos[2], relVel[0], relVel[1], relVel[2]];
}

function applyStateTransform(
  from: SupportedFrameName,
  to: SupportedFrameName,
  et: number,
  state: SpiceStateVector,
): SpiceStateVector {
  const xform = sxformRowMajor(from, to, et);
  return mxv6(xform, state);
}

function isIso8601OrRfc3339Utcish(s: string): boolean {
  // Intentionally conservative. We only guarantee ISO/RFC3339-style parsing.
  // Examples:
  // - 2000-01-01T12:00:00Z
  // - 2000-01-01T12:00:00.123Z
  // - 2000-01-01T12:00:00+00:00
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(
    s,
  );
}

function formatUtcFromMs(ms: number, prec: number): string {
  const d = new Date(ms);
  // Base always has 3 decimals.
  const iso = d.toISOString();
  const [head, fracZ] = iso.split(".");
  const frac = (fracZ ?? "000Z").replace(/Z$/, "");

  const clampedPrec = Math.max(0, Math.min(12, prec));
  if (clampedPrec === 0) {
    return `${head}Z`;
  }

  const padded = (frac + "000000000000").slice(0, clampedPrec);
  return `${head}.${padded}Z`;
}

type KernelKindNoAll = Exclude<KernelKind, "ALL">;

type KernelRecord = {
  file: string;
  source: string;
  filtyp: string;
  handle: number;
  kind: KernelKindNoAll;
};

function guessKernelKind(
  path: string,
  unknownExtension: "throw" | "assume-text",
): KernelKindNoAll {
  const lower = path.toLowerCase();
  if (lower.endsWith(".bsp")) return "SPK";
  if (lower.endsWith(".bc")) return "CK";
  if (lower.endsWith(".bpc")) return "PCK";
  if (lower.endsWith(".bds") || lower.endsWith(".dsk")) return "DSK";
  if (lower.endsWith(".tpc") || lower.endsWith(".pck")) return "TEXT";
  if (lower.endsWith(".tls") || lower.endsWith(".lsk")) return "LSK";
  if (lower.endsWith(".tf") || lower.endsWith(".fk")) return "FK";
  if (lower.endsWith(".ti") || lower.endsWith(".ik")) return "IK";
  if (lower.endsWith(".tsc") || lower.endsWith(".sclk")) return "SCLK";
  if (lower.endsWith(".ek")) return "EK";
  if (lower.endsWith(".tm") || lower.endsWith(".meta")) return "META";
  // "ALL" is a query token, not a per-kernel kind.
  if (unknownExtension === "assume-text") {
    return "TEXT";
  }
  throw new RangeError(`Unsupported kernel extension (fake backend): ${path}`);
}

function assertNever(x: never, msg: string): never {
  throw new Error(msg);
}

function kernelFiltyp(kind: KernelKindNoAll): string {
  // Keep this close to NAIF-style strings, but it doesn't need to be exact.
  switch (kind) {
    case "SPK":
    case "CK":
    case "PCK":
    case "DSK":
    case "EK":
    case "META":
    case "TEXT":
      return kind;

    case "LSK":
    case "FK":
    case "IK":
    case "SCLK":
      return "TEXT";
  }

  // Compile-time exhaustiveness check: if a new KernelKind is added, TypeScript
  // forces us to intentionally map it.
  return assertNever(kind, `Unmapped KernelKind: ${kind}`);
}

function normalizeVirtualKernelIdOrNull(input: string): string | null {
  // Keep lookup semantics aligned with the WASM backend's virtual-id
  // normalization (see core's `normalizeVirtualKernelPath`).
  //
  // Unlike the core helper, this is non-throwing: invalid inputs just don't
  // match.
  const raw = input.replace(/\\/g, "/").trim();
  if (!raw) {
    return null;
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
      return null;
    }
    out.push(seg);
  }

  if (out.length === 0) {
    return null;
  }

  return out.join("/");
}

function assertPoolRange(fn: string, start: number, room: number): void {
  if (!Number.isFinite(start) || !Number.isInteger(start) || start < 0) {
    throw new RangeError(`${fn}(): start must be an integer >= 0`);
  }
  if (!Number.isFinite(room) || !Number.isInteger(room) || room <= 0) {
    throw new RangeError(`${fn}(): room must be an integer > 0`);
  }
}

function assertNonEmptyString(fn: string, field: string, value: string): void {
  if (value.trim().length === 0) {
    throw new RangeError(`${fn}(): ${field} must be a non-empty string`);
  }
}

/**
 * Create an in-memory fake backend implementing the {@link SpiceBackend} contract.
 *
 * Intended for tests and UI development without native/WASM backends.
 */
export function createFakeBackend(
  options: FakeBackendOptions = {},
): SpiceBackend & { kind: "fake" } {
  let nextHandle = 1;
  let spiceFailed = false;
  let spiceShort = "";
  let spiceLong = "";
  const traceStack: string[] = [];
  const kernels: KernelRecord[] = [];

  const unknownExtension = options.unknownExtension ?? "throw";

  type KernelPoolEntry =
    { type: "N"; values: number[] } | { type: "C"; values: string[] };

  const kernelPool = new Map<string, KernelPoolEntry>();

  // boddef() mappings (CSPICE uses process-global state; keep it per-backend here).
  const customNameToBodyCode = new Map<string, number>();
  const customBodyCodeToName = new Map<number, string>();

  // swpool/cvpool "agent" state.
  const kernelPoolWatches = new Map<
    string,
    { names: string[]; dirty: boolean }
  >();
  const kernelPoolWatchesByName = new Map<string, Set<string>>();

  const unindexKernelPoolWatch = (agent: string, names: readonly string[]) => {
    for (const name of names) {
      const agents = kernelPoolWatchesByName.get(name);
      if (!agents) continue;
      agents.delete(agent);
      if (agents.size === 0) {
        kernelPoolWatchesByName.delete(name);
      }
    }
  };

  const indexKernelPoolWatch = (agent: string, names: readonly string[]) => {
    for (const name of names) {
      let agents = kernelPoolWatchesByName.get(name);
      if (!agents) {
        agents = new Set<string>();
        kernelPoolWatchesByName.set(name, agents);
      }
      agents.add(agent);
    }
  };

  const markKernelPoolUpdated = (name: string) => {
    // Avoid an O(watches * names) scan by maintaining a reverse index.
    const agents = kernelPoolWatchesByName.get(name);
    if (!agents) return;
    for (const agent of agents) {
      const watch = kernelPoolWatches.get(agent);
      if (watch) {
        watch.dirty = true;
      }
    }
  };

  const spiceCellUnsupported =
    "Fake backend does not support SpiceCell/SpiceWindow APIs (use wasm/node backend).";

  const getKernelsOfKind = (
    kind: KernelKindInput | undefined,
  ): readonly KernelRecord[] => {
    const requested = new Set<string>(normalizeKindInput(kind));
    return kernels.filter((k) => matchesKernelKind(requested, k));
  };

  // Minimal state for timdef() GET/SET.
  //
  // The fake backend treats time systems deterministically and does not model
  // leap seconds, so these defaults are mostly for parity with the contract
  // and to support callers that expect timdef() to exist.
  const DEFAULT_TIME_DEFAULTS = [
    ["SYSTEM", "UTC"],
    ["CALENDAR", "GREGORIAN"],
    ["ZONE", "UTC"],
  ] as const;

  const timeDefaults = new Map<string, string>(DEFAULT_TIME_DEFAULTS);

  function resetTimeDefaults(): void {
    timeDefaults.clear();
    for (const [k, v] of DEFAULT_TIME_DEFAULTS) {
      timeDefaults.set(k, v);
    }
  }

  function timdef(action: "GET", item: string): string;
  function timdef(action: "SET", item: string, value: string): void;
  function timdef(
    action: "GET" | "SET",
    item: string,
    value?: string,
  ): string | void {
    assertNonEmptyString("timdef", "item", item);

    if (action === "GET") {
      return timeDefaults.get(item) ?? "";
    }

    if (typeof value !== "string") {
      throw new TypeError("timdef(SET) requires a string value");
    }
    // Match CSPICE `timdef_c`: empty (length 0) strings are invalid, but
    // whitespace-only strings are allowed (e.g. ZONE can be "blank").
    if (value.length === 0) {
      throw new RangeError("timdef(SET): value must be a non-empty string");
    }

    timeDefaults.set(item, value);
  }

  const getBodyRadiiKm = (bodyId: number): SpiceVector3 => {
    const key = `BODY${bodyId}_RADII`;
    const entry = kernelPool.get(key);
    if (entry?.type === "N" && entry.values.length >= 3) {
      const a = entry.values[0];
      const b = entry.values[1];
      const c = entry.values[2];
      if (
        typeof a === "number" &&
        typeof b === "number" &&
        typeof c === "number" &&
        Number.isFinite(a) &&
        Number.isFinite(b) &&
        Number.isFinite(c)
      ) {
        return [a, b, c];
      }
    }

    // Fall back to a spherical body when RADII isn't available.
    const r = getBodyRadiusKm(bodyId);
    return [r, r, r];
  };

  // Toy longitude conventions for facade tests; this is not a CSPICE oracle.
  const fakePlanetographicSense = (body: string): number => {
    const name = body.trim();
    const id =
      customNameToBodyCode.get(name) ??
      customNameToBodyCode.get(name.toLowerCase()) ??
      parseBodyRef(body);
    const override = kernelPool.get(`BODY${id}_PGR_POSITIVE_LON`);
    if (override) {
      const value =
        override.type === "C"
          ? override.values[0]?.trim().toUpperCase()
          : undefined;
      if (value === "EAST") return 1;
      if (value === "WEST") return -1;
      throw new Error(
        "Fake backend: invalid planetographic longitude override",
      );
    }
    if (id === 399) return 1;
    const pm = kernelPool.get(`BODY${id}_PM`);
    const rate = pm?.type === "N" ? pm.values[1] : undefined;
    if (rate === undefined)
      throw new Error("Fake backend: missing prime meridian rate");
    return id === 301 || id === 10 || rate < 0 ? 1 : -1;
  };

  const timeKitApi = {
    spiceVersion: () => FAKE_SPICE_VERSION,
  } satisfies TimeKitApi;

  const fileIoKitApi = {
    readVirtualOutput: (_output: VirtualOutput) => {
      throw new Error("Fake backend: readVirtualOutput() is not implemented");
    },
  } satisfies FileIoKitApi;

  const rawAndKit = {
    // Deterministic toy values; the fake backend does not execute CSPICE.
    pi: () => Math.PI,
    twopi: () => 2 * Math.PI,
    halfpi: () => Math.PI / 2,
    dpr: () => 180 / Math.PI,
    rpd: () => Math.PI / 180,
    spd: () => 86400,
    j2000: () => 2451545,
    j1900: () => 2415020,
    b1950: () => 2433282.42345905,
    // Deterministic toy values; the fake backend does not execute CSPICE.
    clight: () => 299792.458,
    dpmax: () => Number.MAX_VALUE,
    dpmin: () => -Number.MAX_VALUE,
    intmax: () => 2147483647,
    intmin: () => -2147483648,
    b1900: () => 2415020.31352,
    j1950: () => 2433282.5,
    j2100: () => 2488070,
    jyear: () => 31557600,
    tyear: () => 31556925.9747,
    erract: () => {
      throw new Error("Fake backend: erract is not implemented");
    },
    errdev: () => {
      throw new Error("Fake backend: errdev is not implemented");
    },
    errprt: () => {
      throw new Error("Fake backend: errprt is not implemented");
    },
    trcoff: () => {
      throw new Error("Fake backend: trcoff is not implemented");
    },
    errch: () => {
      throw new Error("Fake backend: errch is not implemented");
    },
    errdp: () => {
      throw new Error("Fake backend: errdp is not implemented");
    },
    errint: () => {
      throw new Error("Fake backend: errint is not implemented");
    },
    qcktrc: () => {
      throw new Error("Fake backend: qcktrc is not implemented");
    },
    return: () => spiceFailed,
    trcdep: () => traceStack.length,
    trcnam: () => {
      throw new Error("Fake backend: trcnam is not implemented");
    },
    failed: () => spiceFailed,
    reset: () => {
      spiceFailed = false;
      spiceShort = "";
      spiceLong = "";
      traceStack.length = 0;
      resetTimeDefaults();
    },
    getmsg: (which) => {
      assertGetmsgWhich(which);
      if (which === "SHORT") return spiceShort;
      if (which === "LONG") return spiceLong;

      // EXPLAIN
      // CSPICE convention is typically:
      //   setmsg(long)
      //   sigerr(short)
      // so we avoid overwriting the long message when signaling.
      const trace = traceStack.length > 0 ? traceStack.join(" -> ") : "";
      if (!spiceLong && !trace) return "";
      if (spiceLong && !trace) return spiceLong;
      if (!spiceLong && trace) return `Trace: ${trace}`;
      return `${spiceLong}\n\nTrace: ${trace}`;
    },
    setmsg: (message: string) => {
      spiceLong = message;
    },
    sigerr: (short: string) => {
      spiceFailed = true;
      spiceShort = short;
    },
    chkin: (name: string) => {
      traceStack.push(name);
    },
    chkout: (name: string) => {
      const idx = traceStack.lastIndexOf(name);
      if (idx >= 0) traceStack.splice(idx, 1);
    },
    furnsh: (kernel: KernelSource) => {
      const file = typeof kernel === "string" ? kernel : kernel.path;
      const source = typeof kernel === "string" ? file : "bytes";

      const kind = guessKernelKind(file, unknownExtension);
      const handle = nextHandle++;

      kernels.push({
        file,
        source,
        filtyp: kernelFiltyp(kind),
        handle,
        kind,
      });
    },

    unload: (path: string) => {
      const needle = normalizeVirtualKernelIdOrNull(path);
      if (needle == null) {
        return;
      }

      const idx = kernels.findIndex(
        (k) => normalizeVirtualKernelIdOrNull(k.file) === needle,
      );
      if (idx >= 0) {
        kernels.splice(idx, 1);
      }
    },

    kclear: () => {
      kernels.length = 0;
      kernelPool.clear();
      kernelPoolWatches.clear();
      kernelPoolWatchesByName.clear();
    },

    kinfo: (path: string) => {
      const needle = normalizeVirtualKernelIdOrNull(path);
      if (needle == null) {
        return { found: false };
      }

      const k = kernels.find(
        (k) => normalizeVirtualKernelIdOrNull(k.file) === needle,
      );
      if (!k) {
        return { found: false };
      }

      return {
        found: true,
        filtyp: k.filtyp,
        source: k.source,
        handle: k.handle,
      } satisfies Found<KernelInfo>;
    },

    kxtrct: (keywd, terms, wordsq) => {
      return kxtrctJs(keywd, terms, wordsq);
    },
    kplfrm: (_frmcls, _idset) => {
      throw new Error(spiceCellUnsupported);
    },

    ktotal: (kind: KernelKindInput = "ALL") => {
      return getKernelsOfKind(kind).length;
    },

    kdata: (which: number, kind: KernelKindInput = "ALL") => {
      const list = getKernelsOfKind(kind);
      const k = list[which];
      if (!k) return { found: false };
      return {
        found: true,
        file: k.file,
        filtyp: k.filtyp,
        source: k.source,
        handle: k.handle,
      } satisfies Found<KernelData>;
    },

    badkpv: () => {
      throw new Error("Fake backend: badkpv() is not implemented");
    },
    bodvcd: () => {
      throw new Error("Fake backend: bodvcd() is not implemented");
    },
    bodvrd: () => {
      throw new Error("Fake backend: bodvrd() is not implemented");
    },
    clpool: () => {
      throw new Error("Fake backend: clpool() is not implemented");
    },
    dvpool: () => {
      throw new Error("Fake backend: dvpool() is not implemented");
    },
    ldpool: () => {
      throw new Error("Fake backend: ldpool() is not implemented");
    },
    lmpool: () => {
      throw new Error("Fake backend: lmpool() is not implemented");
    },
    stpool: () => {
      throw new Error("Fake backend: stpool() is not implemented");
    },
    szpool: () => {
      throw new Error("Fake backend: szpool() is not implemented");
    },
    gdpool: (name, start, room) => {
      assertNonEmptyString("gdpool", "name", name);
      assertPoolRange("gdpool", start, room);
      const start0 = start;
      const room0 = room;

      const entry = kernelPool.get(name);
      if (!entry) return { found: false };
      if (entry.type !== "N") {
        throw new Error(
          `Fake backend: gdpool only supports numeric variables (got ${entry.type})`,
        );
      }

      return {
        found: true,
        values: entry.values.slice(start0, start0 + room0),
      } satisfies Found<{ values: number[] }>;
    },

    gipool: (name, start, room) => {
      assertNonEmptyString("gipool", "name", name);
      assertPoolRange("gipool", start, room);
      const start0 = start;
      const room0 = room;

      const entry = kernelPool.get(name);
      if (!entry) return { found: false };
      if (entry.type !== "N") {
        throw new Error(
          `Fake backend: gipool only supports numeric variables (got ${entry.type})`,
        );
      }

      return {
        found: true,
        values: entry.values.slice(start0, start0 + room0).map((v, i) => {
          assertSpiceInt32(v, `gipool(): values[${start0 + i}]`);
          return v;
        }),
      } satisfies Found<{ values: number[] }>;
    },

    gcpool: (name, start, room) => {
      assertNonEmptyString("gcpool", "name", name);
      assertPoolRange("gcpool", start, room);
      const start0 = start;
      const room0 = room;

      const entry = kernelPool.get(name);
      if (!entry) return { found: false };
      if (entry.type !== "C") {
        throw new Error(
          `Fake backend: gcpool only supports character variables (got ${entry.type})`,
        );
      }

      return {
        found: true,
        values: entry.values.slice(start0, start0 + room0),
      } satisfies Found<{ values: string[] }>;
    },

    gnpool: (template, start, room) => {
      assertNonEmptyString("gnpool", "template", template);
      assertPoolRange("gnpool", start, room);
      const start0 = start;
      const room0 = room;

      const escapeRegex = (s: string) =>
        s.replace(/[.*+?^${}()|[[\]\\]/g, "\\$&");

      // Support escaping wildcard characters via backslash:
      // - `\*` matches a literal `*`
      // - `\%` matches a literal `%`
      let reSrc = "^";
      for (let i = 0; i < template.length; i++) {
        const ch = template[i]!;
        if (ch === "\\") {
          const next = template[i + 1];
          if (next !== undefined) {
            reSrc += escapeRegex(next);
            i++;
          } else {
            reSrc += "\\\\";
          }
          continue;
        }
        if (ch === "*") {
          reSrc += ".*";
          continue;
        }
        if (ch === "%") {
          reSrc += ".";
          continue;
        }
        reSrc += escapeRegex(ch);
      }
      reSrc += "$";

      const re = new RegExp(reSrc);

      const matches = Array.from(kernelPool.keys())
        .filter((k) => re.test(k))
        .sort();
      if (matches.length === 0) {
        return { found: false };
      }

      return {
        found: true,
        values: matches.slice(start0, start0 + room0),
      } satisfies Found<{ values: string[] }>;
    },

    dtpool: (name) => {
      assertNonEmptyString("dtpool", "name", name);
      const entry = kernelPool.get(name);
      if (!entry) return { found: false };
      return {
        found: true,
        n: entry.values.length,
        type: entry.type as KernelPoolVarType,
      } satisfies Found<{ n: number; type: KernelPoolVarType }>;
    },

    pdpool: (name, values) => {
      assertNonEmptyString("pdpool", "name", name);
      for (let i = 0; i < values.length; i++) {
        const v = values[i]!;
        if (!Number.isFinite(v)) {
          throw new RangeError(
            `pdpool(): values[${i}] must be a finite number (got ${String(v)})`,
          );
        }
      }
      kernelPool.set(name, { type: "N", values: [...values] });
      markKernelPoolUpdated(name);
    },

    pipool: (name, values) => {
      assertNonEmptyString("pipool", "name", name);
      for (let i = 0; i < values.length; i++) {
        assertSpiceInt32(values[i]!, `pipool(): values[${i}]`);
      }
      kernelPool.set(name, { type: "N", values: [...values] });
      markKernelPoolUpdated(name);
    },

    pcpool: (name, values) => {
      assertNonEmptyString("pcpool", "name", name);
      kernelPool.set(name, { type: "C", values: [...values] });
      markKernelPoolUpdated(name);
    },

    swpool: (agent, names) => {
      assertNonEmptyString("swpool", "agent", agent);

      for (let i = 0; i < names.length; i++) {
        assertNonEmptyString("swpool", `names[${i}]`, names[i]!);
      }
      // CSPICE guarantees the next cvpool(agent) returns true.
      const prev = kernelPoolWatches.get(agent);
      if (prev) {
        unindexKernelPoolWatch(agent, prev.names);
      }

      kernelPoolWatches.set(agent, { names: [...names], dirty: true });
      indexKernelPoolWatch(agent, names);
    },

    cvpool: (agent) => {
      assertNonEmptyString("cvpool", "agent", agent);
      const watch = kernelPoolWatches.get(agent);
      if (!watch) return false;
      const dirty = watch.dirty;
      watch.dirty = false;
      return dirty;
    },

    expool: (name) => {
      assertNonEmptyString("expool", "name", name);
      const entry = kernelPool.get(name);
      return entry?.type === "N";
    },

    tkvrsn: (item) => {
      if (item !== "TOOLKIT") {
        throw new Error(
          `Fake backend: unsupported tkvrsn item: ${String(item)}`,
        );
      }
      return FAKE_SPICE_VERSION;
    },

    etcal: () => {
      throw new Error("Fake backend: etcal() is not implemented");
    },
    utc2et: () => {
      throw new Error("Fake backend: utc2et() is not implemented");
    },
    tparch: () => {
      throw new Error("Fake backend: tparch() is not implemented");
    },
    tsetyr: () => {
      throw new Error("Fake backend: tsetyr() is not implemented");
    },
    et2lst: () => {
      throw new Error("Fake backend: et2lst() is not implemented");
    },
    str2et: (time) => {
      if (!isIso8601OrRfc3339Utcish(time)) {
        throw new Error(
          `Fake backend: str2et() only supports ISO-8601/RFC3339 timestamps (got ${JSON.stringify(time)})`,
        );
      }
      const ms = Date.parse(time);
      if (!Number.isFinite(ms)) {
        throw new Error(
          `Fake backend: failed to parse time: ${JSON.stringify(time)}`,
        );
      }
      return (ms - J2000_UTC_MS) / 1000;
    },

    et2utc: (et, _format, prec) => {
      const ms = J2000_UTC_MS + et * 1000;
      return formatUtcFromMs(ms, prec);
    },

    timout: (et, _picture) => {
      // Picture formatting is out of scope for the fake backend; use ISO.
      const ms = J2000_UTC_MS + et * 1000;
      return formatUtcFromMs(ms, 3);
    },

    deltet: (_epoch, _eptype) => {
      // Deterministic stub: the fake backend ignores leap seconds, so ET and
      // UTC are treated as identical.
      return 0;
    },

    unitim: (epoch, _insys, _outsys) => {
      // Deterministic stub: treat all input/output systems as identical.
      return epoch;
    },

    tparse: (timstr) => {
      // Deterministic stub: match `str2et` semantics in the fake backend.
      if (!isIso8601OrRfc3339Utcish(timstr)) {
        throw new Error(
          `Fake backend: tparse() only supports ISO-8601/RFC3339 timestamps (got ${JSON.stringify(timstr)})`,
        );
      }
      const ms = Date.parse(timstr);
      if (!Number.isFinite(ms)) {
        throw new Error(
          `Fake backend: failed to parse time: ${JSON.stringify(timstr)}`,
        );
      }
      return (ms - J2000_UTC_MS) / 1000;
    },

    tpictr: (sample, pictur) => {
      if (sample.length === 0) {
        throw new RangeError("tpictr(): sample must be a non-empty string");
      }
      if (pictur.length === 0) {
        throw new RangeError("tpictr(): pictur must be a non-empty string");
      }
      // Picture transformation is out of scope for the fake backend.
      return pictur;
    },

    timdef,

    srfc2s: () => {
      throw new Error("Fake backend: srfc2s() is not implemented");
    },
    srfcss: () => {
      throw new Error("Fake backend: srfcss() is not implemented");
    },
    srfs2c: () => {
      throw new Error("Fake backend: srfs2c() is not implemented");
    },
    srfscc: () => {
      throw new Error("Fake backend: srfscc() is not implemented");
    },
    bodn2c: (name) => {
      const trimmed = normalizeName(name);

      const custom =
        customNameToBodyCode.get(trimmed) ??
        customNameToBodyCode.get(trimmed.toLowerCase());
      if (custom !== undefined) return { found: true, code: custom };

      const id =
        NAME_TO_ID.get(trimmed) ?? NAME_TO_ID.get(trimmed.toLowerCase());
      if (id === undefined) return { found: false };
      return { found: true, code: id };
    },

    bodc2n: (code) => {
      const custom = customBodyCodeToName.get(code);
      if (custom !== undefined) return { found: true, name: custom };

      const meta = ID_TO_BODY.get(code);
      if (!meta) return { found: false };
      return { found: true, name: meta.name };
    },

    bodc2s: (code) => {
      const custom = customBodyCodeToName.get(code);
      if (custom !== undefined) return custom;

      const meta = ID_TO_BODY.get(code);
      if (meta) return meta.name;

      return String(code);
    },

    bods2c: (name) => {
      const trimmed = normalizeName(name);

      // Accept numeric IDs as strings.
      if (/^-?\d+$/.test(trimmed)) {
        return { found: true, code: Number(trimmed) };
      }

      const custom =
        customNameToBodyCode.get(trimmed) ??
        customNameToBodyCode.get(trimmed.toLowerCase());
      if (custom !== undefined) return { found: true, code: custom };

      const id =
        NAME_TO_ID.get(trimmed) ?? NAME_TO_ID.get(trimmed.toLowerCase());
      if (id === undefined) return { found: false };
      return { found: true, code: id };
    },

    boddef: (name: string, code: number) => {
      const trimmed = normalizeName(name);
      customNameToBodyCode.set(trimmed, code);
      customNameToBodyCode.set(trimmed.toLowerCase(), code);
      customBodyCodeToName.set(code, trimmed);
    },

    bodfnd: (body: number, item: string) => {
      const key = `BODY${body}_${normalizeBodItem(item)}`;
      const entry = kernelPool.get(key);
      return entry !== undefined;
    },

    bodvar: (body: number, item: string) => {
      const key = `BODY${body}_${normalizeBodItem(item)}`;
      const entry = kernelPool.get(key);
      if (!entry || entry.type !== "N") {
        // Align with the backend contract: missing / non-numeric pool vars are a normal miss.
        // Callers that need strict presence checks can use `bodfnd()`.
        return [];
      }
      return [...entry.values];
    },

    namfrm: (name: string) => {
      const trimmed = normalizeName(name);
      const code =
        FRAME_NAME_TO_CODE.get(trimmed) ??
        FRAME_NAME_TO_CODE.get(trimmed.toLowerCase());
      if (code === undefined) return { found: false };
      return { found: true, code };
    },

    frmnam: (code: number) => {
      const name = FRAME_CODE_TO_NAME.get(code);
      if (!name) return { found: false };
      return { found: true, name };
    },

    cidfrm: (center: number) => {
      if (center === BODY_IDS.EARTH) {
        return {
          found: true,
          frcode: FRAME_CODES.IAU_EARTH,
          frname: "IAU_EARTH",
        };
      }
      if (center === BODY_IDS.MOON) {
        return {
          found: true,
          frcode: FRAME_CODES.IAU_MOON,
          frname: "IAU_MOON",
        };
      }
      return { found: false };
    },

    cnmfrm: (centerName: string) => {
      const id =
        NAME_TO_ID.get(centerName) ?? NAME_TO_ID.get(centerName.toLowerCase());
      if (id === undefined) return { found: false };
      return (
        id === BODY_IDS.EARTH
          ? { found: true, frcode: FRAME_CODES.IAU_EARTH, frname: "IAU_EARTH" }
          : id === BODY_IDS.MOON
            ? { found: true, frcode: FRAME_CODES.IAU_MOON, frname: "IAU_MOON" }
            : { found: false }
      ) satisfies Found<{ frcode: number; frname: string }>;
    },

    frinfo: (frameId: number) => {
      if (frameId === FRAME_CODES.J2000) {
        return { found: true, center: 0, frameClass: 1, classId: frameId };
      }
      return { found: false };
    },

    ccifrm: (frameClass: number, classId: number) => {
      if (frameClass === 1) {
        const frname = FRAME_CODE_TO_NAME.get(classId);
        if (!frname) return { found: false };
        return { found: true, frcode: classId, frname, center: 0 };
      }
      return { found: false };
    },

    scs2e: (_sc: number, sclkch: string) => {
      // Minimal deterministic stub: treat the string as a number of seconds.
      const n = Number(sclkch);
      return Number.isFinite(n) ? n : 0;
    },

    sce2t: () => {
      throw new Error("Fake backend does not model sce2t()");
    },
    scfmt: () => {
      throw new Error("Fake backend does not model scfmt()");
    },
    scpart: () => {
      throw new Error("Fake backend does not model scpart()");
    },
    sctiks: () => {
      throw new Error("Fake backend does not model sctiks()");
    },

    sce2s: (_sc: number, et: number) => {
      // Minimal deterministic stub.
      return String(et);
    },

    scencd: (_sc: number, sclkch: string) => {
      // Minimal deterministic stub: treat the string as a number of ticks.
      const n = Number(sclkch);
      return Number.isFinite(n) ? n : 0;
    },

    scdecd: (_sc: number, sclkdp: number) => {
      // Minimal deterministic stub.
      return String(sclkdp);
    },

    sct2e: (_sc: number, sclkdp: number) => {
      // Minimal deterministic stub.
      return sclkdp;
    },

    sce2c: (_sc: number, et: number) => {
      // Minimal deterministic stub.
      return et;
    },

    ckfrot: () => ({ found: false }),
    ckfxfm: () => ({ found: false }),
    ckgr02: () => {
      throw new Error("Fake backend does not read CK records");
    },
    ckgr03: () => {
      throw new Error("Fake backend does not read CK records");
    },
    ckmeta: () => 0,
    cknr02: () => {
      throw new Error("Fake backend does not read CK records");
    },
    cknr03: () => {
      throw new Error("Fake backend does not read CK records");
    },
    ckgp: (_inst: number, _sclkdp: number, _tol: number, _ref: string) => {
      return { found: false };
    },

    ckgpav: (_inst: number, _sclkdp: number, _tol: number, _ref: string) => {
      return { found: false };
    },

    pckcls: () => {
      throw new Error("Fake backend: pckcls() is not implemented");
    },
    pckcov: () => {
      throw new Error("Fake backend: pckcov() is not implemented");
    },
    pckfrm: () => {
      throw new Error("Fake backend: pckfrm() is not implemented");
    },
    pcklof: () => {
      throw new Error("Fake backend: pcklof() is not implemented");
    },
    pckopn: () => {
      throw new Error("Fake backend: pckopn() is not implemented");
    },
    pckuof: () => {
      throw new Error("Fake backend: pckuof() is not implemented");
    },
    pckw02: () => {
      throw new Error("Fake backend: pckw02() is not implemented");
    },
    ckopn: () => {
      throw new Error("Fake backend: ckopn() is not implemented");
    },
    ckcls: () => {
      throw new Error("Fake backend: ckcls() is not implemented");
    },
    ckw01: () => {
      throw new Error("Fake backend: ckw01() is not implemented");
    },
    ckw02: () => {
      throw new Error("Fake backend: ckw02() is not implemented");
    },
    ckw03: () => {
      throw new Error("Fake backend: ckw03() is not implemented");
    },
    ckw05: () => {
      throw new Error("Fake backend: ckw05() is not implemented");
    },
    cklpf: (_ck: string) => {
      throw new Error("Fake backend: cklpf() is not implemented");
    },

    ckupf: (_handle: number) => {
      throw new Error("Fake backend: ckupf() is not implemented");
    },

    ckobj: (_ck: string, _ids: SpiceIntCell) => {
      throw new Error("Fake backend: ckobj() is not implemented");
    },

    ckcov: (
      _ck: string,
      _idcode: number,
      _needav: boolean,
      _level: "SEGMENT" | "INTERVAL",
      _tol: number,
      _timsys: "SCLK" | "TDB",
      _cover: SpiceWindow,
    ) => {
      throw new Error("Fake backend: ckcov() is not implemented");
    },

    bltfrm: () => {
      throw new Error("Fake backend does not model bltfrm");
    },
    pxfrm2: () => {
      throw new Error("Fake backend does not model pxfrm2");
    },
    tipbod: () => {
      throw new Error("Fake backend does not model tipbod");
    },
    tisbod: () => {
      throw new Error("Fake backend does not model tisbod");
    },
    tkfram: () => {
      throw new Error("Fake backend does not model tkfram");
    },
    xfmsta: () => {
      throw new Error("Fake backend does not model xfmsta");
    },
    pxform: (from: string, to: string, et: number) => {
      const f = parseFrameName(from);
      const t = parseFrameName(to);

      const wFrom = FRAME_SPIN_RATE_RAD_PER_SEC[f];
      const wTo = FRAME_SPIN_RATE_RAD_PER_SEC[t];

      const theta = (wFrom - wTo) * et;
      return rotZRowMajor(theta);
    },

    frame: () => {
      throw new Error("Fake backend does not model frame()");
    },
    twovec: () => {
      throw new Error("Fake backend does not model twovec()");
    },
    twovxf: () => {
      throw new Error("Fake backend does not model twovxf()");
    },
    eul2xf: () => {
      throw new Error("Fake backend does not model eul2xf()");
    },
    xf2eul: () => {
      throw new Error("Fake backend does not model xf2eul()");
    },
    xf2rav: () => {
      throw new Error("Fake backend does not model xf2rav()");
    },
    rav2xf: () => {
      throw new Error("Fake backend does not model rav2xf()");
    },
    invstm: () => {
      throw new Error("Fake backend does not model invstm()");
    },
    xpose6: () => {
      throw new Error("Fake backend does not model xpose6()");
    },
    sxform: (from: string, to: string, et: number) => {
      const f = parseFrameName(from);
      const t = parseFrameName(to);
      return sxformRowMajor(f, t, et);
    },

    conics: () => {
      throw new Error("Fake backend does not model conics()");
    },
    eqncpv: () => {
      throw new Error("Fake backend does not model eqncpv()");
    },
    oscelt: () => {
      throw new Error("Fake backend does not model oscelt()");
    },
    oscltx: () => {
      throw new Error("Fake backend does not model oscltx()");
    },
    prop2b: () => {
      throw new Error("Fake backend does not model prop2b()");
    },
    spkcpo: () => {
      throw new Error("Fake backend does not model spkcpo()");
    },
    spkcpt: () => {
      throw new Error("Fake backend does not model spkcpt()");
    },
    spkcvo: () => {
      throw new Error("Fake backend does not model spkcvo()");
    },
    spkcvt: () => {
      throw new Error("Fake backend does not model spkcvt()");
    },
    azlcpo: () => {
      throw new Error("Fake backend does not model azlcpo()");
    },
    spkacs: () => {
      throw new Error("Fake backend does not model spkacs()");
    },
    spkapo: () => {
      throw new Error("Fake backend does not model spkapo()");
    },
    spkapp: () => {
      throw new Error("Fake backend does not model spkapp()");
    },
    spkaps: () => {
      throw new Error("Fake backend does not model spkaps()");
    },
    spkltc: () => {
      throw new Error("Fake backend does not model spkltc()");
    },
    stelab: () => {
      throw new Error("Fake backend does not model stelab()");
    },
    stlabx: () => {
      throw new Error("Fake backend does not model stlabx()");
    },
    ltime: () => {
      throw new Error("Fake backend does not model ltime()");
    },
    spkezr: (
      target: string,
      et: number,
      ref: string,
      abcorr: AbCorr | string,
      observer: string,
    ) => {
      // Keep these in the signature for API compatibility.
      void (abcorr satisfies AbCorr | string);

      const stateJ2000 = getRelativeStateInJ2000(target, observer, et);

      const outFrame = parseFrameName(ref);
      const state =
        outFrame === "J2000"
          ? stateJ2000
          : applyStateTransform("J2000", outFrame, et, stateJ2000);

      return { state, lt: 0 };
    },

    spkpos: (target, et, ref, abcorr, observer) => {
      void (abcorr satisfies AbCorr | string);

      const { state } = ((): SpkezrResult => {
        return {
          state: getRelativeStateInJ2000(target, observer, et),
          lt: 0,
        };
      })();

      const outFrame = parseFrameName(ref);
      const transformed =
        outFrame === "J2000"
          ? state
          : applyStateTransform("J2000", outFrame, et, state);

      return {
        pos: [transformed[0], transformed[1], transformed[2]],
        lt: 0,
      } satisfies SpkposResult;
    },

    spkez: (target, et, ref, abcorr, observer) => {
      void (abcorr satisfies AbCorr | string);
      assertSpiceInt32(target, "spkez(target)");
      assertSpiceInt32(observer, "spkez(observer)");

      const stateJ2000 = getRelativeStateInJ2000(
        String(target),
        String(observer),
        et,
      );

      const outFrame = parseFrameName(ref);
      const state =
        outFrame === "J2000"
          ? stateJ2000
          : applyStateTransform("J2000", outFrame, et, stateJ2000);

      return { state, lt: 0 };
    },

    spkezp: (target, et, ref, abcorr, observer) => {
      void (abcorr satisfies AbCorr | string);
      assertSpiceInt32(target, "spkezp(target)");
      assertSpiceInt32(observer, "spkezp(observer)");

      const stateJ2000 = getRelativeStateInJ2000(
        String(target),
        String(observer),
        et,
      );

      const outFrame = parseFrameName(ref);
      const state =
        outFrame === "J2000"
          ? stateJ2000
          : applyStateTransform("J2000", outFrame, et, stateJ2000);

      return {
        pos: [state[0], state[1], state[2]],
        lt: 0,
      } satisfies SpkposResult;
    },

    spkgeo: (target, et, ref, observer) => {
      assertSpiceInt32(target, "spkgeo(target)");
      assertSpiceInt32(observer, "spkgeo(observer)");

      const stateJ2000 = getRelativeStateInJ2000(
        String(target),
        String(observer),
        et,
      );

      const outFrame = parseFrameName(ref);
      const state =
        outFrame === "J2000"
          ? stateJ2000
          : applyStateTransform("J2000", outFrame, et, stateJ2000);

      return { state, lt: 0 };
    },

    spkgps: (target, et, ref, observer) => {
      assertSpiceInt32(target, "spkgps(target)");
      assertSpiceInt32(observer, "spkgps(observer)");

      const stateJ2000 = getRelativeStateInJ2000(
        String(target),
        String(observer),
        et,
      );

      const outFrame = parseFrameName(ref);
      const state =
        outFrame === "J2000"
          ? stateJ2000
          : applyStateTransform("J2000", outFrame, et, stateJ2000);

      return {
        pos: [state[0], state[1], state[2]],
        lt: 0,
      } satisfies SpkposResult;
    },

    getelm: () => {
      throw new Error("Fake backend does not parse TLE records");
    },
    evsgp4: () => {
      throw new Error("Fake backend does not propagate TLE orbits");
    },
    spkssb: (target, et, ref) => {
      assertSpiceInt32(target, "spkssb(target)");

      const abs = getAbsoluteStateInJ2000(target, et);
      const stateJ2000: SpiceStateVector = [
        abs.posKm[0],
        abs.posKm[1],
        abs.posKm[2],
        abs.velKmPerSec[0],
        abs.velKmPerSec[1],
        abs.velKmPerSec[2],
      ];

      const outFrame = parseFrameName(ref);
      return outFrame === "J2000"
        ? stateJ2000
        : applyStateTransform("J2000", outFrame, et, stateJ2000);
    },

    spkcov: (_spk, idcode, _cover) => {
      assertSpiceInt32(idcode, "spkcov(idcode)");
      throw new Error(spiceCellUnsupported);
    },

    spkobj: (_spk, _ids) => {
      throw new Error(spiceCellUnsupported);
    },
    illumg: (_method, target, ilusrc, et, fixref, abcorr, observer, spoint) => {
      void (abcorr satisfies AbCorr | string);

      const frame = parseFrameName(fixref);
      const inv = rotZRowMajor(FRAME_SPIN_RATE_RAD_PER_SEC[frame] * et);

      const spointJ = frame === "J2000" ? spoint : mxv(inv, spoint);

      const srcState = getRelativeStateInJ2000(ilusrc, target, et);
      const srcPosJ = [srcState[0], srcState[1], srcState[2]] as SpiceVector3;

      const obsState = getRelativeStateInJ2000(observer, target, et);
      const obsPosJ = [obsState[0], obsState[1], obsState[2]] as SpiceVector3;

      // Vectors from surface point.
      const srfToSrcJ = vsub(srcPosJ, spointJ);
      const srfToObsJ = vsub(obsPosJ, spointJ);

      const targetId = parseBodyRef(target);
      const normalF = ellipsoidSurfaceNormal(spoint, getBodyRadiiKm(targetId));
      const normalJ = frame === "J2000" ? normalF : mxv(inv, normalF);

      const phase = angleBetween(srfToSrcJ, srfToObsJ);
      const incdnc = angleBetween(normalJ, srfToSrcJ);
      const emissn = angleBetween(normalJ, srfToObsJ);

      const srfvecJ = vsub(spointJ, obsPosJ);
      const srfvec =
        frame === "J2000"
          ? srfvecJ
          : mxv(
              rotZRowMajor(-FRAME_SPIN_RATE_RAD_PER_SEC[frame] * et),
              srfvecJ,
            );

      return {
        trgepc: et,
        srfvec,
        phase,
        incdnc,
        emissn,
      } satisfies IllumgResult;
    },

    illumf: (_method, target, ilusrc, et, fixref, abcorr, observer, spoint) => {
      void (abcorr satisfies AbCorr | string);

      const frame = parseFrameName(fixref);
      const inv = rotZRowMajor(FRAME_SPIN_RATE_RAD_PER_SEC[frame] * et);

      const spointJ = frame === "J2000" ? spoint : mxv(inv, spoint);

      const srcState = getRelativeStateInJ2000(ilusrc, target, et);
      const srcPosJ = [srcState[0], srcState[1], srcState[2]] as SpiceVector3;

      const obsState = getRelativeStateInJ2000(observer, target, et);
      const obsPosJ = [obsState[0], obsState[1], obsState[2]] as SpiceVector3;

      // Vectors from surface point.
      const srfToSrcJ = vsub(srcPosJ, spointJ);
      const srfToObsJ = vsub(obsPosJ, spointJ);

      const targetId = parseBodyRef(target);
      const normalF = ellipsoidSurfaceNormal(spoint, getBodyRadiiKm(targetId));
      const normalJ = frame === "J2000" ? normalF : mxv(inv, normalF);

      const phase = angleBetween(srfToSrcJ, srfToObsJ);
      const incdnc = angleBetween(normalJ, srfToSrcJ);
      const emissn = angleBetween(normalJ, srfToObsJ);

      const srfvecJ = vsub(spointJ, obsPosJ);

      const srfvec =
        frame === "J2000"
          ? srfvecJ
          : mxv(
              rotZRowMajor(-FRAME_SPIN_RATE_RAD_PER_SEC[frame] * et),
              srfvecJ,
            );

      const out = {
        trgepc: et,
        srfvec,
        phase,
        incdnc,
        emissn,
      } satisfies IllumgResult;

      // NOTE: This fake backend defines:
      // - visibl: point is visible if emission angle is <= 90deg
      // - lit: point is lit if incidence angle is <= 90deg
      const visibl = out.emissn <= Math.PI / 2;
      const lit = out.incdnc <= Math.PI / 2;

      return { ...out, visibl, lit } satisfies IllumfResult;
    },

    spklef: () => {
      throw new Error("Fake backend does not model SPK segment files");
    },
    spkuef: () => {
      throw new Error("Fake backend does not model SPK segment files");
    },
    spkpvn: () => {
      throw new Error("Fake backend does not model SPK segment files");
    },
    spksub: () => {
      throw new Error("Fake backend does not model SPK segment files");
    },
    spksfs: (body, et) => {
      assertSpiceInt32(body, "spksfs(body)");
      void et;
      return { found: false };
    },

    spkpds: (_body, _center, _frame, _type, _first, _last) => {
      throw new Error("Fake backend: spkpds() is not implemented");
    },

    spkuds: (_descr) => {
      throw new Error("Fake backend: spkuds() is not implemented");
    },

    cgv2el: () => {
      throw new Error("Fake backend does not model cgv2el()");
    },
    el2cgv: () => {
      throw new Error("Fake backend does not model el2cgv()");
    },
    saelgv: () => {
      throw new Error("Fake backend does not model saelgv()");
    },
    pjelpl: () => {
      throw new Error("Fake backend does not model pjelpl()");
    },
    inedpl: () => {
      throw new Error("Fake backend does not model inedpl()");
    },
    inelpl: () => {
      throw new Error("Fake backend does not model inelpl()");
    },
    npelpt: () => {
      throw new Error("Fake backend does not model npelpt()");
    },
    nearpt: () => {
      throw new Error("Fake backend does not model nearpt()");
    },
    npedln: () => {
      throw new Error("Fake backend does not model npedln()");
    },
    edlimb: () => {
      throw new Error("Fake backend does not model edlimb()");
    },
    ednmpt: () => {
      throw new Error("Fake backend does not model ednmpt()");
    },
    edpnt: () => {
      throw new Error("Fake backend does not model edpnt()");
    },
    surfnm: () => {
      throw new Error("Fake backend does not model surfnm()");
    },
    surfpt: () => {
      throw new Error("Fake backend does not model surfpt()");
    },
    nvp2pl: () => {
      throw new Error("Fake backend: nvp2pl() is not implemented");
    },
    pl2nvp: () => {
      throw new Error("Fake backend: pl2nvp() is not implemented");
    },
    pl2psv: () => {
      throw new Error("Fake backend: pl2psv() is not implemented");
    },
    psv2pl: () => {
      throw new Error("Fake backend: psv2pl() is not implemented");
    },
    inrypl: () => {
      throw new Error("Fake backend: inrypl() is not implemented");
    },
    vprjp: () => {
      throw new Error("Fake backend: vprjp() is not implemented");
    },
    vprjpi: () => {
      throw new Error("Fake backend: vprjpi() is not implemented");
    },
    nplnpt: () => {
      throw new Error("Fake backend: nplnpt() is not implemented");
    },
    nvc2pl: (normal, konst) => {
      if (!Array.isArray(normal) || normal.length !== 3) {
        throw new TypeError(
          "nvc2pl(normal, konst): normal must be a length-3 number[]",
        );
      }
      for (let i = 0; i < 3; i++) {
        const v = normal[i];
        if (typeof v !== "number") {
          throw new TypeError(
            `nvc2pl(normal, konst): normal[${i}] must be a number`,
          );
        }
        if (!Number.isFinite(v)) {
          throw new RangeError(
            `nvc2pl(normal, konst): normal[${i}] must be a finite number`,
          );
        }
      }
      if (typeof konst !== "number") {
        throw new TypeError("nvc2pl(normal, konst): konst must be a number");
      }
      if (!Number.isFinite(konst)) {
        throw new RangeError(
          "nvc2pl(normal, konst): konst must be a finite number",
        );
      }
      return [normal[0], normal[1], normal[2], konst] satisfies SpicePlane;
    },

    pl2nvc: (plane) => {
      if (!Array.isArray(plane) || plane.length !== 4) {
        throw new TypeError("pl2nvc(plane): plane must be a length-4 number[]");
      }
      for (let i = 0; i < 4; i++) {
        const v = plane[i];
        if (typeof v !== "number") {
          throw new TypeError(`pl2nvc(plane): plane[${i}] must be a number`);
        }
        if (!Number.isFinite(v)) {
          throw new RangeError(
            `pl2nvc(plane): plane[${i}] must be a finite number`,
          );
        }
      }

      const n = [plane[0], plane[1], plane[2]] as SpiceVector3;
      const mag = vnorm(n);
      if (mag === 0) {
        throw new RangeError(
          "pl2nvc(plane): plane is degenerate (normal must be non-zero)",
        );
      }
      return {
        normal: vscale(1 / mag, n),
        konst: plane[3] / mag,
      } satisfies Pl2nvcResult;
    },

    // --- SPK writers (not implemented in fake backend) ---

    spkopn: (
      _file: string | VirtualOutput,
      _ifname: string,
      _ncomch: number,
    ) => {
      throw new Error("Fake backend: spkopn() is not implemented");
    },
    spkopa: (_file: string | VirtualOutput) => {
      throw new Error("Fake backend: spkopa() is not implemented");
    },
    spkcls: (_handle: SpiceHandle) => {
      throw new Error("Fake backend: spkcls() is not implemented");
    },
    spkw02: () => {
      throw new Error("Fake backend: spkw02() is not implemented");
    },
    spkw03: () => {
      throw new Error("Fake backend: spkw03() is not implemented");
    },
    spkw20: () => {
      throw new Error("Fake backend: spkw20() is not implemented");
    },
    spkw09: () => {
      throw new Error("Fake backend: spkw09() is not implemented");
    },
    spkw12: () => {
      throw new Error("Fake backend: spkw12() is not implemented");
    },
    spkw13: () => {
      throw new Error("Fake backend: spkw13() is not implemented");
    },
    spkw18: () => {
      throw new Error("Fake backend: spkw18() is not implemented");
    },
    spkw05: () => {
      throw new Error("Fake backend: spkw05() is not implemented");
    },
    spkw10: () => {
      throw new Error("Fake backend: spkw10() is not implemented");
    },
    spkw15: () => {
      throw new Error("Fake backend: spkw15() is not implemented");
    },
    spkw17: () => {
      throw new Error("Fake backend: spkw17() is not implemented");
    },
    spk14b: () => {
      throw new Error("Fake backend: spk14b() is not implemented");
    },
    spk14a: () => {
      throw new Error("Fake backend: spk14a() is not implemented");
    },
    spk14e: () => {
      throw new Error("Fake backend: spk14e() is not implemented");
    },
    spkw08: (
      _handle: SpiceHandle,
      _body: number,
      _center: number,
      _frame: string,
      _first: number,
      _last: number,
      _segid: string,
      _degree: number,
      _states: readonly number[] | Float64Array,
      _epoch1: number,
      _step: number,
    ) => {
      throw new Error("Fake backend: spkw08() is not implemented");
    },
    getfov: () => {
      throw new Error("Fake backend: getfov is not implemented");
    },
    getfvn: () => {
      throw new Error("Fake backend: getfvn is not implemented");
    },
    fovray: () => {
      throw new Error("Fake backend: fovray is not implemented");
    },
    fovtrg: () => {
      throw new Error("Fake backend: fovtrg is not implemented");
    },
    dnearp: () => {
      throw new Error("dnearp requires a CSPICE geometry backend");
    },
    surfpv: () => {
      throw new Error("surfpv requires a CSPICE geometry backend");
    },
    tangpt: () => {
      throw new Error("tangpt requires a CSPICE geometry backend");
    },
    illum: () => {
      throw new Error("illum requires a CSPICE geometry backend");
    },
    srfxpt: () => {
      throw new Error("srfxpt requires a CSPICE geometry backend");
    },
    subpt: () => {
      throw new Error("subpt requires a CSPICE geometry backend");
    },
    subsol: () => {
      throw new Error("subsol requires a CSPICE geometry backend");
    },
    edterm: () => {
      throw new Error("edterm requires a CSPICE geometry backend");
    },
    phaseq: () => {
      throw new Error("phaseq requires a CSPICE geometry backend");
    },
    lspcn: () => {
      throw new Error("lspcn requires a CSPICE geometry backend");
    },
    trgsep: () => {
      throw new Error("trgsep requires a CSPICE geometry backend");
    },
    subpnt: (_method, target, et, fixref, abcorr, observer) => {
      void (abcorr satisfies AbCorr | string);

      const targetId = parseBodyRef(target);
      const radius = getBodyRadiusKm(targetId);

      // Position of observer relative target.
      const obsState = getRelativeStateInJ2000(observer, target, et);
      const obsPosJ = [obsState[0], obsState[1], obsState[2]] as SpiceVector3;

      const frame = parseFrameName(fixref);
      const obsPos =
        frame === "J2000"
          ? obsPosJ
          : mxv(
              rotZRowMajor(-FRAME_SPIN_RATE_RAD_PER_SEC[frame] * et),
              obsPosJ,
            );

      const n = vhat(obsPos);
      const spoint = vscale(radius, n);
      const srfvec = vsub(spoint, obsPos);

      return { spoint, trgepc: et, srfvec } satisfies SubPointResult;
    },

    subslr: (_method, target, et, fixref, abcorr, _observer) => {
      void (abcorr satisfies AbCorr | string);

      const targetId = parseBodyRef(target);
      const radius = getBodyRadiusKm(targetId);

      // Position of Sun relative target.
      const sunState = getRelativeStateInJ2000("SUN", target, et);
      const sunPosJ = [sunState[0], sunState[1], sunState[2]] as SpiceVector3;

      const frame = parseFrameName(fixref);
      const sunPos =
        frame === "J2000"
          ? sunPosJ
          : mxv(
              rotZRowMajor(-FRAME_SPIN_RATE_RAD_PER_SEC[frame] * et),
              sunPosJ,
            );

      const n = vhat(sunPos);
      const spoint = vscale(radius, n);
      const srfvec = vsub(spoint, sunPos);

      return { spoint, trgepc: et, srfvec } satisfies SubPointResult;
    },

    latsrf: () => {
      throw new Error("Fake backend: latsrf is not implemented");
    },
    srfnrm: () => {
      throw new Error("Fake backend: srfnrm is not implemented");
    },
    limbpt: () => {
      throw new Error("Fake backend: limbpt is not implemented");
    },
    termpt: () => {
      throw new Error("Fake backend: termpt is not implemented");
    },
    sincpt: (
      _method,
      _target,
      _et,
      _fixref,
      _abcorr,
      _observer,
      _dref,
      _dvec,
    ) => {
      return { found: false };
    },

    ilumin: (_method, target, et, fixref, abcorr, observer, spoint) => {
      void (abcorr satisfies AbCorr | string);

      const frame = parseFrameName(fixref);
      const inv = rotZRowMajor(FRAME_SPIN_RATE_RAD_PER_SEC[frame] * et);

      const spointJ = frame === "J2000" ? spoint : mxv(inv, spoint);

      const sunState = getRelativeStateInJ2000("SUN", target, et);
      const sunPosJ = [sunState[0], sunState[1], sunState[2]] as SpiceVector3;

      const obsState = getRelativeStateInJ2000(observer, target, et);
      const obsPosJ = [obsState[0], obsState[1], obsState[2]] as SpiceVector3;

      // Vectors from surface point.
      const srfToSunJ = vsub(sunPosJ, spointJ);
      const srfToObsJ = vsub(obsPosJ, spointJ);

      const targetId = parseBodyRef(target);
      const normalF = ellipsoidSurfaceNormal(spoint, getBodyRadiiKm(targetId));
      const normalJ = frame === "J2000" ? normalF : mxv(inv, normalF);

      const phase = angleBetween(srfToSunJ, srfToObsJ);
      const incdnc = angleBetween(normalJ, srfToSunJ);
      const emissn = angleBetween(normalJ, srfToObsJ);

      const srfvecJ = vsub(spointJ, obsPosJ);

      const srfvec =
        frame === "J2000"
          ? srfvecJ
          : mxv(
              rotZRowMajor(-FRAME_SPIN_RATE_RAD_PER_SEC[frame] * et),
              srfvecJ,
            );

      return {
        trgepc: et,
        srfvec,
        phase,
        incdnc,
        emissn,
      } satisfies IluminResult;
    },

    occult: (
      _targ1,
      _shape1,
      _frame1,
      _targ2,
      _shape2,
      _frame2,
      abcorr,
      _observer,
      _et,
    ) => {
      void (abcorr satisfies AbCorr | string);
      // Deterministic stub: 0 => "no occultation".
      return 0;
    },

    // --- GF (Geometry Finder) (not implemented in fake backend) ---

    gfsstp: (_step: number) => {
      throw new Error("Fake backend: gfsstp() is not implemented");
    },
    gfstep: (_time: number) => {
      throw new Error("Fake backend: gfstep() is not implemented");
    },
    gfstol: (_value: number) => {
      throw new Error("Fake backend: gfstol() is not implemented");
    },
    gfrefn: (_t1: number, _t2: number, _s1: boolean, _s2: boolean) => {
      throw new Error("Fake backend: gfrefn() is not implemented");
    },
    gfrepi: (_window: SpiceWindow, _begmss: string, _endmss: string) => {
      throw new Error("Fake backend: gfrepi() is not implemented");
    },
    gfbail: () => {
      throw new Error("Fake backend: gfbail() is not implemented");
    },
    gfclrh: () => {
      throw new Error("Fake backend: gfclrh() is not implemented");
    },
    gfinth: () => {
      throw new Error("Fake backend: gfinth() is not implemented");
    },
    gfrepu: () => {
      throw new Error("Fake backend: gfrepu() is not implemented");
    },
    gfrepf: () => {
      throw new Error("Fake backend: gfrepf() is not implemented");
    },
    gfoclt: () => {
      throw new Error("Fake backend: gfoclt requires a scientific backend");
    },
    gfrfov: () => {
      throw new Error("Fake backend: gfrfov requires a scientific backend");
    },
    gftfov: () => {
      throw new Error("Fake backend: gftfov requires a scientific backend");
    },
    gfpa: () => {
      throw new Error("Fake backend: gfpa requires a scientific backend");
    },
    gfposc: () => {
      throw new Error("Fake backend: gfposc requires a scientific backend");
    },
    gfrr: () => {
      throw new Error("Fake backend: gfrr requires a scientific backend");
    },
    gfsntc: () => {
      throw new Error("Fake backend: gfsntc requires a scientific backend");
    },
    gfsubc: () => {
      throw new Error("Fake backend: gfsubc requires a scientific backend");
    },
    gfilum: () => {
      throw new Error("Fake backend: gfilum requires a scientific backend");
    },
    udf: () => {
      throw new Error("Fake backend: udf requires a scientific backend");
    },
    uddf: () => {
      throw new Error("Fake backend: uddf requires a scientific backend");
    },
    uddc: () => {
      throw new Error("Fake backend: uddc requires a scientific backend");
    },
    gfevnt: () => {
      throw new Error("Fake backend: gfevnt is not implemented");
    },
    gffove: () => {
      throw new Error("Fake backend: gffove is not implemented");
    },
    gfocce: () => {
      throw new Error("Fake backend: gfocce is not implemented");
    },
    gfudb: () => {
      throw new Error("Fake backend: gfudb requires a scientific backend");
    },
    gfuds: () => {
      throw new Error("Fake backend: gfuds requires a scientific backend");
    },
    gfsep: (
      _targ1: string,
      _shape1: string,
      _frame1: string,
      _targ2: string,
      _shape2: string,
      _frame2: string,
      _abcorr: AbCorr | string,
      _obsrvr: string,
      _relate: string,
      _refval: number,
      _adjust: number,
      _step: number,
      _nintvls: number,
      _cnfine: SpiceWindow,
      _result: SpiceWindow,
    ) => {
      throw new Error("Fake backend: gfsep() is not implemented");
    },
    gfdist: (
      _target: string,
      _abcorr: AbCorr | string,
      _obsrvr: string,
      _relate: string,
      _refval: number,
      _adjust: number,
      _step: number,
      _nintvls: number,
      _cnfine: SpiceWindow,
      _result: SpiceWindow,
    ) => {
      throw new Error("Fake backend: gfdist() is not implemented");
    },

    // --- file i/o primitives (not implemented in fake backend) ---

    rdtext: () => {
      throw new Error("Fake backend does not model text files");
    },
    putcml: () => {
      throw new Error("Fake backend does not model command state");
    },
    exists: (_path: string) => {
      throw new Error("Fake backend: exists() is not implemented");
    },
    getfat: (_path: string) => {
      throw new Error("Fake backend: getfat() is not implemented");
    },
    dafac: () => {
      throw new Error("Fake backend: dafac() is not implemented");
    },
    dafdc: () => {
      throw new Error("Fake backend: dafdc() is not implemented");
    },
    dafec: () => {
      throw new Error("Fake backend: dafec() is not implemented");
    },
    dafrs: () => {
      throw new Error("Fake backend: dafrs() is not implemented");
    },
    dafps: () => {
      throw new Error("Fake backend: dafps() is not implemented");
    },
    dafus: () => {
      throw new Error("Fake backend: dafus() is not implemented");
    },
    dafgsr: () => {
      throw new Error("Fake backend: dafgsr() is not implemented");
    },
    dafrfr: () => {
      throw new Error("Fake backend: dafrfr() is not implemented");
    },
    dafrda: () => {
      throw new Error("Fake backend: dafrda() is not implemented");
    },
    dafgda: () => {
      throw new Error("Fake backend: dafgda() is not implemented");
    },
    dafbbs: () => {
      throw new Error("Fake backend: dafbbs() is not implemented");
    },
    dafcs: () => {
      throw new Error("Fake backend: dafcs() is not implemented");
    },
    daffpa: () => {
      throw new Error("Fake backend: daffpa() is not implemented");
    },
    dafgh: () => {
      throw new Error("Fake backend: dafgh() is not implemented");
    },
    dafgn: () => {
      throw new Error("Fake backend: dafgn() is not implemented");
    },
    dafgs: () => {
      throw new Error("Fake backend: dafgs() is not implemented");
    },
    dafhsf: () => {
      throw new Error("Fake backend: dafhsf() is not implemented");
    },
    dafopw: () => {
      throw new Error("Fake backend: dafopw() is not implemented");
    },
    dafopr: (_path: string) => {
      throw new Error("Fake backend: dafopr() is not implemented");
    },
    dafcls: (_handle: SpiceHandle) => {
      throw new Error("Fake backend: dafcls() is not implemented");
    },
    dafbfs: (_handle: SpiceHandle) => {
      throw new Error("Fake backend: dafbfs() is not implemented");
    },
    daffna: (_handle: SpiceHandle) => {
      throw new Error("Fake backend: daffna() is not implemented");
    },
    dasac: () => {
      throw new Error("Fake backend does not model dasac");
    },
    dasdc: () => {
      throw new Error("Fake backend does not model dasdc");
    },
    dasec: () => {
      throw new Error("Fake backend does not model dasec");
    },
    dasadc: () => {
      throw new Error("Fake backend does not model dasadc");
    },
    dasadd: () => {
      throw new Error("Fake backend does not model dasadd");
    },
    dasadi: () => {
      throw new Error("Fake backend does not model dasadi");
    },
    dasrdc: () => {
      throw new Error("Fake backend does not model dasrdc");
    },
    dasrdd: () => {
      throw new Error("Fake backend does not model dasrdd");
    },
    dasrdi: () => {
      throw new Error("Fake backend does not model dasrdi");
    },
    dasudc: () => {
      throw new Error("Fake backend does not model dasudc");
    },
    dasudd: () => {
      throw new Error("Fake backend does not model dasudd");
    },
    dasudi: () => {
      throw new Error("Fake backend does not model dasudi");
    },
    dasonw: () => {
      throw new Error("Fake backend does not model dasonw");
    },
    dasops: () => {
      throw new Error("Fake backend does not model dasops");
    },
    dasopw: () => {
      throw new Error("Fake backend does not model dasopw");
    },
    dashfn: () => {
      throw new Error("Fake backend does not model dashfn");
    },
    dashfs: () => {
      throw new Error("Fake backend does not model dashfs");
    },
    daslla: () => {
      throw new Error("Fake backend does not model daslla");
    },
    dasllc: () => {
      throw new Error("Fake backend does not model dasllc");
    },
    dasrfr: () => {
      throw new Error("Fake backend does not model dasrfr");
    },
    daswbr: () => {
      throw new Error("Fake backend does not model daswbr");
    },
    dasopr: (_path: string) => {
      throw new Error("Fake backend: dasopr() is not implemented");
    },
    dascls: (_handle: SpiceHandle) => {
      throw new Error("Fake backend: dascls() is not implemented");
    },
    dlaopn: (
      _path: string,
      _ftype: string,
      _ifname: string,
      _ncomch: number,
    ) => {
      throw new Error("Fake backend: dlaopn() is not implemented");
    },
    dlabbs: () => {
      throw new Error("Fake backend: dlabbs() is not implemented");
    },
    dlabns: () => {
      throw new Error("Fake backend: dlabns() is not implemented");
    },
    dlaens: () => {
      throw new Error("Fake backend: dlaens() is not implemented");
    },
    dlafps: () => {
      throw new Error("Fake backend: dlafps() is not implemented");
    },
    dlabfs: (_handle: SpiceHandle) => {
      throw new Error("Fake backend: dlabfs() is not implemented");
    },
    dlafns: (_handle: SpiceHandle, _descr: DlaDescriptor) => {
      throw new Error("Fake backend: dlafns() is not implemented");
    },
    dlacls: (_handle: SpiceHandle) => {
      throw new Error("Fake backend: dlacls() is not implemented");
    },

    // --- EK (not implemented in fake backend) ---
    ekccnt: () => {
      throw new Error("Fake backend does not model ekccnt");
    },
    ekcii: () => {
      throw new Error("Fake backend does not model ekcii");
    },
    eklef: () => {
      throw new Error("Fake backend does not model eklef");
    },
    eknelt: () => {
      throw new Error("Fake backend does not model eknelt");
    },
    ekpsel: () => {
      throw new Error("Fake backend does not model ekpsel");
    },
    ekssum: () => {
      throw new Error("Fake backend does not model ekssum");
    },
    ekuef: () => {
      throw new Error("Fake backend does not model ekuef");
    },
    ekopr: (_path: string) => {
      throw new Error("Fake backend: ekopr() is not implemented");
    },
    ekopw: (_path: string) => {
      throw new Error("Fake backend: ekopw() is not implemented");
    },
    ekopn: (_path: string, _ifname: string, _ncomch: number) => {
      throw new Error("Fake backend: ekopn() is not implemented");
    },
    ekcls: (_handle: SpiceHandle) => {
      throw new Error("Fake backend: ekcls() is not implemented");
    },
    ekntab: () => {
      throw new Error("Fake backend: ekntab() is not implemented");
    },
    ektnam: (_n: number) => {
      throw new Error("Fake backend: ektnam() is not implemented");
    },
    eknseg: (_handle: SpiceHandle) => {
      throw new Error("Fake backend: eknseg() is not implemented");
    },

    // --- EK query/data ops (not implemented in fake backend) ---
    ekfind: (_query: string) => {
      throw new Error("Fake backend: ekfind() is not implemented");
    },
    ekgc: (_selidx: number, _row: number, _elment: number) => {
      throw new Error("Fake backend: ekgc() is not implemented");
    },
    ekgd: (_selidx: number, _row: number, _elment: number) => {
      throw new Error("Fake backend: ekgd() is not implemented");
    },
    ekgi: (_selidx: number, _row: number, _elment: number) => {
      throw new Error("Fake backend: ekgi() is not implemented");
    },

    ekacec: () => {
      throw new Error("Fake backend does not model ekacec");
    },
    ekaced: () => {
      throw new Error("Fake backend does not model ekaced");
    },
    ekacei: () => {
      throw new Error("Fake backend does not model ekacei");
    },
    ekrcec: () => {
      throw new Error("Fake backend does not model ekrcec");
    },
    ekrced: () => {
      throw new Error("Fake backend does not model ekrced");
    },
    ekrcei: () => {
      throw new Error("Fake backend does not model ekrcei");
    },
    ekucec: () => {
      throw new Error("Fake backend does not model ekucec");
    },
    ekuced: () => {
      throw new Error("Fake backend does not model ekuced");
    },
    ekucei: () => {
      throw new Error("Fake backend does not model ekucei");
    },
    ekops: () => {
      throw new Error("Fake backend does not model ekops");
    },
    ekbseg: () => {
      throw new Error("Fake backend does not model ekbseg");
    },
    ekappr: () => {
      throw new Error("Fake backend does not model ekappr");
    },
    ekinsr: () => {
      throw new Error("Fake backend does not model ekinsr");
    },
    ekdelr: () => {
      throw new Error("Fake backend does not model ekdelr");
    },
    ekifld: (
      _handle: SpiceHandle,
      _tabnam: string,
      _nrows: number,
      _cnames: readonly string[],
      _decls: readonly string[],
    ) => {
      throw new Error("Fake backend: ekifld() is not implemented");
    },
    ekacli: (
      _handle: SpiceHandle,
      _segno: number,
      _column: string,
      _ivals: readonly number[],
      _entszs: readonly number[],
      _nlflgs: readonly boolean[],
      _rcptrs: readonly number[],
    ) => {
      throw new Error("Fake backend: ekacli() is not implemented");
    },
    ekacld: (
      _handle: SpiceHandle,
      _segno: number,
      _column: string,
      _dvals: readonly number[],
      _entszs: readonly number[],
      _nlflgs: readonly boolean[],
      _rcptrs: readonly number[],
    ) => {
      throw new Error("Fake backend: ekacld() is not implemented");
    },
    ekaclc: (
      _handle: SpiceHandle,
      _segno: number,
      _column: string,
      _cvals: readonly string[],
      _entszs: readonly number[],
      _nlflgs: readonly boolean[],
      _rcptrs: readonly number[],
    ) => {
      throw new Error("Fake backend: ekaclc() is not implemented");
    },
    ekffld: (
      _handle: SpiceHandle,
      _segno: number,
      _rcptrs: readonly number[],
    ) => {
      throw new Error("Fake backend: ekffld() is not implemented");
    },

    // --- DSK writer (not implemented in fake backend) ---
    dskopn: (_path: string, _ifname: string, _ncomch: number) => {
      throw new Error("Fake backend: dskopn() is not implemented");
    },
    dskmi2: (
      _nv: number,
      _vrtces: readonly number[],
      _np: number,
      _plates: readonly number[],
      _finscl: number,
      _corscl: number,
      _worksz: number,
      _voxpsz: number,
      _voxlsz: number,
      _makvtl: boolean,
      _spxisz: number,
    ) => {
      throw new Error("Fake backend: dskmi2() is not implemented");
    },
    dskw02: (
      _handle: SpiceHandle,
      _center: number,
      _surfid: number,
      _dclass: number,
      _frame: string,
      _corsys: number,
      _corpar: readonly number[],
      _mncor1: number,
      _mxcor1: number,
      _mncor2: number,
      _mxcor2: number,
      _mncor3: number,
      _mxcor3: number,
      _first: number,
      _last: number,
      _nv: number,
      _vrtces: readonly number[],
      _np: number,
      _plates: readonly number[],
      _spaixd: readonly number[],
      _spaixi: readonly number[],
    ) => {
      throw new Error("Fake backend: dskw02() is not implemented");
    },

    // -- DSK ----------------------------------------------------------------

    illum_pl02: () => {
      throw new Error("Fake backend: illum_pl02 is not implemented");
    },
    illum_plid_pl02: () => {
      throw new Error("Fake backend: illum_plid_pl02 is not implemented");
    },
    limb_pl02: () => {
      throw new Error("Fake backend: limb_pl02 is not implemented");
    },
    llgrid_pl02: () => {
      throw new Error("Fake backend: llgrid_pl02 is not implemented");
    },
    subpt_pl02: () => {
      throw new Error("Fake backend: subpt_pl02 is not implemented");
    },
    subsol_pl02: () => {
      throw new Error("Fake backend: subsol_pl02 is not implemented");
    },
    term_pl02: () => {
      throw new Error("Fake backend: term_pl02 is not implemented");
    },
    dskx02: () => {
      throw new Error("Fake backend: dskx02 is not implemented");
    },
    dskxsi: () => {
      throw new Error("Fake backend: dskxsi is not implemented");
    },
    dskxv: () => {
      throw new Error("Fake backend: dskxv is not implemented");
    },
    dskgtl: () => {
      throw new Error("Fake backend: dskgtl is not implemented");
    },
    dskstl: () => {
      throw new Error("Fake backend: dskstl is not implemented");
    },
    dskobj: (_dsk: string, _bodids: SpiceIntCell) => {
      throw new Error("Fake backend: dskobj() is not implemented");
    },
    dsksrf: (_dsk: string, _bodyid: number, _srfids: SpiceIntCell) => {
      throw new Error("Fake backend: dsksrf() is not implemented");
    },
    dskgd: (_handle: SpiceHandle, _dladsc: DlaDescriptor) => {
      throw new Error("Fake backend: dskgd() is not implemented");
    },
    pltar: () => {
      throw new Error("Fake backend: pltar() is not implemented");
    },
    pltexp: () => {
      throw new Error("Fake backend: pltexp() is not implemented");
    },
    pltnp: () => {
      throw new Error("Fake backend: pltnp() is not implemented");
    },
    pltnrm: () => {
      throw new Error("Fake backend: pltnrm() is not implemented");
    },
    pltvol: () => {
      throw new Error("Fake backend: pltvol() is not implemented");
    },
    dskrb2: () => {
      throw new Error("Fake backend: dskrb2() is not implemented");
    },
    dskd02: () => {
      throw new Error("Fake backend: dskd02() is not implemented");
    },
    dski02: () => {
      throw new Error("Fake backend: dski02() is not implemented");
    },
    dskn02: () => {
      throw new Error("Fake backend: dskn02() is not implemented");
    },
    dskp02: () => {
      throw new Error("Fake backend: dskp02() is not implemented");
    },
    dskv02: () => {
      throw new Error("Fake backend: dskv02() is not implemented");
    },
    dskz02: () => {
      throw new Error("Fake backend: dskz02() is not implemented");
    },
    dskcls: () => {
      throw new Error("Fake backend: dskcls() is not implemented");
    },
    dskb02: (_handle: SpiceHandle, _dladsc: DlaDescriptor) => {
      throw new Error("Fake backend: dskb02() is not implemented");
    },

    // -- Cells + windows -----------------------------------------------------
    //
    // The fake backend is intentionally minimal and does not attempt to
    // simulate CSPICE cell/window semantics.

    newIntCell: (_size) => {
      throw new Error(spiceCellUnsupported);
    },
    newDoubleCell: (_size) => {
      throw new Error(spiceCellUnsupported);
    },
    newCharCell: (_size, _length) => {
      throw new Error(spiceCellUnsupported);
    },
    newWindow: (_maxIntervals) => {
      throw new Error(spiceCellUnsupported);
    },
    freeCell: (_cell) => {
      throw new Error(spiceCellUnsupported);
    },
    freeWindow: (_window) => {
      throw new Error(spiceCellUnsupported);
    },

    ssize: (_size, _cell) => {
      throw new Error(spiceCellUnsupported);
    },
    scard: (_card, _cell) => {
      throw new Error(spiceCellUnsupported);
    },
    card: (_cell) => {
      throw new Error(spiceCellUnsupported);
    },
    size: (_cell) => {
      throw new Error(spiceCellUnsupported);
    },
    valid: (_size, _n, _cell) => {
      throw new Error(spiceCellUnsupported);
    },
    insrti: (_item, _cell) => {
      throw new Error(spiceCellUnsupported);
    },
    insrtd: (_item, _cell) => {
      throw new Error(spiceCellUnsupported);
    },
    appndc: () => {
      throw new Error(spiceCellUnsupported);
    },
    appndd: () => {
      throw new Error(spiceCellUnsupported);
    },
    appndi: () => {
      throw new Error(spiceCellUnsupported);
    },
    elemc: () => {
      throw new Error(spiceCellUnsupported);
    },
    elemd: () => {
      throw new Error(spiceCellUnsupported);
    },
    elemi: () => {
      throw new Error(spiceCellUnsupported);
    },
    diff: () => {
      throw new Error(spiceCellUnsupported);
    },
    inter: () => {
      throw new Error(spiceCellUnsupported);
    },
    sdiff: () => {
      throw new Error(spiceCellUnsupported);
    },
    union: () => {
      throw new Error(spiceCellUnsupported);
    },
    set: () => {
      throw new Error(spiceCellUnsupported);
    },
    removc: () => {
      throw new Error(spiceCellUnsupported);
    },
    removd: () => {
      throw new Error(spiceCellUnsupported);
    },
    removi: () => {
      throw new Error(spiceCellUnsupported);
    },
    ordc: () => {
      throw new Error(spiceCellUnsupported);
    },
    ordd: () => {
      throw new Error(spiceCellUnsupported);
    },
    ordi: () => {
      throw new Error(spiceCellUnsupported);
    },
    copy: () => {
      throw new Error(spiceCellUnsupported);
    },
    insrtc: (_item, _cell) => {
      throw new Error(spiceCellUnsupported);
    },
    cellGeti: (_cell, _index) => {
      throw new Error(spiceCellUnsupported);
    },
    cellGetd: (_cell, _index) => {
      throw new Error(spiceCellUnsupported);
    },
    cellGetc: (_cell, _index) => {
      throw new Error(spiceCellUnsupported);
    },
    wncomd: () => {
      throw new Error("Fake backend does not model wncomd()");
    },
    wncond: () => {
      throw new Error("Fake backend does not model wncond()");
    },
    wndifd: () => {
      throw new Error("Fake backend does not model wndifd()");
    },
    wnelmd: () => {
      throw new Error("Fake backend does not model wnelmd()");
    },
    wnexpd: () => {
      throw new Error("Fake backend does not model wnexpd()");
    },
    wnextd: () => {
      throw new Error("Fake backend does not model wnextd()");
    },
    wnfild: () => {
      throw new Error("Fake backend does not model wnfild()");
    },
    wnfltd: () => {
      throw new Error("Fake backend does not model wnfltd()");
    },
    wnincd: () => {
      throw new Error("Fake backend does not model wnincd()");
    },
    wnintd: () => {
      throw new Error("Fake backend does not model wnintd()");
    },
    wnreld: () => {
      throw new Error("Fake backend does not model wnreld()");
    },
    wnsumd: () => {
      throw new Error("Fake backend does not model wnsumd()");
    },
    wnunid: () => {
      throw new Error("Fake backend does not model wnunid()");
    },

    wninsd: (_left, _right, _window) => {
      throw new Error(spiceCellUnsupported);
    },
    wncard: (_window) => {
      throw new Error(spiceCellUnsupported);
    },
    wnfetd: (_window, _index) => {
      throw new Error(spiceCellUnsupported);
    },
    wnvald: (_size, _n, _window) => {
      throw new Error(spiceCellUnsupported);
    },

    // Toy coordinate conversions; these do not execute CSPICE.
    cyllat: (radius, lon, z) => ({
      radius: Math.hypot(radius, z),
      lon,
      lat: radius === 0 && z === 0 ? 0 : Math.atan2(z, radius),
    }),
    cylrec: (radius, lon, z) => [
      radius * Math.cos(lon),
      radius * Math.sin(lon),
      z,
    ],
    cylsph: (radius, lon, z) => ({
      radius: Math.hypot(radius, z),
      colat: radius === 0 && z === 0 ? 0 : Math.atan2(radius, z),
      lon,
    }),
    latcyl: (radius, lon, lat) => ({
      radius: radius * Math.cos(lat),
      lon,
      z: radius * Math.sin(lat),
    }),
    latsph: (radius, lon, lat) => ({ radius, colat: Math.PI / 2 - lat, lon }),
    reccyl: (rect) => {
      const lon =
        rect[0] === 0 && rect[1] === 0 ? 0 : Math.atan2(rect[1], rect[0]);
      return {
        radius: Math.hypot(rect[0], rect[1]),
        lon: lon < 0 ? lon + TWO_PI : lon,
        z: rect[2],
      };
    },
    sphcyl: (radius, colat, lon) => ({
      radius: radius * Math.sin(colat),
      lon,
      z: radius * Math.cos(colat),
    }),
    sphlat: (radius, colat, lon) => ({ radius, lon, lat: Math.PI / 2 - colat }),

    // Toy vector combinations for facade tests, not a CSPICE numerical oracle.
    vlcom: (a, v1, b, v2) => [
      a * v1[0] + b * v2[0],
      a * v1[1] + b * v2[1],
      a * v1[2] + b * v2[2],
    ],
    vlcom3: (a, v1, b, v2, c, v3) => [
      a * v1[0] + b * v2[0] + c * v3[0],
      a * v1[1] + b * v2[1] + c * v3[1],
      a * v1[2] + b * v2[2] + c * v3[2],
    ],
    vperp: (a, b) => {
      const denominator = vdot([...b], [...b]);
      if (denominator === 0) return [0, 0, 0];
      return vsub([...a], vscale(vdot([...a], [...b]) / denominator, [...b]));
    },
    vproj: (a, b) => {
      const denominator = vdot([...b], [...b]);
      if (denominator === 0) return [0, 0, 0];
      return vscale(vdot([...a], [...b]) / denominator, [...b]);
    },
    vrel: (a, b) => {
      const denominator = Math.max(vnorm([...a]), vnorm([...b]));
      return denominator === 0 ? 0 : vnorm(vsub([...a], [...b])) / denominator;
    },
    vrotv: (v, axis, theta) =>
      mxv(axisAngleToRotationRowMajor([...axis], theta), [...v]),
    rotvec: (v, angle, axis) => {
      assertSpiceInt32(axis, "rotvec(axis)");
      // The fake's helper builds an active matrix; negate for coordinate rotation.
      return mxv(rotateRowMajor(-angle, axis), [...v]);
    },
    vtmv: (v1, matrix, v2) => vdot([...v1], mxv(matrix, [...v2])),

    // Toy coordinate conversions for facade tests, not a numerical oracle.
    azlrec: (range, az, el, azccw, elplsz) => [
      range * Math.cos(el) * Math.cos(az),
      (azccw ? 1 : -1) * range * Math.cos(el) * Math.sin(az),
      (elplsz ? 1 : -1) * range * Math.sin(el),
    ],
    recazl: (rect, azccw, elplsz) => {
      const range = Math.hypot(...rect);
      const az =
        rect[0] === 0 && rect[1] === 0
          ? 0
          : Math.atan2((azccw ? 1 : -1) * rect[1], rect[0]);
      return {
        range,
        az: az < 0 ? az + TWO_PI : az,
        el:
          range === 0
            ? 0
            : Math.atan2(
                (elplsz ? 1 : -1) * rect[2],
                Math.hypot(rect[0], rect[1]),
              ),
      };
    },
    pgrrec: (body, lon, lat, alt, re, f) =>
      georec(fakePlanetographicSense(body) * lon, lat, alt, re, f),
    recpgr: (body, rect, re, f) => {
      const sense = fakePlanetographicSense(body);
      const result = recgeo([...rect], re, f);
      const lon = sense * result.lon;
      return {
        lon: lon < 0 ? lon + TWO_PI : lon,
        lat: result.lat,
        alt: result.alt,
      };
    },
    radrec: (range, ra, dec) => [
      range * Math.cos(dec) * Math.cos(ra),
      range * Math.cos(dec) * Math.sin(ra),
      range * Math.sin(dec),
    ],
    recrad: (rect) => {
      const range = Math.hypot(...rect);
      const ra =
        rect[0] === 0 && rect[1] === 0 ? 0 : Math.atan2(rect[1], rect[0]);
      return {
        range,
        ra: ra < 0 ? ra + TWO_PI : ra,
        dec:
          range === 0 ? 0 : Math.atan2(rect[2], Math.hypot(rect[0], rect[1])),
      };
    },
    srfrec: (body, lon, lat) => {
      assertSpiceInt32(body, "srfrec(body)");
      const entry = kernelPool.get(`BODY${body}_RADII`);
      if (entry?.type !== "N" || entry.values.length !== 3)
        throw new Error("Fake backend: srfrec requires three radii");
      const [a, b, c] = entry.values;
      if (
        a === undefined ||
        b === undefined ||
        c === undefined ||
        !(a > 0 && b > 0 && c > 0)
      )
        throw new Error("Fake backend: srfrec requires positive radii");
      const x = Math.cos(lon) * Math.cos(lat);
      const y = Math.sin(lon) * Math.cos(lat);
      const z = Math.sin(lat);
      const scale = 1 / Math.hypot(x / a, y / b, z / c);
      return [scale * x, scale * y, scale * z];
    },

    // Toy scalar operations for facade tests, not CSPICE numerical oracles.
    brcktd: (value, end1, end2) =>
      Math.max(Math.min(end1, end2), Math.min(Math.max(end1, end2), value)),
    brckti: (value, end1, end2) => {
      assertSpiceInt32(value, "brckti(value)");
      assertSpiceInt32(end1, "brckti(end1)");
      assertSpiceInt32(end2, "brckti(end2)");
      return Math.max(
        Math.min(end1, end2),
        Math.min(Math.max(end1, end2), value),
      );
    },
    convrt: (value, inUnit, outUnit) => {
      // Deliberately small, exact unit subset; do not copy scientific constants.
      const units: Readonly<Record<string, readonly [string, number]>> = {
        M: ["distance", 1],
        METERS: ["distance", 1],
        KM: ["distance", 1000],
        KILOMETERS: ["distance", 1000],
        SECONDS: ["time", 1],
        MINUTES: ["time", 60],
        HOURS: ["time", 3600],
        DAYS: ["time", 86400],
        RADIANS: ["angle", 1],
        DEGREES: ["angle", Math.PI / 180],
      };
      const inName = inUnit.toUpperCase();
      const outName = outUnit.toUpperCase();
      const source = Object.hasOwn(units, inName) ? units[inName] : undefined;
      const target = Object.hasOwn(units, outName) ? units[outName] : undefined;
      if (!source || !target || source[0] !== target[0])
        throw new Error(
          "Fake backend: unsupported or incompatible conversion units",
        );
      return (value * source[1]) / target[1];
    },
    sumad: (values) => values.reduce((sum, value) => sum + value, 0),
    sumai: (values) => {
      let sum = 0;
      for (const value of values) {
        assertSpiceInt32(value, "sumai value");
        sum += value;
        assertSpiceInt32(sum, "sumai prefix sum");
      }
      return sum;
    },
    maxd: (values) => {
      if (values.length > 30)
        throw new RangeError("maxd accepts at most 30 values");
      return values.length === 0 ? 0 : Math.max(...values);
    },
    maxi: (values) => {
      if (values.length > 30)
        throw new RangeError("maxi accepts at most 30 values");
      for (const value of values) assertSpiceInt32(value, "maxi value");
      return values.length === 0 ? 0 : Math.max(...values);
    },
    mind: (values) => {
      if (values.length > 30)
        throw new RangeError("mind accepts at most 30 values");
      return values.length === 0 ? 0 : Math.min(...values);
    },
    mini: (values) => {
      if (values.length > 30)
        throw new RangeError("mini accepts at most 30 values");
      for (const value of values) assertSpiceInt32(value, "mini value");
      return values.length === 0 ? 0 : Math.min(...values);
    },

    // Toy state derivatives; real backends call each corresponding CSPICE routine.
    ducrss: (a, b) =>
      fakeStateUnit(fakeStateCross(fakeScaledState(a), fakeScaledState(b))),
    dvcrss: (a, b) => fakeStateCross(a, b),
    dvdot: (a, b) =>
      a[0] * b[3] +
      a[1] * b[4] +
      a[2] * b[5] +
      a[3] * b[0] +
      a[4] * b[1] +
      a[5] * b[2],
    dvhat: (state) => fakeStateUnit(state),
    dvnorm: (state) =>
      vdot(vhat([state[0], state[1], state[2]]), [
        state[3],
        state[4],
        state[5],
      ]),
    dvsep: (a, b) => {
      const u1 = fakeStateUnit(a);
      const u2 = fakeStateUnit(b);
      const p1: SpiceVector3 = [u1[0], u1[1], u1[2]];
      const p2: SpiceVector3 = [u2[0], u2[1], u2[2]];
      const denominator = vnorm(vcrss(p1, p2));
      if (denominator === 0) return 0;
      return (
        -(vdot(p1, [u2[3], u2[4], u2[5]]) + vdot([u1[3], u1[4], u1[5]], p2)) /
        denominator
      );
    },

    // This fake intentionally does not model polynomial numerics.
    chbder: () => {
      throw new Error("Fake backend does not model chbder()");
    },
    chbigr: () => {
      throw new Error("Fake backend does not model chbigr()");
    },
    chbint: () => {
      throw new Error("Fake backend does not model chbint()");
    },
    chbval: () => {
      throw new Error("Fake backend does not model chbval()");
    },
    polyds: () => {
      throw new Error("Fake backend does not model polyds()");
    },
    rquad: () => {
      throw new Error("Fake backend does not model rquad()");
    },

    // This fake intentionally does not model interpolation numerics.
    hrmesp: () => {
      throw new Error("Fake backend does not model hrmesp()");
    },
    hrmint: () => {
      throw new Error("Fake backend does not model hrmint()");
    },
    lgresp: () => {
      throw new Error("Fake backend does not model lgresp()");
    },
    lgrind: () => {
      throw new Error("Fake backend does not model lgrind()");
    },
    lgrint: () => {
      throw new Error("Fake backend does not model lgrint()");
    },
    qderiv: () => {
      throw new Error("Fake backend does not model qderiv()");
    },

    clearc: () => {
      throw new Error("Fake backend does not model clearc()");
    },
    cleard: () => {
      throw new Error("Fake backend does not model cleard()");
    },
    cleari: () => {
      throw new Error("Fake backend does not model cleari()");
    },
    filld: () => {
      throw new Error("Fake backend does not model filld()");
    },
    filli: () => {
      throw new Error("Fake backend does not model filli()");
    },
    moved: () => {
      throw new Error("Fake backend does not model moved()");
    },

    // Toy fixed matrices for facade tests, not a CSPICE numerical oracle.
    eul2m: () => {
      throw new Error("Fake backend: eul2m() is not implemented");
    },
    m2eul: () => {
      throw new Error("Fake backend: m2eul() is not implemented");
    },
    m2q: () => {
      throw new Error("Fake backend: m2q() is not implemented");
    },
    q2m: () => {
      throw new Error("Fake backend: q2m() is not implemented");
    },
    qxq: () => {
      throw new Error("Fake backend: qxq() is not implemented");
    },
    qdq2av: () => {
      throw new Error("Fake backend: qdq2av() is not implemented");
    },
    raxisa: () => {
      throw new Error("Fake backend: raxisa() is not implemented");
    },
    dazldr: () => {
      throw new Error("Fake backend: dazldr() is not implemented");
    },
    dcyldr: () => {
      throw new Error("Fake backend: dcyldr() is not implemented");
    },
    dgeodr: () => {
      throw new Error("Fake backend: dgeodr() is not implemented");
    },
    dlatdr: () => {
      throw new Error("Fake backend: dlatdr() is not implemented");
    },
    dpgrdr: () => {
      throw new Error("Fake backend: dpgrdr() is not implemented");
    },
    drdazl: () => {
      throw new Error("Fake backend: drdazl() is not implemented");
    },
    drdcyl: () => {
      throw new Error("Fake backend: drdcyl() is not implemented");
    },
    drdgeo: () => {
      throw new Error("Fake backend: drdgeo() is not implemented");
    },
    drdlat: () => {
      throw new Error("Fake backend: drdlat() is not implemented");
    },
    drdpgr: () => {
      throw new Error("Fake backend: drdpgr() is not implemented");
    },
    drdsph: () => {
      throw new Error("Fake backend: drdsph() is not implemented");
    },
    dsphdr: () => {
      throw new Error("Fake backend: dsphdr() is not implemented");
    },
    det: (m) => fakeMatrixDet(m),
    diags2: (symmat) => {
      const a = symmat[0],
        b = symmat[1],
        c = symmat[3];
      if (b === 0) return { diag: [a, 0, 0, c], rotate: [1, 0, 0, 1] };
      let angle = Math.atan2(2 * b, a - c) / 2;
      if (angle > Math.PI / 4) angle -= Math.PI / 2;
      if (angle < -Math.PI / 4) angle += Math.PI / 2;
      const co = Math.cos(angle),
        si = Math.sin(angle);
      return {
        diag: [
          a * co * co + 2 * b * co * si + c * si * si,
          0,
          0,
          a * si * si - 2 * b * co * si + c * co * co,
        ],
        rotate: [co, -si, si, co],
      };
    },
    ident: () => brandMat3RowMajor([1, 0, 0, 0, 1, 0, 0, 0, 1]),
    invert: (m) => {
      const d = fakeMatrixDet(m);
      if (Math.abs(d) < 1e-16)
        return brandMat3RowMajor([0, 0, 0, 0, 0, 0, 0, 0, 0]);
      return brandMat3RowMajorResult([
        (m[4] * m[8] - m[5] * m[7]) / d,
        (m[2] * m[7] - m[1] * m[8]) / d,
        (m[1] * m[5] - m[2] * m[4]) / d,
        (m[5] * m[6] - m[3] * m[8]) / d,
        (m[0] * m[8] - m[2] * m[6]) / d,
        (m[2] * m[3] - m[0] * m[5]) / d,
        (m[3] * m[7] - m[4] * m[6]) / d,
        (m[1] * m[6] - m[0] * m[7]) / d,
        (m[0] * m[4] - m[1] * m[3]) / d,
      ]);
    },
    invort: (m) => {
      const result: number[] = [];
      for (let column = 0; column < 3; column++) {
        const norm = Math.hypot(m[column]!, m[column + 3]!, m[column + 6]!);
        if (norm === 0) throw new Error("SPICE(ZEROLENGTHCOLUMN)");
        if (norm < 1 && norm * Number.MAX_VALUE < 1)
          throw new Error("SPICE(COLUMNTOOSMALL)");
        for (let row = 0; row < 3; row++)
          result.push(m[row * 3 + column]! / norm / norm);
      }
      return brandMat3RowMajorResult(result);
    },
    isrot: (m, ntol, dtol) => {
      if (ntol < 0 || dtol < 0) throw new Error("SPICE(VALUEOUTOFRANGE)");
      const norms = [
        Math.hypot(m[0], m[3], m[6]),
        Math.hypot(m[1], m[4], m[7]),
        Math.hypot(m[2], m[5], m[8]),
      ];
      const determinant =
        fakeMatrixDet(m) / (norms[0]! * norms[1]! * norms[2]!);
      return (
        norms.every((n) => n >= 1 - ntol && n <= 1 + ntol) &&
        determinant >= 1 - dtol &&
        determinant <= 1 + dtol
      );
    },
    mequ: (m) => brandMat3RowMajorResult(m),
    mtxm: (a, b) => mmul3(fakeMatrixTranspose(a), b),
    mxmt: (a, b) => mmul3(a, fakeMatrixTranspose(b)),
    trace: (m) => m[0] + m[4] + m[8],
    xpose: (m) => fakeMatrixTranspose(m),

    // Toy general-vector operations; real backends call each CSPICE routine.
    mequg: () => {
      throw new Error("Fake backend: mequg() is not implemented");
    },
    mtxmg: () => {
      throw new Error("Fake backend: mtxmg() is not implemented");
    },
    mtxvg: () => {
      throw new Error("Fake backend: mtxvg() is not implemented");
    },
    mxmg: () => {
      throw new Error("Fake backend: mxmg() is not implemented");
    },
    mxmtg: () => {
      throw new Error("Fake backend: mxmtg() is not implemented");
    },
    mxvg: () => {
      throw new Error("Fake backend: mxvg() is not implemented");
    },
    vtmvg: () => {
      throw new Error("Fake backend: vtmvg() is not implemented");
    },
    xposeg: () => {
      throw new Error("Fake backend: xposeg() is not implemented");
    },
    vaddg: (a, b) => {
      fakeGeneralDimensions(a, b);
      return a.map((value, i) => value + b[i]!);
    },
    vdistg: (a, b) => {
      fakeGeneralDimensions(a, b);
      return fakeGeneralNorm(a.map((value, i) => value - b[i]!));
    },
    vdotg: (a, b) => {
      fakeGeneralDimensions(a, b);
      return a.reduce((sum, value, i) => sum + value * b[i]!, 0);
    },
    vequg: (v) => [...v],
    vhatg: (v) => {
      const norm = fakeGeneralNorm(v);
      return v.map((value) => (norm === 0 ? 0 : value / norm));
    },
    vlcomg: (a, v1, b, v2) => {
      fakeGeneralDimensions(v1, v2);
      return v1.map((value, i) => a * value + b * v2[i]!);
    },
    vminug: (v) => v.map((value) => -value),
    vnormg: (v) => fakeGeneralNorm(v),
    vprojg: (a, b) => {
      fakeGeneralDimensions(a, b);
      const denominator = b.reduce((sum, value) => sum + value * value, 0);
      const numerator = a.reduce((sum, value, i) => sum + value * b[i]!, 0);
      const scale = denominator === 0 ? 0 : numerator / denominator;
      return b.map((value) => scale * value);
    },
    vrelg: (a, b) => {
      fakeGeneralDimensions(a, b);
      const denominator = Math.max(fakeGeneralNorm(a), fakeGeneralNorm(b));
      return denominator === 0
        ? 0
        : fakeGeneralNorm(a.map((value, i) => value - b[i]!)) / denominator;
    },
    vsclg: (s, v) => v.map((value) => s * value),
    vsepg: (a, b) => {
      fakeGeneralDimensions(a, b);
      const denominator = fakeGeneralNorm(a) * fakeGeneralNorm(b);
      if (denominator === 0) return 0;
      const dot = a.reduce((sum, value, i) => sum + value * b[i]!, 0);
      return Math.acos(clamp(dot / denominator, -1, 1));
    },
    vsubg: (a, b) => {
      fakeGeneralDimensions(a, b);
      return a.map((value, i) => value - b[i]!);
    },
    vzerog: (v) => v.length > 0 && v.every((value) => value === 0),
    unormg: (v) => {
      const norm = fakeGeneralNorm(v);
      return { unit: v.map((value) => (norm === 0 ? 0 : value / norm)), norm };
    },

    // This fake does not model CSPICE string and wildcard semantics.
    cpos: () => {
      throw new Error("Fake backend does not model cpos()");
    },
    cposr: () => {
      throw new Error("Fake backend does not model cposr()");
    },
    ncpos: () => {
      throw new Error("Fake backend does not model ncpos()");
    },
    ncposr: () => {
      throw new Error("Fake backend does not model ncposr()");
    },
    pos: () => {
      throw new Error("Fake backend does not model pos()");
    },
    posr: () => {
      throw new Error("Fake backend does not model posr()");
    },
    esrchc: () => {
      throw new Error("Fake backend does not model esrchc()");
    },
    dp2hx: () => {
      throw new Error("Fake backend does not model dp2hx()");
    },
    hx2dp: () => {
      throw new Error("Fake backend does not model hx2dp()");
    },
    prsdp: () => {
      throw new Error("Fake backend does not model prsdp()");
    },
    prsint: () => {
      throw new Error("Fake backend does not model prsint()");
    },
    repmc: () => {
      throw new Error("Fake backend does not model repmc()");
    },
    repmct: () => {
      throw new Error("Fake backend does not model repmct()");
    },
    repmd: () => {
      throw new Error("Fake backend does not model repmd()");
    },
    repmf: () => {
      throw new Error("Fake backend does not model repmf()");
    },
    repmi: () => {
      throw new Error("Fake backend does not model repmi()");
    },
    repml: () => {
      throw new Error("Fake backend does not model repml()");
    },
    repmot: () => {
      throw new Error("Fake backend does not model repmot()");
    },
    nextwd: () => {
      throw new Error("Fake backend does not model nextwd()");
    },
    nthwd: () => {
      throw new Error("Fake backend does not model nthwd()");
    },
    lparse: () => {
      throw new Error("Fake backend does not model lparse()");
    },
    lparss: () => {
      throw new Error("Fake backend does not model lparss()");
    },
    lparsm: () => {
      throw new Error("Fake backend does not model lparsm()");
    },
    lx4dec: () => {
      throw new Error("Fake backend does not model lx4dec()");
    },
    lx4num: () => {
      throw new Error("Fake backend does not model lx4num()");
    },
    lx4sgn: () => {
      throw new Error("Fake backend does not model lx4sgn()");
    },
    lx4uns: () => {
      throw new Error("Fake backend does not model lx4uns()");
    },
    lxqstr: () => {
      throw new Error("Fake backend does not model lxqstr()");
    },
    cmprss: () => {
      throw new Error("Fake backend does not model cmprss()");
    },
    eqstr: () => {
      throw new Error("Fake backend does not model eqstr()");
    },
    iswhsp: () => {
      throw new Error("Fake backend does not model iswhsp()");
    },
    lastnb: () => {
      throw new Error("Fake backend does not model lastnb()");
    },
    lcase: () => {
      throw new Error("Fake backend does not model lcase()");
    },
    ucase: () => {
      throw new Error("Fake backend does not model ucase()");
    },
    matchi: () => {
      throw new Error("Fake backend does not model matchi()");
    },
    matchw: () => {
      throw new Error("Fake backend does not model matchw()");
    },

    bschoc: () => {
      throw new Error("Fake backend does not model bschoc()");
    },
    bschoi: () => {
      throw new Error("Fake backend does not model bschoi()");
    },
    bsrchc: () => {
      throw new Error("Fake backend does not model bsrchc()");
    },
    bsrchd: () => {
      throw new Error("Fake backend does not model bsrchd()");
    },
    bsrchi: () => {
      throw new Error("Fake backend does not model bsrchi()");
    },
    isrchc: () => {
      throw new Error("Fake backend does not model isrchc()");
    },
    isrchd: () => {
      throw new Error("Fake backend does not model isrchd()");
    },
    isrchi: () => {
      throw new Error("Fake backend does not model isrchi()");
    },
    isordv: () => {
      throw new Error("Fake backend does not model isordv()");
    },
    orderc: () => {
      throw new Error("Fake backend does not model orderc()");
    },
    orderd: () => {
      throw new Error("Fake backend does not model orderd()");
    },
    orderi: () => {
      throw new Error("Fake backend does not model orderi()");
    },
    reordc: () => {
      throw new Error("Fake backend does not model reordc()");
    },
    reordd: () => {
      throw new Error("Fake backend does not model reordd()");
    },
    reordi: () => {
      throw new Error("Fake backend does not model reordi()");
    },
    reordl: () => {
      throw new Error("Fake backend does not model reordl()");
    },
    shellc: () => {
      throw new Error("Fake backend does not model shellc()");
    },
    shelld: () => {
      throw new Error("Fake backend does not model shelld()");
    },
    shelli: () => {
      throw new Error("Fake backend does not model shelli()");
    },
    lstlec: () => {
      throw new Error("Fake backend does not model lstlec()");
    },
    lstled: () => {
      throw new Error("Fake backend does not model lstled()");
    },
    lstlei: () => {
      throw new Error("Fake backend does not model lstlei()");
    },
    lstltc: () => {
      throw new Error("Fake backend does not model lstltc()");
    },
    lstltd: () => {
      throw new Error("Fake backend does not model lstltd()");
    },
    lstlti: () => {
      throw new Error("Fake backend does not model lstlti()");
    },

    reclat: (rect) => {
      const x = rect[0];
      const y = rect[1];
      const z = rect[2];
      const radius = vnorm(rect);
      const lon = Math.atan2(y, x);
      const lat = radius === 0 ? 0 : Math.asin(clamp(z / radius, -1, 1));
      return { radius, lon, lat };
    },

    latrec: (radius, lon, lat) => {
      const clat = Math.cos(lat);
      return [
        radius * clat * Math.cos(lon),
        radius * clat * Math.sin(lon),
        radius * Math.sin(lat),
      ];
    },

    recsph: (rect) => {
      const x = rect[0];
      const y = rect[1];
      const z = rect[2];
      const radius = vnorm(rect);
      const lon = Math.atan2(y, x);
      const colat = radius === 0 ? 0 : Math.acos(clamp(z / radius, -1, 1));
      return { radius, colat, lon };
    },

    sphrec: (radius, colat, lon) => {
      const slat = Math.sin(Math.PI / 2 - colat);
      const clat = Math.cos(Math.PI / 2 - colat);
      return [
        radius * clat * Math.cos(lon),
        radius * clat * Math.sin(lon),
        radius * slat,
      ];
    },

    // Toy vector operations; these do not execute CSPICE or serve as an oracle.
    vdist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
    vequ: (v) => [v[0], v[1], v[2]],
    vpack: (x, y, z) => [x, y, z],
    vupack: (v) => ({ x: v[0], y: v[1], z: v[2] }),
    vzero: (v) => v[0] === 0 && v[1] === 0 && v[2] === 0,
    unorm: (v) => {
      const norm = Math.hypot(v[0], v[1], v[2]);
      const unit: SpiceVector3 =
        norm === 0 ? [0, 0, 0] : [v[0] / norm, v[1] / norm, v[2] / norm];
      return { unit, norm };
    },
    ucrss: (a, b) => {
      const x = a[1] * b[2] - a[2] * b[1];
      const y = a[2] * b[0] - a[0] * b[2];
      const z = a[0] * b[1] - a[1] * b[0];
      const norm = Math.hypot(x, y, z);
      return norm === 0 ? [0, 0, 0] : [x / norm, y / norm, z / norm];
    },
    vsep: (a, b) => {
      const na = Math.hypot(a[0], a[1], a[2]),
        nb = Math.hypot(b[0], b[1], b[2]);
      if (na === 0 || nb === 0) return 0;
      return Math.acos(
        clamp(
          (a[0] / na) * (b[0] / nb) +
            (a[1] / na) * (b[1] / nb) +
            (a[2] / na) * (b[2] / nb),
          -1,
          1,
        ),
      );
    },

    vnorm: (v) => vnorm(v),
    vhat: (v) => vhat(v),
    vdot: (a, b) => vdot(a, b),
    vcrss: (a, b) => vcrss(a, b),

    mxv: (m, v) => mxv(m, v),
    mtxv: (m, v) => mtxv(m, v),

    vadd: (a, b) => vadd(a, b),
    vsub: (a, b) => vsub(a, b),
    vminus: (v) => vscale(-1, v),
    vscl: (s, v) => vscale(s, v),

    mxm: (a, b) => mmul3(a, b),

    rotate: (angle, axis) => rotateRowMajor(angle, axis),
    // CSPICE rotmat_c left-multiplies: mout = rotate(angle, axis) * m
    rotmat: (m, angle, axis) => mmul3(rotateRowMajor(angle, axis), m),
    axisar: (axis, angle) => axisAngleToRotationRowMajor(axis, angle),

    georec: (lon, lat, alt, re, f) => georec(lon, lat, alt, re, f),
    recgeo: (rect, re, f) => recgeo(rect, re, f),
  } satisfies SpiceRawBackend &
    Omit<SpiceKitBackend, "spiceVersion" | "readVirtualOutput">;

  const {
    newIntCell,
    newDoubleCell,
    newCharCell,
    newWindow,
    freeCell,
    freeWindow,
    cellGeti,
    cellGetd,
    cellGetc,
    ...raw
  } = rawAndKit;

  const backend = {
    kind: "fake",
    raw,
    kit: {
      ...timeKitApi,
      ...fileIoKitApi,
      newIntCell,
      newDoubleCell,
      newCharCell,
      newWindow,
      freeCell,
      freeWindow,
      cellGeti,
      cellGetd,
      cellGetc,
    },
  } satisfies SpiceBackend & { kind: "fake" };

  return backend;
}
