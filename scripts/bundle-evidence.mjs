import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

const safeFile = (file) => typeof file === "string" &&
  /^static\/chunks\/[A-Za-z0-9_./-]+\.js$/.test(file) &&
  !file.split("/").some(part => part === "." || part === ".." || part === "");
const finite = value => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;

export function summarizeBundle(files, readAsset, reports) {
  if (!Array.isArray(files)) throw new Error("Missing emitted file inventory");
  const chunks = new Map();
  for (const file of files) {
    if (!safeFile(file)) continue;
    const asset = readAsset(file);
    if (!Buffer.isBuffer(asset)) throw new Error("Missing emitted asset: " + file);
    const path = "/_next/" + file;
    if (chunks.has(path)) throw new Error("Duplicate emitted chunk: " + path);
    chunks.set(path, { path, emittedBytes: asset.length, gzipBytes: gzipSync(asset).length });
  }
  if (!chunks.size) throw new Error("No emitted JavaScript chunks found");
  const scenarios = reports.map(({ name, report }) => {
    const origin = new URL(report.finalUrl).origin;
    const items = report.audits?.["unused-javascript"]?.details?.items ?? [];
    const unused = [];
    for (const item of items) {
      let url;
      try { url = new URL(item.url, origin); } catch { continue; }
      if (url.origin !== origin || !url.pathname.startsWith("/_next/") || !safeFile(url.pathname.slice(7))) continue;
      unused.push({ path: url.pathname, matched: chunks.has(url.pathname),
        auditTotalBytes: finite(item.totalBytes), estimatedUnusedBytes: finite(item.wastedBytes) });
    }
    const requested = new Set();
    for (const item of report.audits?.["network-requests"]?.details?.items ?? []) {
      let url;
      try { url = new URL(item.url, origin); } catch { continue; }
      if (url.origin === origin && chunks.has(url.pathname)) requested.add(url.pathname);
    }
    const observed = [...requested].map(path => chunks.get(path));
    return { name, unused, requestedChunkCount: observed.length,
      requestedEmittedBytes: observed.length ? observed.reduce((sum, row) => sum + row.emittedBytes, 0) : null,
      requestedGzipBytes: observed.length ? observed.reduce((sum, row) => sum + row.gzipBytes, 0) : null };
  });
  return {
    scope: "Normal static export and local Lighthouse; not production field measurements.",
    caveat: "gzip estimates are local recompression, not observed network transfers. No module attribution or safe-removal claims.",
    chunks: [...chunks.values()].sort((a, b) => b.gzipBytes - a.gzipBytes || a.path.localeCompare(b.path)),
    scenarios,
  };
}

function walk(directory, prefix = "static/chunks") {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const relative = prefix + "/" + entry.name;
    if (entry.isDirectory()) return walk(join(directory, entry.name), relative);
    return entry.isFile() && safeFile(relative) ? [relative] : [];
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [outputDir, reportPath, ...lhPaths] = process.argv.slice(2);
  if (!outputDir || !reportPath || !lhPaths.length) throw new Error("Expected export, output and Lighthouse reports");
  const files = walk(join(outputDir, "_next", "static", "chunks"));
  const evidence = summarizeBundle(files, file => readFileSync(join(outputDir, "_next", file)),
    lhPaths.map(path => ({ name: basename(path), report: JSON.parse(readFileSync(path, "utf8")) })));
  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, JSON.stringify(evidence, null, 2) + "\n");
  console.log("Bundle evidence:", evidence.chunks.length, "chunks");
  for (const chunk of evidence.chunks.slice(0, 8)) console.log(chunk.path, chunk.gzipBytes, "local gzip bytes");
  for (const scenario of evidence.scenarios) console.log(scenario.name, "matched unused-JS rows", scenario.unused.filter(item => item.matched).length, "/", scenario.unused.length, "requested gzip bytes", scenario.requestedGzipBytes);
}
