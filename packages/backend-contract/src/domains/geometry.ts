/**
 * Contract conventions:
 * - Inputs are assumed validated at the backend boundary; the contract itself is primarily type-level.
 * - Methods throw on invalid arguments or SPICE errors.
 * - Lookups that may legitimately miss return `Found<T>` (`{ found: false }`) instead of throwing.
 */
import type {
  AbCorr,
  Found,
  IllumfResult,
  IllumgResult,
  IluminResult,
  Pl2nvcResult,
  SpiceEllipse,
  SpiceEllipseInput,
  SpicePlane,
  SubPointResult,
  SpiceStateVector,
  SpiceVector3,
} from "../shared/types.js";

/** Instrument kernel FOV parameters. Bounds are ordered three-component directions. */
export type FieldOfView = {
  shape: string;
  frame: string;
  bsight: SpiceVector3;
  n: number;
  bounds: SpiceVector3[];
};

/** A singular nearest-point derivative still has a defined position and altitude. */
export type NearPointDerivative = {
  position: SpiceVector3;
  altitude: number;
} & (
  | { found: false }
  | { found: true; velocity: SpiceVector3; altitudeRate: number }
);
/** Six quantities defined by CSPICE TANGPT, in the target-fixed frame. */
export type TangentPoint = {
  tanpt: SpiceVector3;
  alt: number;
  range: number;
  srfpt: SpiceVector3;
  trgepc: number;
  srfvec: SpiceVector3;
};

/** Backend contract for common SPICE geometry computations (subpoints, intercepts, illumination, etc). */
export interface GeometryApi {
  /** Legacy solar illumination at a target-fixed surface point (km). Return phase, solar incidence and emission angles in radians. The target uses its default body-fixed frame and the solar ephemeris. Light-time corrections use the target-center epoch.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/illum_c.html
   */
  illum(
    target: string,
    et: number,
    abcorr: AbCorr | string,
    observer: string,
    spoint: Readonly<SpiceVector3>,
  ): { phase: number; solar: number; emissn: number };

  /** Intersect an observer ray (dvec in dref) with the target ellipsoid in its default body-fixed frame. A hit returns surface point and target-to-observer position in km, observer distance in km, and intercept epoch in TDB seconds past J2000. A miss exposes only found=false.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/srfxpt_c.html
   */
  srfxpt(
    method: string,
    target: string,
    et: number,
    abcorr: AbCorr | string,
    observer: string,
    dref: string,
    dvec: Readonly<SpiceVector3>,
  ): Found<{
    spoint: SpiceVector3;
    dist: number;
    trgepc: number;
    obspos: SpiceVector3;
  }>;

  /** Return the sub-observer point in km in the default target-fixed frame and its altitude in km. Near point uses the closest point (signed altitude inside); Intercept uses the center-to-observer ray. Aberration corrections refer to the target center.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/subpt_c.html
   */
  subpt(
    method: string,
    target: string,
    et: number,
    abcorr: AbCorr | string,
    observer: string,
  ): { spoint: SpiceVector3; alt: number };

  /** Return the sub-solar point in km in the default target-fixed frame. Near point yields the closest surface point to the Sun; Intercept follows the center-to-Sun ray. A corrected target epoch uses the observer reception light time.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/subsol_c.html
   */
  subsol(
    method: string,
    target: string,
    et: number,
    abcorr: AbCorr | string,
    observer: string,
  ): SpiceVector3;

  /** Compute an ordered set of ellipsoid umbral or penumbral terminator points in the named target-fixed frame. The source sphere uses its largest radius. Return the target-center epoch in TDB seconds past J2000, target-to-observer position and all npts target-fixed points in km. At most 11,184,809 points fit one bounded vector buffer.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/edterm_c.html
   */
  edterm(
    trmtyp: string,
    source: string,
    target: string,
    et: number,
    fixref: string,
    abcorr: AbCorr | string,
    observer: string,
    npts: number,
  ): { trgepc: number; obspos: SpiceVector3; trmpts: SpiceVector3[] };

  /**
   * Read the kernel-pool FOV for a numeric instrument ID. Supply room in boundary vectors. Both optional text capacities include the NUL and default to 81 bytes. Shape is read into the requested field before the toolkit interprets it. Preserves the boresight and ordered boundary magnitudes.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/getfov_c.html
   */
  getfov(
    instid: number,
    room: number,
    shapelen?: number,
    framelen?: number,
  ): FieldOfView;

  /**
   * Read the kernel-pool FOV by instrument name or numeric string. The room and output capacities follow getfov. The returned frame and bounds are independently owned.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/getfvn_c.html
   */
  getfvn(
    inst: string,
    room: number,
    shapelen?: number,
    framelen?: number,
  ): FieldOfView;

  /**
   * Test visibility of a ray direction in rframe at ephemeris time (TDB seconds past J2000), with the supplied observer and stellar aberration correction. Return the toolkit boolean, including a legitimate outside result.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/fovray_c.html
   */
  fovray(
    inst: string,
    raydir: Readonly<SpiceVector3>,
    rframe: string,
    abcorr: string,
    observer: string,
    et: number,
  ): boolean;

  /**
   * Test a point or ellipsoidal target against the instrument FOV at ephemeris time. Input strings retain their CSPICE meanings. An empty target frame is permitted for a point; an ellipsoid needs a body-fixed frame and radii.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/fovtrg_c.html
   */
  fovtrg(
    inst: string,
    target: string,
    tshape: string,
    tframe: string,
    abcorr: string,
    observer: string,
    et: number,
  ): boolean;

  /**
   * Return the nearest surface position and signed altitude for a Cartesian state and three semiaxes. When found is true, velocity and altitudeRate are also defined. A focal-set singularity can leave both derivatives undefined while position and altitude remain meaningful. Lengths and time derivatives share the units of the input state.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/dnearp_c.html
   */
  dnearp(
    state: Readonly<SpiceStateVector>,
    a: number,
    b: number,
    c: number,
  ): NearPointDerivative;
  /**
   * Intersect a moving ray with the ellipsoid and return the position and velocity of the intercept in the input frame and units. When either is undefined, return found:false. The first three direction components specify the ray and the last three its time derivative.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/surfpv_c.html
   */
  surfpv(
    vertex: Readonly<SpiceStateVector>,
    direction: Readonly<SpiceStateVector>,
    a: number,
    b: number,
    c: number,
  ): Found<{ state: SpiceStateVector }>;
  /**
   * Find the tangent point of a ray relative to an ellipsoidal target. Supply the target-fixed frame, aberration correction, correction locus (TANGENT POINT or SURFACE POINT), observer, direction frame and nonzero ray. ET and the returned target epoch are TDB seconds past J2000. Positions, altitude and range are km. A ray entering the target can yield zero altitude.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/tangpt_c.html
   */
  tangpt(
    method: string,
    target: string,
    et: number,
    fixref: string,
    abcorr: string,
    corloc: string,
    observer: string,
    dref: string,
    dvec: Readonly<SpiceVector3>,
  ): TangentPoint;
  /**
   * Compute the angle at the target center between illuminator and observer, in radians
   * from 0 to π. Use three distinct body names or numeric strings, finite ET in TDB
   * seconds past J2000, and a geometric or reception correction. An SPK must connect the
   * bodies at the required epochs.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/phaseq_c.html
   */
  phaseq(
    et: number,
    target: string,
    illmn: string,
    observer: string,
    abcorr: AbCorr | string,
  ): number;

  /**
   * Return the planetocentric solar longitude in radians from 0 to 2π, measured from the
   * ascending equinox in the instantaneous orbital plane. Provide a central body name or
   * numeric string, finite TDB seconds past J2000 and an aberration correction for the
   * apparent Sun state. Requires body orientation and geometric heliocentric state. The
   * linked N0067 stages are checked before consuming their results.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/lspcn_c.html
   */
  lspcn(body: string, et: number, abcorr: AbCorr | string): number;

  /**
   * Return the apparent angular gap between two targets as seen from the observer, in
   * radians. POINT has zero radius; SPHERE uses the largest PCK semi-axis. A negative
   * gap means apparent overlap. Provide three distinct body names or numeric strings, a
   * finite epoch in TDB seconds past J2000 and an aberration correction. Both frame
   * strings must be nonempty; N0067 ignores their values for these two shapes.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/trgsep_c.html
   */
  trgsep(
    et: number,
    targ1: string,
    shape1: string,
    frame1: string,
    targ2: string,
    shape2: string,
    frame2: string,
    observer: string,
    abcorr: AbCorr | string,
  ): number;

  /** Map planetocentric longitude/latitude pairs in radians to target-frame surface points in km at ET (TDB). Select the reference ellipsoid or the outermost intercept on the requested DSK surfaces. Empty grids still perform the toolkit input checks.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/latsrf_c.html */
  latsrf(
    method: string,
    target: string,
    et: number,
    fixref: string,
    lonlat: readonly (readonly [number, number])[],
  ): SpiceVector3[];
  /** Compute outward unit normals for target-frame surface points in km. Ellipsoid normals follow the triaxial gradient; DSK normals at an edge or vertex can be non-unique and use the runtime point-membership margin.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/srfnrm_c.html */
  srfnrm(
    method: string,
    target: string,
    et: number,
    fixref: string,
    srfpts: readonly Readonly<SpiceVector3>[],
  ): SpiceVector3[];
  /** Find limb points on angular cuts about the target-observer line. The staged N0067 routine checks remaining cumulative capacity before writing each cut. Return each cut count, including zero, with dense target-fixed points and observer-to-point vectors in km and target epochs in TDB seconds. Roll, search step and solution tolerance are radians.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/limbpt_c.html */
  limbpt(
    method: string,
    target: string,
    et: number,
    fixref: string,
    abcorr: AbCorr | string,
    corloc: string,
    observer: string,
    refvec: Readonly<SpiceVector3>,
    rolstp: number,
    ncuts: number,
    schstp: number,
    soltol: number,
    maxn: number,
  ): {
    npts: number[];
    points: SpiceVector3[];
    epochs: number[];
    tangts: SpiceVector3[];
  };
  /** Find umbral or penumbral terminator points on angular cuts about the target-source line. N0067 can signal OUTOFROOM early for multi-point cuts. Return each cut count, including zero, with dense target-fixed points and observer-to-point vectors in km and target epochs in TDB seconds. Roll, search step and solution tolerance are radians.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/termpt_c.html */
  termpt(
    method: string,
    ilusrc: string,
    target: string,
    et: number,
    fixref: string,
    abcorr: AbCorr | string,
    corloc: string,
    observer: string,
    refvec: Readonly<SpiceVector3>,
    rolstp: number,
    ncuts: number,
    schstp: number,
    soltol: number,
    maxn: number,
  ): {
    npts: number[];
    points: SpiceVector3[];
    epochs: number[];
    trmvcs: SpiceVector3[];
  };

  /**
   * Compute the sub-observer point using nearest/radial ellipsoid or nadir/radial DSK geometry.
   * Returns the complete target-fixed point and observer-to-point vector (km),
   * and the target surface epoch in TDB seconds past J2000. `et` must be finite;
   * reception/transmission corrections use ET minus/plus surface light time.
   * DSK nadir follows the line to the nearest reference-ellipsoid point.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/subpnt_c.html
   */
  subpnt(
    method: string,
    target: string,
    et: number,
    fixref: string,
    abcorr: AbCorr | string,
    observer: string,
  ): SubPointResult;

  /**
   * Compute the sub-solar point using nearest/radial ellipsoid or nadir/radial DSK geometry.
   * Returns target-fixed point/vector in km and target surface TDB epoch.
   * Supports geometric and reception corrections; transmission is unsupported.
   * Sun ephemerides are required. CSPICE permits observer at the target center.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/subslr_c.html
   */
  subslr(
    method: string,
    target: string,
    et: number,
    fixref: string,
    abcorr: AbCorr | string,
    observer: string,
  ): SubPointResult;

  /**
   * Compute the closest forward ray intercept with the ellipsoid or selected DSK.
   * `dvec` is a finite three-vector expressed in `dref`; it need not be unit.
   * A true miss returns `{found:false}`. Zero directions and toolkit errors
   * remain errors. A hit returns the target-fixed point/vector in km and
   * target surface TDB epoch for the finite observer ET/correction.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/sincpt_c.html
   */
  sincpt(
    method: string,
    target: string,
    et: number,
    fixref: string,
    abcorr: AbCorr | string,
    observer: string,
    dref: string,
    dvec: SpiceVector3,
  ): Found<SubPointResult>;

  /**
   * Compute solar phase/incidence/emission angles (radians in [0,pi]),
   * target surface TDB epoch and observer-to-point vector (km). `spoint` is
   * a finite target-fixed three-vector. A DSK point must lie on a smooth facet;
   * normals at ridges/vertices are undefined. `et` must be finite.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/ilumin_c.html
   */
  ilumin(
    method: string,
    target: string,
    et: number,
    fixref: string,
    abcorr: AbCorr | string,
    observer: string,
    spoint: SpiceVector3,
  ): IluminResult;

  /**
   * Compute illumination angles at a surface point, with a caller-specified
   * illumination source body. Returns all three angles in radians, target
   * surface TDB epoch and observer-to-point vector in km. Supply finite ET
   * and a finite target-fixed point; DSK normals require a facet interior.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/illumg_c.html
   */
  illumg(
    method: string,
    target: string,
    ilusrc: string,
    et: number,
    fixref: string,
    abcorr: AbCorr | string,
    observer: string,
    spoint: SpiceVector3,
  ): IllumgResult;

  /**
   * Compute general-source illumination angles, target epoch/vector and
   * independent visibility/lighting flags. Flags include obstruction and shadow.
   * Angles are radians and vector components km; ET and point must be finite.
   * DSK normals at ridges/vertices are undefined. Pinned CSPICE N0067 parses
   * surface lists but uses all target DSK surfaces for this computation.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/illumf_c.html
   */
  illumf(
    method: string,
    target: string,
    ilusrc: string,
    et: number,
    fixref: string,
    abcorr: AbCorr | string,
    observer: string,
    spoint: SpiceVector3,
  ): IllumfResult;

  /**
   * Return occultation code -3..3: negative means the first target is occulted,
   * positive the second; magnitude1/2/3 means partial/annular/total, zero none.
   * Ellipsoid, point and supported DSK shapes use loaded geometry at finite
   * TDB `et`. An ignored point-frame string must still be nonempty.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/occult_c.html
   */
  occult(
    targ1: string,
    shape1: string,
    frame1: string,
    targ2: string,
    shape2: string,
    frame2: string,
    abcorr: AbCorr | string,
    observer: string,
    et: number,
  ): number;

  /**
   * Construct an ellipse from its center and two generating vectors. The computed semi-axes are orthogonal and ordered by length. Collinear or zero generators may produce a segment or point. Axis signs and equal-length orientations follow CSPICE.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/cgv2el_c.html
   */
  cgv2el(
    center: Readonly<SpiceVector3>,
    vec1: Readonly<SpiceVector3>,
    vec2: Readonly<SpiceVector3>,
  ): SpiceEllipse;

  /**
   * Extract the stored center, semi-major and semi-minor vectors from an ellipse. CSPICE copies these fields directly, including zeros and signs. The returned arrays are independent.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/el2cgv_c.html
   */
  el2cgv(ellipse: SpiceEllipseInput): {
    center: SpiceVector3;
    smajor: SpiceVector3;
    sminor: SpiceVector3;
  };

  /**
   * Compute the ordered semi-axes of the ellipse generated by two finite vectors. Degenerate inputs can return zero axes. Equal-length axes have a nonunique geometric orientation. Results retain CSPICE signs and finite-input IEEE overflow.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/saelgv_c.html
   */
  saelgv(
    vec1: Readonly<SpiceVector3>,
    vec2: Readonly<SpiceVector3>,
  ): { smajor: SpiceVector3; sminor: SpiceVector3 };

  /**
   * Orthogonally project an ellipse onto the supplied finite canonical plane. Projection may yield a segment or point. CSPICE projects the center and regenerates ordered axes from the projected directions.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/pjelpl_c.html
   */
  pjelpl(ellipse: SpiceEllipseInput, plane: Readonly<SpicePlane>): SpiceEllipse;

  /**
   * Intersect an origin-centered triaxial ellipsoid with a finite canonical plane. Nonpositive radii signal DEGENERATECASE. An empty intersection returns found=false; exact tangency can return a point ellipse with found=true. Near tangency is sensitive to rounding.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/inedpl_c.html
   */
  inedpl(
    a: number,
    b: number,
    c: number,
    plane: Readonly<SpicePlane>,
  ): Found<{ ellipse: SpiceEllipse }>;

  /**
   * Intersect an ellipse with a canonical plane. A contained non-point ellipse returns nxpts=-1 and a miss returns 0. One or two intersections return both toolkit point vectors in order, including their individual roundoff at a single intersection. Malformed plane or nonorthogonal ellipse axes can signal INVALIDPLANE or INVALIDELLIPSE.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/inelpl_c.html
   */
  inelpl(
    ellipse: SpiceEllipseInput,
    plane: Readonly<SpicePlane>,
  ):
    | { nxpts: -1 | 0 }
    | { nxpts: 1 | 2; xpt1: SpiceVector3; xpt2: SpiceVector3 };

  /**
   * Find a nearest point on a nondegenerate ellipse and its Euclidean distance. Any minimizer may be returned when the geometric solution is nonunique. A zero-length axis signals DEGENERATECASE. Supply axes and a point that permit the documented scaling and translation; the underlying NEARPT routine also limits axis ratios and input magnitudes.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/npelpt_c.html
   */
  npelpt(
    point: Readonly<SpiceVector3>,
    ellipse: SpiceEllipseInput,
  ): { pnear: SpiceVector3; dist: number };

  /**
   * Find a nearest surface point on the origin-centered ellipsoid and signed altitude. Altitude is negative inside and zero on the surface. A nonunique interior solution follows CSPICE. Nonpositive or disproportionately scaled radii can signal BADAXISLENGTH, and excessive scaled coordinates can signal INPUTSTOOLARGE.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/nearpt_c.html
   */
  nearpt(
    position: Readonly<SpiceVector3>,
    a: number,
    b: number,
    c: number,
  ): { npoint: SpiceVector3; alt: number };

  /**
   * Find a nearest ellipsoid point to an infinite line and its nonnegative distance. An intersection gives zero distance. CSPICE tries the forward ray first, then the reverse ray. A zero direction takes precedence over nonpositive axes. Numerical degeneracy can prevent a projection or inverse projection. The projected nearest-point workspace must have a representable translation and scale.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/npedln_c.html
   */
  npedln(
    a: number,
    b: number,
    c: number,
    linept: Readonly<SpiceVector3>,
    linedr: Readonly<SpiceVector3>,
  ): { pnear: SpiceVector3; dist: number };

  /**
   * Compute the apparent limb seen from an external point as an owned center and two semi-axis vectors. On-surface views can produce a point ellipse. N0067 reports DEGENERATECASE for nonpositive radii, an interior viewpoint, or unrepresentable scaled axes.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/edlimb_c.html
   */
  edlimb(
    a: number,
    b: number,
    c: number,
    viewpt: Readonly<SpiceVector3>,
  ): SpiceEllipse;

  /**
   * Return the surface point with the specified outward normal direction. A zero normal, invalid axes or a lost scaled axis signals a toolkit error. The normal need not have unit length.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/ednmpt_c.html
   */
  ednmpt(
    a: number,
    b: number,
    c: number,
    normal: Readonly<SpiceVector3>,
  ): SpiceVector3;

  /**
   * Scale a nonzero vector radially onto the ellipsoid. N0067 reports INVALIDRADII for nonpositive axes, ZEROVECTOR for the origin and POINTTOOSMALL when the squared level underflows.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/edpnt_c.html
   */
  edpnt(
    point: Readonly<SpiceVector3>,
    a: number,
    b: number,
    c: number,
  ): SpiceVector3;

  /**
   * Compute the outward unit normal at a surface point using the axis-scaled direction. Supply a point on the ellipsoid for a geometric surface normal. The pinned calculation at the origin returns the zero vector. Nonpositive axes signal BADAXISLENGTH.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/surfnm_c.html
   */
  surfnm(
    a: number,
    b: number,
    c: number,
    point: Readonly<SpiceVector3>,
  ): SpiceVector3;

  /**
   * Return the first intersection of a forward ray and an origin-centered ellipsoid. A miss returns found=false without a point. The surface vertex, when exactly recognized, is its own first intersection. A zero direction or nonpositive axis signals a toolkit error.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/surfpt_c.html
   */
  surfpt(
    position: Readonly<SpiceVector3>,
    direction: Readonly<SpiceVector3>,
    a: number,
    b: number,
    c: number,
  ): Found<{ point: SpiceVector3 }>;

  /**
   * Construct a plane through point from a finite nonzero normal. CSPICE unitizes the normal and reverses its direction when needed for a nonnegative distance constant. A zero normal signals ZEROVECTOR.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/nvp2pl_c.html
   */
  nvp2pl(
    normal: Readonly<SpiceVector3>,
    point: Readonly<SpiceVector3>,
  ): SpicePlane;

  /**
   * Extract the stored unit normal and the closest point to the origin from a finite CSPICE plane. The input plane must have its canonical unit normal and nonnegative constant.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/pl2nvp_c.html
   */
  pl2nvp(plane: Readonly<SpicePlane>): {
    normal: SpiceVector3;
    point: SpiceVector3;
  };

  /**
   * Return the closest point to the origin and the ordered orthonormal spanning vectors chosen by CSPICE for this finite canonical plane. The normal, span1 and span2 form a right-handed system.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/pl2psv_c.html
   */
  pl2psv(plane: Readonly<SpicePlane>): {
    point: SpiceVector3;
    span1: SpiceVector3;
    span2: SpiceVector3;
  };

  /**
   * Construct a plane through a point and two spanning vectors. A computed zero cross product signals DEGENERATECASE. Nearly parallel vectors can amplify floating-point roundoff when their cross product is unitized.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/psv2pl_c.html
   */
  psv2pl(
    point: Readonly<SpiceVector3>,
    span1: Readonly<SpiceVector3>,
    span2: Readonly<SpiceVector3>,
  ): SpicePlane;

  /**
   * Intersect a ray with a finite canonical plane. Return nxpts = -1 for a contained ray, 0 for a miss, or 1 for a single intersection. xpt is the vertex for a contained ray and the zero vector for a miss. CSPICE rejects a zero direction or a vertex norm or plane distance at least DPMAX/3.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/inrypl_c.html
   */
  inrypl(
    vertex: Readonly<SpiceVector3>,
    dir: Readonly<SpiceVector3>,
    plane: Readonly<SpicePlane>,
  ): { nxpts: -1 | 0 | 1; xpt: SpiceVector3 };

  /**
   * Orthogonally project vin onto a finite canonical plane. Its supplied normal must be unit length. Finite inputs can produce nonfinite components when intermediate products or sums overflow.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/vprjp_c.html
   */
  vprjp(vin: Readonly<SpiceVector3>, plane: Readonly<SpicePlane>): SpiceVector3;

  /**
   * Find the point on invpl whose orthogonal projection onto projpl is vin. Supply finite canonical planes and vin in projpl. CSPICE reports found=false for an undefined or excessively large inverse displacement, including perpendicular plane normals. Only a hit has a vout.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/vprjpi_c.html
   */
  vprjpi(
    vin: Readonly<SpiceVector3>,
    projpl: Readonly<SpicePlane>,
    invpl: Readonly<SpicePlane>,
  ): Found<{ vout: SpiceVector3 }>;

  /**
   * Return the nearest point on the infinite line and its distance from point, in the coordinate units of the inputs. A zero line direction signals ZEROVECTOR. Preserve the toolkit’s IEEE results at finite arithmetic extremes.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/nplnpt_c.html
   */
  nplnpt(
    linpt: Readonly<SpiceVector3>,
    lindir: Readonly<SpiceVector3>,
    point: Readonly<SpiceVector3>,
  ): { pnear: SpiceVector3; dist: number };

  /**
   * Construct a canonical plane for dot(x,normal)=konst. The finite nonzero
   * normal need not be unit; the result has a unit normal and nonnegative
   * distance constant. A negative input constant reverses orientation. Zero
   * normal raises ZEROVECTOR. CSPICE does not guard arithmetic overflow.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/nvc2pl_c.html
   */
  nvc2pl(normal: SpiceVector3, konst: number): SpicePlane;

  /**
   * Extract the unit normal and nonnegative distance constant of a valid
   * CSPICE-created plane, such as the result of `nvc2pl`. This routine is
   * scientifically error-free under that precondition; it does not validate
   * malformed plane geometry. JS shape/type/finite checks remain separate.
   * @see https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/pl2nvc_c.html
   */
  pl2nvc(plane: SpicePlane): Pl2nvcResult;
}
