from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Literal


@dataclass(frozen=True)
class StepGeometryGfGfsstp:
    op: Literal["geometry-gf.gfsstp"]
    step: float


@dataclass(frozen=True)
class StepGeometryGfGfstep:
    op: Literal["geometry-gf.gfstep"]
    time: float


@dataclass(frozen=True)
class StepGeometryGfGfstol:
    op: Literal["geometry-gf.gfstol"]
    value: float


@dataclass(frozen=True)
class StepGeometryGfGfrefn:
    op: Literal["geometry-gf.gfrefn"]
    t1: float
    t2: float
    s1: bool
    s2: bool


@dataclass(frozen=True)
class StepGeometryGfGfrepi:
    op: Literal["geometry-gf.gfrepi"]
    windowId: str
    begmss: str
    endmss: str


@dataclass(frozen=True)
class StepGeometryGfGfbail:
    op: Literal["geometry-gf.gfbail"]


@dataclass(frozen=True)
class StepGeometryGfGfclrh:
    op: Literal["geometry-gf.gfclrh"]


@dataclass(frozen=True)
class StepGeometryGfGfinth:
    op: Literal["geometry-gf.gfinth"]
    sigcode: int


@dataclass(frozen=True)
class StepGeometryGfGfrepu:
    op: Literal["geometry-gf.gfrepu"]
    ivbeg: float
    ivend: float
    time: float


@dataclass(frozen=True)
class StepGeometryGfGfrepf:
    op: Literal["geometry-gf.gfrepf"]


@dataclass(frozen=True)
class StepGeometryGfConfigured:
    op: Literal["geometry-gf.gfevnt", "geometry-gf.gffove", "geometry-gf.gfocce"]
    search: dict[str, Any]
    stepSeconds: float
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None
    bailAfter: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfoclt:
    op: Literal["geometry-gf.gfoclt"]
    occtyp: str
    front: str
    fshape: str
    fframe: str
    back: str
    bshape: str
    bframe: str
    abcorr: str
    obsrvr: str
    step: float
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfrfov:
    op: Literal["geometry-gf.gfrfov"]
    inst: str
    raydir: tuple[float, float, float]
    rframe: str
    abcorr: str
    obsrvr: str
    step: float
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGftfov:
    op: Literal["geometry-gf.gftfov"]
    inst: str
    target: str
    tshape: str
    tframe: str
    abcorr: str
    obsrvr: str
    step: float
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfpa:
    op: Literal["geometry-gf.gfpa"]
    target: str
    illmn: str
    abcorr: str
    obsrvr: str
    relate: str
    refval: float
    adjust: float
    step: float
    nintvls: int
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfposc:
    op: Literal["geometry-gf.gfposc"]
    target: str
    frame: str
    abcorr: str
    obsrvr: str
    crdsys: str
    coord: str
    relate: str
    refval: float
    adjust: float
    step: float
    nintvls: int
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfrr:
    op: Literal["geometry-gf.gfrr"]
    target: str
    abcorr: str
    obsrvr: str
    relate: str
    refval: float
    adjust: float
    step: float
    nintvls: int
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfsntc:
    op: Literal["geometry-gf.gfsntc"]
    target: str
    fixref: str
    method: str
    abcorr: str
    obsrvr: str
    dref: str
    dvec: tuple[float, float, float]
    crdsys: str
    coord: str
    relate: str
    refval: float
    adjust: float
    step: float
    nintvls: int
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfsubc:
    op: Literal["geometry-gf.gfsubc"]
    target: str
    fixref: str
    method: str
    abcorr: str
    obsrvr: str
    crdsys: str
    coord: str
    relate: str
    refval: float
    adjust: float
    step: float
    nintvls: int
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfilum:
    op: Literal["geometry-gf.gfilum"]
    method: str
    angtyp: str
    target: str
    illmn: str
    fixref: str
    abcorr: str
    obsrvr: str
    spoint: tuple[float, float, float]
    relate: str
    refval: float
    adjust: float
    step: float
    nintvls: int
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfsep:
    op: Literal["geometry-gf.gfsep"]
    targ1: str
    shape1: str
    frame1: str
    targ2: str
    shape2: str
    frame2: str
    abcorr: str
    obsrvr: str
    relate: str
    refval: float
    adjust: float
    step: float
    nintvls: int
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfUdf:
    op: Literal["geometry-gf.udf"]
    et: float
    initialValue: float | None = None


@dataclass(frozen=True)
class StepGeometryGfUddc:
    op: Literal["geometry-gf.uddc"]
    scalar: str
    x: float
    dx: float


@dataclass(frozen=True)
class StepGeometryGfUddf:
    op: Literal["geometry-gf.uddf"]
    scalar: str
    x: float
    dx: float


@dataclass(frozen=True)
class StepGeometryGfGfudb:
    op: Literal["geometry-gf.gfudb"]
    scalar: str
    predicate: str
    threshold: float
    step: float
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfuds:
    op: Literal["geometry-gf.gfuds"]
    scalar: str
    conditionDx: float
    relate: str
    refval: float
    adjust: float
    step: float
    nintvls: int
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None


@dataclass(frozen=True)
class StepGeometryGfGfdist:
    op: Literal["geometry-gf.gfdist"]
    target: str
    abcorr: str
    obsrvr: str
    relate: str
    refval: float
    adjust: float
    step: float
    nintvls: int
    cnfineWindowId: str
    resultWindowId: str
    resultMaxIntervals: int | None = None
