import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

const safeFile = (file) => typeof file === "string" &&
  /^static\/chunks\/[A-Za-z0-9_./-]+\.js$/.test(file) &&
  !file.split("/").some(part => part === "." || part === ".." || part === "");
const finite = value => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;

// Publish package-level labels, never raw webpack identifiers or runner paths.
export function classifyModule(name) {
  if (typeof name !== "string") return "other/unknown";
  const normalized = name.replaceAll("\\", "/");
  const compiled = normalized.match(/(?:^|\/)node_modules\/next\/dist\/compiled\/([A-Za-z0-9_-]+)(?:\/|$)/);
  if (compiled) return "next/compiled/" + compiled[1];
  const matches = [...normalized.matchAll(/(?:^|\/)node_modules\/((?:@[A-Za-z0-9_.-]+\/)?[A-Za-z0-9_.-]+)(?:\/|$)/g)];
  if (matches.length) return matches.at(-1)[1];
  if (/^(?:\.\/)?app\//.test(normalized)) return "portfolio/app";
  if (/webpack\/runtime\//.test(normalized)) return "webpack/runtime";
  return "other/unknown";
}

function groupsFor(modules) {
  const groups = new Map();
  function visit(module) {
    if (!module || typeof module !== "object") return;
    const children = module.modules ?? module.children;
    if (Array.isArray(children) && children.length) {
      children.forEach(visit);
      return; // Avoid counting a concatenated parent and its children twice.
    }
    const bytes = finite(module.size);
    if (bytes === null) return;
    const key = classifyModule(module.name);
    const old = groups.get(key) ?? { group: key, estimatedModuleBytes: 0, modules: 0 };
    old.estimatedModuleBytes += bytes;
    old.modules++;
    groups.set(key, old);
  }
  (Array.isArray(modules) ? modules : []).forEach(visit);
  return [...groups.values()].sort((a, b) => b.estimatedModuleBytes - a.estimatedModuleBytes || a.group.localeCompare(b.group));
}

export function summarizeBundle(stats, readAsset, reports) {
  if (!Array.isArray(stats?.chunks)) throw new Error("Missing client webpack chunk evidence");
  const chunks = new Map();
  for (const chunk of stats.chunks) {
    for (const file of (chunk.files ?? [])) {
      if (!safeFile(file)) continue;
      const asset = readAsset(file);
      if (!Buffer.isBuffer(asset)) throw new Error("Missing emitted asset: " + file);
      const path = "/_next/" + file;
      const entry = {
        path, emittedBytes: asset.length, gzipBytes: gzipSync(asset).length,
        initial: chunk.initial === true, groups: groupsFor(chunk.modules),
        filteredModules: finite(chunk.filteredModules),
      };
      if (chunks.has(path)) throw new Error("Duplicate emitted chunk: " + path);
      chunks.set(path, entry);
    }
  }
  if (!chunks.size) throw new Error("No emitted JavaScript chunks found");
  if (![...chunks.values()].some(chunk => chunk.groups.length)) throw new Error("Missing module attribution");
  const scenarios = reports.map(({ name, report }) => {
    const origin = new URL(report.finalUrl).origin;
    const items = report.audits?.["unused-javascript"]?.details?.items ?? [];
    const unused = [];
    for (const item of items) {
      let url;
      try { url = new URL(item.url, origin); } catch { continue; }
      if (url.origin !== origin || !url.pathname.startsWith("/_next/") || !safeFile(url.pathname.slice(7))) continue;
      unused.push({
        path: url.pathname, matched: chunks.has(url.pathname),
        auditTotalBytes: finite(item.totalBytes), estimatedUnusedBytes: finite(item.wastedBytes),
      });
    }
    return { name, unused };
  });
  return {
    scope: "Client webpack build and local Lighthouse; not production field measurements.",
    caveat: "Module estimates are not compressed transfer sizes or safe-removal estimates. Lighthouse unused bytes do not prove code is unnecessary.",
    chunks: [...chunks.values()].sort((a, b) => b.gzipBytes - a.gzipBytes || a.path.localeCompare(b.path)),
    scenarios,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [statsPath, outputDir, reportPath, ...lhPaths] = process.argv.slice(2);
  if (!statsPath || !outputDir || !reportPath || !lhPaths.length) throw new Error("Expected stats, export, output and Lighthouse reports");
  const readJson = path => JSON.parse(readFileSync(path, "utf8"));
  const evidence = summarizeBundle(readJson(statsPath), file => readFileSync(join(outputDir, "_next", file)),
    lhPaths.map(path => ({ name: basename(path), report: readJson(path) })));
  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, JSON.stringify(evidence, null, 2) + "\n");
  console.log("Bundle evidence:", evidence.chunks.length, "chunks");
  for (const chunk of evidence.chunks.slice(0, 8)) console.log(chunk.path, chunk.gzipBytes, "gzip bytes;", chunk.groups.slice(0, 4).map(group => group.group + "=" + group.estimatedModuleBytes).join(", "));
  for (const scenario of evidence.scenarios) console.log(scenario.name, "matched unused-JS rows", scenario.unused.filter(item => item.matched).length, "/", scenario.unused.length);
}
