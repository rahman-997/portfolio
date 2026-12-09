import { assertAtlasProductionContract } from "./atlas-production-contract.mjs";
import { assessProductionPage, assessProductionPageSet, PRODUCTION_HTML_ROUTES, validateExpectedSha, parseSecurityHeaderMode, assertDeployCommit, assertProductionResponse, assertProductionDocumentIdentity, assertDocumentReferrerPolicy } from "./production-header-contract.mjs";

const baseUrl = (process.env.PORTFOLIO_URL ?? "https://abdulrahman-hajar-portfolio.onrender.com").replace(/\/$/, "");
const expectedSha = process.env.EXPECTED_GIT_SHA === undefined ? null : process.env.EXPECTED_GIT_SHA.trim();
validateExpectedSha(expectedSha);
const requireSecurityHeaders = parseSecurityHeaderMode(process.env.REQUIRE_SECURITY_HEADERS);
if (requireSecurityHeaders && expectedSha === null) throw new Error("Strict release acceptance requires EXPECTED_GIT_SHA");
const retryCount = Number(process.env.PRODUCTION_RETRIES ?? 18);
const retryDelayMs = Number(process.env.PRODUCTION_RETRY_DELAY_MS ?? 10000);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(path, { attempts = 3, timeoutMs = 20000 } = {}) {
  const url = `${baseUrl}${path}`;
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs),
        headers: { "user-agent": "portfolio-production-verifier/1.0" },
      });
      if (response.ok) return response;
      lastError = new Error(`${url} returned ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < attempts) await sleep(Math.min(retryDelayMs, 5000));
  }
  throw lastError;
}

async function waitForExpectedDeploy() {
  if (!expectedSha) return;
  for (let attempt = 1; attempt <= retryCount; attempt += 1) {
    try {
      const response = await request("/", { attempts: 1 });
      const html = await response.text();
      assertDeployCommit(html, "/", expectedSha);
      return;
    } catch (error) {
      console.log(`Deploy check ${attempt}/${retryCount}: ${error.message}`);
    }
    if (attempt < retryCount) await sleep(retryDelayMs);
  }
  throw new Error(`Production did not reach expected commit ${expectedSha} within the retry window`);
}

await waitForExpectedDeploy();

const requiredPaths = [
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/opengraph-image",
  "/twitter-image",
  "/Abdulrahman-Hajar-Resume.pdf",
  "/Abdulrahman-Hajar-Frontend-Resume.pdf",
  "/projects/fitflow-real-interface.webp",
  "/projects/mizan-live-dashboard.webp",
  "/projects/bookhaven-real-interface.webp",
  "/briefs/project-brief-en.txt",
  "/briefs/project-brief-ar.txt",
  "/briefs/project-brief-tr.txt",
];

// Consume metadata only from the same response that passed the resource contract.
const checkedTextResources = new Map();
const textResourcePaths = new Set(["/manifest.webmanifest", "/robots.txt", "/sitemap.xml"]);
for (const path of requiredPaths) {
  const response = await request(path);
  if (!response.ok) throw new Error(`${path} failed with ${response.status}`);
  if (requireSecurityHeaders) {
    const allowedTypes = path.endsWith(".txt") ? ["text/plain"]
      : path.endsWith(".xml") ? ["application/xml", "text/xml"]
      : path.endsWith(".webmanifest") ? ["application/manifest+json", "application/json"]
      : path.endsWith(".svg") ? ["image/svg+xml"]
      : path.endsWith(".pdf") ? ["application/pdf"]
      : path.endsWith(".webp") ? ["image/webp"]
      : ["image/png"];
    assertProductionResponse(response, `${baseUrl}${path}`, allowedTypes);
  }
  if (textResourcePaths.has(path)) checkedTextResources.set(path, await response.text());
  else await response.body?.cancel();
}

const documents = new Map();
const headerEvidence = [];
for (const path of PRODUCTION_HTML_ROUTES) {
  const response = await request(path);
  const html = await response.text();
  assertProductionDocumentIdentity(response, `${baseUrl}${path}`, html);
  if (requireSecurityHeaders) assertDocumentReferrerPolicy(html, path);
  documents.set(path, html);
  headerEvidence.push(assessProductionPage(path, html, response.headers, expectedSha));
}
const incompleteHeaders = assessProductionPageSet(headerEvidence, expectedSha);
console.log("Production document identity verified across " + headerEvidence.length + " routes at " + headerEvidence[0].commit);
const homeHtml = documents.get("/");
for (const expected of [
  "Abdulrahman Hajar",
  `<link rel="canonical" href="${baseUrl}/"`,
  "data-deploy-commit=",
]) {
  if (!homeHtml.includes(expected)) throw new Error(`Homepage production contract missing: ${expected}`);
}

// Guard new trilingual homepage sections on the deployed site, not only in build output.
for (const [path, lang, dir] of [["/", "en", "ltr"], ["/ar/", "ar", "rtl"], ["/tr/", "tr", "ltr"]]) {
  const html = documents.get(path);
  if (!html.includes(`<html lang="${lang}"`)) {
    throw new Error(`Deployed ${path} has the wrong document language ${lang}`);
  }
  if (lang !== "en" && !new RegExp(`<html[^>]*dir="${dir}"`).test(html)) {
    throw new Error(`Deployed ${path} has the wrong text direction ${dir}`);
  }
  for (const id of ["highlights", "process", "collaborate", "faq", "hero-cv-context"]) {
    if (!html.includes(`id="${id}"`)) {
      throw new Error(`Deployed ${path} is missing section #${id}`);
    }
  }
  for (const slug of ["eventify", "bookhaven", "fitflow", "mizan", "venues-api"]) {
    if (!html.includes(`/work/${slug}/`)) {
      throw new Error(`Deployed ${path} is missing case study evidence ${slug}`);
    }
  }
}
console.log("Production V5 verified: sections, recruiter context and evidence links in EN/AR/TR.");

const atlasContract = assertAtlasProductionContract(homeHtml);
console.log(`Production AI Atlas verified: ${atlasContract.nodeCount} disciplines, ${atlasContract.verifiedModes} modes`);

if (expectedSha && !homeHtml.includes(`data-deploy-commit="${expectedSha}"`)) {
  throw new Error(`Homepage deploy marker does not match expected SHA ${expectedSha}`);
}

const manifest = JSON.parse(checkedTextResources.get("/manifest.webmanifest"));
// Preserve V35 identity, allowing explicit legacy observation.
const expectedThemeColor = process.env.EXPECTED_THEME_COLOR ?? "#1D1D1D";
if (manifest.theme_color !== expectedThemeColor || manifest.background_color !== expectedThemeColor) {
  throw new Error("Production manifest theme colors do not match the portfolio identity");
}
for (const icon of ["/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-512.png"]) {
  if (!manifest.icons?.some((entry) => entry.src === icon)) {
    throw new Error(`Production manifest is missing ${icon}`);
  }
}

const robots = checkedTextResources.get("/robots.txt");
if (!robots.includes(`Host: ${baseUrl}`) || !robots.includes(`Sitemap: ${baseUrl}/sitemap.xml`)) {
  throw new Error("Production robots.txt does not use the canonical host");
}

const sitemap = checkedTextResources.get("/sitemap.xml");
for (const path of ["/", "/ar/", "/tr/", "/resume/", "/work/eventify/", "/work/bookhaven/", "/work/fitflow/", "/work/mizan/", "/work/venues-api/"]) {
  if (!sitemap.includes(`<loc>${baseUrl}${path}</loc>`)) throw new Error(`Production sitemap missing ${path}`);
}

const fitflow = documents.get("/work/fitflow/");
if (!fitflow.includes("/projects/fitflow-real-interface.webp")) throw new Error("FitFlow production case study lost its local cover");
if (fitflow.includes(`property="og:image" content="${baseUrl}/projects/fitflow-cover.svg"`)) {
  throw new Error("FitFlow production OpenGraph metadata must not use SVG");
}

const eventify = documents.get("/work/eventify/");
if (!eventify.includes('data-study-availability="limited"') || !eventify.includes('data-study-demo="limited"')) throw new Error("Eventify preview limitations must remain disclosed");
if (requireSecurityHeaders) {
  const bookhaven = documents.get("/work/bookhaven/");
  if (!bookhaven.includes('data-study-availability="limited"') || !bookhaven.includes('data-study-demo="limited"') || !bookhaven.includes("demo data may reset after sleep, restart, or redeployment")) {
    throw new Error("BookHaven preview and storage limitations must remain disclosed");
  }
}
const venues = documents.get("/work/venues-api/");
if (!venues.includes("https://venues-api-rahman.onrender.com/health")) {
  throw new Error("Venues API production proof must target the verified health endpoint");
}

if(incompleteHeaders.length) {
  const summary=incompleteHeaders.map(item=>item.path+": "+item.checks.filter(check=>check.status!=="pass").map(check=>check.name+"="+check.status).join(", ")).join("; ");
  const message="Production security header contract incomplete: "+summary;
  if(requireSecurityHeaders) throw new Error(message);
  console.warn("WARNING: "+message);
  console.warn("Functional smoke checks do not certify hosting security headers.");
}
console.log(`Production verification passed for ${baseUrl}${expectedSha ? ` at ${expectedSha}` : ""}.`);
