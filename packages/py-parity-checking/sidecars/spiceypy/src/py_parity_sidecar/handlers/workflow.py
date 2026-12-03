from __future__ import annotations

from .. import das_comment_oracle

from ..models import CaseRequest, StepOutput, WorkflowStep
from ..runtime import SidecarRuntimeContext
from .cells_windows import run_cells_windows_step
from .coords_vectors import run_coords_vectors_step
from .dsk import run_dsk_step
from .ek import run_ek_step
from .ephemeris import run_ephemeris_step
from .error import initialize_policy_oracle, run_error_step
from .file_io import run_file_io_step
from .frames import run_frames_step
from .geometry import run_geometry_step
from .geometry_gf import run_geometry_gf_step
from .ids_names import run_ids_names_step
from .kernel_pool import run_kernel_pool_step
from .kernels import run_kernels_step
from .strings import run_strings_step
from .time import run_time_step


def _run_step(
    step: WorkflowStep,
    context: SidecarRuntimeContext,
) -> StepOutput:
    out = run_strings_step(step)
    if out is not None:
        return out

    out = run_time_step(step, context)
    if out is not None:
        return out

    out = run_ids_names_step(step, context)
    if out is not None:
        return out

    out = run_coords_vectors_step(step, context)
    if out is not None:
        return out

    out = run_cells_windows_step(step, context)
    if out is not None:
        return out

    out = run_kernel_pool_step(step, context)
    if out is not None:
        return out

    out = run_kernels_step(step, context)
    if out is not None:
        return out

    out = run_file_io_step(step, context)
    if out is not None:
        return out

    out = run_error_step(step, context)
    if out is not None:
        return out

    out = run_ephemeris_step(step, context)
    if out is not None:
        return out

    out = run_ek_step(step, context)
    if out is not None:
        return out

    out = run_dsk_step(step, context)
    if out is not None:
        return out

    out = run_frames_step(step, context)
    if out is not None:
        return out

    out = run_geometry_step(step)
    if out is not None:
        return out

    out = run_geometry_gf_step(step, context.state.cellsWindows.windows)
    if out is not None:
        return out

    raise TypeError(f"Unsupported step type: {type(step)}")


def run_workflow(req: CaseRequest, context: SidecarRuntimeContext) -> list[StepOutput]:
    if any(step.op == "file-io.dasec" for step in req.workflow):
        das_comment_oracle.prepare()
    if any(step.op in {"error.erract", "error.errdev", "error.errprt", "error.trcoff"} for step in req.workflow):
        initialize_policy_oracle()
    outputs: list[StepOutput] = []
    for step in req.workflow:
        outputs.append(_run_step(step, context))
    return outputs
