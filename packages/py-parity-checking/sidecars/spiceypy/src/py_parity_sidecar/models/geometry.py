from __future__ import annotations

from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True)
class StoredEllipse:
    center: tuple[float, float, float]
    semiMajor: tuple[float, float, float]
    semiMinor: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometrySubpnt:
    op: Literal["geometry.subpnt"]
    method: str
    target: str
    et: float
    fixref: str
    abcorr: str
    observer: str


@dataclass(frozen=True)
class StepGeometrySubslr:
    op: Literal["geometry.subslr"]
    method: str
    target: str
    et: float
    fixref: str
    abcorr: str
    observer: str


@dataclass(frozen=True)
class StepGeometryLatsrf:
    op: Literal["geometry.latsrf"]
    method: str
    target: str
    et: float
    fixref: str
    lonlat: list[tuple[float,float]]


@dataclass(frozen=True)
class StepGeometrySrfnrm:
    op: Literal["geometry.srfnrm"]
    method: str
    target: str
    et: float
    fixref: str
    srfpts: list[tuple[float,float,float]]


@dataclass(frozen=True)
class StepGeometryLimbpt:
    op: Literal["geometry.limbpt"]
    method: str
    target: str
    et: float
    fixref: str
    abcorr: str
    corloc: str
    observer: str
    refvec: tuple[float,float,float]
    rolstp: float
    ncuts: int
    schstp: float
    soltol: float
    maxn: int


@dataclass(frozen=True)
class StepGeometryTermpt:
    op: Literal["geometry.termpt"]
    method: str
    ilusrc: str
    target: str
    et: float
    fixref: str
    abcorr: str
    corloc: str
    observer: str
    refvec: tuple[float,float,float]
    rolstp: float
    ncuts: int
    schstp: float
    soltol: float
    maxn: int


@dataclass(frozen=True)
class StepGeometrySincpt:
    op: Literal["geometry.sincpt"]
    method: str
    target: str
    et: float
    fixref: str
    abcorr: str
    observer: str
    dref: str
    dvec: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryIlumin:
    op: Literal["geometry.ilumin"]
    method: str
    target: str
    et: float
    fixref: str
    abcorr: str
    observer: str
    spoint: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryIllumg:
    op: Literal["geometry.illumg"]
    method: str
    target: str
    ilusrc: str
    et: float
    fixref: str
    abcorr: str
    observer: str
    spoint: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryIllumf:
    op: Literal["geometry.illumf"]
    method: str
    target: str
    ilusrc: str
    et: float
    fixref: str
    abcorr: str
    observer: str
    spoint: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryGetfov:
    op: Literal["geometry.getfov"]
    instid: int
    room: int
    shapelen: int
    framelen: int


@dataclass(frozen=True)
class StepGeometryGetfvn:
    op: Literal["geometry.getfvn"]
    inst: str
    room: int
    shapelen: int
    framelen: int


@dataclass(frozen=True)
class StepGeometryFovray:
    op: Literal["geometry.fovray"]
    inst: str
    raydir: tuple[float, float, float]
    rframe: str
    abcorr: str
    observer: str
    et: float


@dataclass(frozen=True)
class StepGeometryFovtrg:
    op: Literal["geometry.fovtrg"]
    inst: str
    target: str
    tshape: str
    tframe: str
    abcorr: str
    observer: str
    et: float


@dataclass(frozen=True)
class StepGeometryDnearp:
    op: Literal["geometry.dnearp"]
    state: tuple[float, float, float, float, float, float]
    a: float
    b: float
    c: float


@dataclass(frozen=True)
class StepGeometrySurfpv:
    op: Literal["geometry.surfpv"]
    vertex: tuple[float, float, float, float, float, float]
    direction: tuple[float, float, float, float, float, float]
    a: float
    b: float
    c: float


@dataclass(frozen=True)
class StepGeometryTangpt:
    op: Literal["geometry.tangpt"]
    method: str
    target: str
    et: float
    fixref: str
    abcorr: str
    corloc: str
    observer: str
    dref: str
    dvec: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryPhaseq:
    op: Literal["geometry.phaseq"]
    et: float
    target: str
    illmn: str
    observer: str
    abcorr: str


@dataclass(frozen=True)
class StepGeometryLspcn:
    op: Literal["geometry.lspcn"]
    body: str
    et: float
    abcorr: str


@dataclass(frozen=True)
class StepGeometryTrgsep:
    op: Literal["geometry.trgsep"]
    et: float
    targ1: str
    shape1: str
    frame1: str
    targ2: str
    shape2: str
    frame2: str
    observer: str
    abcorr: str


@dataclass(frozen=True)
class StepGeometryIllum:
    op: Literal["geometry.illum"]
    target: str
    et: float
    abcorr: str
    observer: str
    spoint: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometrySrfxpt:
    op: Literal["geometry.srfxpt"]
    method: str
    target: str
    et: float
    abcorr: str
    observer: str
    dref: str
    dvec: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometrySubpt:
    op: Literal["geometry.subpt"]
    method: str
    target: str
    et: float
    abcorr: str
    observer: str


@dataclass(frozen=True)
class StepGeometrySubsol:
    op: Literal["geometry.subsol"]
    method: str
    target: str
    et: float
    abcorr: str
    observer: str


@dataclass(frozen=True)
class StepGeometryEdterm:
    op: Literal["geometry.edterm"]
    trmtyp: str
    source: str
    target: str
    et: float
    fixref: str
    abcorr: str
    observer: str
    npts: int


@dataclass(frozen=True)
class StepGeometryOccult:
    op: Literal["geometry.occult"]
    targ1: str
    shape1: str
    frame1: str
    targ2: str
    shape2: str
    frame2: str
    abcorr: str
    observer: str
    et: float


@dataclass(frozen=True)
class StepGeometryNvp2pl:
    op: Literal["geometry.nvp2pl"]
    normal: tuple[float, float, float]
    point: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryPl2nvp:
    op: Literal["geometry.pl2nvp"]
    plane: tuple[float, float, float, float]


@dataclass(frozen=True)
class StepGeometryPl2psv:
    op: Literal["geometry.pl2psv"]
    plane: tuple[float, float, float, float]


@dataclass(frozen=True)
class StepGeometryPsv2pl:
    op: Literal["geometry.psv2pl"]
    point: tuple[float, float, float]
    span1: tuple[float, float, float]
    span2: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryInrypl:
    op: Literal["geometry.inrypl"]
    vertex: tuple[float, float, float]
    dir: tuple[float, float, float]
    plane: tuple[float, float, float, float]


@dataclass(frozen=True)
class StepGeometryVprjp:
    op: Literal["geometry.vprjp"]
    vin: tuple[float, float, float]
    plane: tuple[float, float, float, float]


@dataclass(frozen=True)
class StepGeometryVprjpi:
    op: Literal["geometry.vprjpi"]
    vin: tuple[float, float, float]
    projpl: tuple[float, float, float, float]
    invpl: tuple[float, float, float, float]


@dataclass(frozen=True)
class StepGeometryNplnpt:
    op: Literal["geometry.nplnpt"]
    linpt: tuple[float, float, float]
    lindir: tuple[float, float, float]
    point: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryCgv2el:
    op: Literal["geometry.cgv2el"]
    center: tuple[float, float, float]
    vec1: tuple[float, float, float]
    vec2: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryEl2cgv:
    op: Literal["geometry.el2cgv"]
    ellipse: StoredEllipse


@dataclass(frozen=True)
class StepGeometrySaelgv:
    op: Literal["geometry.saelgv"]
    vec1: tuple[float, float, float]
    vec2: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryPjelpl:
    op: Literal["geometry.pjelpl"]
    ellipse: StoredEllipse
    plane: tuple[float, float, float, float]


@dataclass(frozen=True)
class StepGeometryInelpl:
    op: Literal["geometry.inelpl"]
    ellipse: StoredEllipse
    plane: tuple[float, float, float, float]


@dataclass(frozen=True)
class StepGeometryInedpl:
    op: Literal["geometry.inedpl"]
    a: float
    b: float
    c: float
    plane: tuple[float, float, float, float]


@dataclass(frozen=True)
class StepGeometryNpelpt:
    op: Literal["geometry.npelpt"]
    point: tuple[float, float, float]
    ellipse: StoredEllipse


@dataclass(frozen=True)
class StepGeometryNearpt:
    op: Literal["geometry.nearpt"]
    position: tuple[float, float, float]
    a: float
    b: float
    c: float


@dataclass(frozen=True)
class StepGeometryNpedln:
    op: Literal["geometry.npedln"]
    a: float
    b: float
    c: float
    linept: tuple[float, float, float]
    linedr: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryEdlimb:
    op: Literal["geometry.edlimb"]
    a: float
    b: float
    c: float
    viewpt: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryEdnmpt:
    op: Literal["geometry.ednmpt"]
    a: float
    b: float
    c: float
    normal: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometryEdpnt:
    op: Literal["geometry.edpnt"]
    point: tuple[float, float, float]
    a: float
    b: float
    c: float


@dataclass(frozen=True)
class StepGeometrySurfnm:
    op: Literal["geometry.surfnm"]
    a: float
    b: float
    c: float
    point: tuple[float, float, float]


@dataclass(frozen=True)
class StepGeometrySurfpt:
    op: Literal["geometry.surfpt"]
    position: tuple[float, float, float]
    direction: tuple[float, float, float]
    a: float
    b: float
    c: float


@dataclass(frozen=True)
class StepGeometryNvc2pl:
    op: Literal["geometry.nvc2pl"]
    normal: tuple[float, float, float]
    konst: float


@dataclass(frozen=True)
class StepGeometryPl2nvc:
    op: Literal["geometry.pl2nvc"]
    plane: tuple[float, float, float, float]
