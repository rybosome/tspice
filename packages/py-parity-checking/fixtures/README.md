# Fixture provenance

`fixtures/kernels` in this package is self-contained by design.

- Copied from `packages/tspice/test/fixtures/kernels`:
  - `naif0012.tls`
  - `kernel-pool-parity.tpc`
  - `pck00010.tpc`
  - `de440s.bsp`
  - `apophis_g_25000mm_rad_obj_0000n00000_v001.bds`
  - `file-io-minimal.bsp` (from `frames-minimal/earthstns_itrf93_201023.bsp`)
  - `file-io-minimal.bds` (from `dsk-minimal/apophis_g_25000mm_rad_obj_0000n00000_v001.bds`)
- Copied from `packages/tspice/test/fixtures/kernels/mgs-minimal`:
  - `mgs_sclkscet_00061.tsc`
  - `mgs_hga_hinge_v2.bc`
- Added package-local fixed EK fixture:
  - `py-parity-minimal.ek`
- Added package-local authored synthetic clock:
  - `audit-two-partition.tsc`: two fields (256 ticks per major unit), two
    partitions sharing encoded tick 1023, and a linear TDB correlation. It models
    no real spacecraft or measurements; its constants were authored for these
    tests and are distributed under the repository license.
- Added package-local ids-names fixture:
  - `ids-names-body399-vars.tpc`

The EK fixture is generated once via SpiceyPy tooling and checked in. Tests that exercise file-creation routines may generate scratch DLA/DSK outputs under `fixtures/kernels/generated/`; these are ignored and are not input fixtures.

`kplfrm-minimal.tf` is an existing project-authored synthetic frame definition for `TSPICE_PARITY_TOPO` relative to J2000. It contains an arbitrary test frame ID and fixed rotation angles, with no mission observations or external scientific dataset. The kplfrm audit reuses this unchanged fixture; it introduces no new kernel data.

### Synthetic SPK audit fixtures

`generate-audit-spk.py`, executed with the locked SpiceyPy sidecar, creates
`audit-ephemeris.bsp` (5120 bytes), `audit-ephemeris-priority.bsp` (4096 bytes),
and `audit-ephemeris-empty.bsp` (3048 bytes). These contain only project-authored
polynomial states, arbitrary signed object/center IDs, explicit TDB-second bounds,
coverage gaps and a competing segment. They contain no mission observations or
external scientific dataset and are distributed under the repository's MIT
license. The generator independently checks complete IDs, intervals, state values,
segment metadata and load-order priority. The empty file is a valid DAF/SPK with
no arrays, closed through SpiceyPy's DAF close solely during fixture generation.
Writer parity cases independently create their own scratch files through the
actual raw writer and actual SpiceyPy writer; the checked-in inputs are not
substitutes for observing those newly written files.

`audit-ephemeris-observer.bsp` (4096 bytes), created by
`generate-audit-spk-observer.py` with locked SpiceyPy, supplies a separate arbitrary
observer with distinct quadratic motion in all three axes. This synthetic
MIT-authored input makes light-time and stellar corrections distinguishable in
every returned component. It avoids subtracting identical Y/Z polynomials into
near-zero roundoff residuals; no numeric comparator tolerance is changed. It
contains no mission observations or external scientific dataset.

Step 7 kernel audit fixtures `audit-empty.tm` and `audit-partial-error.tpc` are
project-authored synthetic text, distributed under this repository's MIT license.
The empty meta-kernel has no child files; the malformed PCK deliberately assigns
a valid variable before a numeric parse error. It tests CSPICE's partial-load
semantics rather than assuming rollback. `kernel-pool-parity.tpc` now has actual
single-backslash data/text directives; the former doubled directives left its
claimed values outside the data section. Live cases read all three variables.
Supplemental meta-kernel tests generate bounded path-symbol templates in scratch
storage, reusing the unchanged LSK and 25 KiB SPK fixtures, and remove them in
`finally`. There are no new scientific observations or downloaded datasets.

The Step 7 file-reader fixtures `audit-two-segment.bsp` (4096 bytes) and
`audit-empty-daf.bsp` (3048 bytes) are project-authored synthetic DAF/SPK data,
MIT-licensed with the repository. `generate-audit-daf.py` generates and validates
them using the locked SpiceyPy 6.0.3/CSPICE N0067 sidecar. The two segments use
invented body IDs 9100001/9100002, J2000, and small linear state samples at ET
0–2 and 10–12. No external observations are incorporated. The empty DAF is
closed via `dafcls`; `spkcls` intentionally requires at least one segment.

From the repository root, regenerate in a task-owned directory with:

```bash
uv run --locked --project packages/py-parity-checking/sidecars/spiceypy python packages/py-parity-checking/fixtures/generate-audit-daf.py /tmp/tspice-authored-daf
```

Reader scenarios create empty DLA outputs only under case-scoped scratch refs.
Both execution paths close outstanding file handles before removing scratch,
including workflow failures. Backend-owned staged inputs are cleared/disposed
by the existing case lifecycle. The unchanged existing DSK fixture supplies a
real eight-field DLA descriptor for comparison; no new scientific dataset is
added.

### Step7 authored DSK query fixtures

`kernels/audit-empty-dsk.bds` (3072 bytes) and
`kernels/audit-multi-dsk.bds` (11264 bytes) are project-authored synthetic data
under this repository's MIT license. The checked-in `generate-audit-dsk.py` uses
locked SpiceyPy6.0.3/CSPICE N0067 to create and read back an empty DSK and four
invented tetrahedron segments with body/surface pairs (399,71), (399,72),
(499,73), (399,71). Vertices, plates, bounds and epochs are invented constants;
these contain no observations and use no external scientific data. Duplicate
segments distinguish set unions and temporary capacity before deduplication.
Regenerate from this package using the command in the script docstring.

### Step 7 authored EK lifecycle fixtures

`kernels/audit-tables-one.ek` (32,768 bytes) and
`kernels/audit-tables-two.ek` (23,552 bytes) are authored MIT synthetic data, generated
and independently read back by `generate-audit-ek.py` using locked SpiceyPy 6.0.3/
CSPICE_N0067. Invented scalar integer rows populate three/two physical segments
with shared AUDIT_SHARED and distinct AUDIT_ALPHA/AUDIT_BETA table names. There
are no external observations. Duplicate logical table names distinguish segment
counts from loaded-table counts. Regeneration is documented in the script.

### Step 7 authored EK column/query fixture

`kernels/audit-query.ek` (25,600 bytes) is a project-authored synthetic seven-column,
three-row table, generated by `generate-audit-ek-query.py` with locked SpiceyPy
6.0.3 / CSPICE N0067. It contains arbitrary keys, fixed/variable vectors, SQL NULLs,
integer limits and a 1,024-character literal. The generator checks actual long
string/numeric/NULL outputs. No external observations or datasets are included;
the fixture and generator are distributed under the repository MIT license.
Creation workflows additionally write disposable scratch files on each backend.

### Step 7 authored frame utility fixture

`kernels/audit-frames.tf` is handwritten synthetic FK text under repository MIT.
Its arbitrary static negative frame ID, distinct class ID, center/body alias and
preferred-frame override distinguish every lookup field. A three-axis class5
Euler frame has arbitrary polynomial angles/rates and produces nonzero state
velocity derivatives at negative, zero and positive TDB epochs. No mission
observations or external data are included. The class-ID name is supplied for
the actual TK engine; NAME binding keys respect the32-byte kernel-pool limit.
Standalone tests verify literal metadata, load/unload state, complete inverse
state products and position finite differences independently of live parity.

The CK audit adds exclusively project-authored synthetic fixtures under the
repository MIT license: `audit-pointing.bc`, `audit-pointing-priority.bc`,
`audit-pointing-empty.bc`, and `audit-ck-clock.tsc`. `generate-audit-ck.py` writes
Type3 CKs using the locked SpiceyPy writer. Arbitrary signed instruments, quaternion
angles, constant rates, interpolation gaps and competing priority segments contain
no mission observations or external scientific dataset. The empty CK contains a
DAF header with no segments. The handwritten clock makes encoded1000ticks equal
ET0 and one tick equal one TDB second; no leap-second data is needed. Generator
assertions check actual complete coverage/IDs/clock, pointing/AV and the physical
state derivative. Binary fixtures are generated inputs, never hand edited. These
small authored data are distributable as MIT test material; provenance is explicit
for the repository's normal maintainer fixture review.

### Synthetic surface-geometry audit fixtures

`generate-audit-geometry.py`, run with locked SpiceyPy/CSPICE N0067, creates
`audit-geometry.tf` (1273 bytes), `audit-geometry.bsp` (4096 bytes), and
`audit-geometry.bds` (8192 bytes). The FK contains arbitrary body/frame IDs,
fixed orientations and invented radii; seven SPK segments contain exclusively
constant/linear authored states; the DSK is an outward-oriented eight-triangle
octahedron. These inputs contain no mission observations or external scientific
dataset and are distributed under the repository's MIT license. The generator
independently verifies analytic ellipsoid/plate radial intersections and literal
total/annular occultation codes. Angle tests use triangle-interior points to
avoid the undefined normals at DSK ridges/vertices. Canonical plane case inputs
are serialized results of actual locked SpiceyPy NVC2PL, with no kernel data.

### GF analytic search fixtures

The GF audit reuses the exact MIT-authored `audit-geometry.tf`,
`audit-geometry.bsp`, `audit-geometry.bds` and `generate-audit-geometry.py`
from the geometry audit (#704). Arbitrary body IDs, invented radii and linear
ephemerides contain no mission observations or external scientific data.
Only the FK/SPK are loaded for GF; the DSK accompanies the reproducible generator.
Distance roots follow a quadratic norm; point separation follows an arctangent.
Fresh-process tests compare actual reporter stdout and persistent GF settings
against locked SpiceyPy, with no scientific operation replaced by a formula.

### Coordinate-convention fixture

`coordinate-conventions.tpc` is an authored synthetic text PCK under the repository
MIT license. It defines named bodies 9901001/9901002 with PM rates +2/-3 and
triaxial/oblate radii [3,2,1]/[4,4,2], body 9901003 with an EAST longitude override
and spherical [2,2,2] radii, and arbitrary Sun/Moon PM coefficients. These are test
constants, not physical measurements or mission data. Cases also author temporary
pool overrides/radii, observe changes and clear/reload restoration, and use the
existing per-case kernel/error cleanup. See
[the semantic review](../../../docs/step8-coordinate-conventions.md) for the exact
fixture hash, pinned source rules, scientific errors and numerical observations.

B05 uses `audit-pool-operations.tpc`, a project-authored synthetic text kernel
distributed under the repository's MIT license. Its mixed-case keys, numeric
arrays, continued string components, append assignment and invented negative
body/name pair distinguish pool updates and lookup conventions. The locked
sidecar reads this file directly. Node and WASM receive the same bytes through
the public loader; KEEPER registration is queried independently.

`kernels/surface-translation.tpc` is an authored test fixture under the
repository license. Its surface IDs and names are artificial. Two body IDs
exercise independent namespaces, alternate spellings and numeric-name precedence;
it contains no shape or observational data.

### Packed DAF navigation fixture

The public navigation test runs `generate-navigation-daf.py` in a temporary
directory using the locked SpiceyPy toolkit. It creates an original synthetic
SPK with a negative center ID so that one packed pair of integer components
has a noncanonical IEEE NaN bit pattern on little-endian hosts. The generator
unpacks the summary again with CSPICE and checks the integer values. It also
uses the pinned SPICELIB DAFRN routine to give a DAF array name a terminal tab,
which the high-level Python string converter removes but the C function returns.
Each backend receives its own copy; the scratch writer and reader close before
cleanup. Only the MIT-licensed generator is checked in.

## Binary orientation fixture

`kernels/audit-orientation.bpc` contains project-authored synthetic type 2 orientation segments. The locked SpiceyPy generator writes two class 3000 segments in J2000 with different angular rates and an intervening gap, and one constant class 301 segment relative to B1950. Epochs are TDB seconds past J2000. These values exercise data layout and frame selection. They have no observational interpretation. The distributed 4096-byte fixture has SHA-256 `63afada27964265890dfd4c9846ba1dbd781edac6fd2d5aac319727333659dba`. [Generator](generate-audit-pck.py)

## CK writer records

`kernels/audit-ck-writers.bc` contains seven project-authored synthetic segments in J2000. The type 1, 2 and 3 segments and four type 5 subtypes each use a distinct negative instrument ID. Locked SpiceyPy 6.0.3 writes the fixture independently of tspice. Physical readback compares descriptors, names, every segment word, complete pointing matrices, angular velocities and selected encoded times. The distributed file has SHA-256 `c768e9191a0dc05c3b6ba5b1f4ab9a30904f6ee6f2bee38c4bea45f5a33ab8f6`. [Fixture generator](generate-audit-ck-writers.py)

### CK record access

`generate-ck-records.py` uses the locked SpiceyPy N0067 writers to create three MIT-authored fixtures. The three B1950 type 2 intervals in `audit-ck-records.bc` have distinct endpoints, seconds-per-tick rates, scalar-first quaternions and angular velocities. The generator reads back all ten words of every packet. `audit-ck-record-directory.bc` contains 27 segments, including 102 type 2 intervals and 103 type 3 records in 103 interpolation intervals on its second physical summary record. The type 3 segment in `audit-ck-record-limit.bc` contains finite angular velocities of 1.65e308 rad/s to exercise the IEEE derivative output at an actual stored endpoint. The ordinary type 3, interpolation gap, no-AV and priority workflows reuse `audit-pointing.bc`, `audit-pointing-priority.bc` and `audit-ck-clock.tsc`. [Scientific checks and binary hashes](../../../docs/step8-ck-records.md)

## Synthetic two-line element records

`audit-tle.json` contains four repository-authored civil-orbit test pairs with fictional identifiers 99001–99004. The raw 68-column fields specify independently chosen inclinations, nodes, eccentricities, arguments, anomalies, rates and epoch days. Each 69th column is reproducible by summing the first 68 columns' digits plus one per minus sign and taking the result modulo ten. The public test verifies all eight checksums. The low survey, synchronous relay, nonresonant medium and eccentric half-day records correspond to different SGP4 branches. They are distributed under the repository license. The eight model constants in the same file follow the primary NAIF example; time conversion uses the existing `naif0012.tls`. [EVSGP4 constants and units](https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/cspice/evsgp4_c.html)

### Solar longitude and apparent angular separation

The E16 workflows use the existing synthetic geometry SPK and FK described
above. The independent element choices in `kernels/audit-seasonal-pole.tpc`
give body 100101 a fixed north pole at right ascension 37° and declination 53°.
Its prime meridian starts at 11° and advances by 300° per day. This
repository-authored text PCK is distributed under the repository MIT license.
The tests project the pole onto the fixture's heliocentric orbital plane and
derive limb contact directly from the authored linear tracks and radii.

### Instrument field of view

`kernels/audit-fov.ti` is a repository-authored, MIT-licensed synthetic IK. Its four arbitrary instruments define a circle, ellipse, angle-defined rectangle and rotated polygon. No mission or external observations are included. Its SHA-256 is `03d07f7b5c7dc19f359811f245d6a147b15879d685da1f2838f11d11cf70b64c`. Visibility cases reuse the manufactured linear tracks, frame definitions and semiaxes in `audit-geometry.bsp` and `audit-geometry.tf`.

### Legacy target frame association

`audit-legacy-frame.tf` associates synthetic body 100101 with the already defined `AUDIT_GEOMETRY_FIXED` frame. The original geometry frame and ephemeris fixtures supply its orientation, triaxial radii, observer, Sun and illuminator tracks. EDTERM uses its explicit frame without this assignment. [Geometry and fixture checks](../../../docs/step8-legacy-surface-geometry.md)

### DSK ray source selection

`generate-dsk-rays.py` uses locked SpiceyPy to write `kernels/audit-dsk-ray-outer.bds`. The project-authored octahedron has semiaxes of 6, 4 and 2 km, surface 102 and coverage from ET −30 to +30 seconds. The pre-existing `audit-geometry.bds` contains a smaller octahedron on surface 101 and covers a longer interval. Both share the authored target-centered frame in `audit-geometry.tf`. [Geometry, independent reads and fixture hashes](../../../docs/step8-dsk-intersections.md)

### Disconnected shape and missing surface cuts

`generate-surface-cuts.py` builds `kernels/audit-surface-cuts.bds` with locked SpiceyPy from two project-authored, outward-oriented octahedra. Surface 103 contains a central body and a separated northern component. Surface 104 contains the northern component alone. The target frame and observer/source ephemerides come from the existing synthetic geometry fixtures. [Shape coordinates, missing intercepts and multi-point cuts](../../../docs/step8-extended-surfaces.md)

### Sweeping GF instrument

`audit-gf-ray.tf` defines a synthetic +X camera on the existing CK frame used by `audit-pointing.bc`. Its circular field has a half-angle of atan(0.005) radians. The original, hand-authored NAIF text kernel is distributed under the repository MIT license. It requires the generated CK and its published `audit-ck-clock.tsc` fixture. SHA-256 `b47d3e9340bcb7633711b961035009899783246ba0e180bece0afdb50a790dd5`.
