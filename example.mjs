import { calculateHydrostaticSG, matchJadeMinerals, screenCertificateText } from "./index.mjs";

const sg = calculateHydrostaticSG(50.0, 15.02);
console.log("Measured SG:", sg);
console.log("Top candidate minerals:", matchJadeMinerals(sg).slice(0, 5));
console.log("Certificate check:", screenCertificateText("鉴定结论：翡翠(处理) 总质量：48.26g CMA"));
