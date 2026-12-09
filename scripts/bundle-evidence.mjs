import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

const safePath = path => typeof path === "string" &&
  /^\/_next\/static\/chunks\/[A-Za-z0-9_./-]+\.js$/.test(path) &&
  !path.split("/").slice(1).some(part => part === "." || part === ".." || part === "");
const numeric = value => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;

// Read emitted HTML and local Lighthouse requests, not internal webpack state.
// This keeps the verified production compiler configuration unchanged.
export function scriptPaths(html) {
  if (typeof html !== "string") throw new TypeError("Expected emitted HTML");
  return [...new Set([...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)]
    .map(match => match[1]).filter(safePath))].sort();
}

export function summarizeBundle(readAsset, routes, reports) {
  const chunks = new Map();
  function add(path) {
    if (!chunks.has(path)) {
      const asset = readAsset(path);
      if (!Buffer.isBuffer(asset)) throw new Error("Missing emitted asset: " + path);
      chunks.set(path, { path, emittedBytes: asset.length, gzipBytes: gzipSync(asset).length, routes: [] });
    }
    return chunks.get(path);
  }
  const pages = routes.map(({ name, html }) => {
    const paths = scriptPaths(html);
    if (!paths.length) throw new Error("No emitted scripts: " + name);
    for (const path of paths) add(path).routes.push(name);
    const emittedBytes = paths.reduce((n, p) => n + chunks.get(p).emittedBytes, 0);
    const gzipBytes = paths.reduce((n, p) => n + chunks.get(p).gzipBytes, 0);
    const document = Buffer.from(html, "utf8");
    const htmlBytes = document.length;
    const htmlGzipBytes = gzipSync(document).length;
    return { name, paths, emittedBytes, gzipBytes, htmlBytes, htmlGzipBytes,
      combinedBytes: htmlBytes + emittedBytes, combinedGzipBytes: htmlGzipBytes + gzipBytes };
  });
  const scenarios = reports.map(({ name, report }) => {
    const origin = new URL(report.finalUrl).origin;
    const items = report.audits?.["unused-javascript"]?.details?.items ?? [];
    const unused = [];
    for (const item of items) {
      let url;
      try { url = new URL(item.url, origin); } catch { continue; }
      if (url.origin !== origin || !safePath(url.pathname)) continue;
      const referencedByHtml = (chunks.get(url.pathname)?.routes.length ?? 0) > 0;
      const chunk = add(url.pathname);
      unused.push({ path: url.pathname, referencedByHtml, emittedBytes: chunk.emittedBytes,
        gzipBytes: chunk.gzipBytes, auditTotalBytes: numeric(item.totalBytes), estimatedUnusedBytes: numeric(item.wastedBytes) });
    }
    return { name, unused };
  });
  return {
    scope: "Emitted static HTML and local Lighthouse; not production field measurements.",
    caveat: "HTML script references are not a complete network trace. Combined sizes include the HTML and referenced JS only (including legacy polyfills), not CSS, images or additional requests. Gzip sizes are local estimates. No module/package ownership or removable-code claim is made.",
    pages, chunks: [...chunks.values()].sort((a, b) => b.gzipBytes - a.gzipBytes || a.path.localeCompare(b.path)), scenarios,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [outputDir, reportPath, ...lhPaths] = process.argv.slice(2);
  if (!outputDir || !reportPath || !lhPaths.length) throw new Error("Expected export, output and Lighthouse reports");
  const routes = [["en", "index.html"], ["ar", "ar/index.html"], ["tr", "tr/index.html"]]
    .map(([name, path]) => ({ name, html: readFileSync(join(outputDir, path), "utf8") }));
  const evidence = summarizeBundle(path => readFileSync(join(outputDir, path.slice(1))), routes,
    lhPaths.map(path => ({ name: basename(path), report: JSON.parse(readFileSync(path, "utf8")) })));
  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, JSON.stringify(evidence, null, 2) + "\n");
  for (const page of evidence.pages) {
    console.log("Initial HTML scripts:", page.name, page.paths.length, page.emittedBytes, "raw bytes;", page.gzipBytes, "gzip bytes");
    console.log("Document and scripts:", page.name, "HTML", page.htmlBytes, "raw bytes;", page.htmlGzipBytes, "gzip bytes; combined", page.combinedBytes, "raw bytes;", page.combinedGzipBytes, "gzip bytes");
  }
  for (const chunk of evidence.chunks.slice(0, 8)) console.log("Chunk:", chunk.path, chunk.gzipBytes, "gzip bytes; routes:", chunk.routes.join(","));
  for (const scenario of evidence.scenarios) console.log("Lighthouse unused JS:", scenario.name, scenario.unused.map(row => row.path + "=" + row.estimatedUnusedBytes).join(", "));
}
