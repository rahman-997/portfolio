import test from "node:test";
import assert from "node:assert/strict";
import { BASELINE, evaluatePayloadBudget } from "../payload-budget.mjs";

const baseline = () => ({pages: Object.entries(BASELINE).map(([name, combinedGzipBytes]) => ({
  name, combinedGzipBytes, htmlGzipBytes: 30000, gzipBytes: combinedGzipBytes - 30000,
}))});
test("V46 exact baseline passes all locales", () => {
  const result = evaluatePayloadBudget(baseline());
  assert.deepEqual(result.errors, []);
  assert.equal(result.measurements.length, 3);
});
test("growth beyond five percent blocks the locale", () => {
  const input = baseline();
  input.pages[1].gzipBytes += 12000;
  input.pages[1].combinedGzipBytes += 12000;
  assert.match(evaluatePayloadBudget(input).errors[0], /ar combined payload/);
});
test("missing, duplicate, inconsistent and invalid data fail closed", () => {
  assert.ok(evaluatePayloadBudget({}).errors.length);
  const input = baseline();
  input.pages[0].combinedGzipBytes++;
  input.pages[1].gzipBytes = NaN;
  input.pages[2].name = "en";
  assert.equal(evaluatePayloadBudget(input).errors.length, 4);
});
