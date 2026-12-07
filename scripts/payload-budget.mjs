import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Exact V46 PR lab baseline, run 47697786944. Local gzip estimates include
// the document and HTML-referenced JavaScript (even legacy polyfills).
export const BASELINE = Object.freeze({ en: 225375, ar: 227677, tr: 226627 });
export const MAX_GROWTH = 0.05;

export function evaluatePayloadBudget(evidence) {
  const errors = [];
  const measurements = [];
  if (!Array.isArray(evidence?.pages)) return { errors: ["Missing page payload evidence"], measurements };
  const seen = new Set();
  for (const page of evidence.pages) {
    const name = page?.name;
    if (!Object.hasOwn(BASELINE, name) || seen.has(name)) {
      errors.push("Unexpected or duplicate locale: " + String(name));
      continue;
    }
    seen.add(name);
    const { htmlGzipBytes, gzipBytes, combinedGzipBytes } = page;
    if (![htmlGzipBytes, gzipBytes, combinedGzipBytes].every(n => Number.isSafeInteger(n) && n > 0) ||
      combinedGzipBytes !== htmlGzipBytes + gzipBytes) {
      errors.push("Invalid combined payload: " + name);
      continue;
    }
    const limit = Math.floor(BASELINE[name] * (1 + MAX_GROWTH));
    measurements.push({ name, baseline: BASELINE[name], actual: combinedGzipBytes, limit });
    if (combinedGzipBytes > limit) errors.push(name + " combined payload " + combinedGzipBytes + " exceeds " + limit);
  }
  for (const name of Object.keys(BASELINE)) if (!seen.has(name)) errors.push("Missing locale: " + name);
  return { errors, measurements };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file] = process.argv.slice(2);
  if (!file) throw new Error("Expected bundle evidence path");
  const result = evaluatePayloadBudget(JSON.parse(readFileSync(file, "utf8")));
  for (const row of result.measurements) console.log("Payload budget:", row.name, row.actual, "/", row.limit, "gzip bytes; baseline", row.baseline);
  for (const error of result.errors) console.error("::error::" + error);
  if (result.errors.length) process.exitCode = 1;
}
