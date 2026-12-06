import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyModule, summarizeBundle } from "../bundle-evidence.mjs";

const file = "static/chunks/example.js";
const report = { finalUrl: "http://127.0.0.1:4197/", audits: { "unused-javascript": { details: { items: [
  { url: "/_next/" + file, totalBytes: 50, wastedBytes: 20 },
  { url: "https://other.invalid/_next/" + file, totalBytes: 100, wastedBytes: 50 },
  { url: "/_next/static/chunks/unknown.js", totalBytes: 25, wastedBytes: 10 },
] } } } };
const fixture = { chunks: [{ files: [file, "static/css/style.css", "static/chunks/../escape.js"], initial: true,
  modules: [{ name: "parent", size: 900, modules: [
    { name: "./node_modules/next/dist/compiled/react-dom/client.js", size: 100 },
    { name: "./app/experience/ProjectExplorer.tsx", size: 20 },
  ] }, { name: "/private/runner/secret.txt", size: 5 }] }] };
test("categorizes package modules without publishing absolute source paths", () => {
  assert.equal(classifyModule("./node_modules/@scope/tool/index.js"), "@scope/tool");
  assert.equal(classifyModule("./node_modules/next/dist/compiled/react-dom/client.js"), "next/compiled/react-dom");
  assert.equal(classifyModule("./app/a.tsx"), "portfolio/app");
  assert.equal(classifyModule("/private/runner/secret.txt"), "other/unknown");
});
test("attributes actual emitted bytes separately from nested module estimates", () => {
  const result = summarizeBundle(fixture, path => { assert.equal(path, file); return Buffer.from("console.log(1);"); }, [{ name: "en-gzip", report }]);
  assert.equal(result.chunks.length, 1);
  assert.equal(result.chunks[0].emittedBytes, 15);
  assert.ok(result.chunks[0].gzipBytes > 0);
  assert.equal(result.chunks[0].groups.reduce((n, g) => n + g.estimatedModuleBytes, 0), 125);
  assert.deepEqual(result.scenarios[0].unused.map(item => item.matched), [true, false]);
  assert.ok(!JSON.stringify(result).includes("private/runner"));
});
test("fails rather than inventing attribution when stats or files are absent", () => {
  assert.throws(() => summarizeBundle({}, () => Buffer.alloc(0), []), /Missing client/);
  assert.throws(() => summarizeBundle(fixture, () => null, []), /Missing emitted asset/);
  assert.throws(() => summarizeBundle({ chunks: [{ files: [file] }] }, () => Buffer.alloc(1), []), /Missing module attribution/);
});
