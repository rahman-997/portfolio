import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { REQUIRED_SECURITY_HEADERS, PRODUCTION_HTML_ROUTES, readDeployCommit } from "../production-header-contract.mjs";

const run = promisify(execFile);
const root = resolve("out");
const canonical = "https://abdulrahman-hajar-portfolio.onrender.com";
const metadata = ["/manifest.webmanifest", "/robots.txt", "/sitemap.xml"];
const mime = {".html":"text/html",".txt":"text/plain",".xml":"application/xml",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".pdf":"application/pdf",".webp":"image/webp",".png":"image/png"};

test("strict production CLI consumes checked metadata once and rejects invalid resources", async () => {
  const sha = readDeployCommit(await readFile(resolve(root,"index.html"),"utf8"), "/");
  const counts = new Map();
  let mode = "valid";
  let base;
  const server = createServer(async (request, response) => {
    try {
      const path = request.url;
      if (!path || !/^\/[a-zA-Z0-9_./-]*$/.test(path) || path.includes("..")) {
        response.writeHead(400).end(); return;
      }
      counts.set(path, (counts.get(path) ?? 0) + 1);
      const page = PRODUCTION_HTML_ROUTES.includes(path);
      const name = page ? path + "index.html" : path;
      let body = await readFile(resolve(root, "." + name));
      const headers = {...REQUIRED_SECURITY_HEADERS, "content-type":mime[extname(name)] ?? "image/png"};
      if (page || metadata.includes(path)) body = Buffer.from(body.toString("utf8").replaceAll(canonical,base));
      if (metadata.includes(path) && counts.get(path) > 1) headers["content-type"] = "text/html";
      if (mode === "bad-mime" && path === "/manifest.webmanifest") headers["content-type"] = "text/html";
      if (mode === "bad-json" && path === "/manifest.webmanifest") body = Buffer.from("not JSON");
      if (mode === "missing-header" && path === "/work/venues-api/") delete headers["x-frame-options"];
      response.writeHead(200,headers).end(body);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise((ok,reject) => {server.once("error",reject);server.listen(0,"127.0.0.1",ok);});
  base = `http://127.0.0.1:${server.address().port}`;
  const execute = async (nextMode, strict = true) => {
    mode = nextMode; counts.clear();
    return run(process.execPath,[fileURLToPath(new URL("../verify-production.mjs",import.meta.url))],{
      timeout:15000, env:{...process.env,PORTFOLIO_URL:base,EXPECTED_GIT_SHA:sha,REQUIRE_SECURITY_HEADERS:String(strict),PRODUCTION_RETRIES:"1",PRODUCTION_RETRY_DELAY_MS:"0",EXPECTED_THEME_COLOR:"#1D1D1D"},
    });
  };
  try {
    const valid = await execute("valid");
    assert.match(valid.stdout,/Production verification passed/);
    for (const path of metadata) assert.equal(counts.get(path),1,`${path} must be fetched once`);
    await assert.rejects(execute("bad-mime"),error => error.code === 1 && /Unexpected content type/.test(error.stderr));
    await assert.rejects(execute("bad-json"),error => error.code === 1 && /SyntaxError/.test(error.stderr));
    await assert.rejects(execute("missing-header"),error => error.code === 1 && /Production security header contract incomplete/.test(error.stderr));
    const advisory = await execute("missing-header",false);
    assert.match(advisory.stderr,/WARNING: Production security header contract incomplete/);
  } finally { await new Promise(ok => server.close(ok)); }
});
