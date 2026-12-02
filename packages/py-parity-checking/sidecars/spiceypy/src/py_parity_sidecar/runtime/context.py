from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Callable

from ..models import RuntimePaths
from .path_refs import ensure_scratch_root, remove_scratch_root_best_effort

Finalizer = Callable[[], None]


@dataclass
class CellsWindowsState:
    intCells: dict[str, Any] = field(default_factory=dict)
    doubleCells: dict[str, Any] = field(default_factory=dict)
    charCells: dict[str, Any] = field(default_factory=dict)
    windows: dict[str, Any] = field(default_factory=dict)


@dataclass
class KernelsState:
    loadedVirtualKernelPaths: list[str] = field(default_factory=list)


@dataclass
class FileIoHandleState:
    handle: int
    kind: str
    closeWith: str
    isOpen: bool
    path: str | None = None


@dataclass
class FileIoState:
    ckSummaries: dict[str, tuple[FileIoHandleState, bytes]] = field(default_factory=dict)
    activeTextReaders: set[str] = field(default_factory=set)
    handles: dict[str, FileIoHandleState] = field(default_factory=dict)
    descriptors: dict[str, Any] = field(default_factory=dict)
    spatialIndexes: dict[str, tuple[Any, Any]] = field(default_factory=dict)


@dataclass
class DskState:
    descriptorOwners: dict[str, dict[str, Any]] = field(default_factory=dict)
    savedTolerances: dict[int, float] = field(default_factory=dict)
    loadedSegments: int = 0
    handles: dict[str, dict[str, Any]] = field(default_factory=dict)
    dladsc: dict[str, Any] = field(default_factory=dict)
    spatialIndexes: dict[str, dict[str, Any]] = field(default_factory=dict)
    cleanupRegistered: bool = False


@dataclass(frozen=True)
class EkSegmentState:
    handleId: str
    segno: int
    rcptrs: list[int]


@dataclass
class EkState:
    activeFast: tuple[int, int] | None = None
    activeMetadataWrite: tuple[str,int] | None = None
    expiredLoads: set[str] = field(default_factory=set)
    loads: set[str] = field(default_factory=set)
    lastQuery: str | None = None
    lastSuccessfulFindNmrows: int | None = None
    handles: dict[str, int] = field(default_factory=dict)
    segments: dict[str, EkSegmentState] = field(default_factory=dict)


@dataclass
class EphemerisState:
    directSpks: dict[str, int] = field(default_factory=dict)
    borrowedSpks: dict[str, int] = field(default_factory=dict)
    descriptors: dict[str, list[float]] = field(default_factory=dict)
    requestedTargets: set[int] = field(default_factory=set)
    intCells: dict[str, Any] = field(default_factory=dict)
    spk14_degrees: dict[int, int] = field(default_factory=dict)
    spk14_last: int | None = None
    spkHandles: dict[str, int] = field(default_factory=dict)


@dataclass
class FramesState:
    requestedFrames: set[str] = field(default_factory=set)
    stagedVirtualKernelPaths: set[str] = field(default_factory=set)
    pckHandles: dict[str, tuple[int, bool]] = field(default_factory=dict)
    writers: dict[str,int] = field(default_factory=dict)
    ckHandles: dict[str, int] = field(default_factory=dict)


@dataclass
class CaseState:
    errorTraceStack: list[str] = field(default_factory=list)
    errorTraceCleanupRegistered: bool = False
    cellsWindows: CellsWindowsState = field(default_factory=CellsWindowsState)
    kernels: KernelsState = field(default_factory=KernelsState)
    fileIo: FileIoState = field(default_factory=FileIoState)
    dsk: DskState = field(default_factory=DskState)
    ek: EkState = field(default_factory=EkState)
    ephemeris: EphemerisState = field(default_factory=EphemerisState)
    frames: FramesState = field(default_factory=FramesState)


@dataclass
class SidecarRuntimeContext:
    paths: RuntimePaths
    state: CaseState = field(default_factory=CaseState)
    finalizers: list[tuple[str, Finalizer]] = field(default_factory=list)
    scratchCleanupRegistered: bool = False

    def register_finalizer(self, label: str, finalizer: Finalizer) -> None:
        self.finalizers.append((label, finalizer))

    def run_finalizers_best_effort(self) -> None:
        for _label, finalizer in self.finalizers:
            try:
                finalizer()
            except BaseException:
                # best-effort cleanup only
                pass


def register_default_finalizers(context: SidecarRuntimeContext) -> None:
    if context.scratchCleanupRegistered:
        return

    context.register_finalizer("scratch.cleanup", lambda: remove_scratch_root_best_effort(context.paths))
    context.scratchCleanupRegistered = True


def create_runtime_context(paths: RuntimePaths) -> SidecarRuntimeContext:
    ensure_scratch_root(paths)
    context = SidecarRuntimeContext(paths=paths)
    return context
