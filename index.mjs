/**
 * jadedecoder-sg-helper (MIT License)
 * Lightweight hydrostatic Specific Gravity (SG) calculator and 84-mineral matcher
 * for preliminary non-destructive jade screening.
 *
 * Full online calculator & AI photo pre-lab triage: https://jadedecoder.com
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const MINERALS_SG_BASELINE = JSON.parse(
  fs.readFileSync(path.join(__dirname, "minerals_sg_baseline.json"), "utf8")
);

/**
 * Computes hydrostatic specific gravity from dry weight and submerged displaced weight.
 * @param {number} dryGrams - Weight of unmounted stone in air (grams)
 * @param {number} displacedGrams - Apparent weight increase when suspended in distilled water (grams)
 * @returns {number} Specific Gravity rounded to 3 decimal places
 */
export function calculateHydrostaticSG(dryGrams, displacedGrams) {
  if (!(dryGrams > 0) || !(displacedGrams > 0) || displacedGrams >= dryGrams) {
    throw new RangeError("Invalid weights: dryGrams and displacedGrams must be > 0, and displacedGrams < dryGrams.");
  }
  return Number((dryGrams / displacedGrams).toFixed(3));
}

/**
 * Matches a measured SG reading against the 84-mineral jade & simulant baseline.
 * Note: SG alone cannot prove Type A vs. Type B/C treatment or archaeological age.
 */
export function matchJadeMinerals(sg, tolerance = 0.04) {
  return MINERALS_SG_BASELINE.filter(
    (m) => sg >= m.sg_min - tolerance && sg <= m.sg_max + tolerance
  ).sort((a, b) => Math.abs(a.sg_typical - sg) - Math.abs(b.sg_typical - sg));
}

/**
 * Basic keyword triage for Chinese GB/T 16552 certificate conclusions.
 * For full OCR & 7-point anti-forgery verification, use https://jadedecoder.com/tools/certificate-checker
 */
export function screenCertificateText(text) {
  const s = String(text ?? "");
  const flags = [];
  if (/(处理|染色|充填|漂白|覆膜)/.test(s)) flags.push("TREATMENT_DISCLOSED_NOT_TYPE_A");
  if (/(石英岩玉|钠长石玉|蛇纹石玉|碳酸盐质玉|玻璃|料器)/.test(s)) flags.push("NON_JADE_SIMULANT_SPECIES");
  if (!/CMA/i.test(s)) flags.push("MISSING_CMA_ACCREDITATION_MENTION");
  return {
    passedBasicKeywords: flags.length === 0,
    flags,
    note: "Basic keyword screening only. Always verify CMA seal, exact 0.01g weight, and official lab URL.",
  };
}
