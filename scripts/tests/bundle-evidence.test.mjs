import { test } from "node:test";
import assert from "node:assert/strict";
import { scriptPaths, summarizeBundle } from "../bundle-evidence.mjs";

const path = "/_next/static/chunks/example.js";
const dynamic = "/_next/static/chunks/dynamic.js";
const html = '<script src="' + path + '" async></script><script src="' + path + '"></script>';
const report = { finalUrl: "http://127.0.0.1:4197/", audits: { "unused-javascript": { details: { items: [
  { url: path, totalBytes: 50, wastedBytes: 20 },
  { url: "https://other.invalid" + path, totalBytes: 100, wastedBytes: 50 },
  { url: dynamic, totalBytes: 25, wastedBytes: 10 },
] } } } };
test("deduplicates local JS references and rejects foreign or traversing paths", () => {
  assert.deepEqual(scriptPaths(html + '<script src="https://outside.invalid/a.js"></script><script src="/_next/static/chunks/../secret.js"></script>'), [path]);
});
test("measures emitted assets and distinguishes HTML references from dynamic chunks", () => {
  const result = summarizeBundle(p => { assert.ok([path, dynamic].includes(p)); return Buffer.from("console.log(1);"); },
    [{ name: "en", html }, { name: "ar", html }], [{ name: "en-gzip", report }, { name: "ar-gzip", report }]);
  assert.equal(result.chunks.length, 2);
  assert.equal(result.pages[0].emittedBytes, 15);
  assert.ok(result.pages[0].gzipBytes > 0);
  assert.equal(result.pages[0].htmlBytes, Buffer.byteLength(html));
  assert.ok(result.pages[0].htmlGzipBytes > 0);
  assert.equal(result.pages[0].combinedBytes, result.pages[0].htmlBytes + result.pages[0].emittedBytes);
  assert.equal(result.pages[0].combinedGzipBytes, result.pages[0].htmlGzipBytes + result.pages[0].gzipBytes);
  for (const scenario of result.scenarios) assert.deepEqual(scenario.unused.map(row => row.referencedByHtml), [true, false]);
  assert.deepEqual(result.chunks.find(row => row.path === path).routes, ["en", "ar"]);
});
test("missing HTML scripts and unavailable assets fail explicitly", () => {
  assert.throws(() => summarizeBundle(() => Buffer.alloc(0), [{ name: "en", html: "" }], []), /No emitted scripts/);
  assert.throws(() => summarizeBundle(() => null, [{ name: "en", html }], []), /Missing emitted asset/);
});

test("counts UTF-8 document bytes, not character count", () => {
  const localizedHtml = html + "<h1>مرحبا بالعالم</h1>";
  const result = summarizeBundle(() => Buffer.from("x"), [{name: "ar", html: localizedHtml}], []);
  assert.equal(result.pages[0].htmlBytes, Buffer.byteLength(localizedHtml));
  assert.ok(result.pages[0].htmlBytes > localizedHtml.length);
});
