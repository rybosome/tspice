import type {
  SpiceStateVector,
  SpiceMatrix6x6,
  SpiceRawBackend,
  SpiceConicElements,
  SpiceEquinoctialElements,
  SpiceExtendedConicElements,
  SpiceVector3,
  SpkezrResult,
  SpkposResult,
  FieldOfView,
  Found,
  NearPointDerivative,
  TangentPoint,
  FoundDlaDescriptor,
  GfControlEvent,
  GfEventSearch,
  GfFovSearch,
  GfOccultationSearch,
  KernelKindInput,
  SpiceErrorAction,
} from "@rybosome/tspice-backend-contract";

export type TimdefItem = string;

export type ErrorGetmsgWhich = "SHORT" | "LONG" | "EXPLAIN";

/**
 * Logical runtime path reference used by parity workflows.
 *
 * - `fixture`: package fixture file under `packages/py-parity-checking/fixtures`
 * - `scratch`: case-scoped disposable file under per-case scratch root
 */
export type PathRef = {
  kind: "fixture" | "scratch";
  rel: string;
};

/** Preferred path contract (`PathRef`) with string fixture compatibility for existing case JSON. */
export type PathRefLike = PathRef | string;

export type StepStringsCpos = {
  op: "strings.cpos";
  text: string;
  chars: string;
  start: number;
};

export type StepStringsCposr = {
  op: "strings.cposr";
  text: string;
  chars: string;
  start: number;
};

export type StepStringsNcpos = {
  op: "strings.ncpos";
  text: string;
  chars: string;
  start: number;
};

export type StepStringsNcposr = {
  op: "strings.ncposr";
  text: string;
  chars: string;
  start: number;
};

export type StepStringsPos = {
  op: "strings.pos";
  text: string;
  substr: string;
  start: number;
};

export type StepStringsPosr = {
  op: "strings.posr";
  text: string;
  substr: string;
  start: number;
};

export type StepStringsEsrchc = {
  op: "strings.esrchc";
  value: string;
  values: readonly string[];
};

export type StepStringsDp2hx = {
  op: "strings.dp2hx";
  value: number;
  lenout?: number;
};
export type StepStringsHx2dp = {
  op: "strings.hx2dp";
  input: string;
  lenout?: number;
};
export type StepStringsPrsdp = {
  op: "strings.prsdp";
  input: string;
};
export type StepStringsPrsint = {
  op: "strings.prsint";
  input: string;
};
export type StepStringsRepmc = {
  op: "strings.repmc";
  input: string;
  marker: string;
  value: string;
  lenout?: number;
};
export type StepStringsRepmct = {
  op: "strings.repmct";
  input: string;
  marker: string;
  value: number;
  rtcase: string;
  lenout?: number;
};
export type StepStringsRepmd = {
  op: "strings.repmd";
  input: string;
  marker: string;
  value: number;
  sigdig: number;
  lenout?: number;
};
export type StepStringsRepmf = {
  op: "strings.repmf";
  input: string;
  marker: string;
  value: number;
  sigdig: number;
  format: string;
  lenout?: number;
};
export type StepStringsRepmi = {
  op: "strings.repmi";
  input: string;
  marker: string;
  value: number;
  lenout?: number;
};
export type StepStringsRepml = {
  op: "strings.repml";
  input: string;
  marker: string;
  value: boolean;
  rtcase: string;
  lenout?: number;
};
export type StepStringsRepmot = {
  op: "strings.repmot";
  input: string;
  marker: string;
  value: number;
  rtcase: string;
  lenout?: number;
};
export type StepStringsNextwd = {
  op: "strings.nextwd";
  input: string;
  nexlen?: number;
  reslen?: number;
};
export type StepStringsNthwd = {
  op: "strings.nthwd";
  input: string;
  nth: number;
  worlen?: number;
};
export type StepStringsLparse = {
  op: "strings.lparse";
  list: string;
  delim: string;
  nmax: number;
  itemln?: number;
};
export type StepStringsLparsm = {
  op: "strings.lparsm";
  list: string;
  delims: string;
  nmax: number;
  itemln?: number;
};
export type StepStringsLx4dec = {
  op: "strings.lx4dec";
  input: string;
  first: number;
};
export type StepStringsLx4num = {
  op: "strings.lx4num";
  input: string;
  first: number;
};
export type StepStringsLx4sgn = {
  op: "strings.lx4sgn";
  input: string;
  first: number;
};
export type StepStringsLx4uns = {
  op: "strings.lx4uns";
  input: string;
  first: number;
};
export type StepStringsLxqstr = {
  op: "strings.lxqstr";
  input: string;
  qchar: string;
  first: number;
};
export type StepStringsCmprss = {
  op: "strings.cmprss";
  delim: string;
  n: number;
  input: string;
  lenout?: number;
};

export type StepStringsEqstr = {
  op: "strings.eqstr";
  a: string;
  b: string;
};

export type StepStringsIswhsp = {
  op: "strings.iswhsp";
  input: string;
};

export type StepStringsLastnb = {
  op: "strings.lastnb";
  input: string;
};

export type StepStringsLcase = {
  op: "strings.lcase";
  input: string;
  lenout?: number;
};

export type StepStringsUcase = {
  op: "strings.ucase";
  input: string;
  lenout?: number;
};

export type StepStringsMatchi = {
  op: "strings.matchi";
  input: string;
  template: string;
  wstr: string;
  wchr: string;
};

export type StepStringsMatchw = {
  op: "strings.matchw";
  input: string;
  template: string;
  wstr: string;
  wchr: string;
};

export type StepTimeStr2Et = {
  op: "time.str2et";
  time: string;
};

export type StepTimeEt2Utc = {
  op: "time.et2utc";
  et: number;
  format: string;
  prec: number;
};

export type StepTimeSpd = {
  op: "time.spd";
};

export type StepTimeJ2000 = {
  op: "time.j2000";
};

export type StepTimeJ1900 = {
  op: "time.j1900";
};

export type StepTimeB1950 = {
  op: "time.b1950";
};

export type StepTimeB1900 = {
  op: "time.b1900";
};

export type StepTimeJ1950 = {
  op: "time.j1950";
};

export type StepTimeJ2100 = {
  op: "time.j2100";
};

export type StepTimeJyear = {
  op: "time.jyear";
};

export type StepTimeTyear = {
  op: "time.tyear";
};

export type StepTimeTkvrsn = {
  op: "time.tkvrsn";
  item: "TOOLKIT";
};

export type StepTimeTimout = {
  op: "time.timout";
  et: number;
  picture: string;
};

export type StepTimeDeltet = {
  op: "time.deltet";
  epoch: number;
  eptype: "ET" | "UTC";
};

export type StepTimeUnitim = {
  op: "time.unitim";
  epoch: number;
  insys: string;
  outsys: string;
};

export type StepTimeEtcal = { op: "time.etcal"; et: number; callen?: number };
export type StepTimeUtc2et = { op: "time.utc2et"; utcstr: string };
export type StepTimeTparch = { op: "time.tparch"; type: string };
export type StepTimeTsetyr = { op: "time.tsetyr"; year: number };
export type StepTimeEt2lst = {
  op: "time.et2lst";
  et: number;
  body: number;
  lon: number;
  type: string;
  timlen?: number;
  ampmlen?: number;
};
export type StepTimeTparse = {
  op: "time.tparse";
  timstr: string;
};

export type StepTimeTpictr = {
  op: "time.tpictr";
  sample: string;
  pictur: string;
};

export type StepTimeScs2e = {
  op: "time.scs2e";
  sc: number;
  sclkch: string;
};

export type StepTimeSce2s = {
  op: "time.sce2s";
  sc: number;
  et: number;
};

export type StepTimeScencd = {
  op: "time.scencd";
  sc: number;
  sclkch: string;
};

export type StepTimeScdecd = {
  op: "time.scdecd";
  sc: number;
  sclkdp: number;
};

export type StepTimeSct2e = {
  op: "time.sct2e";
  sc: number;
  sclkdp: number;
};

export type StepTimeSce2t = {
  op: "time.sce2t";
  sc: number;
  et: number;
};

export type StepTimeScfmt = {
  op: "time.scfmt";
  sc: number;
  ticks: number;
  clklen?: number;
};

export type StepTimeScpart = {
  op: "time.scpart";
  sc: number;
};

export type StepTimeSctiks = {
  op: "time.sctiks";
  sc: number;
  clkstr: string;
};

export type StepTimeSce2c = {
  op: "time.sce2c";
  sc: number;
  et: number;
};

export type StepTimeTimdefGet = {
  op: "time.timdef";
  action: "GET";
  item: TimdefItem;
};

export type StepTimeTimdefSet = {
  op: "time.timdef";
  action: "SET";
  item: TimdefItem;
  value: string;
};

export type StepIdsNamesSrfc2s = {
  op: "ids-names.srfc2s";
  code: number;
  bodyId: number;
  srflen?: number;
};
export type StepIdsNamesSrfcss = {
  op: "ids-names.srfcss";
  code: number;
  body: string;
  srflen?: number;
};
export type StepIdsNamesSrfs2c = {
  op: "ids-names.srfs2c";
  surface: string;
  body: string;
};
export type StepIdsNamesSrfscc = {
  op: "ids-names.srfscc";
  surface: string;
  bodyId: number;
};
export type StepIdsNamesBodn2c = {
  op: "ids-names.bodn2c";
  name: string;
};

export type StepIdsNamesBodc2n = {
  op: "ids-names.bodc2n";
  code: number;
};

export type StepIdsNamesBodc2s = {
  op: "ids-names.bodc2s";
  code: number;
};

export type StepIdsNamesBoddef = {
  op: "ids-names.boddef";
  name: string;
  code: number;
};

export type StepIdsNamesBodfnd = {
  op: "ids-names.bodfnd";
  body: number;
  item: string;
};

export type StepIdsNamesBods2c = {
  op: "ids-names.bods2c";
  name: string;
};

export type StepIdsNamesBodvar = {
  op: "ids-names.bodvar";
  body: number;
  item: string;
};

export type Quaternion = readonly [number, number, number, number];
export type Matrix3x3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
];

export type Matrix6x6 = [
  [number, number, number, number, number, number],
  [number, number, number, number, number, number],
  [number, number, number, number, number, number],
  [number, number, number, number, number, number],
  [number, number, number, number, number, number],
  [number, number, number, number, number, number],
];

export type Vector6 = [number, number, number, number, number, number];

export type Vector2 = [number, number];

export type Vector3 = [number, number, number];

export type StepCoordsVectorsDucrss = {
  op: "coords-vectors.ducrss";
  a: Vector6;
  b: Vector6;
};

export type StepCoordsVectorsDvcrss = {
  op: "coords-vectors.dvcrss";
  a: Vector6;
  b: Vector6;
};

export type StepCoordsVectorsDvdot = {
  op: "coords-vectors.dvdot";
  a: Vector6;
  b: Vector6;
};

export type StepCoordsVectorsDvhat = {
  op: "coords-vectors.dvhat";
  state: Vector6;
};

export type StepCoordsVectorsDvnorm = {
  op: "coords-vectors.dvnorm";
  state: Vector6;
};

export type StepCoordsVectorsDvsep = {
  op: "coords-vectors.dvsep";
  a: Vector6;
  b: Vector6;
};

export type StepCoordsVectorsBrcktd = {
  op: "coords-vectors.brcktd";
  value: number;
  end1: number;
  end2: number;
};

export type StepCoordsVectorsBrckti = {
  op: "coords-vectors.brckti";
  value: number;
  end1: number;
  end2: number;
};

export type StepCoordsVectorsConvrt = {
  op: "coords-vectors.convrt";
  value: number;
  inUnit: string;
  outUnit: string;
};

export type StepCoordsVectorsSumad = {
  op: "coords-vectors.sumad";
  values: number[];
};

export type StepCoordsVectorsSumai = {
  op: "coords-vectors.sumai";
  values: number[];
};

export type StepCoordsVectorsMaxd = {
  op: "coords-vectors.maxd";
  values: number[];
};

export type StepCoordsVectorsMaxi = {
  op: "coords-vectors.maxi";
  values: number[];
};

export type StepCoordsVectorsMind = {
  op: "coords-vectors.mind";
  values: number[];
};

export type StepCoordsVectorsMini = {
  op: "coords-vectors.mini";
  values: number[];
};

export type StepCoordsVectorsAzlrec = {
  op: "coords-vectors.azlrec";
  range: number;
  az: number;
  el: number;
  azccw: boolean;
  elplsz: boolean;
};

export type StepCoordsVectorsRecazl = {
  op: "coords-vectors.recazl";
  rect: Vector3;
  azccw: boolean;
  elplsz: boolean;
};

export type StepCoordsVectorsPgrrec = {
  op: "coords-vectors.pgrrec";
  body: string;
  lon: number;
  lat: number;
  alt: number;
  re: number;
  f: number;
};

export type StepCoordsVectorsRecpgr = {
  op: "coords-vectors.recpgr";
  body: string;
  rect: Vector3;
  re: number;
  f: number;
};

export type StepCoordsVectorsRadrec = {
  op: "coords-vectors.radrec";
  range: number;
  ra: number;
  dec: number;
};

export type StepCoordsVectorsRecrad = {
  op: "coords-vectors.recrad";
  rect: Vector3;
};

export type StepCoordsVectorsSrfrec = {
  op: "coords-vectors.srfrec";
  body: number;
  lon: number;
  lat: number;
};

export type StepCoordsVectorsVlcom = {
  op: "coords-vectors.vlcom";
  a: number;
  v1: Vector3;
  b: number;
  v2: Vector3;
};

export type StepCoordsVectorsVlcom3 = {
  op: "coords-vectors.vlcom3";
  a: number;
  v1: Vector3;
  b: number;
  v2: Vector3;
  c: number;
  v3: Vector3;
};

export type StepCoordsVectorsVperp = {
  op: "coords-vectors.vperp";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsVproj = {
  op: "coords-vectors.vproj";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsVrel = {
  op: "coords-vectors.vrel";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsVrotv = {
  op: "coords-vectors.vrotv";
  v: Vector3;
  axis: Vector3;
  theta: number;
};

export type StepCoordsVectorsRotvec = {
  op: "coords-vectors.rotvec";
  v: Vector3;
  angle: number;
  axis: number;
};

export type StepCoordsVectorsVtmv = {
  op: "coords-vectors.vtmv";
  v1: Vector3;
  matrix: Matrix3x3;
  v2: Vector3;
};

export type StepCoordsVectorsVdist = {
  op: "coords-vectors.vdist";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsVequ = {
  op: "coords-vectors.vequ";
  v: Vector3;
};

export type StepCoordsVectorsVpack = {
  op: "coords-vectors.vpack";
  x: number;
  y: number;
  z: number;
};

export type StepCoordsVectorsVupack = {
  op: "coords-vectors.vupack";
  v: Vector3;
};

export type StepCoordsVectorsVzero = {
  op: "coords-vectors.vzero";
  v: Vector3;
};

export type StepCoordsVectorsUnorm = {
  op: "coords-vectors.unorm";
  v: Vector3;
};

export type StepCoordsVectorsUcrss = {
  op: "coords-vectors.ucrss";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsVsep = {
  op: "coords-vectors.vsep";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsCyllat = {
  op: "coords-vectors.cyllat";
  radius: number;
  lon: number;
  z: number;
};

export type StepCoordsVectorsCylrec = {
  op: "coords-vectors.cylrec";
  radius: number;
  lon: number;
  z: number;
};

export type StepCoordsVectorsCylsph = {
  op: "coords-vectors.cylsph";
  radius: number;
  lon: number;
  z: number;
};

export type StepCoordsVectorsLatcyl = {
  op: "coords-vectors.latcyl";
  radius: number;
  lon: number;
  lat: number;
};

export type StepCoordsVectorsLatsph = {
  op: "coords-vectors.latsph";
  radius: number;
  lon: number;
  lat: number;
};

export type StepCoordsVectorsReccyl = {
  op: "coords-vectors.reccyl";
  rectan: Vector3;
};

export type StepCoordsVectorsSphcyl = {
  op: "coords-vectors.sphcyl";
  radius: number;
  colat: number;
  lon: number;
};

export type StepCoordsVectorsSphlat = {
  op: "coords-vectors.sphlat";
  radius: number;
  colat: number;
  lon: number;
};

export type StepCoordsVectorsChbder = {
  op: "coords-vectors.chbder";
  cp: number[];
  x2s: Vector2;
  x: number;
  nderiv: number;
};

export type StepCoordsVectorsChbigr = {
  op: "coords-vectors.chbigr";
  cp: number[];
  x2s: Vector2;
  x: number;
};

export type StepCoordsVectorsChbint = {
  op: "coords-vectors.chbint";
  cp: number[];
  x2s: Vector2;
  x: number;
};

export type StepCoordsVectorsChbval = {
  op: "coords-vectors.chbval";
  cp: number[];
  x2s: Vector2;
  x: number;
};

export type StepCoordsVectorsPolyds = {
  op: "coords-vectors.polyds";
  coeffs: number[];
  nderiv: number;
  t: number;
};

export type StepCoordsVectorsRquad = {
  op: "coords-vectors.rquad";
  a: number;
  b: number;
  c: number;
};

export type StepCoordsVectorsHrmesp = {
  op: "coords-vectors.hrmesp";
  first: number;
  step: number;
  yvals: number[];
  x: number;
};

export type StepCoordsVectorsHrmint = {
  op: "coords-vectors.hrmint";
  xvals: number[];
  yvals: number[];
  x: number;
};

export type StepCoordsVectorsLgresp = {
  op: "coords-vectors.lgresp";
  first: number;
  step: number;
  yvals: number[];
  x: number;
};

export type StepCoordsVectorsLgrind = {
  op: "coords-vectors.lgrind";
  xvals: number[];
  yvals: number[];
  x: number;
};

export type StepCoordsVectorsLgrint = {
  op: "coords-vectors.lgrint";
  xvals: number[];
  yvals: number[];
  x: number;
};

export type StepCoordsVectorsQderiv = {
  op: "coords-vectors.qderiv";
  f0: number[];
  f2: number[];
  delta: number;
};

export type StepCoordsVectorsClearc = {
  op: "coords-vectors.clearc";
  ndim: number;
  arrlen: number;
  bytes: number[];
};

export type StepCoordsVectorsCleard = {
  op: "coords-vectors.cleard";
  ndim: number;
  values: number[];
};

export type StepCoordsVectorsCleari = {
  op: "coords-vectors.cleari";
  ndim: number;
  values: number[];
};

export type StepCoordsVectorsFilld = {
  op: "coords-vectors.filld";
  value: number;
  ndim: number;
  values: number[];
};

export type StepCoordsVectorsFilli = {
  op: "coords-vectors.filli";
  value: number;
  ndim: number;
  values: number[];
};

export type StepCoordsVectorsMoved = {
  op: "coords-vectors.moved";
  source: number[];
  ndim: number;
  destination: number[];
};

export type Matrix2RowMajor = [number, number, number, number];

export type StepCoordsVectorsEul2m = {
  op: "coords-vectors.eul2m";
  angle3: number;
  angle2: number;
  angle1: number;
  axis3: number;
  axis2: number;
  axis1: number;
};
export type StepCoordsVectorsM2eul = {
  op: "coords-vectors.m2eul";
  m: Matrix3x3;
  axis3: number;
  axis2: number;
  axis1: number;
};
export type StepCoordsVectorsM2q = { op: "coords-vectors.m2q"; m: Matrix3x3 };
export type StepCoordsVectorsQ2m = { op: "coords-vectors.q2m"; q: Quaternion };
export type StepCoordsVectorsQxq = {
  op: "coords-vectors.qxq";
  q1: Quaternion;
  q2: Quaternion;
};
export type StepCoordsVectorsQdq2av = {
  op: "coords-vectors.qdq2av";
  q: Quaternion;
  dq: Quaternion;
};
export type StepCoordsVectorsRaxisa = {
  op: "coords-vectors.raxisa";
  m: Matrix3x3;
};
export type StepCoordsVectorsDet = {
  op: "coords-vectors.det";
  m: Matrix3x3;
};

export type StepCoordsVectorsDiags2 = {
  op: "coords-vectors.diags2";
  symmat: Matrix2RowMajor;
};

export type StepCoordsVectorsIdent = {
  op: "coords-vectors.ident";
};

export type StepCoordsVectorsInvert = {
  op: "coords-vectors.invert";
  m: Matrix3x3;
};

export type StepCoordsVectorsInvort = {
  op: "coords-vectors.invort";
  m: Matrix3x3;
};

export type StepCoordsVectorsIsrot = {
  op: "coords-vectors.isrot";
  m: Matrix3x3;
  ntol: number;
  dtol: number;
};

export type StepCoordsVectorsMequ = {
  op: "coords-vectors.mequ";
  m: Matrix3x3;
};

export type StepCoordsVectorsMtxm = {
  op: "coords-vectors.mtxm";
  a: Matrix3x3;
  b: Matrix3x3;
};

export type StepCoordsVectorsMxmt = {
  op: "coords-vectors.mxmt";
  a: Matrix3x3;
  b: Matrix3x3;
};

export type StepCoordsVectorsTrace = {
  op: "coords-vectors.trace";
  m: Matrix3x3;
};

export type StepCoordsVectorsXpose = {
  op: "coords-vectors.xpose";
  m: Matrix3x3;
};

export type StepCoordsVectorsDazldr = {
  op: "coords-vectors.dazldr";
  x: number;
  y: number;
  z: number;
  azccw: boolean;
  elplsz: boolean;
};

export type StepCoordsVectorsDcyldr = {
  op: "coords-vectors.dcyldr";
  x: number;
  y: number;
  z: number;
};

export type StepCoordsVectorsDgeodr = {
  op: "coords-vectors.dgeodr";
  x: number;
  y: number;
  z: number;
  re: number;
  f: number;
};

export type StepCoordsVectorsDlatdr = {
  op: "coords-vectors.dlatdr";
  x: number;
  y: number;
  z: number;
};

export type StepCoordsVectorsDpgrdr = {
  op: "coords-vectors.dpgrdr";
  body: string;
  x: number;
  y: number;
  z: number;
  re: number;
  f: number;
};

export type StepCoordsVectorsDrdazl = {
  op: "coords-vectors.drdazl";
  range: number;
  az: number;
  el: number;
  azccw: boolean;
  elplsz: boolean;
};

export type StepCoordsVectorsDrdcyl = {
  op: "coords-vectors.drdcyl";
  radius: number;
  lon: number;
  z: number;
};

export type StepCoordsVectorsDrdgeo = {
  op: "coords-vectors.drdgeo";
  lon: number;
  lat: number;
  alt: number;
  re: number;
  f: number;
};

export type StepCoordsVectorsDrdlat = {
  op: "coords-vectors.drdlat";
  radius: number;
  lon: number;
  lat: number;
};

export type StepCoordsVectorsDrdpgr = {
  op: "coords-vectors.drdpgr";
  body: string;
  lon: number;
  lat: number;
  alt: number;
  re: number;
  f: number;
};

export type StepCoordsVectorsDrdsph = {
  op: "coords-vectors.drdsph";
  radius: number;
  colat: number;
  lon: number;
};

export type StepCoordsVectorsDsphdr = {
  op: "coords-vectors.dsphdr";
  x: number;
  y: number;
  z: number;
};

export type StepCoordsVectorsMequg = {
  op: "coords-vectors.mequg";
  m1: number[];
  nr: number;
  nc: number;
};

export type StepCoordsVectorsMtxmg = {
  op: "coords-vectors.mtxmg";
  m1: number[];
  m2: number[];
  nc1: number;
  nr1r2: number;
  nc2: number;
};

export type StepCoordsVectorsMtxvg = {
  op: "coords-vectors.mtxvg";
  m1: number[];
  v2: number[];
  nc1: number;
  nr1r2: number;
};

export type StepCoordsVectorsMxmg = {
  op: "coords-vectors.mxmg";
  m1: number[];
  m2: number[];
  nr1: number;
  nc1r2: number;
  nc2: number;
};

export type StepCoordsVectorsMxmtg = {
  op: "coords-vectors.mxmtg";
  m1: number[];
  m2: number[];
  nr1: number;
  nc1c2: number;
  nr2: number;
};

export type StepCoordsVectorsMxvg = {
  op: "coords-vectors.mxvg";
  m1: number[];
  v2: number[];
  nr1: number;
  nc1r2: number;
};

export type StepCoordsVectorsVtmvg = {
  op: "coords-vectors.vtmvg";
  v1: number[];
  matrix: number[];
  v2: number[];
  nrow: number;
  ncol: number;
};

export type StepCoordsVectorsXposeg = {
  op: "coords-vectors.xposeg";
  matrix: number[];
  nrow: number;
  ncol: number;
};

export type StepCoordsVectorsVaddg = {
  op: "coords-vectors.vaddg";
  a: number[];
  b: number[];
};

export type StepCoordsVectorsVdistg = {
  op: "coords-vectors.vdistg";
  a: number[];
  b: number[];
};

export type StepCoordsVectorsVdotg = {
  op: "coords-vectors.vdotg";
  a: number[];
  b: number[];
};

export type StepCoordsVectorsVequg = {
  op: "coords-vectors.vequg";
  v: number[];
};

export type StepCoordsVectorsVhatg = {
  op: "coords-vectors.vhatg";
  v: number[];
};

export type StepCoordsVectorsVlcomg = {
  op: "coords-vectors.vlcomg";
  a: number;
  v1: number[];
  b: number;
  v2: number[];
};

export type StepCoordsVectorsVminug = {
  op: "coords-vectors.vminug";
  v: number[];
};

export type StepCoordsVectorsVnormg = {
  op: "coords-vectors.vnormg";
  v: number[];
};

export type StepCoordsVectorsVprojg = {
  op: "coords-vectors.vprojg";
  a: number[];
  b: number[];
};

export type StepCoordsVectorsVrelg = {
  op: "coords-vectors.vrelg";
  a: number[];
  b: number[];
};

export type StepCoordsVectorsVsclg = {
  op: "coords-vectors.vsclg";
  s: number;
  v: number[];
};

export type StepCoordsVectorsVsepg = {
  op: "coords-vectors.vsepg";
  a: number[];
  b: number[];
};

export type StepCoordsVectorsVsubg = {
  op: "coords-vectors.vsubg";
  a: number[];
  b: number[];
};

export type StepCoordsVectorsVzerog = {
  op: "coords-vectors.vzerog";
  v: number[];
};

export type StepCoordsVectorsUnormg = {
  op: "coords-vectors.unormg";
  v: number[];
};

export type StepCoordsVectorsIsordv = {
  op: "coords-vectors.isordv";
  order: number[];
};
export type StepCoordsVectorsOrderc = {
  op: "coords-vectors.orderc";
  values: string[];
};
export type StepCoordsVectorsOrderd = {
  op: "coords-vectors.orderd";
  values: number[];
};
export type StepCoordsVectorsOrderi = {
  op: "coords-vectors.orderi";
  values: number[];
};
export type StepCoordsVectorsReordc = {
  op: "coords-vectors.reordc";
  order: number[];
  values: string[];
};
export type StepCoordsVectorsReordd = {
  op: "coords-vectors.reordd";
  order: number[];
  values: number[];
};
export type StepCoordsVectorsReordi = {
  op: "coords-vectors.reordi";
  order: number[];
  values: number[];
};
export type StepCoordsVectorsReordl = {
  op: "coords-vectors.reordl";
  order: number[];
  values: boolean[];
};
export type StepCoordsVectorsShellc = {
  op: "coords-vectors.shellc";
  values: string[];
};
export type StepCoordsVectorsShelld = {
  op: "coords-vectors.shelld";
  values: number[];
};
export type StepCoordsVectorsShelli = {
  op: "coords-vectors.shelli";
  values: number[];
};
export type StepCoordsVectorsLstlec = {
  op: "coords-vectors.lstlec";
  key: string;
  values: string[];
};

export type StepCoordsVectorsLstled = {
  op: "coords-vectors.lstled";
  key: number;
  values: number[];
};

export type StepCoordsVectorsLstlei = {
  op: "coords-vectors.lstlei";
  key: number;
  values: number[];
};

export type StepCoordsVectorsLstltc = {
  op: "coords-vectors.lstltc";
  key: string;
  values: string[];
};

export type StepCoordsVectorsLstltd = {
  op: "coords-vectors.lstltd";
  key: number;
  values: number[];
};

export type StepCoordsVectorsLstlti = {
  op: "coords-vectors.lstlti";
  key: number;
  values: number[];
};

export type StepCoordsVectorsBschoc = {
  op: "coords-vectors.bschoc";
  key: string;
  values: string[];
  order: number[];
};

export type StepCoordsVectorsBschoi = {
  op: "coords-vectors.bschoi";
  key: number;
  values: number[];
  order: number[];
};

export type StepCoordsVectorsBsrchc = {
  op: "coords-vectors.bsrchc";
  key: string;
  values: string[];
};

export type StepCoordsVectorsBsrchd = {
  op: "coords-vectors.bsrchd";
  key: number;
  values: number[];
};

export type StepCoordsVectorsBsrchi = {
  op: "coords-vectors.bsrchi";
  key: number;
  values: number[];
};

export type StepCoordsVectorsIsrchc = {
  op: "coords-vectors.isrchc";
  key: string;
  values: string[];
};

export type StepCoordsVectorsIsrchd = {
  op: "coords-vectors.isrchd";
  key: number;
  values: number[];
};

export type StepCoordsVectorsIsrchi = {
  op: "coords-vectors.isrchi";
  key: number;
  values: number[];
};

export type StepCoordsVectorsReclat = {
  op: "coords-vectors.reclat";
  rectan: Vector3;
};

export type StepCoordsVectorsLatrec = {
  op: "coords-vectors.latrec";
  radius: number;
  lon: number;
  lat: number;
};

export type StepCoordsVectorsRecsph = {
  op: "coords-vectors.recsph";
  rectan: Vector3;
};

export type StepCoordsVectorsSphrec = {
  op: "coords-vectors.sphrec";
  radius: number;
  colat: number;
  lon: number;
};

export type StepCoordsVectorsPi = {
  op: "coords-vectors.pi";
};

export type StepCoordsVectorsTwopi = {
  op: "coords-vectors.twopi";
};

export type StepCoordsVectorsHalfpi = {
  op: "coords-vectors.halfpi";
};

export type StepCoordsVectorsDpr = {
  op: "coords-vectors.dpr";
};

export type StepCoordsVectorsRpd = {
  op: "coords-vectors.rpd";
};

export type StepCoordsVectorsClight = {
  op: "coords-vectors.clight";
};

export type StepCoordsVectorsDpmax = {
  op: "coords-vectors.dpmax";
};

export type StepCoordsVectorsDpmin = {
  op: "coords-vectors.dpmin";
};

export type StepCoordsVectorsIntmax = {
  op: "coords-vectors.intmax";
};

export type StepCoordsVectorsIntmin = {
  op: "coords-vectors.intmin";
};

export type StepCoordsVectorsVnorm = {
  op: "coords-vectors.vnorm";
  v: Vector3;
};

export type StepCoordsVectorsVhat = {
  op: "coords-vectors.vhat";
  v: Vector3;
};

export type StepCoordsVectorsVdot = {
  op: "coords-vectors.vdot";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsVcrss = {
  op: "coords-vectors.vcrss";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsVadd = {
  op: "coords-vectors.vadd";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsVsub = {
  op: "coords-vectors.vsub";
  a: Vector3;
  b: Vector3;
};

export type StepCoordsVectorsVminus = {
  op: "coords-vectors.vminus";
  v: Vector3;
};

export type StepCoordsVectorsVscl = {
  op: "coords-vectors.vscl";
  s: number;
  v: Vector3;
};

export type StepCoordsVectorsMxm = {
  op: "coords-vectors.mxm";
  m1: Matrix3x3;
  m2: Matrix3x3;
};

export type StepCoordsVectorsRotate = {
  op: "coords-vectors.rotate";
  angle: number;
  axis: number;
};

export type StepCoordsVectorsRotmat = {
  op: "coords-vectors.rotmat";
  m: Matrix3x3;
  angle: number;
  axis: number;
};

export type StepCoordsVectorsAxisar = {
  op: "coords-vectors.axisar";
  axis: Vector3;
  angle: number;
};

export type StepCoordsVectorsGeorec = {
  op: "coords-vectors.georec";
  lon: number;
  lat: number;
  alt: number;
  re: number;
  f: number;
};

export type StepCoordsVectorsRecgeo = {
  op: "coords-vectors.recgeo";
  rectan: Vector3;
  re: number;
  f: number;
};

export type StepCoordsVectorsMxv = {
  op: "coords-vectors.mxv";
  m: Matrix3x3;
  v: Vector3;
};

export type StepCoordsVectorsMtxv = {
  op: "coords-vectors.mtxv";
  m: Matrix3x3;
  v: Vector3;
};

export type Vec3 = Vector3;
export type Ellipse = { center: Vec3; semiMajor: Vec3; semiMinor: Vec3 };
export type SpicePlane = [number, number, number, number];

export type CellsWindowsTargetKind = "int" | "double" | "char" | "window";

export type StepCellsWindowsCard = {
  op: "cells-windows.card";
  targetKind: CellsWindowsTargetKind;
  targetId: string;
};

export type StepCellsWindowsAppndc = {
  op: "cells-windows.appndc";
  cellId: string;
  item: string;
  maxCardinality?: number;
  length?: number;
};

export type StepCellsWindowsAppndd = {
  op: "cells-windows.appndd";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsAppndi = {
  op: "cells-windows.appndi";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsSetResult = {
  op:
    | "cells-windows.diff"
    | "cells-windows.inter"
    | "cells-windows.sdiff"
    | "cells-windows.union";
  kind: "char" | "double" | "int";
  aId: string;
  bId: string;
  resultId: string;
  maxCardinality?: number;
  length?: number;
};

export type StepCellsWindowsSet = {
  op: "cells-windows.set";
  kind: "char" | "double" | "int";
  aId: string;
  relation: string;
  bId: string;
};

export type StepCellsWindowsRemovc = {
  op: "cells-windows.removc";
  cellId: string;
  item: string;
  maxCardinality?: number;
  length?: number;
};

export type StepCellsWindowsRemovd = {
  op: "cells-windows.removd";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsRemovi = {
  op: "cells-windows.removi";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsOrdc = {
  op: "cells-windows.ordc";
  cellId: string;
  item: string;
  maxCardinality?: number;
  length?: number;
};

export type StepCellsWindowsOrdd = {
  op: "cells-windows.ordd";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsOrdi = {
  op: "cells-windows.ordi";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsCopy = {
  op: "cells-windows.copy";
  kind: "int" | "double" | "char";
  sourceId: string;
  resultId: string;
  maxCardinality?: number;
  length?: number;
};

export type StepCellsWindowsElemc = {
  op: "cells-windows.elemc";
  cellId: string;
  item: string;
  maxCardinality?: number;
  length?: number;
};

export type StepCellsWindowsElemd = {
  op: "cells-windows.elemd";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsElemi = {
  op: "cells-windows.elemi";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsLparss = {
  op: "cells-windows.lparss";
  cellId: string;
  list: string;
  delims: string;
  maxCardinality?: number;
  length?: number;
};

export type StepCellsWindowsInsrtc = {
  op: "cells-windows.insrtc";
  cellId: string;
  item: string;
  maxCardinality?: number;
  length?: number;
};

export type StepCellsWindowsInsrtd = {
  op: "cells-windows.insrtd";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsInsrti = {
  op: "cells-windows.insrti";
  cellId: string;
  item: number;
  maxCardinality?: number;
};

export type StepCellsWindowsScard = {
  op: "cells-windows.scard";
  card: number;
  targetKind: CellsWindowsTargetKind;
  targetId: string;
};

export type StepCellsWindowsSize = {
  op: "cells-windows.size";
  targetKind: CellsWindowsTargetKind;
  targetId: string;
};

export type StepCellsWindowsSsize = {
  op: "cells-windows.ssize";
  size: number;
  targetKind: CellsWindowsTargetKind;
  targetId: string;
};

export type StepCellsWindowsValid = {
  op: "cells-windows.valid";
  size: number;
  n: number;
  targetKind: CellsWindowsTargetKind;
  targetId: string;
};

export type StepCellsWindowsWncard = {
  op: "cells-windows.wncard";
  windowId: string;
};

export type IndexTriple = [number, number, number];

export type DlaDescriptorPayload = {
  bwdptr: number;
  fwdptr: number;
  ibase: number;
  isize: number;
  dbase: number;
  dsize: number;
  cbase: number;
  csize: number;
};

export type DskDescriptorPayload = {
  surfce: number;
  center: number;
  dclass: number;
  dtype: number;
  frmcde: number;
  corsys: number;
  corpar: number[];
  co1min: number;
  co1max: number;
  co2min: number;
  co2max: number;
  co3min: number;
  co3max: number;
  start: number;
  stop: number;
};

export type DskType2BookkeepingPayload = {
  nv: number;
  np: number;
  nvxtot: number;
  vtxbds: [[number, number], [number, number], [number, number]];
  voxsiz: number;
  voxori: Vec3;
  vgrext: Vec3;
  cgscal: number;
  vtxnpl: number;
  voxnpt: number;
  voxnpl: number;
};

export type StepCellsWindowsWninsd = {
  op: "cells-windows.wninsd";
  windowId: string;
  left: number;
  right: number;
  maxIntervals?: number;
};

export type StepCellsWindowsWnfetd = {
  op: "cells-windows.wnfetd";
  windowId: string;
  index: number;
};

export type StepCellsWindowsWncomd = {
  op: "cells-windows.wncomd";
  left: number;
  right: number;
  windowId: string;
  resultId: string;
  maxIntervals: number;
};

export type StepCellsWindowsWncond = {
  op: "cells-windows.wncond";
  left: number;
  right: number;
  windowId: string;
};

export type StepCellsWindowsWndifd = {
  op: "cells-windows.wndifd";
  aId: string;
  bId: string;
  resultId: string;
  maxIntervals: number;
};

export type StepCellsWindowsWnelmd = {
  op: "cells-windows.wnelmd";
  point: number;
  windowId: string;
};

export type StepCellsWindowsWnexpd = {
  op: "cells-windows.wnexpd";
  left: number;
  right: number;
  windowId: string;
};

export type StepCellsWindowsWnextd = {
  op: "cells-windows.wnextd";
  side: string;
  windowId: string;
};

export type StepCellsWindowsWnfild = {
  op: "cells-windows.wnfild";
  small: number;
  windowId: string;
};

export type StepCellsWindowsWnfltd = {
  op: "cells-windows.wnfltd";
  small: number;
  windowId: string;
};

export type StepCellsWindowsWnincd = {
  op: "cells-windows.wnincd";
  left: number;
  right: number;
  windowId: string;
};

export type StepCellsWindowsWnintd = {
  op: "cells-windows.wnintd";
  aId: string;
  bId: string;
  resultId: string;
  maxIntervals: number;
};

export type StepCellsWindowsWnreld = {
  op: "cells-windows.wnreld";
  aId: string;
  relation: string;
  bId: string;
};

export type StepCellsWindowsWnsumd = {
  op: "cells-windows.wnsumd";
  windowId: string;
};

export type StepCellsWindowsWnunid = {
  op: "cells-windows.wnunid";
  aId: string;
  bId: string;
  resultId: string;
  maxIntervals: number;
};

export type StepCellsWindowsWnvald = {
  op: "cells-windows.wnvald";
  size: number;
  n: number;
  windowId: string;
};

export type StepKernelPoolBadkpv = {
  op: "kernel-pool.badkpv";
  caller: string;
  name: string;
  comp: string;
  size: number;
  divby: number;
  type: string;
};

export type StepKernelPoolBodvcd = {
  op: "kernel-pool.bodvcd";
  body: number;
  item: string;
  maxn: number;
};

export type StepKernelPoolBodvrd = {
  op: "kernel-pool.bodvrd";
  body: string;
  item: string;
  maxn: number;
};

export type StepKernelPoolClpool = {
  op: "kernel-pool.clpool";
};

export type StepKernelPoolDvpool = {
  op: "kernel-pool.dvpool";
  name: string;
};

export type StepKernelPoolLdpool = {
  op: "kernel-pool.ldpool";
  file: PathRefLike;
};

export type StepKernelPoolLmpool = {
  op: "kernel-pool.lmpool";
  lines: string[];
};

export type StepKernelPoolStpool = {
  op: "kernel-pool.stpool";
  item: string;
  nth: number;
  contin: string;
  lenout: number;
};

export type StepKernelPoolSzpool = {
  op: "kernel-pool.szpool";
  name: string;
};

export type StepKernelPoolGdpool = {
  op: "kernel-pool.gdpool";
  name: string;
  start: number;
  room: number;
};

export type StepKernelPoolGipool = {
  op: "kernel-pool.gipool";
  name: string;
  start: number;
  room: number;
};

export type StepKernelPoolGcpool = {
  op: "kernel-pool.gcpool";
  name: string;
  start: number;
  room: number;
};

export type StepKernelPoolGnpool = {
  op: "kernel-pool.gnpool";
  template: string;
  start: number;
  room: number;
};

export type StepKernelPoolDtpool = {
  op: "kernel-pool.dtpool";
  name: string;
};

export type StepKernelPoolPdpool = {
  op: "kernel-pool.pdpool";
  name: string;
  values: number[];
};

export type StepKernelPoolPipool = {
  op: "kernel-pool.pipool";
  name: string;
  values: number[];
};

export type StepKernelPoolPcpool = {
  op: "kernel-pool.pcpool";
  name: string;
  values: string[];
};

export type StepKernelPoolSwpool = {
  op: "kernel-pool.swpool";
  agent: string;
  names: string[];
};

export type StepKernelPoolCvpool = {
  op: "kernel-pool.cvpool";
  agent: string;
};

export type StepKernelPoolExpool = {
  op: "kernel-pool.expool";
  name: string;
};

export type StepKernelsFurnsh = {
  op: "kernels.furnsh";
  file: PathRefLike;
  alias?: string;
};

export type StepKernelsKclear = {
  op: "kernels.kclear";
};

export type StepKernelsKinfo = {
  op: "kernels.kinfo";
  path: string;
  alias?: string;
};

export type StepKernelsKplfrm = {
  op: "kernels.kplfrm";
  frmcls: number;
  capacity?: number;
};

export type StepKernelsKtotal = {
  op: "kernels.ktotal";
  kind?: KernelKindInput;
};

export type StepKernelsKdata = {
  op: "kernels.kdata";
  which: number;
  kind?: KernelKindInput;
};

export type StepKernelsKxtrct = {
  op: "kernels.kxtrct";
  keywd: string;
  terms: string[];
  string: string;
};

export type StepKernelsUnload = {
  op: "kernels.unload";
  path: string;
  alias?: string;
};

export type StepEphemerisSpkcls = {
  op: "ephemeris.spkcls";
  handleId: string;
  /** Require/capture a real structured toolkit error without discarding the handle. */
  captureError?: boolean;
};

export type StepEphemerisSpkcov = {
  op: "ephemeris.spkcov";
  spk: PathRefLike;
  idcode: number;
  coverWindowId: string;
  maxIntervals?: number;
};

export type StepEphemerisSpkez = {
  op: "ephemeris.spkez";
  target: number;
  et: number;
  ref: string;
  abcorr: string;
  observer: number;
};

export type StepEphemerisSpkezp = {
  op: "ephemeris.spkezp";
  target: number;
  et: number;
  ref: string;
  abcorr: string;
  observer: number;
};

export type StepEphemerisSpkezr = {
  op: "ephemeris.spkezr";
  target: string;
  et: number;
  ref: string;
  abcorr: string;
  observer: string;
};

export type StepEphemerisSpkcpo = {
  op: "ephemeris.spkcpo";
  target: string;
  et: number;
  outref: string;
  refloc: string;
  abcorr: string;
  obspos: SpiceVector3;
  obsctr: string;
  obsref: string;
};

export type StepEphemerisSpkcpt = {
  op: "ephemeris.spkcpt";
  trgpos: SpiceVector3;
  trgctr: string;
  trgref: string;
  et: number;
  outref: string;
  refloc: string;
  abcorr: string;
  obsrvr: string;
};

export type StepEphemerisSpkcvo = {
  op: "ephemeris.spkcvo";
  target: string;
  et: number;
  outref: string;
  refloc: string;
  abcorr: string;
  obssta: SpiceStateVector;
  obsepc: number;
  obsctr: string;
  obsref: string;
};

export type StepEphemerisSpkcvt = {
  op: "ephemeris.spkcvt";
  trgsta: SpiceStateVector;
  trgepc: number;
  trgctr: string;
  trgref: string;
  et: number;
  outref: string;
  refloc: string;
  abcorr: string;
  obsrvr: string;
};

export type StepEphemerisAzlcpo = {
  op: "ephemeris.azlcpo";
  method: string;
  target: string;
  et: number;
  abcorr: string;
  azccw: boolean;
  elplsz: boolean;
  obspos: SpiceVector3;
  obsctr: string;
  obsref: string;
};

export type StepEphemerisSpkacs = {
  op: "ephemeris.spkacs";
  target: number;
  et: number;
  ref: string;
  abcorr: string;
  observer: number;
};

export type StepEphemerisSpkapo = {
  op: "ephemeris.spkapo";
  target: number;
  et: number;
  ref: string;
  observerState: SpiceStateVector;
  abcorr: string;
};

export type StepEphemerisSpkapp = {
  op: "ephemeris.spkapp";
  target: number;
  et: number;
  ref: string;
  observerState: SpiceStateVector;
  abcorr: string;
};

export type StepEphemerisSpkaps = {
  op: "ephemeris.spkaps";
  target: number;
  et: number;
  ref: string;
  abcorr: string;
  observerState: SpiceStateVector;
  observerAcceleration: SpiceVector3;
};

export type StepEphemerisSpkltc = {
  op: "ephemeris.spkltc";
  target: number;
  et: number;
  ref: string;
  abcorr: string;
  observerState: SpiceStateVector;
};

export type StepEphemerisStelab = {
  op: "ephemeris.stelab";
  position: SpiceVector3;
  observerVelocity: SpiceVector3;
};

export type StepEphemerisStlabx = {
  op: "ephemeris.stlabx";
  position: SpiceVector3;
  observerVelocity: SpiceVector3;
};

export type StepEphemerisLtime = {
  op: "ephemeris.ltime";
  etobs: number;
  observer: number;
  dir: string;
  target: number;
};

export type StepEphemerisConics = {
  op: "ephemeris.conics";
  elts: SpiceConicElements;
  et: number;
};

export type StepEphemerisEqncpv = {
  op: "ephemeris.eqncpv";
  et: number;
  epoch: number;
  eqel: SpiceEquinoctialElements;
  rapol: number;
  decpol: number;
};

export type StepEphemerisOscelt = {
  op: "ephemeris.oscelt";
  state: SpiceStateVector;
  et: number;
  mu: number;
};

export type StepEphemerisOscltx = {
  op: "ephemeris.oscltx";
  state: SpiceStateVector;
  et: number;
  mu: number;
};

export type StepEphemerisProp2b = {
  op: "ephemeris.prop2b";
  gm: number;
  pvinit: SpiceStateVector;
  dt: number;
};

export type StepEphemerisGetelm = {
  op: "ephemeris.getelm";
  captureError?: boolean;
  firstYear: number;
  lines: [string, string];
};
export type StepEphemerisEvsgp4 = {
  op: "ephemeris.evsgp4";
  captureError?: boolean;
  et: number;
  geophs: [number, number, number, number, number, number, number, number];
  elems: [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
};
export type StepEphemerisSpkgeo = {
  op: "ephemeris.spkgeo";
  target: number;
  et: number;
  ref: string;
  observer: number;
};

export type StepEphemerisSpkgps = {
  op: "ephemeris.spkgps";
  target: number;
  et: number;
  ref: string;
  observer: number;
};

export type StepEphemerisSpkobj = {
  op: "ephemeris.spkobj";
  spk: PathRefLike;
  idsCellId: string;
  maxCardinality?: number;
};

export type StepEphemerisSpkopa = {
  op: "ephemeris.spkopa";
  file: PathRefLike;
  handleId: string;
};

export type StepEphemerisSpklef = {
  op: "ephemeris.spklef";
  file: PathRefLike;
  id: string;
};
export type StepEphemerisSpkuef = { op: "ephemeris.spkuef"; id: string };
export type StepEphemerisSpkpvn = {
  op: "ephemeris.spkpvn";
  source: string;
  descriptor: string;
  et: number;
  mode: string;
};
export type StepEphemerisSpksub = {
  op: "ephemeris.spksub";
  source: string;
  descriptor: string;
  ident: string;
  begin: number;
  end: number;
  writer: string;
  mode: string;
};
export type StepEphemerisSpkopn = {
  op: "ephemeris.spkopn";
  file: PathRefLike;
  ifname: string;
  ncomch: number;
  handleId: string;
};

export type StepEphemerisSpkpds = {
  op: "ephemeris.spkpds";
  /** Retain the actual packed result for a later raw spkuds step. */
  descrId?: string;
  body: number;
  center: number;
  frame: string;
  type: number;
  first: number;
  last: number;
};

export type StepEphemerisSpkpos = {
  op: "ephemeris.spkpos";
  target: string;
  et: number;
  ref: string;
  abcorr: string;
  observer: string;
};

export type StepEphemerisSpksfs = {
  op: "ephemeris.spksfs";
  descrId?: string;
  body: number;
  et: number;
};

export type StepEphemerisSpkssb = {
  op: "ephemeris.spkssb";
  target: number;
  et: number;
  ref: string;
};

export type SpkPackedDescriptor = [number, number, number, number, number];

export type StepEphemerisSpkuds = { op: "ephemeris.spkuds" } & (
  | { descr: SpkPackedDescriptor; descrId?: never }
  | { descr?: never; descrId: string }
);

export type StepEphemerisSpkw02 = {
  op: "ephemeris.spkw02";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  intlen: number;
  n: number;
  degree: number;
  cdata: number[];
  btime: number;
};

export type StepEphemerisSpkw03 = {
  op: "ephemeris.spkw03";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  intlen: number;
  n: number;
  degree: number;
  cdata: number[];
  btime: number;
};

export type StepEphemerisSpkw20 = {
  op: "ephemeris.spkw20";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  intlen: number;
  n: number;
  degree: number;
  cdata: number[];
  dscale: number;
  tscale: number;
  initjd: number;
  initfr: number;
};

export type StepEphemerisSpkw05 = {
  op: "ephemeris.spkw05";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  gm: number;
  states: number[];
  epochs: number[];
};

export type StepEphemerisSpkw10 = {
  op: "ephemeris.spkw10";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  consts: number[];
  elems: number[];
  epochs: number[];
};

export type StepEphemerisSpkw15 = {
  op: "ephemeris.spkw15";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  epoch: number;
  tp: [number, number, number];
  pa: [number, number, number];
  p: number;
  ecc: number;
  j2flg: number;
  pv: [number, number, number];
  gm: number;
  j2: number;
  radius: number;
};

export type StepEphemerisSpkw17 = {
  op: "ephemeris.spkw17";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  epoch: number;
  eqel: number[];
  rapol: number;
  decpol: number;
};

export type StepEphemerisSpk14b = {
  op: "ephemeris.spk14b";
  handleId: string;
  segid: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  degree: number;
};

export type StepEphemerisSpk14a = {
  op: "ephemeris.spk14a";
  handleId: string;
  count: number;
  records: number[];
  epochs: number[];
};

export type StepEphemerisSpk14e = { op: "ephemeris.spk14e"; handleId: string };

export type StepEphemerisSpkw09 = {
  op: "ephemeris.spkw09";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  degree: number;
  states: number[];
  epochs: number[];
};

export type StepEphemerisSpkw12 = {
  op: "ephemeris.spkw12";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  degree: number;
  states: number[];
  epoch0: number;
  step: number;
};

export type StepEphemerisSpkw13 = {
  op: "ephemeris.spkw13";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  degree: number;
  states: number[];
  epochs: number[];
};

export type StepEphemerisSpkw18 = {
  op: "ephemeris.spkw18";
  handleId: string;
  subtype: number;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  degree: number;
  packets: number[];
  epochs: number[];
};

export type StepEphemerisSpkw08 = {
  op: "ephemeris.spkw08";
  handleId: string;
  body: number;
  center: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  degree: number;
  states: number[];
  epoch1: number;
  step: number;
};

export type StepFileIoRdtext = {
  op: "file-io.rdtext";
  fileId: string;
  text: string;
  lineln: number;
};
export type StepFileIoPutcml = { op: "file-io.putcml"; argv: string[] };
export type StepFileIoExists = {
  op: "file-io.exists";
  path: PathRefLike;
  alias?: string;
};

export type StepFileIoGetfat = {
  op: "file-io.getfat";
  path: PathRefLike;
  alias?: string;
};

export type StepFileIoDafbbs = {
  op: "file-io.dafbbs";
  handleId: string;
};

export type StepFileIoDafcs = {
  op: "file-io.dafcs";
  handleId: string;
};

export type StepFileIoDaffpa = {
  op: "file-io.daffpa";
  handleId: string;
};

export type StepFileIoDafgh = {
  op: "file-io.dafgh";
};

export type StepFileIoDafgn = {
  op: "file-io.dafgn";
  handleId: string;
  namlen?: number;
  captureError?: boolean;
};

export type StepFileIoDafgs = {
  op: "file-io.dafgs";
  handleId: string;
  summaryId?: string;
};

export type StepFileIoDafhsf = {
  op: "file-io.dafhsf";
  handleId: string;
};

export type StepFileIoDafopw = {
  op: "file-io.dafopw";
  path: PathRefLike;
  handleId: string;
  alias?: string;
};

export type StepFileIoDafac = {
  op: "file-io.dafac";
  handleId: string;
  lines: string[];
};
export type StepFileIoDafdc = { op: "file-io.dafdc"; handleId: string };
export type StepFileIoDafec = {
  op: "file-io.dafec";
  handleId: string;
  bufsiz: number;
  buffln?: number;
};
export type StepFileIoDafrs = {
  op: "file-io.dafrs";
  handleId: string;
  summary: number[];
};
export type StepFileIoDafps = {
  op: "file-io.dafps";
  nd: number;
  ni: number;
  dc: number[];
  ic: number[];
};
export type StepFileIoDafus = {
  op: "file-io.dafus";
  summary: number[];
  nd: number;
  ni: number;
};
export type StepFileIoDafgsr = {
  op: "file-io.dafgsr";
  handleId: string;
  recno: number;
  begin: number;
  end: number;
};
export type StepFileIoDafrfr = {
  op: "file-io.dafrfr";
  handleId: string;
  ifnlen?: number;
};
export type StepFileIoDafrda = {
  op: "file-io.dafrda";
  handleId: string;
  begin: number;
  end: number;
};
export type StepFileIoDafgda = {
  op: "file-io.dafgda";
  handleId: string;
  begin: number;
  end: number;
};
export type StepFileIoDafopr = {
  op: "file-io.dafopr";
  path: PathRefLike;
  alias?: string;
  handleId: string;
};

export type StepFileIoDafcls = {
  op: "file-io.dafcls";
  handleId: string;
};

export type StepFileIoDafbfs = {
  op: "file-io.dafbfs";
  handleId: string;
};

export type StepFileIoDaffna = {
  op: "file-io.daffna";
  handleId: string;
};

export type StepFileIoDasopr = {
  op: "file-io.dasopr";
  path: PathRefLike;
  alias?: string;
  handleId: string;
};

export type StepFileIoDasac = {
  op: "file-io.dasac";
  handleId: string;
  lines: string[];
};
export type StepFileIoDasdc = { op: "file-io.dasdc"; handleId: string };
export type StepFileIoDasec = {
  op: "file-io.dasec";
  handleId: string;
  bufsiz: number;
  buffln?: number;
};
export type StepFileIoDasadc = {
  op: "file-io.dasadc";
  handleId: string;
  n: number;
  bpos: number;
  epos: number;
  datlen: number;
  data: number[];
};

export type StepFileIoDasadd = {
  op: "file-io.dasadd";
  handleId: string;
  n: number;
  data: number[];
};

export type StepFileIoDasadi = {
  op: "file-io.dasadi";
  handleId: string;
  n: number;
  data: number[];
};

export type StepFileIoDasrdc = {
  op: "file-io.dasrdc";
  handleId: string;
  first: number;
  last: number;
  bpos: number;
  epos: number;
  datlen: number;
  data: number[];
};

export type StepFileIoDasrdd = {
  op: "file-io.dasrdd";
  handleId: string;
  first: number;
  last: number;
};

export type StepFileIoDasrdi = {
  op: "file-io.dasrdi";
  handleId: string;
  first: number;
  last: number;
};

export type StepFileIoDasudc = {
  op: "file-io.dasudc";
  handleId: string;
  first: number;
  last: number;
  bpos: number;
  epos: number;
  datlen: number;
  data: number[];
};

export type StepFileIoDasudd = {
  op: "file-io.dasudd";
  handleId: string;
  first: number;
  last: number;
  data: number[];
};

export type StepFileIoDasudi = {
  op: "file-io.dasudi";
  handleId: string;
  first: number;
  last: number;
  data: number[];
};

export type StepFileIoDasonw = {
  op: "file-io.dasonw";
  handleId: string;
  path: PathRefLike;
  ftype: string;
  ifname: string;
  ncomr: number;
};

export type StepFileIoDasops = {
  op: "file-io.dasops";
  handleId: string;
};

export type StepFileIoDasopw = {
  op: "file-io.dasopw";
  handleId: string;
  path: PathRefLike;
};

export type StepFileIoDashfn = {
  op: "file-io.dashfn";
  handleId: string;
  namlen?: number;
};

export type StepFileIoDashfs = {
  op: "file-io.dashfs";
  handleId: string;
};

export type StepFileIoDaslla = {
  op: "file-io.daslla";
  handleId: string;
};

export type StepFileIoDasllc = {
  op: "file-io.dasllc";
  handleId: string;
};

export type StepFileIoDasrfr = {
  op: "file-io.dasrfr";
  handleId: string;
  idwlen?: number;
  ifnlen?: number;
};

export type StepFileIoDaswbr = {
  op: "file-io.daswbr";
  handleId: string;
};

export type StepFileIoDascls = {
  op: "file-io.dascls";
  handleId: string;
};

export type StepFileIoDlaopn = {
  op: "file-io.dlaopn";
  path: PathRefLike;
  alias?: string;
  ftype: string;
  ifname: string;
  ncomch: number;
  handleId: string;
};

export type StepFileIoDlabbs = {
  op: "file-io.dlabbs";
  handleId: string;
  descrId: string;
};
export type StepFileIoDlabns = { op: "file-io.dlabns"; handleId: string };
export type StepFileIoDlaens = { op: "file-io.dlaens"; handleId: string };
export type StepFileIoDlafps = {
  op: "file-io.dlafps";
  handleId: string;
  descrId: string;
};
export type StepFileIoDlabfs = {
  op: "file-io.dlabfs";
  handleId: string;
  descrId: string;
};

export type StepFileIoDlafns = {
  op: "file-io.dlafns";
  handleId: string;
  descrId: string;
};

export type StepFileIoDlacls = {
  op: "file-io.dlacls";
  handleId: string;
};

export type StepFileIoDskopn = {
  op: "file-io.dskopn";
  path: PathRefLike;
  alias?: string;
  ifname: string;
  ncomch: number;
  handleId: string;
};

export type StepFileIoDskmi2 = {
  op: "file-io.dskmi2";
  nv: number;
  vrtces: number[];
  np: number;
  plates: number[];
  finscl: number;
  corscl: number;
  worksz: number;
  voxpsz: number;
  voxlsz: number;
  makvtl: boolean;
  spxisz: number;
  spaixId?: string;
};

export type StepFileIoDskw02 = {
  op: "file-io.dskw02";
  handleId: string;
  center: number;
  surfid: number;
  dclass: number;
  frame: string;
  corsys: number;
  corpar: number[];
  mncor1: number;
  mxcor1: number;
  mncor2: number;
  mxcor2: number;
  mncor3: number;
  mxcor3: number;
  first: number;
  last: number;
  nv: number;
  vrtces: number[];
  np: number;
  plates: number[];
  spaixId: string;
};

export type StepErrorErract = { op: "error.erract" } & (
  | { operation: "GET"; capacity?: number }
  | { operation: "SET"; value: SpiceErrorAction }
);

export type StepErrorErrdev = { op: "error.errdev" } & (
  { operation: "GET"; capacity?: number } | { operation: "SET"; value: string }
);

export type StepErrorErrprt = { op: "error.errprt" } & (
  { operation: "GET"; capacity?: number } | { operation: "SET"; value: string }
);

export type StepErrorTrcoff = { op: "error.trcoff" };

export type StepErrorErrch = {
  op: "error.errch";
  marker: string;
  value: string;
};

export type StepErrorErrdp = {
  op: "error.errdp";
  marker: string;
  value: number;
};

export type StepErrorErrint = {
  op: "error.errint";
  marker: string;
  value: number;
};

export type StepErrorQcktrc = {
  op: "error.qcktrc";
  tracelen?: number;
};

export type StepErrorReturn = {
  op: "error.return";
};

export type StepErrorTrcdep = {
  op: "error.trcdep";
};

export type StepErrorTrcnam = {
  op: "error.trcnam";
  index: number;
  namlen?: number;
};

export type StepErrorFailed = {
  op: "error.failed";
};

export type StepErrorReset = {
  op: "error.reset";
};

export type StepErrorGetmsg = {
  op: "error.getmsg";
  which: ErrorGetmsgWhich;
};

export type StepErrorSetmsg = {
  op: "error.setmsg";
  message: string;
};

export type StepErrorSigerr = {
  op: "error.sigerr";
  short: string;
  /** Capture the actual thrown SPICE details and continue to observe recovery. */
  capture?: boolean;
};

export type StepErrorChkin = {
  op: "error.chkin";
  name: string;
};

export type StepErrorChkout = {
  op: "error.chkout";
  name: string;
};

export type CkCoverageLevel = "SEGMENT" | "INTERVAL";
export type CkCoverageTimeSystem = "SCLK" | "TDB";

export type StepFramesNamfrm = {
  op: "frames.namfrm";
  name: string;
};

export type StepFramesFrmnam = {
  op: "frames.frmnam";
  code: number;
};

export type StepFramesCidfrm = {
  op: "frames.cidfrm";
  center: number;
};

export type StepFramesCnmfrm = {
  op: "frames.cnmfrm";
  centerName: string;
};

export type StepFramesFrinfo = {
  op: "frames.frinfo";
  frameId: number;
};

export type StepFramesCcifrm = {
  op: "frames.ccifrm";
  frameClass: number;
  classId: number;
};

export type StepFramesCkgp = {
  op: "frames.ckgp";
  inst: number;
  sclkdp: number;
  tol: number;
  ref: string;
};

export type StepFramesCkgpav = {
  op: "frames.ckgpav";
  inst: number;
  sclkdp: number;
  tol: number;
  ref: string;
};

export type StepFramesCkfrot = {
  op: "frames.ckfrot";
  inst: number;
  et: number;
};

export type StepFramesCkfxfm = {
  op: "frames.ckfxfm";
  inst: number;
  et: number;
};

export type StepFramesCkgr02 = {
  op: "frames.ckgr02";
  handleId: string;
  summaryId: string;
  recno: number;
};

export type StepFramesCkgr03 = {
  op: "frames.ckgr03";
  handleId: string;
  summaryId: string;
  recno: number;
};

export type StepFramesCkmeta = {
  op: "frames.ckmeta";
  ckid: number;
  meta: string;
};

export type StepFramesCknr02 = {
  op: "frames.cknr02";
  handleId: string;
  summaryId: string;
};

export type StepFramesCknr03 = {
  op: "frames.cknr03";
  handleId: string;
  summaryId: string;
};

export type StepFramesPckcls = {
  op: "frames.pckcls";
  handleId: string;
};

export type StepFramesPckcov = {
  op: "frames.pckcov";
  path: PathRefLike;
  classId: number;
  coverId: string;
  maxIntervals: number;
  reset: boolean;
};

export type StepFramesPckfrm = {
  op: "frames.pckfrm";
  path: PathRefLike;
  idsId: string;
  maxCard: number;
  reset: boolean;
};

export type StepFramesPcklof = {
  op: "frames.pcklof";
  handleId: string;
  path: PathRefLike;
};

export type StepFramesPckopn = {
  op: "frames.pckopn";
  handleId: string;
  path: PathRefLike;
  ifname: string;
  ncomch: number;
};

export type StepFramesPckuof = {
  op: "frames.pckuof";
  handleId: string;
};

export type StepFramesPckw02 = {
  op: "frames.pckw02";
  handleId: string;
  classId: number;
  frame: string;
  first: number;
  last: number;
  segid: string;
  intlen: number;
  n: number;
  degree: number;
  coefficients: number[];
  btime: number;
};

export type StepFramesCkopn = {
  op: "frames.ckopn";
  handleId: string;
  path: PathRefLike;
  ifname: string;
  ncomch: number;
};

export type StepFramesCkcls = {
  op: "frames.ckcls";
  handleId: string;
};

export type StepFramesCkw01 = {
  op: "frames.ckw01";
  handleId: string;
  beg: number;
  end: number;
  inst: number;
  ref: string;
  av: boolean;
  segid: string;
  ticks: number[];
  quats: number[];
  avvs: number[];
};

export type StepFramesCkw02 = {
  op: "frames.ckw02";
  handleId: string;
  beg: number;
  end: number;
  inst: number;
  ref: string;
  segid: string;
  starts: number[];
  stops: number[];
  quats: number[];
  avvs: number[];
  rates: number[];
};

export type StepFramesCkw03 = {
  op: "frames.ckw03";
  handleId: string;
  beg: number;
  end: number;
  inst: number;
  ref: string;
  av: boolean;
  segid: string;
  ticks: number[];
  quats: number[];
  avvs: number[];
  intervalStarts: number[];
};

export type StepFramesCkw05 = {
  op: "frames.ckw05";
  handleId: string;
  subtype: number;
  degree: number;
  beg: number;
  end: number;
  inst: number;
  ref: string;
  av: boolean;
  segid: string;
  ticks: number[];
  packets: number[];
  rate: number;
  intervalStarts: number[];
};

export type StepFramesCklpf = {
  op: "frames.cklpf";
  ck: PathRefLike;
  handleId: string;
};

export type StepFramesCkupf = {
  op: "frames.ckupf";
  handleId: string;
};

export type StepFramesCkobj = {
  op: "frames.ckobj";
  ck: PathRefLike;
  idsId: string;
  maxCard?: number;
  /** Clear before inspection by default; false accumulates raw set output. */
  reset?: boolean;
};

export type StepFramesCkcov = {
  op: "frames.ckcov";
  ck: PathRefLike;
  idcode: number;
  needav: boolean;
  level: CkCoverageLevel;
  tol: number;
  timsys: CkCoverageTimeSystem;
  coverId: string;
  maxIntervals?: number;
  /** Clear before inspection by default; false accumulates raw window output. */
  reset?: boolean;
};

export type StepFramesBltfrm = {
  op: "frames.bltfrm";
  frameClass: number;
  idsId: string;
  maxCard: number;
};

export type StepFramesPxfrm2 = {
  op: "frames.pxfrm2";
  from: string;
  to: string;
  etfrom: number;
  etto: number;
};

export type StepFramesTipbod = {
  op: "frames.tipbod";
  ref: string;
  body: number;
  et: number;
};

export type StepFramesTisbod = {
  op: "frames.tisbod";
  ref: string;
  body: number;
  et: number;
};

export type StepFramesTkfram = {
  op: "frames.tkfram";
  typeId: number;
};

export type StepFramesXfmsta = {
  op: "frames.xfmsta";
  state: [number, number, number, number, number, number];
  from: string;
  to: string;
  body: string;
};

export type StepFramesPxform = {
  op: "frames.pxform";
  from: string;
  to: string;
  et: number;
};

export type StepFramesFrame = {
  op: "frames.frame";
  x: Vector3;
};

export type StepFramesTwovec = {
  op: "frames.twovec";
  axdef: Vector3;
  indexa: number;
  plndef: Vector3;
  indexp: number;
};

export type StepFramesTwovxf = {
  op: "frames.twovxf";
  axdef: SpiceStateVector;
  indexa: number;
  plndef: SpiceStateVector;
  indexp: number;
};

export type StepFramesEul2xf = {
  op: "frames.eul2xf";
  eulang: SpiceStateVector;
  axisa: number;
  axisb: number;
  axisc: number;
};

export type StepFramesXf2eul = {
  op: "frames.xf2eul";
  xform: SpiceMatrix6x6;
  axisa: number;
  axisb: number;
  axisc: number;
};

export type StepFramesXf2rav = {
  op: "frames.xf2rav";
  xform: SpiceMatrix6x6;
};

export type StepFramesRav2xf = {
  op: "frames.rav2xf";
  rot: Matrix3x3;
  av: Vector3;
};

export type StepFramesInvstm = {
  op: "frames.invstm";
  mat: SpiceMatrix6x6;
};

export type StepFramesXpose6 = {
  op: "frames.xpose6";
  m1: SpiceMatrix6x6;
};

export type StepFramesSxform = {
  op: "frames.sxform";
  from: string;
  to: string;
  et: number;
};

export type StepEkEkfind = {
  op: "ek.ekfind";
  query: string;
};

export type StepEkEkgc = {
  op: "ek.ekgc";
  selidx: number;
  row: number;
  elment: number;
};

export type StepEkEkgd = {
  op: "ek.ekgd";
  selidx: number;
  row: number;
  elment: number;
};

export type StepEkEkgi = {
  op: "ek.ekgi";
  selidx: number;
  row: number;
  elment: number;
};

export type StepEkEkops = {
  op: "ek.ekops";
  handleId: string;
};
export type StepEkEkbseg = {
  op: "ek.ekbseg";
  handleId: string;
  tabnam: string;
  cnames: string[];
  decls: string[];
};
export type StepEkEkappr = {
  op: "ek.ekappr";
  handleId: string;
  segno: number;
};
export type StepEkEkinsr = {
  op: "ek.ekinsr";
  handleId: string;
  segno: number;
  recno: number;
};
export type StepEkEkdelr = {
  op: "ek.ekdelr";
  handleId: string;
  segno: number;
  recno: number;
};
export type StepEkEkacec = {
  op: "ek.ekacec";
  handleId: string;
  segno: number;
  recno: number;
  column: string;
  values: string[];
  isNull: boolean;
};
export type StepEkEkaced = {
  op: "ek.ekaced";
  handleId: string;
  segno: number;
  recno: number;
  column: string;
  values: number[];
  isNull: boolean;
};
export type StepEkEkacei = {
  op: "ek.ekacei";
  handleId: string;
  segno: number;
  recno: number;
  column: string;
  values: number[];
  isNull: boolean;
};
export type StepEkEkrcec = {
  op: "ek.ekrcec";
  handleId: string;
  segno: number;
  recno: number;
  column: string;
  lenout: number;
};
export type StepEkEkrced = {
  op: "ek.ekrced";
  handleId: string;
  segno: number;
  recno: number;
  column: string;
};
export type StepEkEkrcei = {
  op: "ek.ekrcei";
  handleId: string;
  segno: number;
  recno: number;
  column: string;
};
export type StepEkEkucec = {
  op: "ek.ekucec";
  handleId: string;
  segno: number;
  recno: number;
  column: string;
  values: string[];
  isNull: boolean;
};
export type StepEkEkuced = {
  op: "ek.ekuced";
  handleId: string;
  segno: number;
  recno: number;
  column: string;
  values: number[];
  isNull: boolean;
};
export type StepEkEkucei = {
  op: "ek.ekucei";
  handleId: string;
  segno: number;
  recno: number;
  column: string;
  values: number[];
  isNull: boolean;
};
export type StepEkEkccnt = { op: "ek.ekccnt"; table: string };
export type StepEkEkcii = {
  op: "ek.ekcii";
  table: string;
  cindex: number;
  collen: number;
};
export type StepEkEklef = {
  op: "ek.eklef";
  path: PathRefLike;
  handleId: string;
};
export type StepEkEknelt = { op: "ek.eknelt"; selidx: number; row: number };
export type StepEkEkpsel = { op: "ek.ekpsel"; query: string };
export type StepEkEkssum = { op: "ek.ekssum"; handleId: string; segno: number };
export type StepEkEkuef = { op: "ek.ekuef"; handleId: string };
export type StepEkEkopn = {
  op: "ek.ekopn";
  path: PathRefLike;
  ifname: string;
  ncomch: number;
  handleId: string;
};

export type StepEkEkopr = {
  op: "ek.ekopr";
  path: PathRefLike;
  handleId: string;
};

export type StepEkEkopw = {
  op: "ek.ekopw";
  path: PathRefLike;
  handleId: string;
};

export type StepEkEkcls = {
  op: "ek.ekcls";
  handleId: string;
};

export type StepEkEkntab = {
  op: "ek.ekntab";
};

export type StepEkEktnam = {
  op: "ek.ektnam";
  n: number;
};

export type StepEkEknseg = {
  op: "ek.eknseg";
  handleId: string;
};

export type StepEkEkifld = {
  op: "ek.ekifld";
  handleId: string;
  tabnam: string;
  nrows: number;
  cnames: string[];
  decls: string[];
  segmentId: string;
};

export type StepEkEkacli = {
  op: "ek.ekacli";
  segmentId: string;
  column: string;
  ivals: number[];
  entszs: number[];
  nlflgs: boolean[];
};

export type StepEkEkacld = {
  op: "ek.ekacld";
  segmentId: string;
  column: string;
  dvals: number[];
  entszs: number[];
  nlflgs: boolean[];
};

export type StepEkEkaclc = {
  op: "ek.ekaclc";
  segmentId: string;
  column: string;
  cvals: string[];
  entszs: number[];
  nlflgs: boolean[];
};

export type StepEkEkffld = {
  op: "ek.ekffld";
  segmentId: string;
};

export type StepGeometryGfGfsstp = {
  op: "geometry-gf.gfsstp";
  step: number;
};

export type StepGeometryGfGfstep = {
  op: "geometry-gf.gfstep";
  time: number;
};

export type StepGeometryGfGfstol = {
  op: "geometry-gf.gfstol";
  value: number;
};

export type StepGeometryGfGfrefn = {
  op: "geometry-gf.gfrefn";
  t1: number;
  t2: number;
  s1: boolean;
  s2: boolean;
};

export type StepGeometryGfGfrepi = {
  op: "geometry-gf.gfrepi";
  windowId: string;
  begmss: string;
  endmss: string;
};

export type StepGeometryGfGfbail = { op: "geometry-gf.gfbail" };
export type StepGeometryGfGfclrh = { op: "geometry-gf.gfclrh" };
export type StepGeometryGfGfinth = {
  op: "geometry-gf.gfinth";
  sigcode: number;
};
export type StepGeometryGfGfrepu = {
  op: "geometry-gf.gfrepu";
  ivbeg: number;
  ivend: number;
  time: number;
};
export type StepGeometryGfGfrepf = {
  op: "geometry-gf.gfrepf";
};

type ConfiguredGfFixture = {
  stepSeconds: number;
  bailAfter?: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfConfigured = ConfiguredGfFixture &
  (
    | { op: "geometry-gf.gfevnt"; search: GfEventSearch }
    | { op: "geometry-gf.gffove"; search: GfFovSearch }
    | { op: "geometry-gf.gfocce"; search: GfOccultationSearch }
  );

export type StepGeometryGfGfoclt = {
  op: "geometry-gf.gfoclt";
  occtyp: string;
  front: string;
  fshape: string;
  fframe: string;
  back: string;
  bshape: string;
  bframe: string;
  abcorr: string;
  obsrvr: string;
  step: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfGfrfov = {
  op: "geometry-gf.gfrfov";
  inst: string;
  raydir: [number, number, number];
  rframe: string;
  abcorr: string;
  obsrvr: string;
  step: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfGftfov = {
  op: "geometry-gf.gftfov";
  inst: string;
  target: string;
  tshape: string;
  tframe: string;
  abcorr: string;
  obsrvr: string;
  step: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfGfpa = {
  op: "geometry-gf.gfpa";
  target: string;
  illmn: string;
  abcorr: string;
  obsrvr: string;
  relate: string;
  refval: number;
  adjust: number;
  step: number;
  nintvls: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfGfposc = {
  op: "geometry-gf.gfposc";
  target: string;
  frame: string;
  abcorr: string;
  obsrvr: string;
  crdsys: string;
  coord: string;
  relate: string;
  refval: number;
  adjust: number;
  step: number;
  nintvls: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfGfrr = {
  op: "geometry-gf.gfrr";
  target: string;
  abcorr: string;
  obsrvr: string;
  relate: string;
  refval: number;
  adjust: number;
  step: number;
  nintvls: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfGfsntc = {
  op: "geometry-gf.gfsntc";
  target: string;
  fixref: string;
  method: string;
  abcorr: string;
  obsrvr: string;
  dref: string;
  dvec: [number, number, number];
  crdsys: string;
  coord: string;
  relate: string;
  refval: number;
  adjust: number;
  step: number;
  nintvls: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfGfsubc = {
  op: "geometry-gf.gfsubc";
  target: string;
  fixref: string;
  method: string;
  abcorr: string;
  obsrvr: string;
  crdsys: string;
  coord: string;
  relate: string;
  refval: number;
  adjust: number;
  step: number;
  nintvls: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfGfilum = {
  op: "geometry-gf.gfilum";
  method: string;
  angtyp: string;
  target: string;
  illmn: string;
  fixref: string;
  abcorr: string;
  obsrvr: string;
  spoint: [number, number, number];
  relate: string;
  refval: number;
  adjust: number;
  step: number;
  nintvls: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};

export type StepGeometryGfGfsep = {
  op: "geometry-gf.gfsep";
  targ1: string;
  shape1: string;
  frame1: string;
  targ2: string;
  shape2: string;
  frame2: string;
  abcorr: string;
  obsrvr: string;
  relate: string;
  refval: number;
  adjust: number;
  step: number;
  nintvls: number;
  cnfineWindowId: string;
  resultWindowId: string;
  /** Output capacity, separate from the internal workspace interval count. */
  resultMaxIntervals?: number;
};

export type StepGeometryGfUdf = {
  op: "geometry-gf.udf";
  et: number;
  initialValue?: number;
};
export type StepGeometryGfUddc = {
  op: "geometry-gf.uddc";
  scalar: string;
  x: number;
  dx: number;
};
export type StepGeometryGfUddf = {
  op: "geometry-gf.uddf";
  scalar: string;
  x: number;
  dx: number;
};
export type StepGeometryGfGfudb = {
  op: "geometry-gf.gfudb";
  scalar: string;
  predicate: string;
  threshold: number;
  step: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};
export type StepGeometryGfGfuds = {
  op: "geometry-gf.gfuds";
  scalar: string;
  conditionDx: number;
  relate: string;
  refval: number;
  adjust: number;
  step: number;
  nintvls: number;
  cnfineWindowId: string;
  resultWindowId: string;
  resultMaxIntervals?: number;
};
export type StepGeometryGfGfdist = {
  op: "geometry-gf.gfdist";
  target: string;
  abcorr: string;
  obsrvr: string;
  relate: string;
  refval: number;
  adjust: number;
  step: number;
  nintvls: number;
  cnfineWindowId: string;
  resultWindowId: string;
  /** Output capacity, separate from the internal workspace interval count. */
  resultMaxIntervals?: number;
};

export type StepGeometrySubpnt = {
  op: "geometry.subpnt";
  method: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  observer: string;
};

export type StepGeometrySubslr = {
  op: "geometry.subslr";
  method: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  observer: string;
};

export type StepGeometryLatsrf = {
  op: "geometry.latsrf";
  method: string;
  target: string;
  et: number;
  fixref: string;
  lonlat: [number, number][];
};
export type StepGeometrySrfnrm = {
  op: "geometry.srfnrm";
  method: string;
  target: string;
  et: number;
  fixref: string;
  srfpts: Vec3[];
};
export type StepGeometryLimbpt = {
  op: "geometry.limbpt";
  method: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  corloc: string;
  observer: string;
  refvec: Vec3;
  rolstp: number;
  ncuts: number;
  schstp: number;
  soltol: number;
  maxn: number;
};
export type StepGeometryTermpt = {
  op: "geometry.termpt";
  method: string;
  ilusrc: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  corloc: string;
  observer: string;
  refvec: Vec3;
  rolstp: number;
  ncuts: number;
  schstp: number;
  soltol: number;
  maxn: number;
};
export type StepGeometrySincpt = {
  op: "geometry.sincpt";
  method: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  observer: string;
  dref: string;
  dvec: Vec3;
};

export type StepGeometryIlumin = {
  op: "geometry.ilumin";
  method: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  observer: string;
  spoint: Vec3;
};

export type StepGeometryIllumg = {
  op: "geometry.illumg";
  method: string;
  target: string;
  ilusrc: string;
  et: number;
  fixref: string;
  abcorr: string;
  observer: string;
  spoint: Vec3;
};

export type StepGeometryIllumf = {
  op: "geometry.illumf";
  method: string;
  target: string;
  ilusrc: string;
  et: number;
  fixref: string;
  abcorr: string;
  observer: string;
  spoint: Vec3;
};

export type StepGeometryGetfov = {
  op: "geometry.getfov";
  instid: number;
  room: number;
  shapelen: number;
  framelen: number;
};

export type StepGeometryGetfvn = {
  op: "geometry.getfvn";
  inst: string;
  room: number;
  shapelen: number;
  framelen: number;
};

export type StepGeometryFovray = {
  op: "geometry.fovray";
  inst: string;
  raydir: Vec3;
  rframe: string;
  abcorr: string;
  observer: string;
  et: number;
};

export type StepGeometryFovtrg = {
  op: "geometry.fovtrg";
  inst: string;
  target: string;
  tshape: string;
  tframe: string;
  abcorr: string;
  observer: string;
  et: number;
};

export type StepGeometryDnearp = {
  op: "geometry.dnearp";
  state: SpiceStateVector;
  a: number;
  b: number;
  c: number;
};

export type StepGeometrySurfpv = {
  op: "geometry.surfpv";
  vertex: SpiceStateVector;
  direction: SpiceStateVector;
  a: number;
  b: number;
  c: number;
};

export type StepGeometryTangpt = {
  op: "geometry.tangpt";
  method: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  corloc: string;
  observer: string;
  dref: string;
  dvec: Vec3;
};

export type StepGeometryPhaseq = {
  op: "geometry.phaseq";
  et: number;
  target: string;
  illmn: string;
  observer: string;
  abcorr: string;
};

export type StepGeometryLspcn = {
  op: "geometry.lspcn";
  body: string;
  et: number;
  abcorr: string;
};

export type StepGeometryTrgsep = {
  op: "geometry.trgsep";
  et: number;
  targ1: string;
  shape1: string;
  frame1: string;
  targ2: string;
  shape2: string;
  frame2: string;
  observer: string;
  abcorr: string;
};

export type StepGeometryIllum = {
  op: "geometry.illum";
  target: string;
  et: number;
  abcorr: string;
  observer: string;
  spoint: Vec3;
};

export type StepGeometrySrfxpt = {
  op: "geometry.srfxpt";
  method: string;
  target: string;
  et: number;
  abcorr: string;
  observer: string;
  dref: string;
  dvec: Vec3;
};

export type StepGeometrySubpt = {
  op: "geometry.subpt";
  method: string;
  target: string;
  et: number;
  abcorr: string;
  observer: string;
};

export type StepGeometrySubsol = {
  op: "geometry.subsol";
  method: string;
  target: string;
  et: number;
  abcorr: string;
  observer: string;
};

export type StepGeometryEdterm = {
  op: "geometry.edterm";
  trmtyp: string;
  source: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  observer: string;
  npts: number;
};

export type StepGeometryOccult = {
  op: "geometry.occult";
  targ1: string;
  shape1: string;
  frame1: string;
  targ2: string;
  shape2: string;
  frame2: string;
  abcorr: string;
  observer: string;
  et: number;
};

export type StepGeometryNvp2pl = {
  op: "geometry.nvp2pl";
  normal: Vec3;
  point: Vec3;
};
export type StepGeometryPl2nvp = { op: "geometry.pl2nvp"; plane: SpicePlane };
export type StepGeometryPl2psv = { op: "geometry.pl2psv"; plane: SpicePlane };
export type StepGeometryPsv2pl = {
  op: "geometry.psv2pl";
  point: Vec3;
  span1: Vec3;
  span2: Vec3;
};
export type StepGeometryInrypl = {
  op: "geometry.inrypl";
  vertex: Vec3;
  dir: Vec3;
  plane: SpicePlane;
};
export type StepGeometryVprjp = {
  op: "geometry.vprjp";
  vin: Vec3;
  plane: SpicePlane;
};
export type StepGeometryVprjpi = {
  op: "geometry.vprjpi";
  vin: Vec3;
  projpl: SpicePlane;
  invpl: SpicePlane;
};
export type StepGeometryNplnpt = {
  op: "geometry.nplnpt";
  linpt: Vec3;
  lindir: Vec3;
  point: Vec3;
};
export type StepGeometryCgv2el = {
  op: "geometry.cgv2el";
  center: Vec3;
  vec1: Vec3;
  vec2: Vec3;
};
export type StepGeometryEl2cgv = { op: "geometry.el2cgv"; ellipse: Ellipse };
export type StepGeometrySaelgv = {
  op: "geometry.saelgv";
  vec1: Vec3;
  vec2: Vec3;
};
export type StepGeometryPjelpl = {
  op: "geometry.pjelpl";
  ellipse: Ellipse;
  plane: SpicePlane;
};
export type StepGeometryInelpl = {
  op: "geometry.inelpl";
  ellipse: Ellipse;
  plane: SpicePlane;
};
export type StepGeometryInedpl = {
  op: "geometry.inedpl";
  a: number;
  b: number;
  c: number;
  plane: SpicePlane;
};
export type StepGeometryNpelpt = {
  op: "geometry.npelpt";
  point: Vec3;
  ellipse: Ellipse;
};
export type StepGeometryNearpt = {
  op: "geometry.nearpt";
  position: Vec3;
  a: number;
  b: number;
  c: number;
};
export type StepGeometryNpedln = {
  op: "geometry.npedln";
  a: number;
  b: number;
  c: number;
  linept: Vec3;
  linedr: Vec3;
};
export type StepGeometryEdlimb = {
  op: "geometry.edlimb";
  a: number;
  b: number;
  c: number;
  viewpt: Vec3;
};
export type StepGeometryEdnmpt = {
  op: "geometry.ednmpt";
  a: number;
  b: number;
  c: number;
  normal: Vec3;
};
export type StepGeometryEdpnt = {
  op: "geometry.edpnt";
  point: Vec3;
  a: number;
  b: number;
  c: number;
};
export type StepGeometrySurfnm = {
  op: "geometry.surfnm";
  a: number;
  b: number;
  c: number;
  point: Vec3;
};
export type StepGeometrySurfpt = {
  op: "geometry.surfpt";
  position: Vec3;
  direction: Vec3;
  a: number;
  b: number;
  c: number;
};
export type StepGeometryNvc2pl = {
  op: "geometry.nvc2pl";
  normal: Vec3;
  konst: number;
};

export type StepGeometryPl2nvc = {
  op: "geometry.pl2nvc";
  plane: SpicePlane;
};

export type StepDskDskobj = {
  op: "dsk.dskobj";
  path: PathRefLike;
  cellSize?: number;
  initial?: number[];
  repetitions?: number;
};

export type StepDskDsksrf = {
  op: "dsk.dsksrf";
  path: PathRefLike;
  bodyid: number;
  cellSize?: number;
  initial?: number[];
  repetitions?: number;
};

export type StepDskDskopn = {
  op: "dsk.dskopn";
  handleId: string;
  path: PathRefLike;
  ifname: string;
  ncomch: number;
};

export type StepDskDskmi2 = {
  op: "dsk.dskmi2";
  spatialIndexId: string;
  vrtces: Vec3[];
  plates: IndexTriple[];
  finscl: number;
  corscl: number;
  worksz: number;
  voxpsz: number;
  voxlsz: number;
  makvtl: boolean;
  spxisz: number;
};

export type StepDskDskw02 = {
  op: "dsk.dskw02";
  handleId: string;
  spatialIndexId: string;
  center: number;
  surfid: number;
  dclass: number;
  frame: string;
  corsys: number;
  corpar: number[];
  mncor1: number;
  mxcor1: number;
  mncor2: number;
  mxcor2: number;
  mncor3: number;
  mxcor3: number;
  first: number;
  last: number;
  vrtces: Vec3[];
  plates: IndexTriple[];
};

export type StepDskDasopr = {
  op: "dsk.dasopr";
  handleId: string;
  path: PathRefLike;
};

export type StepDskDascls = {
  op: "dsk.dascls";
  handleId: string;
};

export type StepDskDlabfs = {
  op: "dsk.dlabfs";
  handleId: string;
  dladscId: string;
};

export type StepDskPltar = {
  op: "dsk.pltar";
  vertices: number[];
  plates: number[];
};
export type StepDskPltexp = {
  op: "dsk.pltexp";
  iverts: number[];
  delta: number;
};
export type StepDskPltnp = {
  op: "dsk.pltnp";
  point: Vec3;
  v1: Vec3;
  v2: Vec3;
  v3: Vec3;
};
export type StepDskPltnrm = { op: "dsk.pltnrm"; v1: Vec3; v2: Vec3; v3: Vec3 };
export type StepDskPltvol = {
  op: "dsk.pltvol";
  vertices: number[];
  plates: number[];
};
export type StepDskDskrb2 = {
  op: "dsk.dskrb2";
  vertices: number[];
  plates: number[];
  corsys: number;
  corpar: number[];
};
export type StepDskDskd02 = {
  op: "dsk.dskd02";
  handleId: string;
  dladscId: string;
  item: number;
  start: number;
  room: number;
};
export type StepDskDski02 = {
  op: "dsk.dski02";
  handleId: string;
  dladscId: string;
  item: number;
  start: number;
  room: number;
};
export type StepDskIllumPl02 = {
  op: "dsk.illum_pl02";
  handleId: string;
  dladscId: string;
  target: string;
  et: number;
  abcorr: string;
  obsrvr: string;
  spoint: Vec3;
};
export type StepDskIllumPlidPl02 = {
  op: "dsk.illum_plid_pl02";
  handleId: string;
  dladscId: string;
  target: string;
  et: number;
  abcorr: string;
  obsrvr: string;
  spoint: Vec3;
  plid: number;
};
export type StepDskLimbPl02 = {
  op: "dsk.limb_pl02";
  handleId: string;
  dladscId: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  obsrvr: string;
  npts: number;
};
export type StepDskLlgridPl02 = {
  op: "dsk.llgrid_pl02";
  handleId: string;
  dladscId: string;
  grid: [number, number][];
};
export type StepDskSubptPl02 = {
  op: "dsk.subpt_pl02";
  handleId: string;
  dladscId: string;
  method: string;
  target: string;
  et: number;
  abcorr: string;
  obsrvr: string;
};
export type StepDskSubsolPl02 = {
  op: "dsk.subsol_pl02";
  handleId: string;
  dladscId: string;
  method: string;
  target: string;
  et: number;
  abcorr: string;
  obsrvr: string;
};
export type StepDskTermPl02 = {
  op: "dsk.term_pl02";
  handleId: string;
  dladscId: string;
  trmtyp: string;
  source: string;
  target: string;
  et: number;
  fixref: string;
  abcorr: string;
  obsrvr: string;
  npts: number;
};
export type StepDskDskx02 = {
  op: "dsk.dskx02";
  handleId: string;
  dladscId: string;
  vertex: Vec3;
  raydir: Vec3;
};

export type StepDskDskxsi = {
  op: "dsk.dskxsi";
  pri: boolean;
  target: string;
  srflst: number[];
  et: number;
  fixref: string;
  vertex: Vec3;
  raydir: Vec3;
  maxd: number;
  maxi: number;
};

export type StepDskDskxv = {
  op: "dsk.dskxv";
  pri: boolean;
  target: string;
  srflst: number[];
  et: number;
  fixref: string;
  vertices: Vec3[];
  dirs: Vec3[];
};

export type StepDskDskgtl = { op: "dsk.dskgtl"; key: number };

export type StepDskDskstl = { op: "dsk.dskstl"; key: number; value: number };

export type StepDskDskn02 = {
  op: "dsk.dskn02";
  handleId: string;
  dladscId: string;
  plid: number;
};
export type StepDskDskp02 = {
  op: "dsk.dskp02";
  handleId: string;
  dladscId: string;
  start: number;
  room: number;
};
export type StepDskDskv02 = {
  op: "dsk.dskv02";
  handleId: string;
  dladscId: string;
  start: number;
  room: number;
};
export type StepDskDskz02 = {
  op: "dsk.dskz02";
  handleId: string;
  dladscId: string;
};
export type StepDskDskcls = {
  op: "dsk.dskcls";
  handleId: string;
  optmiz: boolean;
};
export type StepDskDlafns = {
  op: "dsk.dlafns";
  handleId: string;
  dladscId: string;
  nextId: string;
};
export type StepDskDskgd = {
  op: "dsk.dskgd";
  handleId: string;
  dladscId: string;
};

export type StepDskDskb02 = {
  op: "dsk.dskb02";
  handleId: string;
  dladscId: string;
};

export type WorkflowStep =
  | StepStringsCpos
  | StepStringsCposr
  | StepStringsNcpos
  | StepStringsNcposr
  | StepStringsPos
  | StepStringsPosr
  | StepStringsEsrchc
  | StepStringsDp2hx
  | StepStringsHx2dp
  | StepStringsPrsdp
  | StepStringsPrsint
  | StepStringsRepmc
  | StepStringsRepmct
  | StepStringsRepmd
  | StepStringsRepmf
  | StepStringsRepmi
  | StepStringsRepml
  | StepStringsRepmot
  | StepStringsNextwd
  | StepStringsNthwd
  | StepStringsLparse
  | StepStringsLparsm
  | StepStringsLx4dec
  | StepStringsLx4num
  | StepStringsLx4sgn
  | StepStringsLx4uns
  | StepStringsLxqstr
  | StepStringsCmprss
  | StepStringsEqstr
  | StepStringsIswhsp
  | StepStringsLastnb
  | StepStringsLcase
  | StepStringsUcase
  | StepStringsMatchi
  | StepStringsMatchw
  | StepTimeStr2Et
  | StepTimeEt2Utc
  | StepTimeSpd
  | StepTimeJ2000
  | StepTimeJ1900
  | StepTimeB1950
  | StepTimeB1900
  | StepTimeJ1950
  | StepTimeJ2100
  | StepTimeJyear
  | StepTimeTyear
  | StepTimeTkvrsn
  | StepTimeTimout
  | StepTimeDeltet
  | StepTimeUnitim
  | StepTimeEtcal
  | StepTimeUtc2et
  | StepTimeTparch
  | StepTimeTsetyr
  | StepTimeEt2lst
  | StepTimeTparse
  | StepTimeTpictr
  | StepTimeTimdefGet
  | StepTimeTimdefSet
  | StepTimeScs2e
  | StepTimeSce2s
  | StepTimeScencd
  | StepTimeScdecd
  | StepTimeSct2e
  | StepTimeSce2t
  | StepTimeScfmt
  | StepTimeScpart
  | StepTimeSctiks
  | StepTimeSce2c
  | StepIdsNamesSrfc2s
  | StepIdsNamesSrfcss
  | StepIdsNamesSrfs2c
  | StepIdsNamesSrfscc
  | StepIdsNamesBodn2c
  | StepIdsNamesBodc2n
  | StepIdsNamesBodc2s
  | StepIdsNamesBoddef
  | StepIdsNamesBodfnd
  | StepIdsNamesBods2c
  | StepIdsNamesBodvar
  | StepCoordsVectorsCyllat
  | StepCoordsVectorsCylrec
  | StepCoordsVectorsCylsph
  | StepCoordsVectorsLatcyl
  | StepCoordsVectorsLatsph
  | StepCoordsVectorsReccyl
  | StepCoordsVectorsSphcyl
  | StepCoordsVectorsSphlat
  | StepCoordsVectorsVdist
  | StepCoordsVectorsVequ
  | StepCoordsVectorsVpack
  | StepCoordsVectorsVupack
  | StepCoordsVectorsVzero
  | StepCoordsVectorsUnorm
  | StepCoordsVectorsUcrss
  | StepCoordsVectorsVsep
  | StepCoordsVectorsVlcom
  | StepCoordsVectorsVlcom3
  | StepCoordsVectorsVperp
  | StepCoordsVectorsVproj
  | StepCoordsVectorsVrel
  | StepCoordsVectorsVrotv
  | StepCoordsVectorsRotvec
  | StepCoordsVectorsVtmv
  | StepCoordsVectorsAzlrec
  | StepCoordsVectorsRecazl
  | StepCoordsVectorsPgrrec
  | StepCoordsVectorsRecpgr
  | StepCoordsVectorsRadrec
  | StepCoordsVectorsRecrad
  | StepCoordsVectorsSrfrec
  | StepCoordsVectorsBrcktd
  | StepCoordsVectorsBrckti
  | StepCoordsVectorsConvrt
  | StepCoordsVectorsSumad
  | StepCoordsVectorsSumai
  | StepCoordsVectorsMaxd
  | StepCoordsVectorsMaxi
  | StepCoordsVectorsMind
  | StepCoordsVectorsMini
  | StepCoordsVectorsDucrss
  | StepCoordsVectorsDvcrss
  | StepCoordsVectorsDvdot
  | StepCoordsVectorsDvhat
  | StepCoordsVectorsDvnorm
  | StepCoordsVectorsDvsep
  | StepCoordsVectorsChbder
  | StepCoordsVectorsChbigr
  | StepCoordsVectorsChbint
  | StepCoordsVectorsChbval
  | StepCoordsVectorsPolyds
  | StepCoordsVectorsRquad
  | StepCoordsVectorsHrmesp
  | StepCoordsVectorsHrmint
  | StepCoordsVectorsLgresp
  | StepCoordsVectorsLgrind
  | StepCoordsVectorsLgrint
  | StepCoordsVectorsQderiv
  | StepCoordsVectorsClearc
  | StepCoordsVectorsCleard
  | StepCoordsVectorsCleari
  | StepCoordsVectorsFilld
  | StepCoordsVectorsFilli
  | StepCoordsVectorsMoved
  | StepCoordsVectorsEul2m
  | StepCoordsVectorsM2eul
  | StepCoordsVectorsM2q
  | StepCoordsVectorsQ2m
  | StepCoordsVectorsQxq
  | StepCoordsVectorsQdq2av
  | StepCoordsVectorsRaxisa
  | StepCoordsVectorsDet
  | StepCoordsVectorsDiags2
  | StepCoordsVectorsIdent
  | StepCoordsVectorsInvert
  | StepCoordsVectorsInvort
  | StepCoordsVectorsIsrot
  | StepCoordsVectorsMequ
  | StepCoordsVectorsMtxm
  | StepCoordsVectorsMxmt
  | StepCoordsVectorsTrace
  | StepCoordsVectorsXpose
  | StepCoordsVectorsMequg
  | StepCoordsVectorsMtxmg
  | StepCoordsVectorsMtxvg
  | StepCoordsVectorsMxmg
  | StepCoordsVectorsMxmtg
  | StepCoordsVectorsMxvg
  | StepCoordsVectorsVtmvg
  | StepCoordsVectorsXposeg
  | StepCoordsVectorsVaddg
  | StepCoordsVectorsVdistg
  | StepCoordsVectorsVdotg
  | StepCoordsVectorsVequg
  | StepCoordsVectorsVhatg
  | StepCoordsVectorsVlcomg
  | StepCoordsVectorsVminug
  | StepCoordsVectorsVnormg
  | StepCoordsVectorsVprojg
  | StepCoordsVectorsVrelg
  | StepCoordsVectorsVsclg
  | StepCoordsVectorsVsepg
  | StepCoordsVectorsVsubg
  | StepCoordsVectorsVzerog
  | StepCoordsVectorsUnormg
  | StepCoordsVectorsDazldr
  | StepCoordsVectorsDcyldr
  | StepCoordsVectorsDgeodr
  | StepCoordsVectorsDlatdr
  | StepCoordsVectorsDpgrdr
  | StepCoordsVectorsDrdazl
  | StepCoordsVectorsDrdcyl
  | StepCoordsVectorsDrdgeo
  | StepCoordsVectorsDrdlat
  | StepCoordsVectorsDrdpgr
  | StepCoordsVectorsDrdsph
  | StepCoordsVectorsDsphdr
  | StepCoordsVectorsIsordv
  | StepCoordsVectorsOrderc
  | StepCoordsVectorsOrderd
  | StepCoordsVectorsOrderi
  | StepCoordsVectorsReordc
  | StepCoordsVectorsReordd
  | StepCoordsVectorsReordi
  | StepCoordsVectorsReordl
  | StepCoordsVectorsShellc
  | StepCoordsVectorsShelld
  | StepCoordsVectorsShelli
  | StepCoordsVectorsLstlec
  | StepCoordsVectorsLstled
  | StepCoordsVectorsLstlei
  | StepCoordsVectorsLstltc
  | StepCoordsVectorsLstltd
  | StepCoordsVectorsLstlti
  | StepCoordsVectorsBschoc
  | StepCoordsVectorsBschoi
  | StepCoordsVectorsBsrchc
  | StepCoordsVectorsBsrchd
  | StepCoordsVectorsBsrchi
  | StepCoordsVectorsIsrchc
  | StepCoordsVectorsIsrchd
  | StepCoordsVectorsIsrchi
  | StepCoordsVectorsReclat
  | StepCoordsVectorsLatrec
  | StepCoordsVectorsRecsph
  | StepCoordsVectorsSphrec
  | StepCoordsVectorsPi
  | StepCoordsVectorsTwopi
  | StepCoordsVectorsHalfpi
  | StepCoordsVectorsDpr
  | StepCoordsVectorsRpd
  | StepCoordsVectorsClight
  | StepCoordsVectorsDpmax
  | StepCoordsVectorsDpmin
  | StepCoordsVectorsIntmax
  | StepCoordsVectorsIntmin
  | StepCoordsVectorsVnorm
  | StepCoordsVectorsVhat
  | StepCoordsVectorsVdot
  | StepCoordsVectorsVcrss
  | StepCoordsVectorsVadd
  | StepCoordsVectorsVsub
  | StepCoordsVectorsVminus
  | StepCoordsVectorsVscl
  | StepCoordsVectorsMxm
  | StepCoordsVectorsRotate
  | StepCoordsVectorsRotmat
  | StepCoordsVectorsAxisar
  | StepCoordsVectorsGeorec
  | StepCoordsVectorsRecgeo
  | StepCoordsVectorsMxv
  | StepCoordsVectorsMtxv
  | StepCellsWindowsCard
  | StepCellsWindowsAppndc
  | StepCellsWindowsAppndd
  | StepCellsWindowsAppndi
  | StepCellsWindowsSetResult
  | StepCellsWindowsSet
  | StepCellsWindowsRemovc
  | StepCellsWindowsRemovd
  | StepCellsWindowsRemovi
  | StepCellsWindowsOrdc
  | StepCellsWindowsOrdd
  | StepCellsWindowsOrdi
  | StepCellsWindowsCopy
  | StepCellsWindowsElemc
  | StepCellsWindowsElemd
  | StepCellsWindowsElemi
  | StepCellsWindowsLparss
  | StepCellsWindowsInsrtc
  | StepCellsWindowsInsrtd
  | StepCellsWindowsInsrti
  | StepCellsWindowsScard
  | StepCellsWindowsSize
  | StepCellsWindowsSsize
  | StepCellsWindowsValid
  | StepCellsWindowsWncard
  | StepCellsWindowsWninsd
  | StepCellsWindowsWnfetd
  | StepCellsWindowsWncomd
  | StepCellsWindowsWncond
  | StepCellsWindowsWndifd
  | StepCellsWindowsWnelmd
  | StepCellsWindowsWnexpd
  | StepCellsWindowsWnextd
  | StepCellsWindowsWnfild
  | StepCellsWindowsWnfltd
  | StepCellsWindowsWnincd
  | StepCellsWindowsWnintd
  | StepCellsWindowsWnreld
  | StepCellsWindowsWnsumd
  | StepCellsWindowsWnunid
  | StepCellsWindowsWnvald
  | StepKernelPoolBadkpv
  | StepKernelPoolBodvcd
  | StepKernelPoolBodvrd
  | StepKernelPoolClpool
  | StepKernelPoolDvpool
  | StepKernelPoolLdpool
  | StepKernelPoolLmpool
  | StepKernelPoolStpool
  | StepKernelPoolSzpool
  | StepKernelPoolGdpool
  | StepKernelPoolGipool
  | StepKernelPoolGcpool
  | StepKernelPoolGnpool
  | StepKernelPoolDtpool
  | StepKernelPoolPdpool
  | StepKernelPoolPipool
  | StepKernelPoolPcpool
  | StepKernelPoolSwpool
  | StepKernelPoolCvpool
  | StepKernelPoolExpool
  | StepKernelsFurnsh
  | StepKernelsKclear
  | StepKernelsKinfo
  | StepKernelsKplfrm
  | StepKernelsKtotal
  | StepKernelsKdata
  | StepKernelsKxtrct
  | StepKernelsUnload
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
  | StepEphemerisSpkw08
  | StepFileIoRdtext
  | StepFileIoPutcml
  | StepFileIoExists
  | StepFileIoGetfat
  | StepFileIoDafbbs
  | StepFileIoDafcs
  | StepFileIoDaffpa
  | StepFileIoDafgh
  | StepFileIoDafgn
  | StepFileIoDafgs
  | StepFileIoDafhsf
  | StepFileIoDafopw
  | StepFileIoDafac
  | StepFileIoDafdc
  | StepFileIoDafec
  | StepFileIoDafrs
  | StepFileIoDafps
  | StepFileIoDafus
  | StepFileIoDafgsr
  | StepFileIoDafrfr
  | StepFileIoDafrda
  | StepFileIoDafgda
  | StepFileIoDafopr
  | StepFileIoDafcls
  | StepFileIoDafbfs
  | StepFileIoDaffna
  | StepFileIoDasopr
  | StepFileIoDasac
  | StepFileIoDasdc
  | StepFileIoDasec
  | StepFileIoDasadc
  | StepFileIoDasadd
  | StepFileIoDasadi
  | StepFileIoDasrdc
  | StepFileIoDasrdd
  | StepFileIoDasrdi
  | StepFileIoDasudc
  | StepFileIoDasudd
  | StepFileIoDasudi
  | StepFileIoDasonw
  | StepFileIoDasops
  | StepFileIoDasopw
  | StepFileIoDashfn
  | StepFileIoDashfs
  | StepFileIoDaslla
  | StepFileIoDasllc
  | StepFileIoDasrfr
  | StepFileIoDaswbr
  | StepFileIoDascls
  | StepFileIoDlaopn
  | StepFileIoDlabbs
  | StepFileIoDlabns
  | StepFileIoDlaens
  | StepFileIoDlafps
  | StepFileIoDlabfs
  | StepFileIoDlafns
  | StepFileIoDlacls
  | StepFileIoDskopn
  | StepFileIoDskmi2
  | StepFileIoDskw02
  | StepErrorErract
  | StepErrorErrdev
  | StepErrorErrprt
  | StepErrorTrcoff
  | StepErrorErrch
  | StepErrorErrdp
  | StepErrorErrint
  | StepErrorQcktrc
  | StepErrorReturn
  | StepErrorTrcdep
  | StepErrorTrcnam
  | StepErrorFailed
  | StepErrorReset
  | StepErrorGetmsg
  | StepErrorSetmsg
  | StepErrorSigerr
  | StepErrorChkin
  | StepErrorChkout
  | StepFramesNamfrm
  | StepFramesFrmnam
  | StepFramesCidfrm
  | StepFramesCnmfrm
  | StepFramesFrinfo
  | StepFramesCcifrm
  | StepFramesCkgp
  | StepFramesCkgpav
  | StepFramesPckcls
  | StepFramesPckcov
  | StepFramesPckfrm
  | StepFramesPcklof
  | StepFramesPckopn
  | StepFramesPckuof
  | StepFramesPckw02
  | StepFramesCkopn
  | StepFramesCkcls
  | StepFramesCkw01
  | StepFramesCkw02
  | StepFramesCkw03
  | StepFramesCkw05
  | StepFramesCkfrot
  | StepFramesCkfxfm
  | StepFramesCkgr02
  | StepFramesCkgr03
  | StepFramesCkmeta
  | StepFramesCknr02
  | StepFramesCknr03
  | StepFramesCklpf
  | StepFramesCkupf
  | StepFramesCkobj
  | StepFramesCkcov
  | StepFramesBltfrm
  | StepFramesPxfrm2
  | StepFramesTipbod
  | StepFramesTisbod
  | StepFramesTkfram
  | StepFramesXfmsta
  | StepFramesPxform
  | StepFramesFrame
  | StepFramesTwovec
  | StepFramesTwovxf
  | StepFramesEul2xf
  | StepFramesXf2eul
  | StepFramesXf2rav
  | StepFramesRav2xf
  | StepFramesInvstm
  | StepFramesXpose6
  | StepFramesSxform
  | StepEkEkops
  | StepEkEkbseg
  | StepEkEkappr
  | StepEkEkinsr
  | StepEkEkdelr
  | StepEkEkacec
  | StepEkEkaced
  | StepEkEkacei
  | StepEkEkrcec
  | StepEkEkrced
  | StepEkEkrcei
  | StepEkEkucec
  | StepEkEkuced
  | StepEkEkucei
  | StepEkEkccnt
  | StepEkEkcii
  | StepEkEklef
  | StepEkEknelt
  | StepEkEkpsel
  | StepEkEkssum
  | StepEkEkuef
  | StepEkEkopn
  | StepEkEkopr
  | StepEkEkopw
  | StepEkEkcls
  | StepEkEkntab
  | StepEkEktnam
  | StepEkEknseg
  | StepEkEkfind
  | StepEkEkgc
  | StepEkEkgd
  | StepEkEkgi
  | StepEkEkifld
  | StepEkEkacli
  | StepEkEkacld
  | StepEkEkaclc
  | StepEkEkffld
  | StepGeometrySubpnt
  | StepGeometrySubslr
  | StepGeometryLatsrf
  | StepGeometrySrfnrm
  | StepGeometryLimbpt
  | StepGeometryTermpt
  | StepGeometrySincpt
  | StepGeometryIlumin
  | StepGeometryIllumg
  | StepGeometryIllumf
  | StepGeometryGetfov
  | StepGeometryGetfvn
  | StepGeometryFovray
  | StepGeometryFovtrg
  | StepGeometryDnearp
  | StepGeometrySurfpv
  | StepGeometryTangpt
  | StepGeometryPhaseq
  | StepGeometryLspcn
  | StepGeometryTrgsep
  | StepGeometryIllum
  | StepGeometrySrfxpt
  | StepGeometrySubpt
  | StepGeometrySubsol
  | StepGeometryEdterm
  | StepGeometryOccult
  | StepGeometryNvp2pl
  | StepGeometryPl2nvp
  | StepGeometryPl2psv
  | StepGeometryPsv2pl
  | StepGeometryInrypl
  | StepGeometryVprjp
  | StepGeometryVprjpi
  | StepGeometryNplnpt
  | StepGeometryCgv2el
  | StepGeometryEl2cgv
  | StepGeometrySaelgv
  | StepGeometryPjelpl
  | StepGeometryInelpl
  | StepGeometryInedpl
  | StepGeometryNpelpt
  | StepGeometryNearpt
  | StepGeometryNpedln
  | StepGeometryEdlimb
  | StepGeometryEdnmpt
  | StepGeometryEdpnt
  | StepGeometrySurfnm
  | StepGeometrySurfpt
  | StepGeometryNvc2pl
  | StepGeometryPl2nvc
  | StepGeometryGfGfsstp
  | StepGeometryGfGfstep
  | StepGeometryGfGfstol
  | StepGeometryGfGfrefn
  | StepGeometryGfGfrepi
  | StepGeometryGfGfbail
  | StepGeometryGfGfclrh
  | StepGeometryGfGfinth
  | StepGeometryGfGfrepu
  | StepGeometryGfGfrepf
  | StepGeometryGfConfigured
  | StepGeometryGfGfoclt
  | StepGeometryGfGfrfov
  | StepGeometryGfGftfov
  | StepGeometryGfGfpa
  | StepGeometryGfGfposc
  | StepGeometryGfGfrr
  | StepGeometryGfGfsntc
  | StepGeometryGfGfsubc
  | StepGeometryGfGfilum
  | StepGeometryGfGfsep
  | StepGeometryGfUdf
  | StepGeometryGfUddc
  | StepGeometryGfUddf
  | StepGeometryGfGfudb
  | StepGeometryGfGfuds
  | StepGeometryGfGfdist
  | StepDskDskobj
  | StepDskDsksrf
  | StepDskDskopn
  | StepDskDskmi2
  | StepDskDskw02
  | StepDskDasopr
  | StepDskDascls
  | StepDskDlabfs
  | StepDskPltar
  | StepDskPltexp
  | StepDskPltnp
  | StepDskPltnrm
  | StepDskPltvol
  | StepDskDskrb2
  | StepDskDskd02
  | StepDskDski02
  | StepDskIllumPl02
  | StepDskIllumPlidPl02
  | StepDskLimbPl02
  | StepDskLlgridPl02
  | StepDskSubptPl02
  | StepDskSubsolPl02
  | StepDskTermPl02
  | StepDskDskx02
  | StepDskDskxsi
  | StepDskDskxv
  | StepDskDskgtl
  | StepDskDskstl
  | StepDskDskn02
  | StepDskDskp02
  | StepDskDskv02
  | StepDskDskz02
  | StepDskDskcls
  | StepDskDlafns
  | StepDskDskgd
  | StepDskDskb02;

export type WorkflowOp = WorkflowStep["op"];

export type KernelPoolFoundNumbers =
  { found: false } | { found: true; values: number[] };
export type KernelPoolFoundStrings =
  { found: false } | { found: true; values: string[] };

export type EkGetStringResult =
  | { found: false }
  | { found: true; isNull: true }
  | { found: true; isNull: false; value: string };

export type EkGetNumberResult =
  | { found: false }
  | { found: true; isNull: true }
  | { found: true; isNull: false; value: number };

/** Complete observable windows after an actual GF search. */
/** Epoch/value pairs recorded by the user-supplied scalar and epoch/result pairs from its condition. */
export type GfCallbackTrace = {
  scalarSamples: [number, number][];
  conditionSamples: [number, boolean][];
};
export type GfSearchWindowPayload = {
  intervals: [number, number][];
  confinementIntervals: [number, number][];
};

export type StepOutput =
  | {
      op: "coords-vectors.cyllat";
      value: { radius: number; lon: number; lat: number };
    }
  | { op: "coords-vectors.cylrec"; value: Vector3 }
  | {
      op: "coords-vectors.cylsph";
      value: { radius: number; colat: number; lon: number };
    }
  | {
      op: "coords-vectors.latcyl";
      value: { radius: number; lon: number; z: number };
    }
  | {
      op: "coords-vectors.latsph";
      value: { radius: number; colat: number; lon: number };
    }
  | {
      op: "coords-vectors.reccyl";
      value: { radius: number; lon: number; z: number };
    }
  | {
      op: "coords-vectors.sphcyl";
      value: { radius: number; lon: number; z: number };
    }
  | {
      op: "coords-vectors.sphlat";
      value: { radius: number; lon: number; lat: number };
    }
  | { op: "coords-vectors.vdist"; value: number }
  | { op: "coords-vectors.vequ"; value: Vector3 }
  | { op: "coords-vectors.vpack"; value: Vector3 }
  | { op: "coords-vectors.vupack"; value: { x: number; y: number; z: number } }
  | { op: "coords-vectors.vzero"; value: boolean }
  | { op: "coords-vectors.unorm"; value: { unit: Vector3; norm: number } }
  | { op: "coords-vectors.ucrss"; value: Vector3 }
  | { op: "coords-vectors.vsep"; value: number }
  | { op: "coords-vectors.vlcom"; value: Vector3 }
  | { op: "coords-vectors.vlcom3"; value: Vector3 }
  | { op: "coords-vectors.vperp"; value: Vector3 }
  | { op: "coords-vectors.vproj"; value: Vector3 }
  | { op: "coords-vectors.vrel"; value: number }
  | { op: "coords-vectors.vrotv"; value: Vector3 }
  | { op: "coords-vectors.rotvec"; value: Vector3 }
  | { op: "coords-vectors.vtmv"; value: number }
  | { op: "coords-vectors.azlrec"; value: Vector3 }
  | {
      op: "coords-vectors.recazl";
      value: { range: number; az: number; el: number };
    }
  | { op: "coords-vectors.pgrrec"; value: Vector3 }
  | {
      op: "coords-vectors.recpgr";
      value: { lon: number; lat: number; alt: number };
    }
  | { op: "coords-vectors.radrec"; value: Vector3 }
  | {
      op: "coords-vectors.recrad";
      value: { range: number; ra: number; dec: number };
    }
  | { op: "coords-vectors.srfrec"; value: Vector3 }
  | { op: "coords-vectors.brcktd"; value: number }
  | { op: "coords-vectors.brckti"; value: number }
  | { op: "coords-vectors.convrt"; value: number }
  | { op: "coords-vectors.sumad"; value: number }
  | { op: "coords-vectors.sumai"; value: number }
  | { op: "coords-vectors.maxd"; value: number }
  | { op: "coords-vectors.maxi"; value: number }
  | { op: "coords-vectors.mind"; value: number }
  | { op: "coords-vectors.mini"; value: number }
  | { op: "coords-vectors.ducrss"; value: Vector6 }
  | { op: "coords-vectors.dvcrss"; value: Vector6 }
  | { op: "coords-vectors.dvdot"; value: number }
  | { op: "coords-vectors.dvhat"; value: Vector6 }
  | { op: "coords-vectors.dvnorm"; value: number }
  | { op: "coords-vectors.dvsep"; value: number }
  | { op: "coords-vectors.chbder"; value: number[] }
  | { op: "coords-vectors.chbigr"; value: { p: number; itgrlp: number } }
  | { op: "coords-vectors.chbint"; value: { p: number; dpdx: number } }
  | { op: "coords-vectors.chbval"; value: number }
  | { op: "coords-vectors.polyds"; value: number[] }
  | { op: "coords-vectors.rquad"; value: { root1: Vector2; root2: Vector2 } }
  | { op: "coords-vectors.hrmesp"; value: { f: number; df: number } }
  | { op: "coords-vectors.hrmint"; value: { f: number; df: number } }
  | { op: "coords-vectors.lgresp"; value: number }
  | { op: "coords-vectors.lgrind"; value: { p: number; dp: number } }
  | { op: "coords-vectors.lgrint"; value: number }
  | { op: "coords-vectors.qderiv"; value: number[] }
  | { op: "coords-vectors.clearc"; value: number[] }
  | { op: "coords-vectors.cleard"; value: number[] }
  | { op: "coords-vectors.cleari"; value: number[] }
  | { op: "coords-vectors.filld"; value: number[] }
  | { op: "coords-vectors.filli"; value: number[] }
  | { op: "coords-vectors.moved"; value: number[] }
  | { op: "coords-vectors.eul2m"; value: Matrix3x3 }
  | {
      op: "coords-vectors.m2eul";
      value: { angle3: number; angle2: number; angle1: number };
    }
  | { op: "coords-vectors.m2q"; value: Quaternion }
  | { op: "coords-vectors.q2m"; value: Matrix3x3 }
  | { op: "coords-vectors.qxq"; value: Quaternion }
  | { op: "coords-vectors.qdq2av"; value: Vector3 }
  | { op: "coords-vectors.raxisa"; value: { axis: Vector3; angle: number } }
  | { op: "coords-vectors.dazldr"; value: Matrix3x3 }
  | { op: "coords-vectors.dcyldr"; value: Matrix3x3 }
  | { op: "coords-vectors.dgeodr"; value: Matrix3x3 }
  | { op: "coords-vectors.dlatdr"; value: Matrix3x3 }
  | { op: "coords-vectors.dpgrdr"; value: Matrix3x3 }
  | { op: "coords-vectors.drdazl"; value: Matrix3x3 }
  | { op: "coords-vectors.drdcyl"; value: Matrix3x3 }
  | { op: "coords-vectors.drdgeo"; value: Matrix3x3 }
  | { op: "coords-vectors.drdlat"; value: Matrix3x3 }
  | { op: "coords-vectors.drdpgr"; value: Matrix3x3 }
  | { op: "coords-vectors.drdsph"; value: Matrix3x3 }
  | { op: "coords-vectors.dsphdr"; value: Matrix3x3 }
  | { op: "coords-vectors.det"; value: number }
  | {
      op: "coords-vectors.diags2";
      value: { diag: Matrix2RowMajor; rotate: Matrix2RowMajor };
    }
  | { op: "coords-vectors.ident"; value: Matrix3x3 }
  | { op: "coords-vectors.invert"; value: Matrix3x3 }
  | { op: "coords-vectors.invort"; value: Matrix3x3 }
  | { op: "coords-vectors.isrot"; value: boolean }
  | { op: "coords-vectors.mequ"; value: Matrix3x3 }
  | { op: "coords-vectors.mtxm"; value: Matrix3x3 }
  | { op: "coords-vectors.mxmt"; value: Matrix3x3 }
  | { op: "coords-vectors.trace"; value: number }
  | { op: "coords-vectors.xpose"; value: Matrix3x3 }
  | { op: "coords-vectors.mequg"; value: number[] }
  | { op: "coords-vectors.mtxmg"; value: number[] }
  | { op: "coords-vectors.mtxvg"; value: number[] }
  | { op: "coords-vectors.mxmg"; value: number[] }
  | { op: "coords-vectors.mxmtg"; value: number[] }
  | { op: "coords-vectors.mxvg"; value: number[] }
  | { op: "coords-vectors.vtmvg"; value: number }
  | { op: "coords-vectors.xposeg"; value: number[] }
  | { op: "coords-vectors.vaddg"; value: number[] }
  | { op: "coords-vectors.vdistg"; value: number }
  | { op: "coords-vectors.vdotg"; value: number }
  | { op: "coords-vectors.vequg"; value: number[] }
  | { op: "coords-vectors.vhatg"; value: number[] }
  | { op: "coords-vectors.vlcomg"; value: number[] }
  | { op: "coords-vectors.vminug"; value: number[] }
  | { op: "coords-vectors.vnormg"; value: number }
  | { op: "coords-vectors.vprojg"; value: number[] }
  | { op: "coords-vectors.vrelg"; value: number }
  | { op: "coords-vectors.vsclg"; value: number[] }
  | { op: "coords-vectors.vsepg"; value: number }
  | { op: "coords-vectors.vsubg"; value: number[] }
  | { op: "coords-vectors.vzerog"; value: boolean }
  | { op: "coords-vectors.unormg"; value: { unit: number[]; norm: number } }
  | { op: "strings.cpos"; value: number }
  | { op: "strings.cposr"; value: number }
  | { op: "strings.ncpos"; value: number }
  | { op: "strings.ncposr"; value: number }
  | { op: "strings.pos"; value: number }
  | { op: "strings.posr"; value: number }
  | { op: "strings.esrchc"; value: number }
  | { op: "strings.dp2hx"; value: { hxstr: string; hxssiz: number } }
  | {
      op: "strings.hx2dp";
      value:
        | { error: false; number: number; errmsg: string }
        | { error: true; errmsg: string };
    }
  | { op: "strings.prsdp"; value: number }
  | { op: "strings.prsint"; value: number }
  | { op: "strings.repmc"; value: string }
  | { op: "strings.repmct"; value: string }
  | { op: "strings.repmd"; value: string }
  | { op: "strings.repmf"; value: string }
  | { op: "strings.repmi"; value: string }
  | { op: "strings.repml"; value: string }
  | { op: "strings.repmot"; value: string }
  | { op: "strings.nextwd"; value: { next: string; rest: string } }
  | { op: "strings.nthwd"; value: { word: string; loc: number } }
  | { op: "strings.lparse"; value: { n: number; items: string[] } }
  | { op: "strings.lparsm"; value: { n: number; items: string[] } }
  | { op: "strings.lx4dec"; value: { last: number; nchar: number } }
  | { op: "strings.lx4num"; value: { last: number; nchar: number } }
  | { op: "strings.lx4sgn"; value: { last: number; nchar: number } }
  | { op: "strings.lx4uns"; value: { last: number; nchar: number } }
  | { op: "strings.lxqstr"; value: { last: number; nchar: number } }
  | { op: "strings.cmprss"; value: string }
  | { op: "strings.eqstr"; value: boolean }
  | { op: "strings.iswhsp"; value: boolean }
  | { op: "strings.lastnb"; value: number }
  | { op: "strings.lcase"; value: string }
  | { op: "strings.ucase"; value: string }
  | { op: "strings.matchi"; value: boolean }
  | { op: "strings.matchw"; value: boolean }
  | { op: "coords-vectors.bschoc"; value: number }
  | { op: "coords-vectors.bschoi"; value: number }
  | { op: "coords-vectors.bsrchc"; value: number }
  | { op: "coords-vectors.bsrchd"; value: number }
  | { op: "coords-vectors.bsrchi"; value: number }
  | { op: "coords-vectors.isrchc"; value: number }
  | { op: "coords-vectors.isrchd"; value: number }
  | { op: "coords-vectors.isrchi"; value: number }
  | { op: "coords-vectors.isordv"; value: boolean }
  | { op: "coords-vectors.orderc"; value: number[] }
  | { op: "coords-vectors.orderd"; value: number[] }
  | { op: "coords-vectors.orderi"; value: number[] }
  | { op: "coords-vectors.reordc"; value: string[] }
  | { op: "coords-vectors.reordd"; value: number[] }
  | { op: "coords-vectors.reordi"; value: number[] }
  | { op: "coords-vectors.reordl"; value: boolean[] }
  | { op: "coords-vectors.shellc"; value: string[] }
  | { op: "coords-vectors.shelld"; value: number[] }
  | { op: "coords-vectors.shelli"; value: number[] }
  | { op: "coords-vectors.lstlec"; value: number }
  | { op: "coords-vectors.lstled"; value: number }
  | { op: "coords-vectors.lstlei"; value: number }
  | { op: "coords-vectors.lstltc"; value: number }
  | { op: "coords-vectors.lstltd"; value: number }
  | { op: "coords-vectors.lstlti"; value: number }
  | { op: "time.str2et"; value: number }
  | { op: "time.et2utc"; value: string }
  | { op: "time.spd"; value: number }
  | { op: "time.j2000"; value: number }
  | { op: "time.j1900"; value: number }
  | { op: "time.b1950"; value: number }
  | { op: "time.b1900"; value: number }
  | { op: "time.j1950"; value: number }
  | { op: "time.j2100"; value: number }
  | { op: "time.jyear"; value: number }
  | { op: "time.tyear"; value: number }
  | { op: "time.tkvrsn"; value: string }
  | { op: "time.timout"; value: string }
  | { op: "time.deltet"; value: number }
  | { op: "time.unitim"; value: { epoch: number; secondsPastJ2000: number } }
  | { op: "time.etcal"; value: string }
  | { op: "time.utc2et"; value: number }
  | { op: "time.tparch"; value: null }
  | { op: "time.tsetyr"; value: null }
  | {
      op: "time.et2lst";
      value: { hr: number; mn: number; sc: number; time: string; ampm: string };
    }
  | { op: "time.tparse"; value: number }
  | { op: "time.tpictr"; value: string }
  | { op: "time.timdef"; value: string | null }
  | { op: "time.scs2e"; value: number }
  | { op: "time.sce2s"; value: string }
  | { op: "time.scencd"; value: number }
  | { op: "time.scdecd"; value: string }
  | { op: "time.sct2e"; value: number }
  | { op: "time.sce2t"; value: number }
  | { op: "time.scfmt"; value: string }
  | { op: "time.scpart"; value: { pstart: number[]; pstop: number[] } }
  | { op: "time.sctiks"; value: number }
  | { op: "time.sce2c"; value: number }
  | {
      op: "ids-names.bodn2c";
      value: { found: false } | { found: true; code: number };
    }
  | {
      op: "ids-names.bodc2n";
      value: { found: false } | { found: true; name: string };
    }
  | { op: "ids-names.srfc2s"; value: { surface: string; isName: boolean } }
  | { op: "ids-names.srfcss"; value: { surface: string; isName: boolean } }
  | {
      op: "ids-names.srfs2c";
      value: { found: false } | { found: true; code: number };
    }
  | {
      op: "ids-names.srfscc";
      value: { found: false } | { found: true; code: number };
    }
  | { op: "ids-names.bodc2s"; value: string }
  | { op: "ids-names.boddef"; value: null }
  | { op: "ids-names.bodfnd"; value: boolean }
  | {
      op: "ids-names.bods2c";
      value: { found: false } | { found: true; code: number };
    }
  | { op: "ids-names.bodvar"; value: number[] }
  | {
      op: "coords-vectors.reclat";
      value: { radius: number; lon: number; lat: number };
    }
  | { op: "coords-vectors.latrec"; value: Vector3 }
  | {
      op: "coords-vectors.recsph";
      value: { radius: number; colat: number; lon: number };
    }
  | { op: "coords-vectors.sphrec"; value: Vector3 }
  | { op: "coords-vectors.pi"; value: number }
  | { op: "coords-vectors.twopi"; value: number }
  | { op: "coords-vectors.halfpi"; value: number }
  | { op: "coords-vectors.dpr"; value: number }
  | { op: "coords-vectors.rpd"; value: number }
  | { op: "coords-vectors.clight"; value: number }
  | { op: "coords-vectors.dpmax"; value: number }
  | { op: "coords-vectors.dpmin"; value: number }
  | { op: "coords-vectors.intmax"; value: number }
  | { op: "coords-vectors.intmin"; value: number }
  | { op: "coords-vectors.vnorm"; value: number }
  | { op: "coords-vectors.vhat"; value: Vector3 }
  | { op: "coords-vectors.vdot"; value: number }
  | { op: "coords-vectors.vcrss"; value: Vector3 }
  | { op: "coords-vectors.vadd"; value: Vector3 }
  | { op: "coords-vectors.vsub"; value: Vector3 }
  | { op: "coords-vectors.vminus"; value: Vector3 }
  | { op: "coords-vectors.vscl"; value: Vector3 }
  | { op: "coords-vectors.mxm"; value: Matrix3x3 }
  | { op: "coords-vectors.rotate"; value: Matrix3x3 }
  | { op: "coords-vectors.rotmat"; value: Matrix3x3 }
  | { op: "coords-vectors.axisar"; value: Matrix3x3 }
  | { op: "coords-vectors.georec"; value: Vector3 }
  | {
      op: "coords-vectors.recgeo";
      value: { lon: number; lat: number; alt: number };
    }
  | { op: "coords-vectors.mxv"; value: Vector3 }
  | { op: "coords-vectors.mtxv"; value: Vector3 }
  | { op: "cells-windows.card"; value: number }
  | { op: "cells-windows.appndc"; value: string[] }
  | { op: "cells-windows.appndd"; value: number[] }
  | { op: "cells-windows.appndi"; value: number[] }
  | { op: "cells-windows.diff"; value: number[] | string[] }
  | { op: "cells-windows.inter"; value: number[] | string[] }
  | { op: "cells-windows.sdiff"; value: number[] | string[] }
  | { op: "cells-windows.union"; value: number[] | string[] }
  | { op: "cells-windows.set"; value: boolean }
  | { op: "cells-windows.removc"; value: string[] }
  | { op: "cells-windows.removd"; value: number[] }
  | { op: "cells-windows.removi"; value: number[] }
  | { op: "cells-windows.ordc"; value: number }
  | { op: "cells-windows.ordd"; value: number }
  | { op: "cells-windows.ordi"; value: number }
  | { op: "cells-windows.copy"; value: number[] | string[] }
  | { op: "cells-windows.elemc"; value: boolean }
  | { op: "cells-windows.elemd"; value: boolean }
  | { op: "cells-windows.elemi"; value: boolean }
  | { op: "cells-windows.lparss"; value: string[] }
  | { op: "cells-windows.insrtc"; value: string[] }
  | { op: "cells-windows.insrtd"; value: number[] }
  | { op: "cells-windows.insrti"; value: number[] }
  | { op: "cells-windows.scard"; value: number }
  | { op: "cells-windows.size"; value: number }
  | { op: "cells-windows.ssize"; value: { size: number; card: number } }
  | { op: "cells-windows.valid"; value: number[] | string[] | null }
  | { op: "cells-windows.wncard"; value: number }
  | { op: "cells-windows.wninsd"; value: null }
  | { op: "cells-windows.wnfetd"; value: { left: number; right: number } }
  | { op: "cells-windows.wncomd"; value: { left: number; right: number }[] }
  | { op: "cells-windows.wncond"; value: { left: number; right: number }[] }
  | { op: "cells-windows.wndifd"; value: { left: number; right: number }[] }
  | { op: "cells-windows.wnelmd"; value: boolean }
  | { op: "cells-windows.wnexpd"; value: { left: number; right: number }[] }
  | { op: "cells-windows.wnextd"; value: { left: number; right: number }[] }
  | { op: "cells-windows.wnfild"; value: { left: number; right: number }[] }
  | { op: "cells-windows.wnfltd"; value: { left: number; right: number }[] }
  | { op: "cells-windows.wnincd"; value: boolean }
  | { op: "cells-windows.wnintd"; value: { left: number; right: number }[] }
  | { op: "cells-windows.wnreld"; value: boolean }
  | {
      op: "cells-windows.wnsumd";
      value: {
        meas: number;
        avg: number;
        stddev: number;
        shortest: number;
        longest: number;
      };
    }
  | { op: "cells-windows.wnunid"; value: { left: number; right: number }[] }
  | { op: "cells-windows.wnvald"; value: { left: number; right: number }[] }
  | { op: "kernel-pool.badkpv"; value: boolean }
  | { op: "kernel-pool.bodvcd"; value: { dim: number; values: number[] } }
  | { op: "kernel-pool.bodvrd"; value: { dim: number; values: number[] } }
  | { op: "kernel-pool.clpool"; value: null }
  | { op: "kernel-pool.dvpool"; value: null }
  | { op: "kernel-pool.ldpool"; value: null }
  | { op: "kernel-pool.lmpool"; value: null }
  | {
      op: "kernel-pool.stpool";
      value: { found: false } | { found: true; nthstr: string; size: number };
    }
  | {
      op: "kernel-pool.szpool";
      value: { found: false } | { found: true; n: number };
    }
  | { op: "kernel-pool.gdpool"; value: KernelPoolFoundNumbers }
  | { op: "kernel-pool.gipool"; value: KernelPoolFoundNumbers }
  | { op: "kernel-pool.gcpool"; value: KernelPoolFoundStrings }
  | { op: "kernel-pool.gnpool"; value: KernelPoolFoundStrings }
  | {
      op: "kernel-pool.dtpool";
      value: { found: false } | { found: true; n: number; type: "C" | "N" };
    }
  | { op: "kernel-pool.pdpool"; value: null }
  | { op: "kernel-pool.pipool"; value: null }
  | { op: "kernel-pool.pcpool"; value: null }
  | { op: "kernel-pool.swpool"; value: null }
  | { op: "kernel-pool.cvpool"; value: boolean }
  | { op: "kernel-pool.expool"; value: boolean }
  | { op: "kernels.furnsh"; value: null }
  | { op: "kernels.kclear"; value: null }
  | {
      op: "kernels.kinfo";
      value:
        | { found: false }
        | {
            found: true;
            filtyp: string;
            source: string;
            handleIsZero: boolean;
            handleMatchesEntry: boolean;
          };
    }
  | { op: "kernels.kplfrm"; value: { ids: number[] } }
  | { op: "kernels.ktotal"; value: number }
  | {
      op: "kernels.kdata";
      value:
        | { found: false }
        | {
            found: true;
            file: string;
            filtyp: string;
            source: string;
            handleIsZero: boolean;
          };
    }
  | {
      op: "kernels.kxtrct";
      value: { found: false } | { found: true; wordsq: string; substr: string };
    }
  | { op: "kernels.unload"; value: null }
  | { op: "ephemeris.spkcls"; value: null | { short: string } }
  | {
      op: "ephemeris.spkcov";
      value: { intervals: [number, number][] };
    }
  | {
      op: "ephemeris.spkez";
      value: {
        state: [number, number, number, number, number, number];
        lt: number;
      };
    }
  | {
      op: "ephemeris.spkezp";
      value: { pos: [number, number, number]; lt: number };
    }
  | {
      op: "ephemeris.spkezr";
      value: {
        state: [number, number, number, number, number, number];
        lt: number;
      };
    }
  | { op: "ephemeris.conics"; value: SpiceStateVector }
  | { op: "ephemeris.eqncpv"; value: SpiceStateVector }
  | { op: "ephemeris.oscelt"; value: SpiceConicElements }
  | { op: "ephemeris.oscltx"; value: SpiceExtendedConicElements }
  | { op: "ephemeris.prop2b"; value: SpiceStateVector }
  | {
      op: "ephemeris.getelm";
      value: { epoch: number; elems: readonly number[] } | { short: string };
    }
  | { op: "ephemeris.evsgp4"; value: readonly number[] | { short: string } }
  | { op: "ephemeris.spkcpo"; value: SpkezrResult }
  | { op: "ephemeris.spkcpt"; value: SpkezrResult }
  | { op: "ephemeris.spkcvo"; value: SpkezrResult }
  | { op: "ephemeris.spkcvt"; value: SpkezrResult }
  | { op: "ephemeris.azlcpo"; value: SpkezrResult }
  | { op: "ephemeris.spkacs"; value: SpkezrResult & { dlt: number } }
  | { op: "ephemeris.spkapo"; value: SpkposResult }
  | { op: "ephemeris.spkapp"; value: SpkezrResult }
  | { op: "ephemeris.spkaps"; value: SpkezrResult & { dlt: number } }
  | { op: "ephemeris.spkltc"; value: SpkezrResult & { dlt: number } }
  | { op: "ephemeris.stelab"; value: SpiceVector3 }
  | { op: "ephemeris.stlabx"; value: SpiceVector3 }
  | { op: "ephemeris.ltime"; value: { ettarg: number; elapsd: number } }
  | {
      op: "ephemeris.spkgeo";
      value: {
        state: [number, number, number, number, number, number];
        lt: number;
      };
    }
  | {
      op: "ephemeris.spkgps";
      value: { pos: [number, number, number]; lt: number };
    }
  | { op: "ephemeris.spkobj"; value: { ids: number[] } }
  | { op: "ephemeris.spkopa"; value: { handleId: string } }
  | { op: "ephemeris.spklef"; value: { id: string } }
  | { op: "ephemeris.spkuef"; value: null }
  | {
      op: "ephemeris.spkpvn";
      value: { ref: number; state: number[]; center: number };
    }
  | { op: "ephemeris.spksub"; value: null }
  | { op: "ephemeris.spkopn"; value: { handleId: string } }
  | {
      op: "ephemeris.spkpds";
      value: { first: number; last: number; packedIntegers: number[] };
    }
  | {
      op: "ephemeris.spkpos";
      value: { pos: [number, number, number]; lt: number };
    }
  | {
      op: "ephemeris.spksfs";
      value:
        | { found: false }
        | {
            found: true;
            descr: { first: number; last: number; packedIntegers: number[] };
            ident: string;
          };
    }
  | {
      op: "ephemeris.spkssb";
      value: [number, number, number, number, number, number];
    }
  | {
      op: "ephemeris.spkuds";
      value: {
        body: number;
        center: number;
        frame: number;
        type: number;
        first: number;
        last: number;
        baddr: number;
        eaddr: number;
      };
    }
  | { op: "ephemeris.spkw02"; value: null }
  | { op: "ephemeris.spkw03"; value: null }
  | { op: "ephemeris.spkw20"; value: null }
  | { op: "ephemeris.spkw09"; value: null }
  | { op: "ephemeris.spkw12"; value: null }
  | { op: "ephemeris.spkw13"; value: null }
  | { op: "ephemeris.spkw18"; value: null }
  | { op: "ephemeris.spkw05"; value: null }
  | { op: "ephemeris.spkw10"; value: null }
  | { op: "ephemeris.spkw15"; value: null }
  | { op: "ephemeris.spkw17"; value: null }
  | { op: "ephemeris.spk14b"; value: null }
  | { op: "ephemeris.spk14a"; value: null }
  | { op: "ephemeris.spk14e"; value: null }
  | { op: "ephemeris.spkw08"; value: null }
  | { op: "file-io.rdtext"; value: { line: string; eof: boolean } }
  | { op: "file-io.putcml"; value: null }
  | { op: "file-io.exists"; value: boolean }
  | { op: "file-io.getfat"; value: { arch: string; type: string } }
  | { op: "file-io.dafbbs"; value: null }
  | { op: "file-io.dafcs"; value: null }
  | { op: "file-io.daffpa"; value: boolean }
  | { op: "file-io.dafgh"; value: { handleId: string } }
  | { op: "file-io.dafgn"; value: string | { short: string } }
  | { op: "file-io.dafgs"; value: number[] }
  | { op: "file-io.dafhsf"; value: { nd: number; ni: number } }
  | { op: "file-io.dafopw"; value: null }
  | { op: "file-io.dafac" | "file-io.dafdc" | "file-io.dafrs"; value: null }
  | {
      op: "file-io.dafec";
      value: { n: number; lines: string[]; done: boolean };
    }
  | { op: "file-io.dafps"; value: number[] }
  | { op: "file-io.dafus"; value: { dc: number[]; ic: number[] } }
  | {
      op: "file-io.dafgsr";
      value: { found: false } | { found: true; data: number[] };
    }
  | {
      op: "file-io.dafrfr";
      value: {
        nd: number;
        ni: number;
        ifname: string;
        fward: number;
        bward: number;
        free: number;
      };
    }
  | { op: "file-io.dafrda"; value: number[] }
  | { op: "file-io.dafgda"; value: number[] }
  | { op: "file-io.dafopr"; value: null }
  | { op: "file-io.dafcls"; value: null }
  | { op: "file-io.dafbfs"; value: null }
  | { op: "file-io.daffna"; value: boolean }
  | { op: "file-io.dasopr"; value: null }
  | { op: "file-io.dasac"; value: null }
  | { op: "file-io.dasdc"; value: null }
  | { op: "file-io.dasec"; value: ReturnType<SpiceRawBackend["dasec"]> }
  | { op: "file-io.dasadc"; value: null }
  | { op: "file-io.dasadd"; value: null }
  | { op: "file-io.dasadi"; value: null }
  | { op: "file-io.dasrdc"; value: number[] }
  | { op: "file-io.dasrdd"; value: number[] }
  | { op: "file-io.dasrdi"; value: number[] }
  | { op: "file-io.dasudc"; value: null }
  | { op: "file-io.dasudd"; value: null }
  | { op: "file-io.dasudi"; value: null }
  | { op: "file-io.dasonw"; value: null }
  | { op: "file-io.dasops"; value: null }
  | { op: "file-io.dasopw"; value: null }
  | { op: "file-io.dashfn"; value: { name: string; prefixMatches: boolean } }
  | { op: "file-io.dashfs"; value: ReturnType<SpiceRawBackend["dashfs"]> }
  | { op: "file-io.daslla"; value: ReturnType<SpiceRawBackend["daslla"]> }
  | { op: "file-io.dasllc"; value: null }
  | { op: "file-io.dasrfr"; value: ReturnType<SpiceRawBackend["dasrfr"]> }
  | { op: "file-io.daswbr"; value: null }
  | { op: "file-io.dascls"; value: null }
  | { op: "file-io.dlaopn"; value: null }
  | { op: "file-io.dlabbs"; value: FoundDlaDescriptor }
  | { op: "file-io.dlabns"; value: null }
  | { op: "file-io.dlaens"; value: null }
  | { op: "file-io.dlafps"; value: FoundDlaDescriptor }
  | { op: "file-io.dlabfs"; value: FoundDlaDescriptor }
  | { op: "file-io.dlafns"; value: FoundDlaDescriptor }
  | { op: "file-io.dlacls"; value: null }
  | { op: "file-io.dskopn"; value: null }
  | {
      op: "file-io.dskmi2";
      value: {
        spaixd: number[];
        spaixi: number[];
      };
    }
  | { op: "file-io.dskw02"; value: null }
  | { op: "error.errch"; value: string }
  | { op: "error.errdp"; value: string }
  | { op: "error.errint"; value: string }
  | { op: "error.qcktrc"; value: string }
  | { op: "error.return"; value: boolean }
  | { op: "error.trcdep"; value: number }
  | { op: "error.trcnam"; value: string }
  | { op: "error.erract"; value: string | null }
  | { op: "error.errdev"; value: string | null }
  | { op: "error.errprt"; value: string | null }
  | { op: "error.trcoff"; value: null }
  | { op: "error.failed"; value: boolean }
  | { op: "error.reset"; value: null }
  | { op: "error.getmsg"; value: string }
  | { op: "error.setmsg"; value: null }
  | {
      op: "error.sigerr";
      value: null | {
        short: string;
        long: string;
        trace: string;
        failed: boolean;
      };
    }
  | { op: "error.chkin"; value: null }
  | { op: "error.chkout"; value: null }
  | {
      op: "frames.namfrm";
      value: { found: false } | { found: true; code: number };
    }
  | {
      op: "frames.frmnam";
      value: { found: false } | { found: true; name: string };
    }
  | {
      op: "frames.cidfrm";
      value: { found: false } | { found: true; frcode: number; frname: string };
    }
  | {
      op: "frames.cnmfrm";
      value: { found: false } | { found: true; frcode: number; frname: string };
    }
  | {
      op: "frames.frinfo";
      value:
        | { found: false }
        | { found: true; center: number; frameClass: number; classId: number };
    }
  | {
      op: "frames.ccifrm";
      value:
        | { found: false }
        | { found: true; frcode: number; frname: string; center: number };
    }
  | {
      op: "frames.ckgp";
      value:
        { found: false } | { found: true; cmat: Matrix3x3; clkout: number };
    }
  | {
      op: "frames.ckgpav";
      value:
        | { found: false }
        | {
            found: true;
            cmat: Matrix3x3;
            av: [number, number, number];
            clkout: number;
          };
    }
  | { op: "frames.pckcls"; value: { closed: true } }
  | {
      op: "frames.pckcov";
      value: { intervals: Array<{ left: number; right: number }> };
    }
  | { op: "frames.pckfrm"; value: { ids: number[] } }
  | { op: "frames.pcklof"; value: { opened: true } }
  | { op: "frames.pckopn"; value: { opened: true } }
  | { op: "frames.pckuof"; value: { closed: true } }
  | { op: "frames.pckw02"; value: null }
  | { op: "frames.ckopn"; value: { opened: true } }
  | { op: "frames.ckcls"; value: { closed: true } }
  | { op: "frames.ckw01"; value: null }
  | { op: "frames.ckw02"; value: null }
  | { op: "frames.ckw03"; value: null }
  | { op: "frames.ckw05"; value: null }
  | {
      op: "frames.ckfrot";
      value: { found: false } | { found: true; ref: number; rotate: number[] };
    }
  | {
      op: "frames.ckfxfm";
      value: { found: false } | { found: true; ref: number; xform: number[] };
    }
  | {
      op: "frames.ckgr02";
      value: {
        start: number;
        stop: number;
        rate: number;
        quaternion: number[];
        av: number[];
      };
    }
  | {
      op: "frames.ckgr03";
      value: { sclkdp: number; quaternion: number[]; av: number[] | null };
    }
  | { op: "frames.ckmeta"; value: number }
  | { op: "frames.cknr02"; value: number }
  | { op: "frames.cknr03"; value: number }
  | { op: "frames.cklpf"; value: { opened: true } }
  | { op: "frames.ckupf"; value: { closed: true } }
  | { op: "frames.ckobj"; value: { ids: number[] } }
  | {
      op: "frames.ckcov";
      value: {
        intervals: Array<{ left: number; right: number }>;
      };
    }
  | { op: "frames.bltfrm"; value: { ids: number[] } }
  | { op: "frames.pxfrm2"; value: Matrix3x3 }
  | { op: "frames.tipbod"; value: Matrix3x3 }
  | { op: "frames.tisbod"; value: Matrix6x6 }
  | {
      op: "frames.tkfram";
      value: { found: false } | { found: true; rot: Matrix3x3; frame: number };
    }
  | {
      op: "frames.xfmsta";
      value: [number, number, number, number, number, number];
    }
  | { op: "frames.pxform"; value: Matrix3x3 }
  | { op: "frames.frame"; value: { x: Vector3; y: Vector3; z: Vector3 } }
  | { op: "frames.twovec"; value: Matrix3x3 }
  | { op: "frames.twovxf"; value: Matrix6x6 }
  | { op: "frames.eul2xf"; value: Matrix6x6 }
  | {
      op: "frames.xf2eul";
      value: { eulang: SpiceStateVector; unique: boolean };
    }
  | { op: "frames.xf2rav"; value: { rot: Matrix3x3; av: Vector3 } }
  | { op: "frames.rav2xf"; value: Matrix6x6 }
  | { op: "frames.invstm"; value: Matrix6x6 }
  | { op: "frames.xpose6"; value: Matrix6x6 }
  | { op: "frames.sxform"; value: Matrix6x6 }
  | { op: "ek.ekops"; value: { handleId: string } }
  | { op: "ek.ekbseg"; value: number }
  | { op: "ek.ekappr"; value: number }
  | { op: "ek.ekinsr"; value: null }
  | { op: "ek.ekdelr"; value: null }
  | { op: "ek.ekacec"; value: null }
  | { op: "ek.ekaced"; value: null }
  | { op: "ek.ekacei"; value: null }
  | {
      op: "ek.ekrcec";
      value: { nvals: number; isNull: boolean; values: string[] };
    }
  | {
      op: "ek.ekrced";
      value: { nvals: number; isNull: boolean; values: number[] };
    }
  | {
      op: "ek.ekrcei";
      value: { nvals: number; isNull: boolean; values: number[] };
    }
  | { op: "ek.ekucec"; value: null }
  | { op: "ek.ekuced"; value: null }
  | { op: "ek.ekucei"; value: null }
  | { op: "ek.ekccnt"; value: number }
  | {
      op: "ek.ekcii";
      value: {
        column: string;
        attdsc: import("@rybosome/tspice-backend-contract").EkAttributeDescriptor;
      };
    }
  | { op: "ek.eklef"; value: { handleId: string } }
  | { op: "ek.eknelt"; value: number }
  | {
      op: "ek.ekpsel";
      value: import("@rybosome/tspice-backend-contract").EkSelectResult;
    }
  | {
      op: "ek.ekssum";
      value: import("@rybosome/tspice-backend-contract").EkSegmentSummary;
    }
  | { op: "ek.ekuef"; value: null }
  | {
      op: "ek.ekopn";
      value: { handleId: string };
    }
  | {
      op: "ek.ekopr";
      value: { handleId: string };
    }
  | {
      op: "ek.ekopw";
      value: { handleId: string };
    }
  | {
      op: "ek.ekcls";
      value: null;
    }
  | {
      op: "ek.ekntab";
      value: number;
    }
  | {
      op: "ek.ektnam";
      value: string;
    }
  | {
      op: "ek.eknseg";
      value: number;
    }
  | {
      op: "ek.ekfind";
      value: { ok: true; nmrows: number } | { ok: false; errmsg: string };
    }
  | {
      op: "ek.ekgc";
      value: EkGetStringResult;
    }
  | {
      op: "ek.ekgd";
      value: EkGetNumberResult;
    }
  | {
      op: "ek.ekgi";
      value: EkGetNumberResult;
    }
  | {
      op: "ek.ekifld";
      value: { segmentId: string; segno: number; rcptrs: number[] };
    }
  | {
      op: "ek.ekacli";
      value: null;
    }
  | {
      op: "ek.ekacld";
      value: null;
    }
  | {
      op: "ek.ekaclc";
      value: null;
    }
  | {
      op: "ek.ekffld";
      value: null;
    }
  | {
      op: "geometry.subpnt";
      value: { spoint: Vec3; trgepc: number; srfvec: Vec3 };
    }
  | {
      op: "geometry.subslr";
      value: { spoint: Vec3; trgepc: number; srfvec: Vec3 };
    }
  | { op: "geometry.latsrf"; value: Vec3[] }
  | { op: "geometry.srfnrm"; value: Vec3[] }
  | {
      op: "geometry.limbpt";
      value: {
        npts: number[];
        points: Vec3[];
        epochs: number[];
        tangts: Vec3[];
      };
    }
  | {
      op: "geometry.termpt";
      value: {
        npts: number[];
        points: Vec3[];
        epochs: number[];
        trmvcs: Vec3[];
      };
    }
  | {
      op: "geometry.sincpt";
      value:
        | { found: false }
        | { found: true; spoint: Vec3; trgepc: number; srfvec: Vec3 };
    }
  | {
      op: "geometry.ilumin";
      value: {
        trgepc: number;
        srfvec: Vec3;
        phase: number;
        incdnc: number;
        emissn: number;
      };
    }
  | {
      op: "geometry.illumg";
      value: {
        trgepc: number;
        srfvec: Vec3;
        phase: number;
        incdnc: number;
        emissn: number;
      };
    }
  | {
      op: "geometry.illumf";
      value: {
        trgepc: number;
        srfvec: Vec3;
        phase: number;
        incdnc: number;
        emissn: number;
        visibl: boolean;
        lit: boolean;
      };
    }
  | { op: "geometry.getfov"; value: FieldOfView }
  | { op: "geometry.getfvn"; value: FieldOfView }
  | { op: "geometry.fovray"; value: boolean }
  | { op: "geometry.fovtrg"; value: boolean }
  | { op: "geometry.dnearp"; value: NearPointDerivative }
  | { op: "geometry.surfpv"; value: Found<{ state: SpiceStateVector }> }
  | { op: "geometry.tangpt"; value: TangentPoint }
  | { op: "geometry.phaseq"; value: number }
  | { op: "geometry.lspcn"; value: number }
  | { op: "geometry.trgsep"; value: number }
  | {
      op: "geometry.illum";
      value: { phase: number; solar: number; emissn: number };
    }
  | {
      op: "geometry.srfxpt";
      value:
        | { found: false }
        | {
            found: true;
            spoint: Vec3;
            dist: number;
            trgepc: number;
            obspos: Vec3;
          };
    }
  | { op: "geometry.subpt"; value: { spoint: Vec3; alt: number } }
  | { op: "geometry.subsol"; value: Vec3 }
  | {
      op: "geometry.edterm";
      value: { trgepc: number; obspos: Vec3; trmpts: Vec3[] };
    }
  | { op: "geometry.occult"; value: number }
  | { op: "geometry.nvp2pl"; value: SpicePlane }
  | { op: "geometry.pl2nvp"; value: { normal: Vec3; point: Vec3 } }
  | { op: "geometry.pl2psv"; value: { point: Vec3; span1: Vec3; span2: Vec3 } }
  | { op: "geometry.psv2pl"; value: SpicePlane }
  | { op: "geometry.inrypl"; value: { nxpts: -1 | 0 | 1; xpt: Vec3 } }
  | { op: "geometry.vprjp"; value: Vec3 }
  | {
      op: "geometry.vprjpi";
      value: { found: false } | { found: true; vout: Vec3 };
    }
  | { op: "geometry.nplnpt"; value: { pnear: Vec3; dist: number } }
  | { op: "geometry.cgv2el"; value: Ellipse }
  | {
      op: "geometry.el2cgv";
      value: { center: Vec3; smajor: Vec3; sminor: Vec3 };
    }
  | { op: "geometry.saelgv"; value: { smajor: Vec3; sminor: Vec3 } }
  | { op: "geometry.pjelpl"; value: Ellipse }
  | {
      op: "geometry.inelpl";
      value: { nxpts: -1 | 0 } | { nxpts: 1 | 2; xpt1: Vec3; xpt2: Vec3 };
    }
  | {
      op: "geometry.inedpl";
      value: { found: false } | { found: true; ellipse: Ellipse };
    }
  | { op: "geometry.npelpt"; value: { pnear: Vec3; dist: number } }
  | { op: "geometry.nearpt"; value: { npoint: Vec3; alt: number } }
  | { op: "geometry.npedln"; value: { pnear: Vec3; dist: number } }
  | { op: "geometry.edlimb"; value: Ellipse }
  | { op: "geometry.ednmpt"; value: Vec3 }
  | { op: "geometry.edpnt"; value: Vec3 }
  | { op: "geometry.surfnm"; value: Vec3 }
  | {
      op: "geometry.surfpt";
      value: { found: false } | { found: true; point: Vec3 };
    }
  | { op: "geometry.nvc2pl"; value: SpicePlane }
  | {
      op: "geometry.pl2nvc";
      value: { normal: Vec3; konst: number };
    }
  | { op: "geometry-gf.gfsstp"; value: null }
  | { op: "geometry-gf.gfstep"; value: number }
  | { op: "geometry-gf.gfstol"; value: null }
  | { op: "geometry-gf.gfrefn"; value: number }
  | { op: "geometry-gf.gfrepi"; value: null }
  | { op: "geometry-gf.gfbail"; value: boolean }
  | { op: "geometry-gf.gfclrh"; value: null }
  | { op: "geometry-gf.gfinth"; value: null }
  | { op: "geometry-gf.gfrepu"; value: null }
  | { op: "geometry-gf.gfrepf"; value: null }
  | {
      op: "geometry-gf.gfevnt" | "geometry-gf.gffove" | "geometry-gf.gfocce";
      value: GfSearchWindowPayload & { callbacks: GfControlEvent[] };
    }
  | { op: "geometry-gf.gfoclt"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.gfrfov"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.gftfov"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.gfpa"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.gfposc"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.gfrr"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.gfsntc"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.gfsubc"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.gfilum"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.gfsep"; value: GfSearchWindowPayload }
  | { op: "geometry-gf.udf"; value: number }
  | {
      op: "geometry-gf.uddc";
      value: { decreasing: boolean; scalarSamples: [number, number][] };
    }
  | {
      op: "geometry-gf.uddf";
      value: { derivative: number; scalarSamples: [number, number][] };
    }
  | {
      op: "geometry-gf.gfudb" | "geometry-gf.gfuds";
      value: GfSearchWindowPayload & GfCallbackTrace;
    }
  | { op: "geometry-gf.gfdist"; value: GfSearchWindowPayload }
  | {
      op: "dsk.dskobj";
      value: { bodyIds: number[]; snapshots: number[][] };
    }
  | {
      op: "dsk.dsksrf";
      value: { surfaceIds: number[]; snapshots: number[][] };
    }
  | { op: "dsk.dskopn"; value: null }
  | { op: "dsk.dskmi2"; value: null }
  | { op: "dsk.dskw02"; value: null }
  | { op: "dsk.dasopr"; value: null }
  | { op: "dsk.dascls"; value: null }
  | { op: "dsk.dlabfs"; value: { found: boolean } }
  | { op: "dsk.pltar"; value: number }
  | { op: "dsk.pltexp"; value: number[] }
  | { op: "dsk.pltnp"; value: { pnear: Vec3; dist: number } }
  | { op: "dsk.pltnrm"; value: Vec3 }
  | { op: "dsk.pltvol"; value: number }
  | { op: "dsk.dskrb2"; value: { mncor3: number; mxcor3: number } }
  | { op: "dsk.dskd02"; value: number[] }
  | { op: "dsk.dski02"; value: number[] }
  | {
      op: "dsk.illum_pl02";
      value: { phase: number; solar: number; emissn: number };
    }
  | {
      op: "dsk.illum_plid_pl02";
      value: {
        trgepc: number;
        srfvec: Vec3;
        phase: number;
        solar: number;
        emissn: number;
        visible: boolean;
        lit: boolean;
      };
    }
  | {
      op: "dsk.limb_pl02";
      value: { trgepc: number; obspos: Vec3; lmbpts: Vec3[]; pltids: number[] };
    }
  | { op: "dsk.llgrid_pl02"; value: { srfpts: Vec3[]; pltids: number[] } }
  | {
      op: "dsk.subpt_pl02";
      value: { spoint: Vec3; alt: number; plateID: number };
    }
  | {
      op: "dsk.subsol_pl02";
      value: { spoint: Vec3; dist: number; plateID: number };
    }
  | {
      op: "dsk.term_pl02";
      value: { trgepc: number; obspos: Vec3; trmpts: Vec3[]; pltids: number[] };
    }
  | {
      op: "dsk.dskx02";
      value: { found: false } | { found: true; xpt: Vec3; plid: number };
    }
  | {
      op: "dsk.dskxsi";
      value:
        | { found: false }
        | {
            found: true;
            xpt: Vec3;
            sourceFile: string;
            dladsc: DlaDescriptorPayload;
            dskdsc: DskDescriptorPayload;
            dc: number[];
            ic: number[];
          };
    }
  | {
      op: "dsk.dskxv";
      value: ({ found: false } | { found: true; xpt: Vec3 })[];
    }
  | { op: "dsk.dskgtl"; value: number }
  | { op: "dsk.dskstl"; value: null }
  | { op: "dsk.dskn02"; value: Vec3 }
  | { op: "dsk.dskp02"; value: Vec3[] }
  | { op: "dsk.dskv02"; value: Vec3[] }
  | { op: "dsk.dskz02"; value: { nv: number; np: number } }
  | { op: "dsk.dskcls"; value: null }
  | { op: "dsk.dlafns"; value: { found: boolean } }
  | { op: "dsk.dskgd"; value: DskDescriptorPayload }
  | { op: "dsk.dskb02"; value: DskType2BookkeepingPayload };

export type CaseError = {
  type: string;
  message: string;
};

export type CaseExecutionSuccess = {
  caseId: string;
  ok: true;
  outputs: StepOutput[];
  error: null;
};

export type CaseExecutionFailure = {
  caseId: string;
  ok: false;
  outputs: [];
  error: CaseError;
};

export type CaseExecutionResult = CaseExecutionSuccess | CaseExecutionFailure;

export type CaseExpectation =
  | { kind: "success" }
  | {
      kind: "error";
      errorTypeIncludes?: string;
      errorMessageIncludes?: string[];
    };

export type ParityCase = {
  caseId: string;
  description: string;
  workflow: WorkflowStep[];
  expectation: CaseExpectation;
};
