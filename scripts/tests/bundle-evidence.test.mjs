import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeBundle } from "../bundle-evidence.mjs";

const file = "static/chunks/example.js";
const path = "/_next/" + file;
const report = { finalUrl: "http://127.0.0.1:4197/", audits: {
  "unused-javascript": { details: { items: [
    { url: path, totalBytes: 50, wastedBytes: 20 },
    { url: "https://other.invalid" + path, totalBytes: 100, wastedBytes: 50 },
    { url: "/_next/static/chunks/unknown.js", totalBytes: 25, wastedBytes: 10 },
  ] } },
  "network-requests": { details: { items: [
    { url: path }, { url: path + "?cache=1" }, { url: "https://other.invalid" + path },
  ] } },
} };
test("measures emitted assets and joins only local Lighthouse rows", () => {
  const result = summarizeBundle([file, "static/css/style.css", "static/chunks/../escape.js"], name => {
    assert.equal(name, file); return Buffer.from("console.log(1);");
  }, [{ name: "en-gzip", report }]);
  assert.equal(result.chunks.length, 1);
  assert.equal(result.chunks[0].emittedBytes, 15);
  assert.ok(result.chunks[0].gzipBytes > 0);
  assert.deepEqual(result.scenarios[0].unused.map(item => item.matched), [true, false]);
  assert.equal(result.scenarios[0].requestedChunkCount, 1);
  assert.equal(result.scenarios[0].requestedEmittedBytes, 15);
  assert.equal(result.scenarios[0].requestedGzipBytes, result.chunks[0].gzipBytes);
});
test("does not claim zero transfer when network-request evidence is absent", () => {
  const result = summarizeBundle([file], () => Buffer.alloc(1), [{ name: "missing", report: { finalUrl: report.finalUrl } }]);
  assert.equal(result.scenarios[0].requestedGzipBytes, null);
  assert.equal(result.scenarios[0].requestedEmittedBytes, null);
});
test("fails on missing or duplicate emitted evidence", () => {
  assert.throws(() => summarizeBundle([], () => Buffer.alloc(0), []), /No emitted/);
  assert.throws(() => summarizeBundle([file], () => null, []), /Missing emitted asset/);
  assert.throws(() => summarizeBundle([file, file], () => Buffer.alloc(1), []), /Duplicate emitted/);
});
