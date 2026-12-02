"""Observe surface naming and geometry on the independent locked library."""
from __future__ import annotations
import ctypes
import spiceypy as sp
from spiceypy.utils.libspicehelper import libspice
import numpy as np
from spiceypy.utils import support_types as st

from .models.geometry import StepGeometryLatsrf, StepGeometryLimbpt, StepGeometrySrfnrm, StepGeometryTermpt


_library = ctypes.CDLL(libspice._name)
_char_out = ctypes.POINTER(ctypes.c_char)
_flag = ctypes.POINTER(ctypes.c_int)
_c2s, _css = _library.srfc2s_c, _library.srfcss_c
_c2s.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int, _char_out, _flag]
_css.argtypes = [ctypes.c_int, ctypes.c_char_p, ctypes.c_int, _char_out, _flag]
_c2s.restype = _css.restype = None


_INT_MIN = -(2**31)


def _guard_surface_hash(code: int | None = None) -> None:
    # Both ZZSRFC2N (query) and ZZSRFINI (table initialization for either
    # translation direction) use ZZHASHI. Its signed abs cannot accept INT_MIN.
    if code == _INT_MIN:
        raise ValueError("Surface ID outside safe N0067 surface hash range")
    with sp.no_found_check():
        count, kind, found = sp.dtpool("NAIF_SURFACE_CODE")
        if not found or kind != "N" or count == 0 or count > 2000:
            # ZZSRFKER checks the table metadata and 2000-row limit first.
            return
        values, found = sp.gdpool("NAIF_SURFACE_CODE", 0, count)
    if not found or len(values) != count:
        raise ValueError("Surface code table changed during oracle call")
    # GIPOOL diagnoses values outside the signed range before conversion.
    # In-range negative numbers round to nearest with ties away from zero.
    if any(_INT_MIN <= value <= _INT_MIN + 0.5 for value in values):
        raise ValueError("NAIF_SURFACE_CODE contains an ID outside the safe N0067 surface hash range")


def _c_string(text: str) -> bytes:
    data = text.encode("utf-8", "strict")
    if b"\0" in data or len(data) >= 2**31 - 1:
        raise ValueError("Invalid surface translation C string")
    return data


def _body_code(body: int) -> int:
    if type(body) is not int or not _INT_MIN <= body < 2**31:
        raise ValueError("Body code outside signed32")
    return body


def surface_code(surface: str, body: int | str) -> tuple[int, bool]:
    _c_string(surface)
    if isinstance(body, str):
        _c_string(body)
    else:
        _body_code(body)
    _guard_surface_hash()
    with sp.no_found_check():
        code, found = sp.srfs2c(surface, body) if isinstance(body, str) else sp.srfscc(surface, body)
    return int(code), bool(found)


def exact_surface_text(code: int, body: int | str, capacity: int) -> tuple[str, bool]:
    if type(code) is not int or not -(2**31) <= code < 2**31:
        raise ValueError("Surface code outside signed32")
    if type(capacity) is not int or not -(2**31) <= capacity < 2**31:
        raise ValueError("Surface capacity outside signed32")
    # SpiceSrf.h SPICE_SRF_SFNMLN; even too-small capacities have a real pointer.
    n = min(capacity, 37)
    physical = max(n, 1)
    buf = (ctypes.c_ubyte * (physical + 2))(*([0xA5] * (physical + 2)))
    result = ctypes.cast(ctypes.byref(buf, 1), _char_out)
    named = ctypes.c_int(-1)
    _guard_surface_hash(code)
    if isinstance(body, str):
        _css(code, _c_string(body), n, result, ctypes.byref(named))
    else:
        _c2s(code, _body_code(body), n, result, ctypes.byref(named))
    if buf[0] != 0xA5 or buf[-1] != 0xA5:
        raise AssertionError("Canonical surface output exceeded declared storage")
    sp.check_for_spice_error(None)
    interior = bytes(buf[1:-1])
    end = interior.index(b"\0")
    if named.value not in (0, 1):
        raise AssertionError("Noncanonical surface name flag")
    return interior[:end].decode("utf-8", "strict"), bool(named.value)


def surface_grid(step: StepGeometryLatsrf | StepGeometrySrfnrm) -> list:
    if isinstance(step, StepGeometryLatsrf):
        rows, wrapper, native, width = step.lonlat, sp.latsrf, libspice.latsrf_c, 2
    else:
        rows, wrapper, native, width = step.srfpts, sp.srfnrm, libspice.srfnrm_c, 3
    if rows:
        return wrapper(step.method, step.target, step.et, step.fixref, rows).tolist()
    # SpiceyPy cannot infer the column width of an empty input. The real C call
    # still validates the strings, model, frames and applicable kernel state.
    inputs = st.empty_double_matrix(width, 1)
    output = st.empty_double_matrix(3, 1)
    native(step.method.encode(), step.target.encode(), ctypes.c_double(step.et), step.fixref.encode(), ctypes.c_int(0), inputs, output)
    sp.check_for_spice_error(wrapper)
    return []


def surface_cuts(step: StepGeometryLimbpt | StepGeometryTermpt) -> dict:
    limb = isinstance(step, StepGeometryLimbpt)
    wrapper = sp.limbpt if limb else sp.termpt
    if not -(2**31) <= step.maxn <= 11184810 or not -(2**31) <= step.ncuts < 2**31:
        raise ValueError("Reference surface array outside supported bounds")
    valid = 0 < step.ncuts <= step.maxn
    # Original LIMBPT checks local cut counts only. The 2000-word result
    # cell bounds each cut. Reserve enough initialized physical memory for
    # every write even when a requested logical capacity is too small.
    slots = max(1, step.maxn)
    if limb and valid:
        slots = max(slots, step.ncuts * min(2000, step.maxn))
    if slots > 11184810:
        raise ValueError("Reference surface array exceeds sandbox storage budget")
    counts = st.empty_int_vector(max(1, step.ncuts) if valid else 1)
    points = st.empty_double_matrix(3, slots)
    epochs = st.empty_double_vector(slots)
    vectors = st.empty_double_matrix(3, slots)
    common = [step.target.encode(), ctypes.c_double(step.et), step.fixref.encode(), step.abcorr.encode(),
              step.corloc.encode(), step.observer.encode(), st.to_double_vector(step.refvec),
              ctypes.c_double(step.rolstp), ctypes.c_int(step.ncuts), ctypes.c_double(step.schstp),
              ctypes.c_double(step.soltol), ctypes.c_int(step.maxn), counts, points, epochs, vectors]
    if limb:
        libspice.limbpt_c(step.method.encode(), *common)
    else:
        libspice.termpt_c(step.method.encode(), step.ilusrc.encode(), *common)
    sp.check_for_spice_error(wrapper)
    npts = list(counts)[:step.ncuts]
    total = sum(npts)
    if not all(0 <= n <= 2000 for n in npts) or total > slots or total > step.maxn:
        raise ValueError("Reference cut outputs exceed the declared capacity")
    def doubles(matrix):
        return np.ctypeslib.as_array(matrix)[:total].tolist()
    return {"npts": npts, "points": doubles(points), "epochs": doubles(epochs),
            ("tangts" if limb else "trmvcs"): doubles(vectors)}
