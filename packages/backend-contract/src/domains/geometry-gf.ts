import type { GfControl } from "@rybosome/tspice-core";
export type { GfControl, GfControlEvent } from "@rybosome/tspice-core";
/**
 * GF (Geometry Finder) event finding.
 *
 * Search surfaces:
 * - "Plumbing" utilities (`gfsstp/gfstep`, `gfstol`, `gfrefn`, `gfrepi/gfrepf`).
 * - Distance, angular separation, occultation and field-of-view searches.
 * - User-defined scalar and boolean searches with synchronous measurement callbacks.
 *
 * Notes:
 * - The CSPICE GF subsystem has some **global mutable state** (e.g. `gfsstp`,
 *   `gfstol`). Callers should treat these as process-global knobs.
 * - Confinement/result windows use Group 2 `SpiceWindow` opaque handles.
 */

import type { AbCorr } from "../shared/types.js";
import type { SpiceWindow } from "./cells-windows.js";

/** Relation operators accepted by many high-level GF searches. */
export type GfRelate =
  ">" | "<" | "=" | "ABSMAX" | "ABSMIN" | "LOCMAX" | "LOCMIN";

/** Synchronous scalar measurement at epoch ET (TDB seconds). */
export type GfScalar = (et: number) => number;
/** Evaluate a boolean condition with access to the same scalar passed to the search. */
export type GfCondition = (scalar: GfScalar, et: number) => boolean;

/** Convergence and optional control events for configurable searches. */
export type GfSearchOptions = {
  tolerance: number;
  report?: boolean;
  bail?: boolean;
};

/** One row in N0067's quantity parameter table. Unused fields default to zero or an empty string. */
export type GfQuantityParameter = {
  name: string;
  text?: string;
  real?: number;
  integer?: number;
  logical?: boolean;
};

/** A named geometric quantity and the relation to find. */
export type GfEventSearch = GfSearchOptions & {
  quantity: string;
  parameters: readonly GfQuantityParameter[];
  relation: string;
  reference: number;
  adjustment: number;
  workspaceIntervals: number;
};

/** Instrument, target or ray, and observer for a configurable FOV search. */
export type GfFovSearch = GfSearchOptions & {
  instrument: string;
  shape: string;
  ray: readonly [number, number, number];
  target: string;
  frame: string;
  aberration: string;
  observer: string;
};

/** Front and back targets and observer for a configurable occultation search. */
export type GfOccultationSearch = GfSearchOptions & {
  occultation: string;
  front: string;
  frontShape: string;
  frontFrame: string;
  back: string;
  backShape: string;
  backFrame: string;
  aberration: string;
  observer: string;
};

/** Backend contract for Geometry Finder (GF) event-finding routines. */
export interface GeometryGfApi {
  /** Read the interrupt flag shared by GF searches in this runtime. The initial flag is false. Explicit handler calls or a delivered native SIGINT set it. Reading preserves it.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfbail_c.html
   */
  gfbail(): boolean;

  /** Clear the shared GF interrupt flag. Subsequent reads return false until another interrupt. Clearing the flag preserves the installed signal handler.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfclrh_c.html
   */
  gfclrh(): void;

  /** Invoke the N0067 GF interrupt handler with a signed signal number. SIGINT (2 on supported platforms) installs the handler and sets the interrupt flag. Other signal codes raise INVALIDSIGNAL. Native clients share the host disposition until the last owner disposes or the host replaces it. A browser worker has a module-local signal disposition.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfinth_c.html
   */
  gfinth(sigcode: number): void;

  /** Report the current TDB time within a confinement interval using the reporter initialized with gfrepi. All three arguments are finite seconds, and time must lie in the closed interval. Reversed endpoints and out-of-range times raise toolkit errors. Output is rate-limited and may be empty. End the report with gfrepf.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfrepu_c.html
   */
  gfrepu(ivbeg: number, ivend: number, time: number): void;

  /** Find intervals of phase angle at target between the illumination source and observer (radians).
   * Compare with relate/refval or find local/absolute extrema; adjust applies to absolute extrema. Supply a positive sampling step in TDB seconds, a positive workspace interval count and distinct allocated confinement/result windows. The result replaces previous intervals; insufficient capacity raises a toolkit diagnostic. The standard GF convergence tolerance controls temporal boundary refinement.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfpa_c.html
   */
  gfpa(
    target: string,
    illmn: string,
    abcorr: string,
    obsrvr: string,
    relate: GfRelate | string,
    refval: number,
    adjust: number,
    step: number,
    nintvls: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Search a named coordinate of the apparent target position in frame. Linear coordinates are km and angular coordinates are radians.
   * Compare with relate/refval or find local/absolute extrema; adjust applies to absolute extrema. Supply a positive sampling step in TDB seconds, a positive workspace interval count and distinct allocated confinement/result windows. The result replaces previous intervals; insufficient capacity raises a toolkit diagnostic. The standard GF convergence tolerance controls temporal boundary refinement.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfposc_c.html
   */
  gfposc(
    target: string,
    frame: string,
    abcorr: string,
    obsrvr: string,
    crdsys: string,
    coord: string,
    relate: GfRelate | string,
    refval: number,
    adjust: number,
    step: number,
    nintvls: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Search the signed apparent target range rate relative to the observer in km/s.
   * Compare with relate/refval or find local/absolute extrema; adjust applies to absolute extrema. Supply a positive sampling step in TDB seconds, a positive workspace interval count and distinct allocated confinement/result windows. The result replaces previous intervals; insufficient capacity raises a toolkit diagnostic. The standard GF convergence tolerance controls temporal boundary refinement.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfrr_c.html
   */
  gfrr(
    target: string,
    abcorr: string,
    obsrvr: string,
    relate: GfRelate | string,
    refval: number,
    adjust: number,
    step: number,
    nintvls: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Search a coordinate of the intercept on the target in fixref for the supplied observer ray in dref. Direction is dimensionless. The search restricts the coordinate comparison to intervals with an intercept.
   * Compare with relate/refval or find local/absolute extrema; adjust applies to absolute extrema. Supply a positive sampling step in TDB seconds, a positive workspace interval count and distinct allocated confinement/result windows. The result replaces previous intervals; insufficient capacity raises a toolkit diagnostic. The standard GF convergence tolerance controls temporal boundary refinement.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfsntc_c.html
   */
  gfsntc(
    target: string,
    fixref: string,
    method: string,
    abcorr: string,
    obsrvr: string,
    dref: string,
    dvec: readonly [number, number, number],
    crdsys: string,
    coord: string,
    relate: GfRelate | string,
    refval: number,
    adjust: number,
    step: number,
    nintvls: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Find intervals of a coordinate of the sub-observer point in fixref under the selected method. Linear coordinates are km and angles are radians.
   * Compare with relate/refval or find local/absolute extrema; adjust applies to absolute extrema. Supply a positive sampling step in TDB seconds, a positive workspace interval count and distinct allocated confinement/result windows. The result replaces previous intervals; insufficient capacity raises a toolkit diagnostic. The standard GF convergence tolerance controls temporal boundary refinement.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfsubc_c.html
   */
  gfsubc(
    target: string,
    fixref: string,
    method: string,
    abcorr: string,
    obsrvr: string,
    crdsys: string,
    coord: string,
    relate: GfRelate | string,
    refval: number,
    adjust: number,
    step: number,
    nintvls: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Search a phase, incidence or emission angle (radians) at a supplied body-fixed surface point in km.
   * Compare with relate/refval or find local/absolute extrema; adjust applies to absolute extrema. Supply a positive sampling step in TDB seconds, a positive workspace interval count and distinct allocated confinement/result windows. The result replaces previous intervals; insufficient capacity raises a toolkit diagnostic. The standard GF convergence tolerance controls temporal boundary refinement.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfilum_c.html
   */
  gfilum(
    method: string,
    angtyp: string,
    target: string,
    illmn: string,
    fixref: string,
    abcorr: string,
    obsrvr: string,
    spoint: readonly [number, number, number],
    relate: GfRelate | string,
    refval: number,
    adjust: number,
    step: number,
    nintvls: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Find a configurable event over a named geometric quantity. An interrupted search keeps the original result window.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfevnt_c.html
   */
  gfevnt(
    search: GfEventSearch,
    cnfine: SpiceWindow,
    result: SpiceWindow,
    control: GfControl,
  ): void;
  /** Find field-of-view intersections using a caller-defined step and refinement. An interrupted search keeps the original result window.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gffove_c.html
   */
  gffove(
    search: GfFovSearch,
    cnfine: SpiceWindow,
    result: SpiceWindow,
    control: GfControl,
  ): void;
  /** Find occultations using a caller-defined step and refinement. An interrupted search keeps the original result window.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfocce_c.html
   */
  gfocce(
    search: GfOccultationSearch,
    cnfine: SpiceWindow,
    result: SpiceWindow,
    control: GfControl,
  ): void;

  /** Return the initialized accumulator after the dummy scalar callback. Initial value defaults to zero.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/udf_c.html
   */
  udf(et: number, initialValue?: number): number;

  /** Evaluate the symmetric first derivative of scalar at x using samples x−dx and x+dx.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/uddf_c.html
   */
  uddf(scalar: GfScalar, x: number, dx: number): number;

  /** Test whether the numerical first derivative of scalar at x is negative.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/uddc_c.html
   */
  uddc(scalar: GfScalar, x: number, dx: number): boolean;

  /** Find all intervals on which the supplied predicate is true. The predicate receives the original scalar function and the sampled epoch.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfudb_c.html
   */
  gfudb(
    scalar: GfScalar,
    predicate: GfCondition,
    step: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Find intervals satisfying a scalar relation or extremum. The supplied condition tests whether the scalar is decreasing at the epoch.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfuds_c.html
   */
  gfuds(
    scalar: GfScalar,
    isDecreasing: GfCondition,
    relate: GfRelate | string,
    refval: number,
    adjust: number,
    step: number,
    nintvls: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Find occultations of the back target by the front target. Supply the occultation type, each body’s shape and fixed frame, correction and observer. Point shapes permit an empty frame; ellipsoid and supported DSK shapes need their kernels.
   * The positive search step is in TDB seconds and updates the global GF step. The routine replaces the distinct, preallocated result window with complete TDB intervals. A miss yields an empty window. Step size controls event detection; the GF convergence tolerance controls boundary refinement.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfoclt_c.html
   */
  gfoclt(
    occtyp: string,
    front: string,
    fshape: string,
    fframe: string,
    back: string,
    bshape: string,
    bframe: string,
    abcorr: string,
    obsrvr: string,
    step: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Find epochs when the supplied direction in rframe is within the instrument field of view. The three-component direction is dimensionless and need not be normalized. FOV and time-dependent frames require the corresponding kernels.
   * The positive search step is in TDB seconds and updates the global GF step. The routine replaces the distinct, preallocated result window with complete TDB intervals. A miss yields an empty window. Step size controls event detection; the GF convergence tolerance controls boundary refinement.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfrfov_c.html
   */
  gfrfov(
    inst: string,
    raydir: readonly [number, number, number],
    rframe: string,
    abcorr: string,
    obsrvr: string,
    step: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /** Find epochs when the instrument sees any part of the target. POINT uses the center; ELLIPSOID uses its limb and a body-fixed frame. A point target permits an empty frame.
   * The positive search step is in TDB seconds and updates the global GF step. The routine replaces the distinct, preallocated result window with complete TDB intervals. A miss yields an empty window. Step size controls event detection; the GF convergence tolerance controls boundary refinement.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gftfov_c.html
   */
  gftfov(
    inst: string,
    target: string,
    tshape: string,
    tframe: string,
    abcorr: string,
    obsrvr: string,
    step: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /**
   * Set a positive constant step in TDB seconds for {@link GeometryGfApi.gfstep}.
   * This process/module-global setting survives `kclear()`.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfsstp_c.html
   */
  gfsstp(step: number): void;

  /**
   * Return the configured constant step in seconds; the finite `time` is ignored.
   * Requires prior initialization by {@link GeometryGfApi.gfsstp}.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfstep_c.html
   */
  gfstep(time: number): number;

  /**
   * Set positive GF convergence tolerance in TDB seconds (default `1e-6`).
   * This global setting survives `kclear()` and does not affect `gfrefn()`.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfstol_c.html
   */
  gfstol(value: number): void;

  /**
   * Return the bisection midpoint of finite TDB epochs `t1` and `t2`.
   * CSPICE ignores the boolean state flags; both must still be booleans.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfrefn_c.html
   */
  gfrefn(t1: number, t2: number, s1: boolean, s2: boolean): number;

  /**
   * Initialize console progress for a valid window with printable messages.
   * The window is preserved. Callback-free searches do not drive this reporter.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfrepi_c.html
   */
  gfrepi(window: SpiceWindow, begmss: string, endmss: string): void;

  /**
   * Finalize the default console progress reporter, clearing its display.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfrepf_c.html
   */
  gfrepf(): void;

  /**
   * Angular separation search (`gfsep_c`).
   *
   * `refval` and `adjust` are in **radians**.
   * Epochs and positive `step` are TDB seconds. Replaces `result`, preserving
   * `cnfine`; result capacity must be at least one interval. Internal workspace
   * `nintvls` is separate and bounded to 256 MiB (3,355,440 intervals).
   * POINT equality to zero has CSPICE's documented alignment-detection limit.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfsep_c.html
   */
  gfsep(
    targ1: string,
    shape1: string,
    frame1: string,
    targ2: string,
    shape2: string,
    frame2: string,
    abcorr: AbCorr | string,
    obsrvr: string,
    relate: GfRelate | string,
    refval: number,
    adjust: number,
    step: number,
    nintvls: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;

  /**
   * Observer-target distance search (`gfdist_c`).
   *
   * `refval` and `adjust` are in **km**.
   * Epochs and positive `step` are TDB seconds. Replaces `result`, preserving
   * `cnfine`; result capacity must be at least one interval. Internal workspace
   * `nintvls` is separate and bounded to 256 MiB (3,355,440 intervals).
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/gfdist_c.html
   */
  gfdist(
    target: string,
    abcorr: AbCorr | string,
    obsrvr: string,
    relate: GfRelate | string,
    refval: number,
    adjust: number,
    step: number,
    nintvls: number,
    cnfine: SpiceWindow,
    result: SpiceWindow,
  ): void;
}
