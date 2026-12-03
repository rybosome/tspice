import type { ParityCase } from "../case-types.js";

import cellsWindowsCardCasesRaw from "./cells-windows/card.cases.json" with { type: "json" };
import cellsWindowsAppndcCasesRaw from "./cells-windows/appndc.cases.json" with { type: "json" };
import cellsWindowsAppnddCasesRaw from "./cells-windows/appndd.cases.json" with { type: "json" };
import cellsWindowsAppndiCasesRaw from "./cells-windows/appndi.cases.json" with { type: "json" };
import cellsWindowsDiffCasesRaw from "./cells-windows/diff.cases.json" with { type: "json" };
import cellsWindowsInterCasesRaw from "./cells-windows/inter.cases.json" with { type: "json" };
import cellsWindowsSdiffCasesRaw from "./cells-windows/sdiff.cases.json" with { type: "json" };
import cellsWindowsUnionCasesRaw from "./cells-windows/union.cases.json" with { type: "json" };
import cellsWindowsSetCasesRaw from "./cells-windows/set.cases.json" with { type: "json" };
import cellsWindowsRemovcCasesRaw from "./cells-windows/removc.cases.json" with { type: "json" };
import cellsWindowsRemovdCasesRaw from "./cells-windows/removd.cases.json" with { type: "json" };
import cellsWindowsRemoviCasesRaw from "./cells-windows/removi.cases.json" with { type: "json" };
import cellsWindowsOrdcCasesRaw from "./cells-windows/ordc.cases.json" with { type: "json" };
import cellsWindowsOrddCasesRaw from "./cells-windows/ordd.cases.json" with { type: "json" };
import cellsWindowsOrdiCasesRaw from "./cells-windows/ordi.cases.json" with { type: "json" };
import cellsWindowsCopyCasesRaw from "./cells-windows/copy.cases.json" with { type: "json" };
import cellsWindowsElemcCasesRaw from "./cells-windows/elemc.cases.json" with { type: "json" };
import cellsWindowsElemdCasesRaw from "./cells-windows/elemd.cases.json" with { type: "json" };
import cellsWindowsElemiCasesRaw from "./cells-windows/elemi.cases.json" with { type: "json" };
import cellsWindowsLparssCasesRaw from "./cells-windows/lparss.cases.json" with { type: "json" };
import cellsWindowsInsrtcCasesRaw from "./cells-windows/insrtc.cases.json" with { type: "json" };
import cellsWindowsInsrtdCasesRaw from "./cells-windows/insrtd.cases.json" with { type: "json" };
import cellsWindowsInsrtiCasesRaw from "./cells-windows/insrti.cases.json" with { type: "json" };
import cellsWindowsScardCasesRaw from "./cells-windows/scard.cases.json" with { type: "json" };
import cellsWindowsSizeCasesRaw from "./cells-windows/size.cases.json" with { type: "json" };
import cellsWindowsSsizeCasesRaw from "./cells-windows/ssize.cases.json" with { type: "json" };
import cellsWindowsValidCasesRaw from "./cells-windows/valid.cases.json" with { type: "json" };
import cellsWindowsWncardCasesRaw from "./cells-windows/wncard.cases.json" with { type: "json" };
import cellsWindowsWnfetdCasesRaw from "./cells-windows/wnfetd.cases.json" with { type: "json" };
import cellsWindowsWninsdCasesRaw from "./cells-windows/wninsd.cases.json" with { type: "json" };
import cellsWindowsWncomdCasesRaw from "./cells-windows/wncomd.cases.json" with { type: "json" };
import cellsWindowsWncondCasesRaw from "./cells-windows/wncond.cases.json" with { type: "json" };
import cellsWindowsWndifdCasesRaw from "./cells-windows/wndifd.cases.json" with { type: "json" };
import cellsWindowsWnelmdCasesRaw from "./cells-windows/wnelmd.cases.json" with { type: "json" };
import cellsWindowsWnexpdCasesRaw from "./cells-windows/wnexpd.cases.json" with { type: "json" };
import cellsWindowsWnextdCasesRaw from "./cells-windows/wnextd.cases.json" with { type: "json" };
import cellsWindowsWnfildCasesRaw from "./cells-windows/wnfild.cases.json" with { type: "json" };
import cellsWindowsWnfltdCasesRaw from "./cells-windows/wnfltd.cases.json" with { type: "json" };
import cellsWindowsWnincdCasesRaw from "./cells-windows/wnincd.cases.json" with { type: "json" };
import cellsWindowsWnintdCasesRaw from "./cells-windows/wnintd.cases.json" with { type: "json" };
import cellsWindowsWnreldCasesRaw from "./cells-windows/wnreld.cases.json" with { type: "json" };
import cellsWindowsWnsumdCasesRaw from "./cells-windows/wnsumd.cases.json" with { type: "json" };
import cellsWindowsWnunidCasesRaw from "./cells-windows/wnunid.cases.json" with { type: "json" };
import cellsWindowsWnvaldCasesRaw from "./cells-windows/wnvald.cases.json" with { type: "json" };
import coordsVectorsPiCasesRaw from "./coords-vectors/pi.cases.json" with { type: "json" };
import coordsVectorsTwopiCasesRaw from "./coords-vectors/twopi.cases.json" with { type: "json" };
import coordsVectorsHalfpiCasesRaw from "./coords-vectors/halfpi.cases.json" with { type: "json" };
import coordsVectorsDprCasesRaw from "./coords-vectors/dpr.cases.json" with { type: "json" };
import coordsVectorsRpdCasesRaw from "./coords-vectors/rpd.cases.json" with { type: "json" };
import coordsVectorsClightCasesRaw from "./coords-vectors/clight.cases.json" with { type: "json" };
import coordsVectorsDpmaxCasesRaw from "./coords-vectors/dpmax.cases.json" with { type: "json" };
import coordsVectorsDpminCasesRaw from "./coords-vectors/dpmin.cases.json" with { type: "json" };
import coordsVectorsIntmaxCasesRaw from "./coords-vectors/intmax.cases.json" with { type: "json" };
import coordsVectorsIntminCasesRaw from "./coords-vectors/intmin.cases.json" with { type: "json" };
import coordsVectorsCyllatCasesRaw from "./coords-vectors/cyllat.cases.json" with { type: "json" };
import coordsVectorsCylrecCasesRaw from "./coords-vectors/cylrec.cases.json" with { type: "json" };
import coordsVectorsCylsphCasesRaw from "./coords-vectors/cylsph.cases.json" with { type: "json" };
import coordsVectorsLatcylCasesRaw from "./coords-vectors/latcyl.cases.json" with { type: "json" };
import coordsVectorsLatsphCasesRaw from "./coords-vectors/latsph.cases.json" with { type: "json" };
import coordsVectorsReccylCasesRaw from "./coords-vectors/reccyl.cases.json" with { type: "json" };
import coordsVectorsSphcylCasesRaw from "./coords-vectors/sphcyl.cases.json" with { type: "json" };
import coordsVectorsSphlatCasesRaw from "./coords-vectors/sphlat.cases.json" with { type: "json" };
import coordsVectorsVdistCasesRaw from "./coords-vectors/vdist.cases.json" with { type: "json" };
import coordsVectorsVequCasesRaw from "./coords-vectors/vequ.cases.json" with { type: "json" };
import coordsVectorsVpackCasesRaw from "./coords-vectors/vpack.cases.json" with { type: "json" };
import coordsVectorsVupackCasesRaw from "./coords-vectors/vupack.cases.json" with { type: "json" };
import coordsVectorsVzeroCasesRaw from "./coords-vectors/vzero.cases.json" with { type: "json" };
import coordsVectorsUnormCasesRaw from "./coords-vectors/unorm.cases.json" with { type: "json" };
import coordsVectorsUcrssCasesRaw from "./coords-vectors/ucrss.cases.json" with { type: "json" };
import coordsVectorsVsepCasesRaw from "./coords-vectors/vsep.cases.json" with { type: "json" };
import coordsVectorsVlcomCasesRaw from "./coords-vectors/vlcom.cases.json" with { type: "json" };
import coordsVectorsVlcom3CasesRaw from "./coords-vectors/vlcom3.cases.json" with { type: "json" };
import coordsVectorsVperpCasesRaw from "./coords-vectors/vperp.cases.json" with { type: "json" };
import coordsVectorsVprojCasesRaw from "./coords-vectors/vproj.cases.json" with { type: "json" };
import coordsVectorsVrelCasesRaw from "./coords-vectors/vrel.cases.json" with { type: "json" };
import coordsVectorsVrotvCasesRaw from "./coords-vectors/vrotv.cases.json" with { type: "json" };
import coordsVectorsRotvecCasesRaw from "./coords-vectors/rotvec.cases.json" with { type: "json" };
import coordsVectorsVtmvCasesRaw from "./coords-vectors/vtmv.cases.json" with { type: "json" };
import coordsVectorsAzlrecCasesRaw from "./coords-vectors/azlrec.cases.json" with { type: "json" };
import coordsVectorsRecazlCasesRaw from "./coords-vectors/recazl.cases.json" with { type: "json" };
import coordsVectorsPgrrecCasesRaw from "./coords-vectors/pgrrec.cases.json" with { type: "json" };
import coordsVectorsRecpgrCasesRaw from "./coords-vectors/recpgr.cases.json" with { type: "json" };
import coordsVectorsRadrecCasesRaw from "./coords-vectors/radrec.cases.json" with { type: "json" };
import coordsVectorsRecradCasesRaw from "./coords-vectors/recrad.cases.json" with { type: "json" };
import coordsVectorsSrfrecCasesRaw from "./coords-vectors/srfrec.cases.json" with { type: "json" };
import coordsVectorsBrcktdCasesRaw from "./coords-vectors/brcktd.cases.json" with { type: "json" };
import coordsVectorsBrcktiCasesRaw from "./coords-vectors/brckti.cases.json" with { type: "json" };
import coordsVectorsConvrtCasesRaw from "./coords-vectors/convrt.cases.json" with { type: "json" };
import coordsVectorsSumadCasesRaw from "./coords-vectors/sumad.cases.json" with { type: "json" };
import coordsVectorsSumaiCasesRaw from "./coords-vectors/sumai.cases.json" with { type: "json" };
import coordsVectorsMaxdCasesRaw from "./coords-vectors/maxd.cases.json" with { type: "json" };
import coordsVectorsMaxiCasesRaw from "./coords-vectors/maxi.cases.json" with { type: "json" };
import coordsVectorsMindCasesRaw from "./coords-vectors/mind.cases.json" with { type: "json" };
import coordsVectorsMiniCasesRaw from "./coords-vectors/mini.cases.json" with { type: "json" };
import coordsVectorsDucrssCasesRaw from "./coords-vectors/ducrss.cases.json" with { type: "json" };
import coordsVectorsDvcrssCasesRaw from "./coords-vectors/dvcrss.cases.json" with { type: "json" };
import coordsVectorsDvdotCasesRaw from "./coords-vectors/dvdot.cases.json" with { type: "json" };
import coordsVectorsDvhatCasesRaw from "./coords-vectors/dvhat.cases.json" with { type: "json" };
import coordsVectorsDvnormCasesRaw from "./coords-vectors/dvnorm.cases.json" with { type: "json" };
import coordsVectorsDvsepCasesRaw from "./coords-vectors/dvsep.cases.json" with { type: "json" };
import coordsVectorsChbderCasesRaw from "./coords-vectors/chbder.cases.json" with { type: "json" };
import coordsVectorsChbigrCasesRaw from "./coords-vectors/chbigr.cases.json" with { type: "json" };
import coordsVectorsChbintCasesRaw from "./coords-vectors/chbint.cases.json" with { type: "json" };
import coordsVectorsChbvalCasesRaw from "./coords-vectors/chbval.cases.json" with { type: "json" };
import coordsVectorsPolydsCasesRaw from "./coords-vectors/polyds.cases.json" with { type: "json" };
import coordsVectorsRquadCasesRaw from "./coords-vectors/rquad.cases.json" with { type: "json" };
import coordsVectorsHrmespCasesRaw from "./coords-vectors/hrmesp.cases.json" with { type: "json" };
import coordsVectorsHrmintCasesRaw from "./coords-vectors/hrmint.cases.json" with { type: "json" };
import coordsVectorsLgrespCasesRaw from "./coords-vectors/lgresp.cases.json" with { type: "json" };
import coordsVectorsLgrindCasesRaw from "./coords-vectors/lgrind.cases.json" with { type: "json" };
import coordsVectorsLgrintCasesRaw from "./coords-vectors/lgrint.cases.json" with { type: "json" };
import coordsVectorsQderivCasesRaw from "./coords-vectors/qderiv.cases.json" with { type: "json" };
import coordsVectorsClearcCasesRaw from "./coords-vectors/clearc.cases.json" with { type: "json" };
import coordsVectorsCleardCasesRaw from "./coords-vectors/cleard.cases.json" with { type: "json" };
import coordsVectorsCleariCasesRaw from "./coords-vectors/cleari.cases.json" with { type: "json" };
import coordsVectorsFilldCasesRaw from "./coords-vectors/filld.cases.json" with { type: "json" };
import coordsVectorsFilliCasesRaw from "./coords-vectors/filli.cases.json" with { type: "json" };
import coordsVectorsMovedCasesRaw from "./coords-vectors/moved.cases.json" with { type: "json" };
import coordsVectorsEul2mCasesRaw from "./coords-vectors/eul2m.cases.json" with { type: "json" };
import coordsVectorsM2eulCasesRaw from "./coords-vectors/m2eul.cases.json" with { type: "json" };
import coordsVectorsM2qCasesRaw from "./coords-vectors/m2q.cases.json" with { type: "json" };
import coordsVectorsQ2mCasesRaw from "./coords-vectors/q2m.cases.json" with { type: "json" };
import coordsVectorsQxqCasesRaw from "./coords-vectors/qxq.cases.json" with { type: "json" };
import coordsVectorsQdq2avCasesRaw from "./coords-vectors/qdq2av.cases.json" with { type: "json" };
import coordsVectorsRaxisaCasesRaw from "./coords-vectors/raxisa.cases.json" with { type: "json" };
import coordsVectorsDetCasesRaw from "./coords-vectors/det.cases.json" with { type: "json" };
import coordsVectorsDiags2CasesRaw from "./coords-vectors/diags2.cases.json" with { type: "json" };
import coordsVectorsIdentCasesRaw from "./coords-vectors/ident.cases.json" with { type: "json" };
import coordsVectorsInvertCasesRaw from "./coords-vectors/invert.cases.json" with { type: "json" };
import coordsVectorsInvortCasesRaw from "./coords-vectors/invort.cases.json" with { type: "json" };
import coordsVectorsIsrotCasesRaw from "./coords-vectors/isrot.cases.json" with { type: "json" };
import coordsVectorsMequCasesRaw from "./coords-vectors/mequ.cases.json" with { type: "json" };
import coordsVectorsMtxmCasesRaw from "./coords-vectors/mtxm.cases.json" with { type: "json" };
import coordsVectorsMxmtCasesRaw from "./coords-vectors/mxmt.cases.json" with { type: "json" };
import coordsVectorsTraceCasesRaw from "./coords-vectors/trace.cases.json" with { type: "json" };
import coordsVectorsXposeCasesRaw from "./coords-vectors/xpose.cases.json" with { type: "json" };
import coordsVectorsMequgCasesRaw from "./coords-vectors/mequg.cases.json" with { type: "json" };
import coordsVectorsMtxmgCasesRaw from "./coords-vectors/mtxmg.cases.json" with { type: "json" };
import coordsVectorsMtxvgCasesRaw from "./coords-vectors/mtxvg.cases.json" with { type: "json" };
import coordsVectorsMxmgCasesRaw from "./coords-vectors/mxmg.cases.json" with { type: "json" };
import coordsVectorsMxmtgCasesRaw from "./coords-vectors/mxmtg.cases.json" with { type: "json" };
import coordsVectorsMxvgCasesRaw from "./coords-vectors/mxvg.cases.json" with { type: "json" };
import coordsVectorsVtmvgCasesRaw from "./coords-vectors/vtmvg.cases.json" with { type: "json" };
import coordsVectorsXposegCasesRaw from "./coords-vectors/xposeg.cases.json" with { type: "json" };
import coordsVectorsVaddgCasesRaw from "./coords-vectors/vaddg.cases.json" with { type: "json" };
import coordsVectorsVdistgCasesRaw from "./coords-vectors/vdistg.cases.json" with { type: "json" };
import coordsVectorsVdotgCasesRaw from "./coords-vectors/vdotg.cases.json" with { type: "json" };
import coordsVectorsVequgCasesRaw from "./coords-vectors/vequg.cases.json" with { type: "json" };
import coordsVectorsVhatgCasesRaw from "./coords-vectors/vhatg.cases.json" with { type: "json" };
import coordsVectorsVlcomgCasesRaw from "./coords-vectors/vlcomg.cases.json" with { type: "json" };
import coordsVectorsVminugCasesRaw from "./coords-vectors/vminug.cases.json" with { type: "json" };
import coordsVectorsVnormgCasesRaw from "./coords-vectors/vnormg.cases.json" with { type: "json" };
import coordsVectorsVprojgCasesRaw from "./coords-vectors/vprojg.cases.json" with { type: "json" };
import coordsVectorsVrelgCasesRaw from "./coords-vectors/vrelg.cases.json" with { type: "json" };
import coordsVectorsVsclgCasesRaw from "./coords-vectors/vsclg.cases.json" with { type: "json" };
import coordsVectorsVsepgCasesRaw from "./coords-vectors/vsepg.cases.json" with { type: "json" };
import coordsVectorsVsubgCasesRaw from "./coords-vectors/vsubg.cases.json" with { type: "json" };
import coordsVectorsVzerogCasesRaw from "./coords-vectors/vzerog.cases.json" with { type: "json" };
import coordsVectorsUnormgCasesRaw from "./coords-vectors/unormg.cases.json" with { type: "json" };
import coordsVectorsDazldrCasesRaw from "./coords-vectors/dazldr.cases.json" with { type: "json" };
import coordsVectorsDcyldrCasesRaw from "./coords-vectors/dcyldr.cases.json" with { type: "json" };
import coordsVectorsDgeodrCasesRaw from "./coords-vectors/dgeodr.cases.json" with { type: "json" };
import coordsVectorsDlatdrCasesRaw from "./coords-vectors/dlatdr.cases.json" with { type: "json" };
import coordsVectorsDpgrdrCasesRaw from "./coords-vectors/dpgrdr.cases.json" with { type: "json" };
import coordsVectorsDrdazlCasesRaw from "./coords-vectors/drdazl.cases.json" with { type: "json" };
import coordsVectorsDrdcylCasesRaw from "./coords-vectors/drdcyl.cases.json" with { type: "json" };
import coordsVectorsDrdgeoCasesRaw from "./coords-vectors/drdgeo.cases.json" with { type: "json" };
import coordsVectorsDrdlatCasesRaw from "./coords-vectors/drdlat.cases.json" with { type: "json" };
import coordsVectorsDrdpgrCasesRaw from "./coords-vectors/drdpgr.cases.json" with { type: "json" };
import coordsVectorsDrdsphCasesRaw from "./coords-vectors/drdsph.cases.json" with { type: "json" };
import coordsVectorsDsphdrCasesRaw from "./coords-vectors/dsphdr.cases.json" with { type: "json" };
import coordsVectorsBschocCasesRaw from "./coords-vectors/bschoc.cases.json" with { type: "json" };
import coordsVectorsBschoiCasesRaw from "./coords-vectors/bschoi.cases.json" with { type: "json" };
import coordsVectorsBsrchcCasesRaw from "./coords-vectors/bsrchc.cases.json" with { type: "json" };
import coordsVectorsBsrchdCasesRaw from "./coords-vectors/bsrchd.cases.json" with { type: "json" };
import coordsVectorsBsrchiCasesRaw from "./coords-vectors/bsrchi.cases.json" with { type: "json" };
import coordsVectorsIsrchcCasesRaw from "./coords-vectors/isrchc.cases.json" with { type: "json" };
import coordsVectorsIsrchdCasesRaw from "./coords-vectors/isrchd.cases.json" with { type: "json" };
import coordsVectorsIsrchiCasesRaw from "./coords-vectors/isrchi.cases.json" with { type: "json" };
import coordsVectorsIsordvCasesRaw from "./coords-vectors/isordv.cases.json" with { type: "json" };
import coordsVectorsOrdercCasesRaw from "./coords-vectors/orderc.cases.json" with { type: "json" };
import coordsVectorsOrderdCasesRaw from "./coords-vectors/orderd.cases.json" with { type: "json" };
import coordsVectorsOrderiCasesRaw from "./coords-vectors/orderi.cases.json" with { type: "json" };
import coordsVectorsReordcCasesRaw from "./coords-vectors/reordc.cases.json" with { type: "json" };
import coordsVectorsReorddCasesRaw from "./coords-vectors/reordd.cases.json" with { type: "json" };
import coordsVectorsReordiCasesRaw from "./coords-vectors/reordi.cases.json" with { type: "json" };
import coordsVectorsReordlCasesRaw from "./coords-vectors/reordl.cases.json" with { type: "json" };
import coordsVectorsShellcCasesRaw from "./coords-vectors/shellc.cases.json" with { type: "json" };
import coordsVectorsShelldCasesRaw from "./coords-vectors/shelld.cases.json" with { type: "json" };
import coordsVectorsShelliCasesRaw from "./coords-vectors/shelli.cases.json" with { type: "json" };
import coordsVectorsLstlecCasesRaw from "./coords-vectors/lstlec.cases.json" with { type: "json" };
import coordsVectorsLstledCasesRaw from "./coords-vectors/lstled.cases.json" with { type: "json" };
import coordsVectorsLstleiCasesRaw from "./coords-vectors/lstlei.cases.json" with { type: "json" };
import coordsVectorsLstltcCasesRaw from "./coords-vectors/lstltc.cases.json" with { type: "json" };
import coordsVectorsLstltdCasesRaw from "./coords-vectors/lstltd.cases.json" with { type: "json" };
import coordsVectorsLstltiCasesRaw from "./coords-vectors/lstlti.cases.json" with { type: "json" };
import coordsVectorsAxisarCasesRaw from "./coords-vectors/axisar.cases.json" with { type: "json" };
import coordsVectorsGeorecCasesRaw from "./coords-vectors/georec.cases.json" with { type: "json" };
import coordsVectorsLatrecCasesRaw from "./coords-vectors/latrec.cases.json" with { type: "json" };
import coordsVectorsMtxvCasesRaw from "./coords-vectors/mtxv.cases.json" with { type: "json" };
import coordsVectorsMxmCasesRaw from "./coords-vectors/mxm.cases.json" with { type: "json" };
import coordsVectorsMxvCasesRaw from "./coords-vectors/mxv.cases.json" with { type: "json" };
import stringDp2hxCases from "./strings/dp2hx.cases.json" with { type: "json" };
import stringHx2dpCases from "./strings/hx2dp.cases.json" with { type: "json" };
import stringPrsdpCases from "./strings/prsdp.cases.json" with { type: "json" };
import stringPrsintCases from "./strings/prsint.cases.json" with { type: "json" };
import stringRepmcCases from "./strings/repmc.cases.json" with { type: "json" };
import stringRepmctCases from "./strings/repmct.cases.json" with { type: "json" };
import stringRepmdCases from "./strings/repmd.cases.json" with { type: "json" };
import stringRepmfCases from "./strings/repmf.cases.json" with { type: "json" };
import stringRepmiCases from "./strings/repmi.cases.json" with { type: "json" };
import stringRepmlCases from "./strings/repml.cases.json" with { type: "json" };
import stringRepmotCases from "./strings/repmot.cases.json" with { type: "json" };
import stringNextwdCases from "./strings/nextwd.cases.json" with { type: "json" };
import stringNthwdCases from "./strings/nthwd.cases.json" with { type: "json" };
import stringLparseCases from "./strings/lparse.cases.json" with { type: "json" };
import stringLparsmCases from "./strings/lparsm.cases.json" with { type: "json" };
import stringLx4decCases from "./strings/lx4dec.cases.json" with { type: "json" };
import stringLx4numCases from "./strings/lx4num.cases.json" with { type: "json" };
import stringLx4sgnCases from "./strings/lx4sgn.cases.json" with { type: "json" };
import stringLx4unsCases from "./strings/lx4uns.cases.json" with { type: "json" };
import stringLxqstrCases from "./strings/lxqstr.cases.json" with { type: "json" };
import stringCmprssCases from "./strings/cmprss.cases.json" with { type: "json" };
import stringEqstrCases from "./strings/eqstr.cases.json" with { type: "json" };
import stringIswhspCases from "./strings/iswhsp.cases.json" with { type: "json" };
import stringLastnbCases from "./strings/lastnb.cases.json" with { type: "json" };
import stringLcaseCases from "./strings/lcase.cases.json" with { type: "json" };
import stringUcaseCases from "./strings/ucase.cases.json" with { type: "json" };
import stringMatchiCases from "./strings/matchi.cases.json" with { type: "json" };
import stringCposCases from "./strings/cpos.cases.json" with { type: "json" };
import stringCposrCases from "./strings/cposr.cases.json" with { type: "json" };
import stringNcposCases from "./strings/ncpos.cases.json" with { type: "json" };
import stringNcposrCases from "./strings/ncposr.cases.json" with { type: "json" };
import stringPosCases from "./strings/pos.cases.json" with { type: "json" };
import stringPosrCases from "./strings/posr.cases.json" with { type: "json" };
import stringEsrchcCases from "./strings/esrchc.cases.json" with { type: "json" };
import stringMatchwCases from "./strings/matchw.cases.json" with { type: "json" };
import coordsVectorsReclatCasesRaw from "./coords-vectors/reclat.cases.json" with { type: "json" };
import coordsVectorsRecgeoCasesRaw from "./coords-vectors/recgeo.cases.json" with { type: "json" };
import coordsVectorsRecsphCasesRaw from "./coords-vectors/recsph.cases.json" with { type: "json" };
import coordsVectorsRotateCasesRaw from "./coords-vectors/rotate.cases.json" with { type: "json" };
import coordsVectorsRotmatCasesRaw from "./coords-vectors/rotmat.cases.json" with { type: "json" };
import coordsVectorsSphrecCasesRaw from "./coords-vectors/sphrec.cases.json" with { type: "json" };
import coordsVectorsVaddCasesRaw from "./coords-vectors/vadd.cases.json" with { type: "json" };
import coordsVectorsVcrssCasesRaw from "./coords-vectors/vcrss.cases.json" with { type: "json" };
import coordsVectorsVdotCasesRaw from "./coords-vectors/vdot.cases.json" with { type: "json" };
import coordsVectorsVhatCasesRaw from "./coords-vectors/vhat.cases.json" with { type: "json" };
import coordsVectorsVminusCasesRaw from "./coords-vectors/vminus.cases.json" with { type: "json" };
import coordsVectorsVnormCasesRaw from "./coords-vectors/vnorm.cases.json" with { type: "json" };
import coordsVectorsVsclCasesRaw from "./coords-vectors/vscl.cases.json" with { type: "json" };
import coordsVectorsVsubCasesRaw from "./coords-vectors/vsub.cases.json" with { type: "json" };
import dskDskb02CasesRaw from "./dsk/dskb02.cases.json" with { type: "json" };
import dskPltarCasesRaw from "./dsk/pltar.cases.json" with { type: "json" };
import dskPltexpCasesRaw from "./dsk/pltexp.cases.json" with { type: "json" };
import dskPltnpCasesRaw from "./dsk/pltnp.cases.json" with { type: "json" };
import dskPltnrmCasesRaw from "./dsk/pltnrm.cases.json" with { type: "json" };
import dskPltvolCasesRaw from "./dsk/pltvol.cases.json" with { type: "json" };
import dskDskrb2CasesRaw from "./dsk/dskrb2.cases.json" with { type: "json" };
import dskDskd02CasesRaw from "./dsk/dskd02.cases.json" with { type: "json" };
import dskDski02CasesRaw from "./dsk/dski02.cases.json" with { type: "json" };
import dskIllumPl02 from "./dsk/illum_pl02.cases.json" with { type: "json" };
import dskIllumPlidPl02 from "./dsk/illum_plid_pl02.cases.json" with { type: "json" };
import dskLimbPl02 from "./dsk/limb_pl02.cases.json" with { type: "json" };
import dskLlgridPl02 from "./dsk/llgrid_pl02.cases.json" with { type: "json" };
import dskSubptPl02 from "./dsk/subpt_pl02.cases.json" with { type: "json" };
import dskSubsolPl02 from "./dsk/subsol_pl02.cases.json" with { type: "json" };
import dskTermPl02 from "./dsk/term_pl02.cases.json" with { type: "json" };
import dskDskx02CasesRaw from "./dsk/dskx02.cases.json" with { type: "json" };
import dskDskxsiCasesRaw from "./dsk/dskxsi.cases.json" with { type: "json" };
import dskDskxvCasesRaw from "./dsk/dskxv.cases.json" with { type: "json" };
import dskDskgtlCasesRaw from "./dsk/dskgtl.cases.json" with { type: "json" };
import dskDskstlCasesRaw from "./dsk/dskstl.cases.json" with { type: "json" };
import dskDskn02CasesRaw from "./dsk/dskn02.cases.json" with { type: "json" };
import dskDskp02CasesRaw from "./dsk/dskp02.cases.json" with { type: "json" };
import dskDskv02CasesRaw from "./dsk/dskv02.cases.json" with { type: "json" };
import dskDskz02CasesRaw from "./dsk/dskz02.cases.json" with { type: "json" };
import dskDskclsCasesRaw from "./dsk/dskcls.cases.json" with { type: "json" };
import dskDskgdCasesRaw from "./dsk/dskgd.cases.json" with { type: "json" };
import dskDskobjCasesRaw from "./dsk/dskobj.cases.json" with { type: "json" };
import dskDsksrfCasesRaw from "./dsk/dsksrf.cases.json" with { type: "json" };
import ekEkaclcCasesRaw from "./ek/ekaclc.cases.json" with { type: "json" };
import ekEkacldCasesRaw from "./ek/ekacld.cases.json" with { type: "json" };
import ekEkacliCasesRaw from "./ek/ekacli.cases.json" with { type: "json" };
import ekEkclsCasesRaw from "./ek/ekcls.cases.json" with { type: "json" };
import ekEkgcCasesRaw from "./ek/ekgc.cases.json" with { type: "json" };
import ekEkgdCasesRaw from "./ek/ekgd.cases.json" with { type: "json" };
import ekEkffldCasesRaw from "./ek/ekffld.cases.json" with { type: "json" };
import ekEkfindCasesRaw from "./ek/ekfind.cases.json" with { type: "json" };
import ekEkgiCasesRaw from "./ek/ekgi.cases.json" with { type: "json" };
import ekEkifldCasesRaw from "./ek/ekifld.cases.json" with { type: "json" };
import ekEknsegCasesRaw from "./ek/eknseg.cases.json" with { type: "json" };
import ekEkntabCasesRaw from "./ek/ekntab.cases.json" with { type: "json" };
import ekEkopsCasesRaw from "./ek/ekops.cases.json" with { type: "json" };
import ekEkbsegCasesRaw from "./ek/ekbseg.cases.json" with { type: "json" };
import ekEkapprCasesRaw from "./ek/ekappr.cases.json" with { type: "json" };
import ekEkinsrCasesRaw from "./ek/ekinsr.cases.json" with { type: "json" };
import ekEkdelrCasesRaw from "./ek/ekdelr.cases.json" with { type: "json" };
import ekEkacecCasesRaw from "./ek/ekacec.cases.json" with { type: "json" };
import ekEkacedCasesRaw from "./ek/ekaced.cases.json" with { type: "json" };
import ekEkaceiCasesRaw from "./ek/ekacei.cases.json" with { type: "json" };
import ekEkrcecCasesRaw from "./ek/ekrcec.cases.json" with { type: "json" };
import ekEkrcedCasesRaw from "./ek/ekrced.cases.json" with { type: "json" };
import ekEkrceiCasesRaw from "./ek/ekrcei.cases.json" with { type: "json" };
import ekEkucecCasesRaw from "./ek/ekucec.cases.json" with { type: "json" };
import ekEkucedCasesRaw from "./ek/ekuced.cases.json" with { type: "json" };
import ekEkuceiCasesRaw from "./ek/ekucei.cases.json" with { type: "json" };
import ekEkccntCasesRaw from "./ek/ekccnt.cases.json" with { type: "json" };
import ekEkciiCasesRaw from "./ek/ekcii.cases.json" with { type: "json" };
import ekEklefCasesRaw from "./ek/eklef.cases.json" with { type: "json" };
import ekEkneltCasesRaw from "./ek/eknelt.cases.json" with { type: "json" };
import ekEkpselCasesRaw from "./ek/ekpsel.cases.json" with { type: "json" };
import ekEkssumCasesRaw from "./ek/ekssum.cases.json" with { type: "json" };
import ekEkuefCasesRaw from "./ek/ekuef.cases.json" with { type: "json" };
import ekEkopnCasesRaw from "./ek/ekopn.cases.json" with { type: "json" };
import ekEkoprCasesRaw from "./ek/ekopr.cases.json" with { type: "json" };
import ekEkopwCasesRaw from "./ek/ekopw.cases.json" with { type: "json" };
import ekEktnamCasesRaw from "./ek/ektnam.cases.json" with { type: "json" };
import ephemerisSpkclsCasesRaw from "./ephemeris/spkcls.cases.json" with { type: "json" };
import ephemerisSpkcovCasesRaw from "./ephemeris/spkcov.cases.json" with { type: "json" };
import ephemerisSpkezCasesRaw from "./ephemeris/spkez.cases.json" with { type: "json" };
import ephemerisSpkezpCasesRaw from "./ephemeris/spkezp.cases.json" with { type: "json" };
import ephemerisSpkezrCasesRaw from "./ephemeris/spkezr.cases.json" with { type: "json" };
import ephemerisConicsCasesRaw from "./ephemeris/conics.cases.json" with { type: "json" };
import ephemerisEqncpvCasesRaw from "./ephemeris/eqncpv.cases.json" with { type: "json" };
import ephemerisOsceltCasesRaw from "./ephemeris/oscelt.cases.json" with { type: "json" };
import ephemerisOscltxCasesRaw from "./ephemeris/oscltx.cases.json" with { type: "json" };
import ephemerisProp2bCasesRaw from "./ephemeris/prop2b.cases.json" with { type: "json" };
import ephemerisGetelmCasesRaw from "./ephemeris/getelm.cases.json" with { type: "json" };
import ephemerisEvsgp4CasesRaw from "./ephemeris/evsgp4.cases.json" with { type: "json" };
import ephemerisSpkcpoCasesRaw from "./ephemeris/spkcpo.cases.json" with { type: "json" };
import ephemerisSpkcptCasesRaw from "./ephemeris/spkcpt.cases.json" with { type: "json" };
import ephemerisSpkcvoCasesRaw from "./ephemeris/spkcvo.cases.json" with { type: "json" };
import ephemerisSpkcvtCasesRaw from "./ephemeris/spkcvt.cases.json" with { type: "json" };
import ephemerisAzlcpoCasesRaw from "./ephemeris/azlcpo.cases.json" with { type: "json" };
import ephemerisSpkacsCasesRaw from "./ephemeris/spkacs.cases.json" with { type: "json" };
import ephemerisSpkapoCasesRaw from "./ephemeris/spkapo.cases.json" with { type: "json" };
import ephemerisSpkappCasesRaw from "./ephemeris/spkapp.cases.json" with { type: "json" };
import ephemerisSpkapsCasesRaw from "./ephemeris/spkaps.cases.json" with { type: "json" };
import ephemerisSpkltcCasesRaw from "./ephemeris/spkltc.cases.json" with { type: "json" };
import ephemerisStelabCasesRaw from "./ephemeris/stelab.cases.json" with { type: "json" };
import ephemerisStlabxCasesRaw from "./ephemeris/stlabx.cases.json" with { type: "json" };
import ephemerisLtimeCasesRaw from "./ephemeris/ltime.cases.json" with { type: "json" };
import ephemerisSpkgeoCasesRaw from "./ephemeris/spkgeo.cases.json" with { type: "json" };
import ephemerisSpkgpsCasesRaw from "./ephemeris/spkgps.cases.json" with { type: "json" };
import ephemerisSpkobjCasesRaw from "./ephemeris/spkobj.cases.json" with { type: "json" };
import ephemerisSpkopaCasesRaw from "./ephemeris/spkopa.cases.json" with { type: "json" };
import ephemerisSpklefCasesRaw from "./ephemeris/spklef.cases.json" with { type: "json" };
import ephemerisSpkuefCasesRaw from "./ephemeris/spkuef.cases.json" with { type: "json" };
import ephemerisSpkpvnCasesRaw from "./ephemeris/spkpvn.cases.json" with { type: "json" };
import ephemerisSpksubCasesRaw from "./ephemeris/spksub.cases.json" with { type: "json" };
import ephemerisSpkopnCasesRaw from "./ephemeris/spkopn.cases.json" with { type: "json" };
import ephemerisSpkpdsCasesRaw from "./ephemeris/spkpds.cases.json" with { type: "json" };
import ephemerisSpkposCasesRaw from "./ephemeris/spkpos.cases.json" with { type: "json" };
import ephemerisSpksfsCasesRaw from "./ephemeris/spksfs.cases.json" with { type: "json" };
import ephemerisSpkssbCasesRaw from "./ephemeris/spkssb.cases.json" with { type: "json" };
import ephemerisSpkudsCasesRaw from "./ephemeris/spkuds.cases.json" with { type: "json" };
import ephemerisSpkw02CasesRaw from "./ephemeris/spkw02.cases.json" with { type: "json" };
import ephemerisSpkw03CasesRaw from "./ephemeris/spkw03.cases.json" with { type: "json" };
import ephemerisSpkw20CasesRaw from "./ephemeris/spkw20.cases.json" with { type: "json" };
import ephemerisSpkw09CasesRaw from "./ephemeris/spkw09.cases.json" with { type: "json" };
import ephemerisSpkw12CasesRaw from "./ephemeris/spkw12.cases.json" with { type: "json" };
import ephemerisSpkw13CasesRaw from "./ephemeris/spkw13.cases.json" with { type: "json" };
import ephemerisSpkw18CasesRaw from "./ephemeris/spkw18.cases.json" with { type: "json" };
import ephemerisSpkw05CasesRaw from "./ephemeris/spkw05.cases.json" with { type: "json" };
import ephemerisSpkw10CasesRaw from "./ephemeris/spkw10.cases.json" with { type: "json" };
import ephemerisSpkw15CasesRaw from "./ephemeris/spkw15.cases.json" with { type: "json" };
import ephemerisSpkw17CasesRaw from "./ephemeris/spkw17.cases.json" with { type: "json" };
import ephemerisSpk14bCasesRaw from "./ephemeris/spk14b.cases.json" with { type: "json" };
import ephemerisSpk14aCasesRaw from "./ephemeris/spk14a.cases.json" with { type: "json" };
import ephemerisSpk14eCasesRaw from "./ephemeris/spk14e.cases.json" with { type: "json" };
import ephemerisSpkw08CasesRaw from "./ephemeris/spkw08.cases.json" with { type: "json" };
import { errorCases } from "./error/index.js";
import { framesCases } from "./frames/index.js";
import configured_gfevnt from "./geometry-gf/gfevnt.cases.json" with { type: "json" };
import configured_gffove from "./geometry-gf/gffove.cases.json" with { type: "json" };
import configured_gfocce from "./geometry-gf/gfocce.cases.json" with { type: "json" };
import userUdf from "./geometry-gf/udf.cases.json" with { type: "json" };
import userUddc from "./geometry-gf/uddc.cases.json" with { type: "json" };
import userUddf from "./geometry-gf/uddf.cases.json" with { type: "json" };
import userGfudb from "./geometry-gf/gfudb.cases.json" with { type: "json" };
import userGfuds from "./geometry-gf/gfuds.cases.json" with { type: "json" };
import geometryGfGfdistCasesRaw from "./geometry-gf/gfdist.cases.json" with { type: "json" };
import geometryGfGfrefnCasesRaw from "./geometry-gf/gfrefn.cases.json" with { type: "json" };
import geometryGfGfbailCasesRaw from "./geometry-gf/gfbail.cases.json" with { type: "json" };
import geometryGfGfclrhCasesRaw from "./geometry-gf/gfclrh.cases.json" with { type: "json" };
import geometryGfGfinthCasesRaw from "./geometry-gf/gfinth.cases.json" with { type: "json" };
import geometryGfGfrepuCasesRaw from "./geometry-gf/gfrepu.cases.json" with { type: "json" };
import geometryGfGfrepfCasesRaw from "./geometry-gf/gfrepf.cases.json" with { type: "json" };
import geometryGfGfrepiCasesRaw from "./geometry-gf/gfrepi.cases.json" with { type: "json" };
import geometryGfGfocltCasesRaw from "./geometry-gf/gfoclt.cases.json" with { type: "json" };
import geometryGfGfrfovCasesRaw from "./geometry-gf/gfrfov.cases.json" with { type: "json" };
import geometryGfGftfovCasesRaw from "./geometry-gf/gftfov.cases.json" with { type: "json" };
import geometryGfGfpaCasesRaw from "./geometry-gf/gfpa.cases.json" with { type: "json" };
import geometryGfGfposcCasesRaw from "./geometry-gf/gfposc.cases.json" with { type: "json" };
import geometryGfGfrrCasesRaw from "./geometry-gf/gfrr.cases.json" with { type: "json" };
import geometryGfGfsntcCasesRaw from "./geometry-gf/gfsntc.cases.json" with { type: "json" };
import geometryGfGfsubcCasesRaw from "./geometry-gf/gfsubc.cases.json" with { type: "json" };
import geometryGfGfilumCasesRaw from "./geometry-gf/gfilum.cases.json" with { type: "json" };
import geometryGfGfsepCasesRaw from "./geometry-gf/gfsep.cases.json" with { type: "json" };
import geometryGfGfsstpCasesRaw from "./geometry-gf/gfsstp.cases.json" with { type: "json" };
import geometryGfGfstepCasesRaw from "./geometry-gf/gfstep.cases.json" with { type: "json" };
import geometryGfGfstolCasesRaw from "./geometry-gf/gfstol.cases.json" with { type: "json" };
import fileIoDafbfsCasesRaw from "./file-io/dafbfs.cases.json" with { type: "json" };
import fileIoDafclsCasesRaw from "./file-io/dafcls.cases.json" with { type: "json" };
import fileIoDaffnaCasesRaw from "./file-io/daffna.cases.json" with { type: "json" };
import fileIoDafbbsCasesRaw from "./file-io/dafbbs.cases.json" with { type: "json" };
import fileIoDafcsCasesRaw from "./file-io/dafcs.cases.json" with { type: "json" };
import fileIoDaffpaCasesRaw from "./file-io/daffpa.cases.json" with { type: "json" };
import fileIoDafghCasesRaw from "./file-io/dafgh.cases.json" with { type: "json" };
import fileIoDafgnCasesRaw from "./file-io/dafgn.cases.json" with { type: "json" };
import fileIoDafgsCasesRaw from "./file-io/dafgs.cases.json" with { type: "json" };
import fileIoDafhsfCasesRaw from "./file-io/dafhsf.cases.json" with { type: "json" };
import fileIoDafopwCasesRaw from "./file-io/dafopw.cases.json" with { type: "json" };
import fileIoDafacCasesRaw from "./file-io/dafac.cases.json" with { type: "json" };
import fileIoDafdcCasesRaw from "./file-io/dafdc.cases.json" with { type: "json" };
import fileIoDafecCasesRaw from "./file-io/dafec.cases.json" with { type: "json" };
import fileIoDafrsCasesRaw from "./file-io/dafrs.cases.json" with { type: "json" };
import fileIoDafpsCasesRaw from "./file-io/dafps.cases.json" with { type: "json" };
import fileIoDafusCasesRaw from "./file-io/dafus.cases.json" with { type: "json" };
import fileIoDafgsrCasesRaw from "./file-io/dafgsr.cases.json" with { type: "json" };
import fileIoDafrfrCasesRaw from "./file-io/dafrfr.cases.json" with { type: "json" };
import fileIoDafrdaCasesRaw from "./file-io/dafrda.cases.json" with { type: "json" };
import fileIoDafgdaCasesRaw from "./file-io/dafgda.cases.json" with { type: "json" };
import fileIoDafoprCasesRaw from "./file-io/dafopr.cases.json" with { type: "json" };
import fileIoDasacCasesRaw from "./file-io/dasac.cases.json" with { type: "json" };
import fileIoDasdcCasesRaw from "./file-io/dasdc.cases.json" with { type: "json" };
import fileIoDasecCasesRaw from "./file-io/dasec.cases.json" with { type: "json" };
import fileIoDasadcCasesRaw from "./file-io/dasadc.cases.json" with { type: "json" };
import fileIoDasaddCasesRaw from "./file-io/dasadd.cases.json" with { type: "json" };
import fileIoDasadiCasesRaw from "./file-io/dasadi.cases.json" with { type: "json" };
import fileIoDasrdcCasesRaw from "./file-io/dasrdc.cases.json" with { type: "json" };
import fileIoDasrddCasesRaw from "./file-io/dasrdd.cases.json" with { type: "json" };
import fileIoDasrdiCasesRaw from "./file-io/dasrdi.cases.json" with { type: "json" };
import fileIoDasudcCasesRaw from "./file-io/dasudc.cases.json" with { type: "json" };
import fileIoDasuddCasesRaw from "./file-io/dasudd.cases.json" with { type: "json" };
import fileIoDasudiCasesRaw from "./file-io/dasudi.cases.json" with { type: "json" };
import fileIoDasonwCasesRaw from "./file-io/dasonw.cases.json" with { type: "json" };
import fileIoDasopsCasesRaw from "./file-io/dasops.cases.json" with { type: "json" };
import fileIoDasopwCasesRaw from "./file-io/dasopw.cases.json" with { type: "json" };
import fileIoDashfnCasesRaw from "./file-io/dashfn.cases.json" with { type: "json" };
import fileIoDashfsCasesRaw from "./file-io/dashfs.cases.json" with { type: "json" };
import fileIoDasllaCasesRaw from "./file-io/daslla.cases.json" with { type: "json" };
import fileIoDasllcCasesRaw from "./file-io/dasllc.cases.json" with { type: "json" };
import fileIoDasrfrCasesRaw from "./file-io/dasrfr.cases.json" with { type: "json" };
import fileIoDaswbrCasesRaw from "./file-io/daswbr.cases.json" with { type: "json" };
import fileIoDasclsCasesRaw from "./file-io/dascls.cases.json" with { type: "json" };
import fileIoDasoprCasesRaw from "./file-io/dasopr.cases.json" with { type: "json" };
import fileIoDlabbsCasesRaw from "./file-io/dlabbs.cases.json" with { type: "json" };
import fileIoDlabnsCasesRaw from "./file-io/dlabns.cases.json" with { type: "json" };
import fileIoDlaensCasesRaw from "./file-io/dlaens.cases.json" with { type: "json" };
import fileIoDlafpsCasesRaw from "./file-io/dlafps.cases.json" with { type: "json" };
import fileIoDlabfsCasesRaw from "./file-io/dlabfs.cases.json" with { type: "json" };
import fileIoDlaclsCasesRaw from "./file-io/dlacls.cases.json" with { type: "json" };
import fileIoDlafnsCasesRaw from "./file-io/dlafns.cases.json" with { type: "json" };
import fileIoDlaopnCasesRaw from "./file-io/dlaopn.cases.json" with { type: "json" };
import fileIoDskmi2CasesRaw from "./file-io/dskmi2.cases.json" with { type: "json" };
import fileIoDskopnCasesRaw from "./file-io/dskopn.cases.json" with { type: "json" };
import fileIoDskw02CasesRaw from "./file-io/dskw02.cases.json" with { type: "json" };
import fileIoRdtextCasesRaw from "./file-io/rdtext.cases.json" with { type: "json" };
import fileIoPutcmlCasesRaw from "./file-io/putcml.cases.json" with { type: "json" };
import fileIoExistsCasesRaw from "./file-io/exists.cases.json" with { type: "json" };
import fileIoGetfatCasesRaw from "./file-io/getfat.cases.json" with { type: "json" };
import geometryIllumfCasesRaw from "./geometry/illumf.cases.json" with { type: "json" };
import geometryIllumgCasesRaw from "./geometry/illumg.cases.json" with { type: "json" };
import geometryIluminCasesRaw from "./geometry/ilumin.cases.json" with { type: "json" };
import geometryNvp2plCasesRaw from "./geometry/nvp2pl.cases.json" with { type: "json" };
import geometryPl2nvpCasesRaw from "./geometry/pl2nvp.cases.json" with { type: "json" };
import geometryPl2psvCasesRaw from "./geometry/pl2psv.cases.json" with { type: "json" };
import geometryPsv2plCasesRaw from "./geometry/psv2pl.cases.json" with { type: "json" };
import geometryInryplCasesRaw from "./geometry/inrypl.cases.json" with { type: "json" };
import geometryVprjpCasesRaw from "./geometry/vprjp.cases.json" with { type: "json" };
import geometryVprjpiCasesRaw from "./geometry/vprjpi.cases.json" with { type: "json" };
import geometryNplnptCasesRaw from "./geometry/nplnpt.cases.json" with { type: "json" };
import geometryCgv2elCasesRaw from "./geometry/cgv2el.cases.json" with { type: "json" };
import geometryEl2cgvCasesRaw from "./geometry/el2cgv.cases.json" with { type: "json" };
import geometrySaelgvCasesRaw from "./geometry/saelgv.cases.json" with { type: "json" };
import geometryPjelplCasesRaw from "./geometry/pjelpl.cases.json" with { type: "json" };
import geometryInelplCasesRaw from "./geometry/inelpl.cases.json" with { type: "json" };
import geometryInedplCasesRaw from "./geometry/inedpl.cases.json" with { type: "json" };
import geometryNpelptCasesRaw from "./geometry/npelpt.cases.json" with { type: "json" };
import geometryNearptCasesRaw from "./geometry/nearpt.cases.json" with { type: "json" };
import geometryNpedlnCasesRaw from "./geometry/npedln.cases.json" with { type: "json" };
import geometryEdlimbCasesRaw from "./geometry/edlimb.cases.json" with { type: "json" };
import geometryEdnmptCasesRaw from "./geometry/ednmpt.cases.json" with { type: "json" };
import geometryEdpntCasesRaw from "./geometry/edpnt.cases.json" with { type: "json" };
import geometrySurfnmCasesRaw from "./geometry/surfnm.cases.json" with { type: "json" };
import geometrySurfptCasesRaw from "./geometry/surfpt.cases.json" with { type: "json" };
import geometryNvc2plCasesRaw from "./geometry/nvc2pl.cases.json" with { type: "json" };
import geometryGetfovCasesRaw from "./geometry/getfov.cases.json" with { type: "json" };
import geometryGetfvnCasesRaw from "./geometry/getfvn.cases.json" with { type: "json" };
import geometryFovrayCasesRaw from "./geometry/fovray.cases.json" with { type: "json" };
import geometryFovtrgCasesRaw from "./geometry/fovtrg.cases.json" with { type: "json" };
import geometryDnearpCasesRaw from "./geometry/dnearp.cases.json" with { type: "json" };
import geometrySurfpvCasesRaw from "./geometry/surfpv.cases.json" with { type: "json" };
import geometryTangptCasesRaw from "./geometry/tangpt.cases.json" with { type: "json" };
import geometryPhaseqCasesRaw from "./geometry/phaseq.cases.json" with { type: "json" };
import geometryLspcnCasesRaw from "./geometry/lspcn.cases.json" with { type: "json" };
import geometryTrgsepCasesRaw from "./geometry/trgsep.cases.json" with { type: "json" };
import geometryIllumCasesRaw from "./geometry/illum.cases.json" with { type: "json" };
import geometrySrfxptCasesRaw from "./geometry/srfxpt.cases.json" with { type: "json" };
import geometrySubptCasesRaw from "./geometry/subpt.cases.json" with { type: "json" };
import geometrySubsolCasesRaw from "./geometry/subsol.cases.json" with { type: "json" };
import geometryEdtermCasesRaw from "./geometry/edterm.cases.json" with { type: "json" };
import geometryOccultCasesRaw from "./geometry/occult.cases.json" with { type: "json" };
import geometryPl2nvcCasesRaw from "./geometry/pl2nvc.cases.json" with { type: "json" };
import geoLatsrf from "./geometry/latsrf.cases.json" with { type: "json" };
import geoSrfnrm from "./geometry/srfnrm.cases.json" with { type: "json" };
import geoLimbpt from "./geometry/limbpt.cases.json" with { type: "json" };
import geoTermpt from "./geometry/termpt.cases.json" with { type: "json" };
import geometrySincptCasesRaw from "./geometry/sincpt.cases.json" with { type: "json" };
import geometrySubpntCasesRaw from "./geometry/subpnt.cases.json" with { type: "json" };
import geometrySubslrCasesRaw from "./geometry/subslr.cases.json" with { type: "json" };
import idsNamesBodc2nCasesRaw from "./ids-names/bodc2n.cases.json" with { type: "json" };
import idsNamesBodc2sCasesRaw from "./ids-names/bodc2s.cases.json" with { type: "json" };
import idsNamesBoddefCasesRaw from "./ids-names/boddef.cases.json" with { type: "json" };
import idsNamesBodfndCasesRaw from "./ids-names/bodfnd.cases.json" with { type: "json" };
import idsNamesSrfc2sCasesRaw from "./ids-names/srfc2s.cases.json" with { type: "json" };
import idsNamesSrfcssCasesRaw from "./ids-names/srfcss.cases.json" with { type: "json" };
import idsNamesSrfs2cCasesRaw from "./ids-names/srfs2c.cases.json" with { type: "json" };
import idsNamesSrfsccCasesRaw from "./ids-names/srfscc.cases.json" with { type: "json" };
import idsNamesBodn2cCasesRaw from "./ids-names/bodn2c.cases.json" with { type: "json" };
import idsNamesBods2cCasesRaw from "./ids-names/bods2c.cases.json" with { type: "json" };
import idsNamesBodvarCasesRaw from "./ids-names/bodvar.cases.json" with { type: "json" };
import { kernelPoolCases } from "./kernel-pool/index.js";
import { kernelsCases } from "./kernels/index.js";
import timeSpdCasesRaw from "./time/spd.cases.json" with { type: "json" };
import timeJ2000CasesRaw from "./time/j2000.cases.json" with { type: "json" };
import timeJ1900CasesRaw from "./time/j1900.cases.json" with { type: "json" };
import timeB1950CasesRaw from "./time/b1950.cases.json" with { type: "json" };
import timeB1900CasesRaw from "./time/b1900.cases.json" with { type: "json" };
import timeJ1950CasesRaw from "./time/j1950.cases.json" with { type: "json" };
import timeJ2100CasesRaw from "./time/j2100.cases.json" with { type: "json" };
import timeJyearCasesRaw from "./time/jyear.cases.json" with { type: "json" };
import timeTyearCasesRaw from "./time/tyear.cases.json" with { type: "json" };
import timeDeltetCasesRaw from "./time/deltet.cases.json" with { type: "json" };
import timeEt2UtcCasesRaw from "./time/et2utc.cases.json" with { type: "json" };
import timeScdecdCasesRaw from "./time/scdecd.cases.json" with { type: "json" };
import timeSce2tCasesRaw from "./time/sce2t.cases.json" with { type: "json" };
import timeScfmtCasesRaw from "./time/scfmt.cases.json" with { type: "json" };
import timeScpartCasesRaw from "./time/scpart.cases.json" with { type: "json" };
import timeSctiksCasesRaw from "./time/sctiks.cases.json" with { type: "json" };
import timeSce2cCasesRaw from "./time/sce2c.cases.json" with { type: "json" };
import timeSce2sCasesRaw from "./time/sce2s.cases.json" with { type: "json" };
import timeScencdCasesRaw from "./time/scencd.cases.json" with { type: "json" };
import timeScs2eCasesRaw from "./time/scs2e.cases.json" with { type: "json" };
import timeSct2eCasesRaw from "./time/sct2e.cases.json" with { type: "json" };
import timeStr2EtCasesRaw from "./time/str2et.cases.json" with { type: "json" };
import timeTimdefCasesRaw from "./time/timdef.cases.json" with { type: "json" };
import timeTimoutCasesRaw from "./time/timout.cases.json" with { type: "json" };
import timeTkvrsnCasesRaw from "./time/tkvrsn.cases.json" with { type: "json" };
import timeEtcalCases from "./time/etcal.cases.json" with { type: "json" };
import timeUtc2etCases from "./time/utc2et.cases.json" with { type: "json" };
import timeTparchCases from "./time/tparch.cases.json" with { type: "json" };
import timeTsetyrCases from "./time/tsetyr.cases.json" with { type: "json" };
import timeEt2lstCases from "./time/et2lst.cases.json" with { type: "json" };
import timeTparseCasesRaw from "./time/tparse.cases.json" with { type: "json" };
import timeTpictrCasesRaw from "./time/tpictr.cases.json" with { type: "json" };
import timeUnitimCasesRaw from "./time/unitim.cases.json" with { type: "json" };

export const timeCases: ParityCase[] = [
  ...(timeSpdCasesRaw as ParityCase[]),
  ...(timeJ2000CasesRaw as ParityCase[]),
  ...(timeJ1900CasesRaw as ParityCase[]),
  ...(timeB1950CasesRaw as ParityCase[]),

  ...(timeB1900CasesRaw as ParityCase[]),
  ...(timeJ1950CasesRaw as ParityCase[]),
  ...(timeJ2100CasesRaw as ParityCase[]),
  ...(timeJyearCasesRaw as ParityCase[]),
  ...(timeTyearCasesRaw as ParityCase[]),

  ...(timeStr2EtCasesRaw as ParityCase[]),
  ...(timeEt2UtcCasesRaw as ParityCase[]),
  ...(timeTimdefCasesRaw as ParityCase[]),
  ...(timeDeltetCasesRaw as ParityCase[]),
  ...(timeScdecdCasesRaw as ParityCase[]),
  ...(timeSce2tCasesRaw as ParityCase[]),
  ...(timeScfmtCasesRaw as ParityCase[]),
  ...(timeScpartCasesRaw as ParityCase[]),
  ...(timeSctiksCasesRaw as ParityCase[]),
  ...(timeSce2cCasesRaw as ParityCase[]),
  ...(timeSce2sCasesRaw as ParityCase[]),
  ...(timeScencdCasesRaw as ParityCase[]),
  ...(timeScs2eCasesRaw as ParityCase[]),
  ...(timeSct2eCasesRaw as ParityCase[]),
  ...(timeTimoutCasesRaw as ParityCase[]),
  ...(timeTkvrsnCasesRaw as ParityCase[]),
  ...(timeEtcalCases as ParityCase[]),
  ...(timeUtc2etCases as ParityCase[]),
  ...(timeTparchCases as ParityCase[]),
  ...(timeTsetyrCases as ParityCase[]),
  ...(timeEt2lstCases as ParityCase[]),
  ...(timeTparseCasesRaw as ParityCase[]),
  ...(timeTpictrCasesRaw as ParityCase[]),
  ...(timeUnitimCasesRaw as ParityCase[]),
];

export const idsNamesCases: ParityCase[] = [
  ...(idsNamesSrfc2sCasesRaw as ParityCase[]),
  ...(idsNamesSrfcssCasesRaw as ParityCase[]),
  ...(idsNamesSrfs2cCasesRaw as ParityCase[]),
  ...(idsNamesSrfsccCasesRaw as ParityCase[]),
  ...(idsNamesBodn2cCasesRaw as ParityCase[]),
  ...(idsNamesBodc2nCasesRaw as ParityCase[]),
  ...(idsNamesBodc2sCasesRaw as ParityCase[]),
  ...(idsNamesBoddefCasesRaw as ParityCase[]),
  ...(idsNamesBodfndCasesRaw as ParityCase[]),
  ...(idsNamesBods2cCasesRaw as ParityCase[]),
  ...(idsNamesBodvarCasesRaw as ParityCase[]),
];

export const coordsVectorsCases: ParityCase[] = [
  ...(coordsVectorsPiCasesRaw as ParityCase[]),
  ...(coordsVectorsTwopiCasesRaw as ParityCase[]),
  ...(coordsVectorsHalfpiCasesRaw as ParityCase[]),
  ...(coordsVectorsDprCasesRaw as ParityCase[]),
  ...(coordsVectorsRpdCasesRaw as ParityCase[]),

  ...(coordsVectorsClightCasesRaw as ParityCase[]),
  ...(coordsVectorsDpmaxCasesRaw as ParityCase[]),
  ...(coordsVectorsDpminCasesRaw as ParityCase[]),
  ...(coordsVectorsIntmaxCasesRaw as ParityCase[]),
  ...(coordsVectorsIntminCasesRaw as ParityCase[]),

  ...(coordsVectorsCyllatCasesRaw as ParityCase[]),
  ...(coordsVectorsCylrecCasesRaw as ParityCase[]),
  ...(coordsVectorsCylsphCasesRaw as ParityCase[]),
  ...(coordsVectorsLatcylCasesRaw as ParityCase[]),
  ...(coordsVectorsLatsphCasesRaw as ParityCase[]),
  ...(coordsVectorsReccylCasesRaw as ParityCase[]),
  ...(coordsVectorsSphcylCasesRaw as ParityCase[]),
  ...(coordsVectorsSphlatCasesRaw as ParityCase[]),

  ...(coordsVectorsVdistCasesRaw as ParityCase[]),
  ...(coordsVectorsVequCasesRaw as ParityCase[]),
  ...(coordsVectorsVpackCasesRaw as ParityCase[]),
  ...(coordsVectorsVupackCasesRaw as ParityCase[]),
  ...(coordsVectorsVzeroCasesRaw as ParityCase[]),
  ...(coordsVectorsUnormCasesRaw as ParityCase[]),
  ...(coordsVectorsUcrssCasesRaw as ParityCase[]),
  ...(coordsVectorsVsepCasesRaw as ParityCase[]),

  ...(coordsVectorsVlcomCasesRaw as ParityCase[]),
  ...(coordsVectorsVlcom3CasesRaw as ParityCase[]),
  ...(coordsVectorsVperpCasesRaw as ParityCase[]),
  ...(coordsVectorsVprojCasesRaw as ParityCase[]),
  ...(coordsVectorsVrelCasesRaw as ParityCase[]),
  ...(coordsVectorsVrotvCasesRaw as ParityCase[]),
  ...(coordsVectorsRotvecCasesRaw as ParityCase[]),
  ...(coordsVectorsVtmvCasesRaw as ParityCase[]),

  ...(coordsVectorsAzlrecCasesRaw as ParityCase[]),
  ...(coordsVectorsRecazlCasesRaw as ParityCase[]),
  ...(coordsVectorsPgrrecCasesRaw as ParityCase[]),
  ...(coordsVectorsRecpgrCasesRaw as ParityCase[]),
  ...(coordsVectorsRadrecCasesRaw as ParityCase[]),
  ...(coordsVectorsRecradCasesRaw as ParityCase[]),
  ...(coordsVectorsSrfrecCasesRaw as ParityCase[]),

  ...(coordsVectorsBrcktdCasesRaw as ParityCase[]),
  ...(coordsVectorsBrcktiCasesRaw as ParityCase[]),
  ...(coordsVectorsConvrtCasesRaw as ParityCase[]),
  ...(coordsVectorsSumadCasesRaw as ParityCase[]),
  ...(coordsVectorsSumaiCasesRaw as ParityCase[]),
  ...(coordsVectorsMaxdCasesRaw as ParityCase[]),
  ...(coordsVectorsMaxiCasesRaw as ParityCase[]),
  ...(coordsVectorsMindCasesRaw as ParityCase[]),
  ...(coordsVectorsMiniCasesRaw as ParityCase[]),

  ...(coordsVectorsDucrssCasesRaw as ParityCase[]),
  ...(coordsVectorsDvcrssCasesRaw as ParityCase[]),
  ...(coordsVectorsDvdotCasesRaw as ParityCase[]),
  ...(coordsVectorsDvhatCasesRaw as ParityCase[]),
  ...(coordsVectorsDvnormCasesRaw as ParityCase[]),
  ...(coordsVectorsDvsepCasesRaw as ParityCase[]),

  ...(coordsVectorsChbderCasesRaw as ParityCase[]),
  ...(coordsVectorsChbigrCasesRaw as ParityCase[]),
  ...(coordsVectorsChbintCasesRaw as ParityCase[]),
  ...(coordsVectorsChbvalCasesRaw as ParityCase[]),
  ...(coordsVectorsPolydsCasesRaw as ParityCase[]),
  ...(coordsVectorsRquadCasesRaw as ParityCase[]),

  ...(coordsVectorsHrmespCasesRaw as ParityCase[]),
  ...(coordsVectorsHrmintCasesRaw as ParityCase[]),
  ...(coordsVectorsLgrespCasesRaw as ParityCase[]),
  ...(coordsVectorsLgrindCasesRaw as ParityCase[]),
  ...(coordsVectorsLgrintCasesRaw as ParityCase[]),
  ...(coordsVectorsQderivCasesRaw as ParityCase[]),

  ...(coordsVectorsClearcCasesRaw as ParityCase[]),
  ...(coordsVectorsCleardCasesRaw as ParityCase[]),
  ...(coordsVectorsCleariCasesRaw as ParityCase[]),
  ...(coordsVectorsFilldCasesRaw as ParityCase[]),
  ...(coordsVectorsFilliCasesRaw as ParityCase[]),
  ...(coordsVectorsMovedCasesRaw as ParityCase[]),

  ...(coordsVectorsEul2mCasesRaw as ParityCase[]),
  ...(coordsVectorsM2eulCasesRaw as ParityCase[]),
  ...(coordsVectorsM2qCasesRaw as ParityCase[]),
  ...(coordsVectorsQ2mCasesRaw as ParityCase[]),
  ...(coordsVectorsQxqCasesRaw as ParityCase[]),
  ...(coordsVectorsQdq2avCasesRaw as ParityCase[]),
  ...(coordsVectorsRaxisaCasesRaw as ParityCase[]),
  ...(coordsVectorsDazldrCasesRaw as ParityCase[]),
  ...(coordsVectorsDcyldrCasesRaw as ParityCase[]),
  ...(coordsVectorsDgeodrCasesRaw as ParityCase[]),
  ...(coordsVectorsDlatdrCasesRaw as ParityCase[]),
  ...(coordsVectorsDpgrdrCasesRaw as ParityCase[]),
  ...(coordsVectorsDrdazlCasesRaw as ParityCase[]),
  ...(coordsVectorsDrdcylCasesRaw as ParityCase[]),
  ...(coordsVectorsDrdgeoCasesRaw as ParityCase[]),
  ...(coordsVectorsDrdlatCasesRaw as ParityCase[]),
  ...(coordsVectorsDrdpgrCasesRaw as ParityCase[]),
  ...(coordsVectorsDrdsphCasesRaw as ParityCase[]),
  ...(coordsVectorsDsphdrCasesRaw as ParityCase[]),

  ...(coordsVectorsDetCasesRaw as ParityCase[]),
  ...(coordsVectorsDiags2CasesRaw as ParityCase[]),
  ...(coordsVectorsIdentCasesRaw as ParityCase[]),
  ...(coordsVectorsInvertCasesRaw as ParityCase[]),
  ...(coordsVectorsInvortCasesRaw as ParityCase[]),
  ...(coordsVectorsIsrotCasesRaw as ParityCase[]),
  ...(coordsVectorsMequCasesRaw as ParityCase[]),
  ...(coordsVectorsMtxmCasesRaw as ParityCase[]),
  ...(coordsVectorsMxmtCasesRaw as ParityCase[]),
  ...(coordsVectorsTraceCasesRaw as ParityCase[]),
  ...(coordsVectorsXposeCasesRaw as ParityCase[]),

  ...(coordsVectorsMequgCasesRaw as ParityCase[]),
  ...(coordsVectorsMtxmgCasesRaw as ParityCase[]),
  ...(coordsVectorsMtxvgCasesRaw as ParityCase[]),
  ...(coordsVectorsMxmgCasesRaw as ParityCase[]),
  ...(coordsVectorsMxmtgCasesRaw as ParityCase[]),
  ...(coordsVectorsMxvgCasesRaw as ParityCase[]),
  ...(coordsVectorsVtmvgCasesRaw as ParityCase[]),
  ...(coordsVectorsXposegCasesRaw as ParityCase[]),
  ...(coordsVectorsVaddgCasesRaw as ParityCase[]),
  ...(coordsVectorsVdistgCasesRaw as ParityCase[]),
  ...(coordsVectorsVdotgCasesRaw as ParityCase[]),
  ...(coordsVectorsVequgCasesRaw as ParityCase[]),
  ...(coordsVectorsVhatgCasesRaw as ParityCase[]),
  ...(coordsVectorsVlcomgCasesRaw as ParityCase[]),
  ...(coordsVectorsVminugCasesRaw as ParityCase[]),
  ...(coordsVectorsVnormgCasesRaw as ParityCase[]),
  ...(coordsVectorsVprojgCasesRaw as ParityCase[]),
  ...(coordsVectorsVrelgCasesRaw as ParityCase[]),
  ...(coordsVectorsVsclgCasesRaw as ParityCase[]),
  ...(coordsVectorsVsepgCasesRaw as ParityCase[]),
  ...(coordsVectorsVsubgCasesRaw as ParityCase[]),
  ...(coordsVectorsVzerogCasesRaw as ParityCase[]),
  ...(coordsVectorsUnormgCasesRaw as ParityCase[]),

  ...(coordsVectorsBschocCasesRaw as ParityCase[]),
  ...(coordsVectorsBschoiCasesRaw as ParityCase[]),
  ...(coordsVectorsBsrchcCasesRaw as ParityCase[]),
  ...(coordsVectorsBsrchdCasesRaw as ParityCase[]),
  ...(coordsVectorsBsrchiCasesRaw as ParityCase[]),
  ...(coordsVectorsIsrchcCasesRaw as ParityCase[]),
  ...(coordsVectorsIsrchdCasesRaw as ParityCase[]),
  ...(coordsVectorsIsrchiCasesRaw as ParityCase[]),
  ...(coordsVectorsIsordvCasesRaw as ParityCase[]),
  ...(coordsVectorsOrdercCasesRaw as ParityCase[]),
  ...(coordsVectorsOrderdCasesRaw as ParityCase[]),
  ...(coordsVectorsOrderiCasesRaw as ParityCase[]),
  ...(coordsVectorsReordcCasesRaw as ParityCase[]),
  ...(coordsVectorsReorddCasesRaw as ParityCase[]),
  ...(coordsVectorsReordiCasesRaw as ParityCase[]),
  ...(coordsVectorsReordlCasesRaw as ParityCase[]),
  ...(coordsVectorsShellcCasesRaw as ParityCase[]),
  ...(coordsVectorsShelldCasesRaw as ParityCase[]),
  ...(coordsVectorsShelliCasesRaw as ParityCase[]),
  ...(coordsVectorsLstlecCasesRaw as ParityCase[]),
  ...(coordsVectorsLstledCasesRaw as ParityCase[]),
  ...(coordsVectorsLstleiCasesRaw as ParityCase[]),
  ...(coordsVectorsLstltcCasesRaw as ParityCase[]),
  ...(coordsVectorsLstltdCasesRaw as ParityCase[]),
  ...(coordsVectorsLstltiCasesRaw as ParityCase[]),

  ...(coordsVectorsReclatCasesRaw as ParityCase[]),
  ...(coordsVectorsLatrecCasesRaw as ParityCase[]),
  ...(coordsVectorsRecsphCasesRaw as ParityCase[]),
  ...(coordsVectorsSphrecCasesRaw as ParityCase[]),
  ...(coordsVectorsVnormCasesRaw as ParityCase[]),
  ...(coordsVectorsVhatCasesRaw as ParityCase[]),
  ...(coordsVectorsVdotCasesRaw as ParityCase[]),
  ...(coordsVectorsVcrssCasesRaw as ParityCase[]),
  ...(coordsVectorsVaddCasesRaw as ParityCase[]),
  ...(coordsVectorsVsubCasesRaw as ParityCase[]),
  ...(coordsVectorsVminusCasesRaw as ParityCase[]),
  ...(coordsVectorsVsclCasesRaw as ParityCase[]),
  ...(coordsVectorsMxmCasesRaw as ParityCase[]),
  ...(coordsVectorsRotateCasesRaw as ParityCase[]),
  ...(coordsVectorsRotmatCasesRaw as ParityCase[]),
  ...(coordsVectorsAxisarCasesRaw as ParityCase[]),
  ...(coordsVectorsGeorecCasesRaw as ParityCase[]),
  ...(coordsVectorsRecgeoCasesRaw as ParityCase[]),
  ...(coordsVectorsMxvCasesRaw as ParityCase[]),
  ...(coordsVectorsMtxvCasesRaw as ParityCase[]),
];
export const cellsWindowsCases: ParityCase[] = [
  ...(cellsWindowsCardCasesRaw as ParityCase[]),
  ...(cellsWindowsAppndcCasesRaw as ParityCase[]),
  ...(cellsWindowsAppnddCasesRaw as ParityCase[]),
  ...(cellsWindowsAppndiCasesRaw as ParityCase[]),
  ...(cellsWindowsDiffCasesRaw as ParityCase[]),
  ...(cellsWindowsInterCasesRaw as ParityCase[]),
  ...(cellsWindowsSdiffCasesRaw as ParityCase[]),
  ...(cellsWindowsUnionCasesRaw as ParityCase[]),
  ...(cellsWindowsSetCasesRaw as ParityCase[]),
  ...(cellsWindowsRemovcCasesRaw as ParityCase[]),
  ...(cellsWindowsRemovdCasesRaw as ParityCase[]),
  ...(cellsWindowsRemoviCasesRaw as ParityCase[]),
  ...(cellsWindowsOrdcCasesRaw as ParityCase[]),
  ...(cellsWindowsOrddCasesRaw as ParityCase[]),
  ...(cellsWindowsOrdiCasesRaw as ParityCase[]),
  ...(cellsWindowsCopyCasesRaw as ParityCase[]),
  ...(cellsWindowsElemcCasesRaw as ParityCase[]),
  ...(cellsWindowsElemdCasesRaw as ParityCase[]),
  ...(cellsWindowsElemiCasesRaw as ParityCase[]),
  ...(cellsWindowsLparssCasesRaw as ParityCase[]),
  ...(cellsWindowsInsrtcCasesRaw as ParityCase[]),
  ...(cellsWindowsInsrtdCasesRaw as ParityCase[]),
  ...(cellsWindowsInsrtiCasesRaw as ParityCase[]),
  ...(cellsWindowsScardCasesRaw as ParityCase[]),
  ...(cellsWindowsSizeCasesRaw as ParityCase[]),
  ...(cellsWindowsSsizeCasesRaw as ParityCase[]),
  ...(cellsWindowsValidCasesRaw as ParityCase[]),
  ...(cellsWindowsWncardCasesRaw as ParityCase[]),
  ...(cellsWindowsWninsdCasesRaw as ParityCase[]),
  ...(cellsWindowsWnfetdCasesRaw as ParityCase[]),
  ...(cellsWindowsWncomdCasesRaw as ParityCase[]),
  ...(cellsWindowsWncondCasesRaw as ParityCase[]),
  ...(cellsWindowsWndifdCasesRaw as ParityCase[]),
  ...(cellsWindowsWnelmdCasesRaw as ParityCase[]),
  ...(cellsWindowsWnexpdCasesRaw as ParityCase[]),
  ...(cellsWindowsWnextdCasesRaw as ParityCase[]),
  ...(cellsWindowsWnfildCasesRaw as ParityCase[]),
  ...(cellsWindowsWnfltdCasesRaw as ParityCase[]),
  ...(cellsWindowsWnincdCasesRaw as ParityCase[]),
  ...(cellsWindowsWnintdCasesRaw as ParityCase[]),
  ...(cellsWindowsWnreldCasesRaw as ParityCase[]),
  ...(cellsWindowsWnsumdCasesRaw as ParityCase[]),
  ...(cellsWindowsWnunidCasesRaw as ParityCase[]),
  ...(cellsWindowsWnvaldCasesRaw as ParityCase[]),
];

export const fileIoCases: ParityCase[] = [
  ...(fileIoDafbfsCasesRaw as ParityCase[]),
  ...(fileIoDafclsCasesRaw as ParityCase[]),
  ...(fileIoDaffnaCasesRaw as ParityCase[]),
  ...(fileIoDafbbsCasesRaw as ParityCase[]),
  ...(fileIoDafcsCasesRaw as ParityCase[]),
  ...(fileIoDaffpaCasesRaw as ParityCase[]),
  ...(fileIoDafghCasesRaw as ParityCase[]),
  ...(fileIoDafgnCasesRaw as ParityCase[]),
  ...(fileIoDafgsCasesRaw as ParityCase[]),
  ...(fileIoDafhsfCasesRaw as ParityCase[]),
  ...(fileIoDafopwCasesRaw as ParityCase[]),
  ...(fileIoDafacCasesRaw as ParityCase[]),
  ...(fileIoDafdcCasesRaw as ParityCase[]),
  ...(fileIoDafecCasesRaw as ParityCase[]),
  ...(fileIoDafrsCasesRaw as ParityCase[]),
  ...(fileIoDafpsCasesRaw as ParityCase[]),
  ...(fileIoDafusCasesRaw as ParityCase[]),
  ...(fileIoDafgsrCasesRaw as ParityCase[]),
  ...(fileIoDafrfrCasesRaw as ParityCase[]),
  ...(fileIoDafrdaCasesRaw as ParityCase[]),
  ...(fileIoDafgdaCasesRaw as ParityCase[]),
  ...(fileIoDafoprCasesRaw as ParityCase[]),
  ...(fileIoDasacCasesRaw as ParityCase[]),
  ...(fileIoDasdcCasesRaw as ParityCase[]),
  ...(fileIoDasecCasesRaw as ParityCase[]),
  ...(fileIoDasadcCasesRaw as ParityCase[]),
  ...(fileIoDasaddCasesRaw as ParityCase[]),
  ...(fileIoDasadiCasesRaw as ParityCase[]),
  ...(fileIoDasrdcCasesRaw as ParityCase[]),
  ...(fileIoDasrddCasesRaw as ParityCase[]),
  ...(fileIoDasrdiCasesRaw as ParityCase[]),
  ...(fileIoDasudcCasesRaw as ParityCase[]),
  ...(fileIoDasuddCasesRaw as ParityCase[]),
  ...(fileIoDasudiCasesRaw as ParityCase[]),
  ...(fileIoDasonwCasesRaw as ParityCase[]),
  ...(fileIoDasopsCasesRaw as ParityCase[]),
  ...(fileIoDasopwCasesRaw as ParityCase[]),
  ...(fileIoDashfnCasesRaw as ParityCase[]),
  ...(fileIoDashfsCasesRaw as ParityCase[]),
  ...(fileIoDasllaCasesRaw as ParityCase[]),
  ...(fileIoDasllcCasesRaw as ParityCase[]),
  ...(fileIoDasrfrCasesRaw as ParityCase[]),
  ...(fileIoDaswbrCasesRaw as ParityCase[]),
  ...(fileIoDasclsCasesRaw as ParityCase[]),
  ...(fileIoDasoprCasesRaw as ParityCase[]),
  ...(fileIoDlabbsCasesRaw as ParityCase[]),
  ...(fileIoDlabnsCasesRaw as ParityCase[]),
  ...(fileIoDlaensCasesRaw as ParityCase[]),
  ...(fileIoDlafpsCasesRaw as ParityCase[]),
  ...(fileIoDlabfsCasesRaw as ParityCase[]),
  ...(fileIoDlaclsCasesRaw as ParityCase[]),
  ...(fileIoDlafnsCasesRaw as ParityCase[]),
  ...(fileIoDlaopnCasesRaw as ParityCase[]),
  ...(fileIoDskmi2CasesRaw as ParityCase[]),
  ...(fileIoDskopnCasesRaw as ParityCase[]),
  ...(fileIoDskw02CasesRaw as ParityCase[]),
  ...(fileIoRdtextCasesRaw as ParityCase[]),
  ...(fileIoPutcmlCasesRaw as ParityCase[]),
  ...(fileIoExistsCasesRaw as ParityCase[]),
  ...(fileIoGetfatCasesRaw as ParityCase[]),
];
export { kernelPoolCases };
export const ephemerisCases: ParityCase[] = [
  ...(ephemerisSpkclsCasesRaw as ParityCase[]),
  ...(ephemerisSpkcovCasesRaw as ParityCase[]),
  ...(ephemerisSpkezCasesRaw as ParityCase[]),
  ...(ephemerisSpkezpCasesRaw as ParityCase[]),
  ...(ephemerisSpkezrCasesRaw as ParityCase[]),
  ...(ephemerisConicsCasesRaw as ParityCase[]),
  ...(ephemerisEqncpvCasesRaw as ParityCase[]),
  ...(ephemerisOsceltCasesRaw as ParityCase[]),
  ...(ephemerisOscltxCasesRaw as ParityCase[]),
  ...(ephemerisProp2bCasesRaw as ParityCase[]),
  ...(ephemerisGetelmCasesRaw as ParityCase[]),
  ...(ephemerisEvsgp4CasesRaw as ParityCase[]),
  ...(ephemerisSpkcpoCasesRaw as ParityCase[]),
  ...(ephemerisSpkcptCasesRaw as ParityCase[]),
  ...(ephemerisSpkcvoCasesRaw as ParityCase[]),
  ...(ephemerisSpkcvtCasesRaw as ParityCase[]),
  ...(ephemerisAzlcpoCasesRaw as ParityCase[]),
  ...(ephemerisSpkacsCasesRaw as ParityCase[]),
  ...(ephemerisSpkapoCasesRaw as ParityCase[]),
  ...(ephemerisSpkappCasesRaw as ParityCase[]),
  ...(ephemerisSpkapsCasesRaw as ParityCase[]),
  ...(ephemerisSpkltcCasesRaw as ParityCase[]),
  ...(ephemerisStelabCasesRaw as ParityCase[]),
  ...(ephemerisStlabxCasesRaw as ParityCase[]),
  ...(ephemerisLtimeCasesRaw as ParityCase[]),
  ...(ephemerisSpkgeoCasesRaw as ParityCase[]),
  ...(ephemerisSpkgpsCasesRaw as ParityCase[]),
  ...(ephemerisSpkobjCasesRaw as ParityCase[]),
  ...(ephemerisSpkopaCasesRaw as ParityCase[]),
  ...(ephemerisSpklefCasesRaw as ParityCase[]),
  ...(ephemerisSpkuefCasesRaw as ParityCase[]),
  ...(ephemerisSpkpvnCasesRaw as ParityCase[]),
  ...(ephemerisSpksubCasesRaw as ParityCase[]),
  ...(ephemerisSpkopnCasesRaw as ParityCase[]),
  ...(ephemerisSpkpdsCasesRaw as ParityCase[]),
  ...(ephemerisSpkposCasesRaw as ParityCase[]),
  ...(ephemerisSpksfsCasesRaw as ParityCase[]),
  ...(ephemerisSpkssbCasesRaw as ParityCase[]),
  ...(ephemerisSpkudsCasesRaw as ParityCase[]),
  ...(ephemerisSpkw02CasesRaw as ParityCase[]),
  ...(ephemerisSpkw03CasesRaw as ParityCase[]),
  ...(ephemerisSpkw20CasesRaw as ParityCase[]),
  ...(ephemerisSpkw09CasesRaw as ParityCase[]),
  ...(ephemerisSpkw12CasesRaw as ParityCase[]),
  ...(ephemerisSpkw13CasesRaw as ParityCase[]),
  ...(ephemerisSpkw18CasesRaw as ParityCase[]),
  ...(ephemerisSpkw05CasesRaw as ParityCase[]),
  ...(ephemerisSpkw10CasesRaw as ParityCase[]),
  ...(ephemerisSpkw15CasesRaw as ParityCase[]),
  ...(ephemerisSpkw17CasesRaw as ParityCase[]),
  ...(ephemerisSpk14bCasesRaw as ParityCase[]),
  ...(ephemerisSpk14aCasesRaw as ParityCase[]),
  ...(ephemerisSpk14eCasesRaw as ParityCase[]),
  ...(ephemerisSpkw08CasesRaw as ParityCase[]),
];
export const ekCases: ParityCase[] = [
  ...(ekEkopsCasesRaw as ParityCase[]),
  ...(ekEkbsegCasesRaw as ParityCase[]),
  ...(ekEkapprCasesRaw as ParityCase[]),
  ...(ekEkinsrCasesRaw as ParityCase[]),
  ...(ekEkdelrCasesRaw as ParityCase[]),
  ...(ekEkacecCasesRaw as ParityCase[]),
  ...(ekEkacedCasesRaw as ParityCase[]),
  ...(ekEkaceiCasesRaw as ParityCase[]),
  ...(ekEkrcecCasesRaw as ParityCase[]),
  ...(ekEkrcedCasesRaw as ParityCase[]),
  ...(ekEkrceiCasesRaw as ParityCase[]),
  ...(ekEkucecCasesRaw as ParityCase[]),
  ...(ekEkucedCasesRaw as ParityCase[]),
  ...(ekEkuceiCasesRaw as ParityCase[]),
  ...(ekEkccntCasesRaw as ParityCase[]),
  ...(ekEkciiCasesRaw as ParityCase[]),
  ...(ekEklefCasesRaw as ParityCase[]),
  ...(ekEkneltCasesRaw as ParityCase[]),
  ...(ekEkpselCasesRaw as ParityCase[]),
  ...(ekEkssumCasesRaw as ParityCase[]),
  ...(ekEkuefCasesRaw as ParityCase[]),
  ...(ekEkopnCasesRaw as ParityCase[]),
  ...(ekEkoprCasesRaw as ParityCase[]),
  ...(ekEkopwCasesRaw as ParityCase[]),
  ...(ekEkclsCasesRaw as ParityCase[]),
  ...(ekEkntabCasesRaw as ParityCase[]),
  ...(ekEktnamCasesRaw as ParityCase[]),
  ...(ekEknsegCasesRaw as ParityCase[]),
  ...(ekEkfindCasesRaw as ParityCase[]),
  ...(ekEkgcCasesRaw as ParityCase[]),
  ...(ekEkgdCasesRaw as ParityCase[]),
  ...(ekEkgiCasesRaw as ParityCase[]),
  ...(ekEkifldCasesRaw as ParityCase[]),
  ...(ekEkacliCasesRaw as ParityCase[]),
  ...(ekEkacldCasesRaw as ParityCase[]),
  ...(ekEkaclcCasesRaw as ParityCase[]),
  ...(ekEkffldCasesRaw as ParityCase[]),
];
export const dskCases: ParityCase[] = [
  ...(dskDskobjCasesRaw as ParityCase[]),
  ...(dskDsksrfCasesRaw as ParityCase[]),
  ...(dskPltarCasesRaw as ParityCase[]),
  ...(dskPltexpCasesRaw as ParityCase[]),
  ...(dskPltnpCasesRaw as ParityCase[]),
  ...(dskPltnrmCasesRaw as ParityCase[]),
  ...(dskPltvolCasesRaw as ParityCase[]),
  ...(dskDskrb2CasesRaw as ParityCase[]),
  ...(dskDskd02CasesRaw as ParityCase[]),
  ...(dskDski02CasesRaw as ParityCase[]),
  ...(dskIllumPl02 as ParityCase[]),
  ...(dskIllumPlidPl02 as ParityCase[]),
  ...(dskLimbPl02 as ParityCase[]),
  ...(dskLlgridPl02 as ParityCase[]),
  ...(dskSubptPl02 as ParityCase[]),
  ...(dskSubsolPl02 as ParityCase[]),
  ...(dskTermPl02 as ParityCase[]),
  ...(dskDskx02CasesRaw as ParityCase[]),
  ...(dskDskxsiCasesRaw as ParityCase[]),
  ...(dskDskxvCasesRaw as ParityCase[]),
  ...(dskDskgtlCasesRaw as ParityCase[]),
  ...(dskDskstlCasesRaw as ParityCase[]),
  ...(dskDskn02CasesRaw as ParityCase[]),
  ...(dskDskp02CasesRaw as ParityCase[]),
  ...(dskDskv02CasesRaw as ParityCase[]),
  ...(dskDskz02CasesRaw as ParityCase[]),
  ...(dskDskclsCasesRaw as ParityCase[]),
  ...(dskDskgdCasesRaw as ParityCase[]),
  ...(dskDskb02CasesRaw as ParityCase[]),
];
export { errorCases };
export { framesCases };
export const geometryCases: ParityCase[] = [
  ...(geometrySubpntCasesRaw as ParityCase[]),
  ...(geometrySubslrCasesRaw as ParityCase[]),
  ...(geoLatsrf as ParityCase[]),
  ...(geoSrfnrm as ParityCase[]),
  ...(geoLimbpt as ParityCase[]),
  ...(geoTermpt as ParityCase[]),
  ...(geometrySincptCasesRaw as ParityCase[]),
  ...(geometryIluminCasesRaw as ParityCase[]),
  ...(geometryIllumgCasesRaw as ParityCase[]),
  ...(geometryIllumfCasesRaw as ParityCase[]),
  ...(geometryGetfovCasesRaw as ParityCase[]),
  ...(geometryGetfvnCasesRaw as ParityCase[]),
  ...(geometryFovrayCasesRaw as ParityCase[]),
  ...(geometryFovtrgCasesRaw as ParityCase[]),
  ...(geometryDnearpCasesRaw as ParityCase[]),
  ...(geometrySurfpvCasesRaw as ParityCase[]),
  ...(geometryTangptCasesRaw as ParityCase[]),
  ...(geometryPhaseqCasesRaw as ParityCase[]),
  ...(geometryLspcnCasesRaw as ParityCase[]),
  ...(geometryTrgsepCasesRaw as ParityCase[]),
  ...(geometryIllumCasesRaw as ParityCase[]),
  ...(geometrySrfxptCasesRaw as ParityCase[]),
  ...(geometrySubptCasesRaw as ParityCase[]),
  ...(geometrySubsolCasesRaw as ParityCase[]),
  ...(geometryEdtermCasesRaw as ParityCase[]),
  ...(geometryOccultCasesRaw as ParityCase[]),
  ...(geometryNvp2plCasesRaw as ParityCase[]),
  ...(geometryPl2nvpCasesRaw as ParityCase[]),
  ...(geometryPl2psvCasesRaw as ParityCase[]),
  ...(geometryPsv2plCasesRaw as ParityCase[]),
  ...(geometryInryplCasesRaw as ParityCase[]),
  ...(geometryVprjpCasesRaw as ParityCase[]),
  ...(geometryVprjpiCasesRaw as ParityCase[]),
  ...(geometryNplnptCasesRaw as ParityCase[]),
  ...(geometryCgv2elCasesRaw as ParityCase[]),
  ...(geometryEl2cgvCasesRaw as ParityCase[]),
  ...(geometrySaelgvCasesRaw as ParityCase[]),
  ...(geometryPjelplCasesRaw as ParityCase[]),
  ...(geometryInelplCasesRaw as ParityCase[]),
  ...(geometryInedplCasesRaw as ParityCase[]),
  ...(geometryNpelptCasesRaw as ParityCase[]),
  ...(geometryNearptCasesRaw as ParityCase[]),
  ...(geometryNpedlnCasesRaw as ParityCase[]),
  ...(geometryEdlimbCasesRaw as ParityCase[]),
  ...(geometryEdnmptCasesRaw as ParityCase[]),
  ...(geometryEdpntCasesRaw as ParityCase[]),
  ...(geometrySurfnmCasesRaw as ParityCase[]),
  ...(geometrySurfptCasesRaw as ParityCase[]),
  ...(geometryNvc2plCasesRaw as ParityCase[]),
  ...(geometryPl2nvcCasesRaw as ParityCase[]),
];

export const geometryGfGfdistCases = geometryGfGfdistCasesRaw as ParityCase[];
export const geometryGfGfrefnCases = geometryGfGfrefnCasesRaw as ParityCase[];
export const geometryGfGfbailCases = geometryGfGfbailCasesRaw as ParityCase[];
export const geometryGfGfclrhCases = geometryGfGfclrhCasesRaw as ParityCase[];
export const geometryGfGfinthCases = geometryGfGfinthCasesRaw as ParityCase[];
export const geometryGfGfrepuCases = geometryGfGfrepuCasesRaw as ParityCase[];
export const geometryGfGfrepfCases = geometryGfGfrepfCasesRaw as ParityCase[];
export const geometryGfGfrepiCases = geometryGfGfrepiCasesRaw as ParityCase[];
export const geometryGfGfocltCases = geometryGfGfocltCasesRaw as ParityCase[];
export const geometryGfGfrfovCases = geometryGfGfrfovCasesRaw as ParityCase[];
export const geometryGfGftfovCases = geometryGfGftfovCasesRaw as ParityCase[];
export const geometryGfGfpaCases = geometryGfGfpaCasesRaw as ParityCase[];
export const geometryGfGfposcCases = geometryGfGfposcCasesRaw as ParityCase[];
export const geometryGfGfrrCases = geometryGfGfrrCasesRaw as ParityCase[];
export const geometryGfGfsntcCases = geometryGfGfsntcCasesRaw as ParityCase[];
export const geometryGfGfsubcCases = geometryGfGfsubcCasesRaw as ParityCase[];
export const geometryGfGfilumCases = geometryGfGfilumCasesRaw as ParityCase[];
export const geometryGfGfsepCases = geometryGfGfsepCasesRaw as ParityCase[];
export const geometryGfGfsstpCases = geometryGfGfsstpCasesRaw as ParityCase[];
export const geometryGfGfstepCases = geometryGfGfstepCasesRaw as ParityCase[];
export const geometryGfGfstolCases = geometryGfGfstolCasesRaw as ParityCase[];

export const geometryGfCases: ParityCase[] = [
  ...geometryGfGfstepCases,
  ...geometryGfGfsstpCases,
  ...geometryGfGfstolCases,
  ...geometryGfGfrefnCases,
  ...geometryGfGfbailCases,
  ...geometryGfGfclrhCases,
  ...geometryGfGfinthCases,
  ...geometryGfGfrepuCases,
  ...geometryGfGfrepfCases,
  ...geometryGfGfrepiCases,
  ...geometryGfGfocltCases,
  ...geometryGfGfrfovCases,
  ...geometryGfGftfovCases,
  ...geometryGfGfpaCases,
  ...geometryGfGfposcCases,
  ...geometryGfGfrrCases,
  ...geometryGfGfsntcCases,
  ...geometryGfGfsubcCases,
  ...geometryGfGfilumCases,
  ...geometryGfGfsepCases,
  ...(configured_gfevnt as ParityCase[]),
  ...(configured_gffove as ParityCase[]),
  ...(configured_gfocce as ParityCase[]),
  ...(userUdf as ParityCase[]),
  ...(userUddc as ParityCase[]),
  ...(userUddf as ParityCase[]),
  ...(userGfudb as ParityCase[]),
  ...(userGfuds as ParityCase[]),
  ...geometryGfGfdistCases,
];

export const stringsCases: ParityCase[] = [
  ...(stringDp2hxCases as ParityCase[]),
  ...(stringHx2dpCases as ParityCase[]),
  ...(stringPrsdpCases as ParityCase[]),
  ...(stringPrsintCases as ParityCase[]),
  ...(stringRepmcCases as ParityCase[]),
  ...(stringRepmctCases as ParityCase[]),
  ...(stringRepmdCases as ParityCase[]),
  ...(stringRepmfCases as ParityCase[]),
  ...(stringRepmiCases as ParityCase[]),
  ...(stringRepmlCases as ParityCase[]),
  ...(stringRepmotCases as ParityCase[]),
  ...(stringNextwdCases as ParityCase[]),
  ...(stringNthwdCases as ParityCase[]),
  ...(stringLparseCases as ParityCase[]),
  ...(stringLparsmCases as ParityCase[]),
  ...(stringLx4decCases as ParityCase[]),
  ...(stringLx4numCases as ParityCase[]),
  ...(stringLx4sgnCases as ParityCase[]),
  ...(stringLx4unsCases as ParityCase[]),
  ...(stringLxqstrCases as ParityCase[]),
  ...(stringCmprssCases as ParityCase[]),
  ...(stringEqstrCases as ParityCase[]),
  ...(stringIswhspCases as ParityCase[]),
  ...(stringLastnbCases as ParityCase[]),
  ...(stringLcaseCases as ParityCase[]),
  ...(stringUcaseCases as ParityCase[]),
  ...(stringMatchiCases as ParityCase[]),
  ...(stringCposCases as ParityCase[]),
  ...(stringCposrCases as ParityCase[]),
  ...(stringNcposCases as ParityCase[]),
  ...(stringNcposrCases as ParityCase[]),
  ...(stringPosCases as ParityCase[]),
  ...(stringPosrCases as ParityCase[]),
  ...(stringEsrchcCases as ParityCase[]),
  ...(stringMatchwCases as ParityCase[]),
];

export const allCases: ParityCase[] = [
  ...stringsCases,
  ...timeCases,
  ...idsNamesCases,
  ...coordsVectorsCases,
  ...cellsWindowsCases,
  ...kernelPoolCases,
  ...kernelsCases,
  ...ephemerisCases,
  ...fileIoCases,
  ...ekCases,
  ...dskCases,
  ...geometryCases,
  ...geometryGfCases,
  ...errorCases,
  ...framesCases,
];
