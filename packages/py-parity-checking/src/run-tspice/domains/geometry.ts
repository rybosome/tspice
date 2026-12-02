import type {
  SpicePlane,
  StepGeometryIlumin,
  StepGeometryIllumf,
  StepGeometryIllumg,
  StepGeometryNvp2pl,
  StepGeometryPl2nvp,
  StepGeometryPl2psv,
  StepGeometryPsv2pl,
  StepGeometryInrypl,
  StepGeometryVprjp,
  StepGeometryVprjpi,
  StepGeometryNplnpt,
  StepGeometryCgv2el,
  StepGeometryEl2cgv,
  StepGeometrySaelgv,
  StepGeometryPjelpl,
  StepGeometryInelpl,
  StepGeometryInedpl,
  StepGeometryNpelpt,
  StepGeometryNearpt,
  StepGeometryNpedln,
  StepGeometryEdlimb,
  StepGeometryEdnmpt,
  StepGeometryEdpnt,
  StepGeometrySurfnm,
  StepGeometrySurfpt,
  StepGeometryNvc2pl,
  StepGeometryGetfov,
  StepGeometryGetfvn,
  StepGeometryFovray,
  StepGeometryFovtrg,
  StepGeometryDnearp,
  StepGeometrySurfpv,
  StepGeometryTangpt,
  StepGeometryPhaseq,
  StepGeometryLspcn,
  StepGeometryTrgsep,
  StepGeometryIllum,
  StepGeometrySrfxpt,
  StepGeometrySubpt,
  StepGeometrySubsol,
  StepGeometryEdterm,
  StepGeometryOccult,
  StepGeometryPl2nvc,
  StepGeometryLatsrf,
  StepGeometrySrfnrm,
  StepGeometryLimbpt,
  StepGeometryTermpt,
  StepGeometrySincpt,
  StepGeometrySubpnt,
  StepGeometrySubslr,
  StepOutput,
  Vec3,
} from "../../case-types.js";
import type { RunTspiceContext } from "../context.js";

type GeometryStep =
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
  | StepGeometryPl2nvc;

function toVec3(values: readonly number[], label: string): Vec3 {
  if (values.length !== 3) {
    throw new Error(`${label} must be a length-3 vector`);
  }
  return [values[0]!, values[1]!, values[2]!];
}

function toPlane(values: readonly number[], label: string): SpicePlane {
  if (values.length !== 4) {
    throw new Error(`${label} must be a length-4 plane`);
  }
  return [values[0]!, values[1]!, values[2]!, values[3]!];
}

/** Execute one `geometry.*` workflow step in tspice. */
export function runGeometryStep(
  context: RunTspiceContext,
  step: GeometryStep,
): StepOutput {
  switch (step.op) {
    case "geometry.subpnt": {
      const out = context.spice.raw.subpnt(
        step.method,
        step.target,
        step.et,
        step.fixref,
        step.abcorr,
        step.observer,
      );
      return {
        op: step.op,
        value: {
          spoint: toVec3(out.spoint, "geometry.subpnt.spoint"),
          trgepc: out.trgepc,
          srfvec: toVec3(out.srfvec, "geometry.subpnt.srfvec"),
        },
      };
    }

    case "geometry.subslr": {
      const out = context.spice.raw.subslr(
        step.method,
        step.target,
        step.et,
        step.fixref,
        step.abcorr,
        step.observer,
      );
      return {
        op: step.op,
        value: {
          spoint: toVec3(out.spoint, "geometry.subslr.spoint"),
          trgepc: out.trgepc,
          srfvec: toVec3(out.srfvec, "geometry.subslr.srfvec"),
        },
      };
    }

    case "geometry.latsrf":
      return {
        op: step.op,
        value: context.spice.raw.latsrf(
          step.method,
          step.target,
          step.et,
          step.fixref,
          step.lonlat,
        ),
      };
    case "geometry.srfnrm":
      return {
        op: step.op,
        value: context.spice.raw.srfnrm(
          step.method,
          step.target,
          step.et,
          step.fixref,
          step.srfpts,
        ),
      };
    case "geometry.limbpt":
      return {
        op: step.op,
        value: context.spice.raw.limbpt(
          step.method,
          step.target,
          step.et,
          step.fixref,
          step.abcorr,
          step.corloc,
          step.observer,
          step.refvec,
          step.rolstp,
          step.ncuts,
          step.schstp,
          step.soltol,
          step.maxn,
        ),
      };
    case "geometry.termpt":
      return {
        op: step.op,
        value: context.spice.raw.termpt(
          step.method,
          step.ilusrc,
          step.target,
          step.et,
          step.fixref,
          step.abcorr,
          step.corloc,
          step.observer,
          step.refvec,
          step.rolstp,
          step.ncuts,
          step.schstp,
          step.soltol,
          step.maxn,
        ),
      };
    case "geometry.sincpt": {
      const out = context.spice.raw.sincpt(
        step.method,
        step.target,
        step.et,
        step.fixref,
        step.abcorr,
        step.observer,
        step.dref,
        step.dvec,
      );
      if (!out.found) {
        return { op: step.op, value: { found: false } };
      }
      return {
        op: step.op,
        value: {
          found: true,
          spoint: toVec3(out.spoint, "geometry.sincpt.spoint"),
          trgepc: out.trgepc,
          srfvec: toVec3(out.srfvec, "geometry.sincpt.srfvec"),
        },
      };
    }

    case "geometry.ilumin": {
      const out = context.spice.raw.ilumin(
        step.method,
        step.target,
        step.et,
        step.fixref,
        step.abcorr,
        step.observer,
        step.spoint,
      );
      return {
        op: step.op,
        value: {
          trgepc: out.trgepc,
          srfvec: toVec3(out.srfvec, "geometry.ilumin.srfvec"),
          phase: out.phase,
          incdnc: out.incdnc,
          emissn: out.emissn,
        },
      };
    }

    case "geometry.illumg": {
      const out = context.spice.raw.illumg(
        step.method,
        step.target,
        step.ilusrc,
        step.et,
        step.fixref,
        step.abcorr,
        step.observer,
        step.spoint,
      );
      return {
        op: step.op,
        value: {
          trgepc: out.trgepc,
          srfvec: toVec3(out.srfvec, "geometry.illumg.srfvec"),
          phase: out.phase,
          incdnc: out.incdnc,
          emissn: out.emissn,
        },
      };
    }

    case "geometry.illumf": {
      const out = context.spice.raw.illumf(
        step.method,
        step.target,
        step.ilusrc,
        step.et,
        step.fixref,
        step.abcorr,
        step.observer,
        step.spoint,
      );
      return {
        op: step.op,
        value: {
          trgepc: out.trgepc,
          srfvec: toVec3(out.srfvec, "geometry.illumf.srfvec"),
          phase: out.phase,
          incdnc: out.incdnc,
          emissn: out.emissn,
          visibl: out.visibl,
          lit: out.lit,
        },
      };
    }

    case "geometry.getfov":
      return {
        op: step.op,
        value: context.spice.raw.getfov(
          step.instid,
          step.room,
          step.shapelen,
          step.framelen,
        ),
      };
    case "geometry.getfvn":
      return {
        op: step.op,
        value: context.spice.raw.getfvn(
          step.inst,
          step.room,
          step.shapelen,
          step.framelen,
        ),
      };
    case "geometry.fovray":
      return {
        op: step.op,
        value: context.spice.raw.fovray(
          step.inst,
          step.raydir,
          step.rframe,
          step.abcorr,
          step.observer,
          step.et,
        ),
      };
    case "geometry.fovtrg":
      return {
        op: step.op,
        value: context.spice.raw.fovtrg(
          step.inst,
          step.target,
          step.tshape,
          step.tframe,
          step.abcorr,
          step.observer,
          step.et,
        ),
      };
    case "geometry.dnearp":
      return {
        op: step.op,
        value: context.spice.raw.dnearp(step.state, step.a, step.b, step.c),
      };
    case "geometry.surfpv":
      return {
        op: step.op,
        value: context.spice.raw.surfpv(
          step.vertex,
          step.direction,
          step.a,
          step.b,
          step.c,
        ),
      };
    case "geometry.tangpt":
      return {
        op: step.op,
        value: context.spice.raw.tangpt(
          step.method,
          step.target,
          step.et,
          step.fixref,
          step.abcorr,
          step.corloc,
          step.observer,
          step.dref,
          step.dvec,
        ),
      };
    case "geometry.phaseq":
      return {
        op: step.op,
        value: context.spice.raw.phaseq(
          step.et,
          step.target,
          step.illmn,
          step.observer,
          step.abcorr,
        ),
      };
    case "geometry.lspcn":
      return {
        op: step.op,
        value: context.spice.raw.lspcn(step.body, step.et, step.abcorr),
      };
    case "geometry.trgsep":
      return {
        op: step.op,
        value: context.spice.raw.trgsep(
          step.et,
          step.targ1,
          step.shape1,
          step.frame1,
          step.targ2,
          step.shape2,
          step.frame2,
          step.observer,
          step.abcorr,
        ),
      };
    case "geometry.illum":
      return {
        op: step.op,
        value: context.spice.raw.illum(
          step.target,
          step.et,
          step.abcorr,
          step.observer,
          step.spoint,
        ),
      };
    case "geometry.srfxpt":
      return {
        op: step.op,
        value: context.spice.raw.srfxpt(
          step.method,
          step.target,
          step.et,
          step.abcorr,
          step.observer,
          step.dref,
          step.dvec,
        ),
      };
    case "geometry.subpt":
      return {
        op: step.op,
        value: context.spice.raw.subpt(
          step.method,
          step.target,
          step.et,
          step.abcorr,
          step.observer,
        ),
      };
    case "geometry.subsol":
      return {
        op: step.op,
        value: context.spice.raw.subsol(
          step.method,
          step.target,
          step.et,
          step.abcorr,
          step.observer,
        ),
      };
    case "geometry.edterm":
      return {
        op: step.op,
        value: context.spice.raw.edterm(
          step.trmtyp,
          step.source,
          step.target,
          step.et,
          step.fixref,
          step.abcorr,
          step.observer,
          step.npts,
        ),
      };
    case "geometry.occult": {
      const out = context.spice.raw.occult(
        step.targ1,
        step.shape1,
        step.frame1,
        step.targ2,
        step.shape2,
        step.frame2,
        step.abcorr,
        step.observer,
        step.et,
      );
      return { op: step.op, value: out };
    }

    case "geometry.nvp2pl":
      return {
        op: step.op,
        value: context.spice.raw.nvp2pl(step.normal, step.point),
      };
    case "geometry.pl2nvp":
      return { op: step.op, value: context.spice.raw.pl2nvp(step.plane) };
    case "geometry.pl2psv":
      return { op: step.op, value: context.spice.raw.pl2psv(step.plane) };
    case "geometry.psv2pl":
      return {
        op: step.op,
        value: context.spice.raw.psv2pl(step.point, step.span1, step.span2),
      };
    case "geometry.inrypl":
      return {
        op: step.op,
        value: context.spice.raw.inrypl(step.vertex, step.dir, step.plane),
      };
    case "geometry.vprjp":
      return {
        op: step.op,
        value: context.spice.raw.vprjp(step.vin, step.plane),
      };
    case "geometry.vprjpi":
      return {
        op: step.op,
        value: context.spice.raw.vprjpi(step.vin, step.projpl, step.invpl),
      };
    case "geometry.nplnpt":
      return {
        op: step.op,
        value: context.spice.raw.nplnpt(step.linpt, step.lindir, step.point),
      };
    case "geometry.cgv2el":
      return {
        op: step.op,
        value: context.spice.raw.cgv2el(step.center, step.vec1, step.vec2),
      };
    case "geometry.el2cgv":
      return { op: step.op, value: context.spice.raw.el2cgv(step.ellipse) };
    case "geometry.saelgv":
      return {
        op: step.op,
        value: context.spice.raw.saelgv(step.vec1, step.vec2),
      };
    case "geometry.pjelpl":
      return {
        op: step.op,
        value: context.spice.raw.pjelpl(step.ellipse, step.plane),
      };
    case "geometry.inelpl":
      return {
        op: step.op,
        value: context.spice.raw.inelpl(step.ellipse, step.plane),
      };
    case "geometry.inedpl":
      return {
        op: step.op,
        value: context.spice.raw.inedpl(step.a, step.b, step.c, step.plane),
      };
    case "geometry.npelpt":
      return {
        op: step.op,
        value: context.spice.raw.npelpt(step.point, step.ellipse),
      };
    case "geometry.nearpt":
      return {
        op: step.op,
        value: context.spice.raw.nearpt(step.position, step.a, step.b, step.c),
      };
    case "geometry.npedln":
      return {
        op: step.op,
        value: context.spice.raw.npedln(
          step.a,
          step.b,
          step.c,
          step.linept,
          step.linedr,
        ),
      };
    case "geometry.edlimb":
      return {
        op: step.op,
        value: context.spice.raw.edlimb(step.a, step.b, step.c, step.viewpt),
      };
    case "geometry.ednmpt":
      return {
        op: step.op,
        value: context.spice.raw.ednmpt(step.a, step.b, step.c, step.normal),
      };
    case "geometry.edpnt":
      return {
        op: step.op,
        value: context.spice.raw.edpnt(step.point, step.a, step.b, step.c),
      };
    case "geometry.surfnm":
      return {
        op: step.op,
        value: context.spice.raw.surfnm(step.a, step.b, step.c, step.point),
      };
    case "geometry.surfpt":
      return {
        op: step.op,
        value: context.spice.raw.surfpt(
          step.position,
          step.direction,
          step.a,
          step.b,
          step.c,
        ),
      };
    case "geometry.nvc2pl": {
      const out = context.spice.raw.nvc2pl(step.normal, step.konst);
      return { op: step.op, value: toPlane(out, "geometry.nvc2pl") };
    }

    case "geometry.pl2nvc": {
      const out = context.spice.raw.pl2nvc(step.plane);
      return {
        op: step.op,
        value: {
          normal: toVec3(out.normal, "geometry.pl2nvc.normal"),
          konst: out.konst,
        },
      };
    }

    default: {
      const exhaustive: never = step;
      throw new Error(`Unhandled geometry step: ${JSON.stringify(exhaustive)}`);
    }
  }
}
