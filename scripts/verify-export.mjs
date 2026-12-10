import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { extname, join, relative } from "node:path";
import { internalTargetExists } from "./export-link-target.mjs";
import { assertAtlasProductionContract } from "./atlas-production-contract.mjs";
import { assertDocumentReferrerPolicy } from "./production-header-contract.mjs";

const root = process.cwd();
const outDir = join(root, "out");

const requiredPaths = [
  "index.html",
  "404.html",
  "resume/index.html",
  "resume.html",
  "work/eventify/index.html",
  "work/bookhaven/index.html",
  "work/fitflow/index.html",
  "work/mizan/index.html",
  "work/venues-api/index.html",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  "favicon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "icons/instagram-avatar.png",
  "opengraph-image",
  "twitter-image",
  "Abdulrahman-Hajar-Resume.pdf",
  "Abdulrahman-Hajar-Frontend-Resume.pdf",
  "Abdulrahman-Hajar-Frontend-Resume.html",
  "projects/fitflow-cover.svg",
  "projects/fitflow-real-interface.webp",
  "projects/mizan-live-dashboard.webp",
];

const missing = requiredPaths.filter((path) => !existsSync(join(outDir, path)));
if (missing.length) {
  console.error("Export verification failed. Missing required output:");
  for (const path of missing) console.error(`- out/${path}`);
  process.exit(1);
}

const textExtensions = new Set([".html", ".txt", ".xml", ".json", ".webmanifest", ".js", ".css", ".svg"]);
const forbiddenOutput = [
  ["legacy Netlify hostname", "abdulrahman-hajjar-dev.netlify.app"],
  ["legacy Netlify hostname", "abdulrahman-hajar-dev.netlify.app"],
  ["legacy FitFlow hostname", "fitflow-gym-online.netlify.app"],
  ["legacy visible name", "Abdulrahman Hajjar"],
  ["generation disclosure", "AI generated"],
  ["generation disclosure", "ChatGPT"],
];

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

const files = walk(outDir).filter((file) => statSync(file).isFile());
const findings = [];
const brokenInternalLinks = [];


for (const file of files) {
  if (!textExtensions.has(extname(file))) continue;
  const content = readFileSync(file, "utf8");

  for (const [label, value] of forbiddenOutput) {
    if (content.includes(value)) findings.push({ file: relative(root, file), label, value });
  }

  if (extname(file) === ".html") {
    assertDocumentReferrerPolicy(content, relative(root, file));
    for (const match of content.matchAll(/href=["']([^"']+)["']/gi)) {
      const href = match[1];
      if (/^(?:https?:|mailto:|tel:|javascript:|data:)/i.test(href)) continue;
      if (!internalTargetExists(outDir, href)) brokenInternalLinks.push({ file: relative(root, file), href });
    }
  }
}

if (findings.length) {
  console.error("Export verification found forbidden/stale public content:");
  for (const finding of findings) console.error(`- ${finding.file}: ${finding.label} (${finding.value})`);
  process.exit(1);
}

if (brokenInternalLinks.length) {
  console.error("Export verification found broken internal links:");
  for (const finding of brokenInternalLinks) console.error(`- ${finding.file}: ${finding.href}`);
  process.exit(1);
}

const canonicalHost = "https://abdulrahman-hajar-portfolio.onrender.com";
const homeHtml = readFileSync(join(outDir, "index.html"), "utf8");
if (!homeHtml.includes(`<link rel="canonical" href="${canonicalHost}/"`)) {
  throw new Error("Homepage canonical URL must use the primary Render portfolio hostname");
}

// Personal brand links must be rendered as real, safe links in all three locales.
for (const route of ["index.html", "ar/index.html", "tr/index.html"]) {
  const html = readFileSync(join(outDir, route), "utf8");
  if (!html.includes("data-editorial-hero")) throw new Error("Editorial hero missing: " + route);
  if (!html.includes("data-rahman-signature") || !html.includes('src="/favicon.svg"')) {
    throw new Error("Personal signature missing: " + route);
  }
  const link = [...html.matchAll(/<a\b[^>]*>/gi)].map(match => match[0])
    .find(tag => tag.includes('data-personal-instagram') &&
      tag.includes('href="https://www.instagram.com/eng.rahman97/"'));
  const profileNav = html.match(/<nav\b[^>]*data-brand-profiles[^>]*>[\s\S]*?<\/nav>/i)?.[0];
  for (const url of ["https://github.com/rahman-997", "https://www.linkedin.com/in/abdulrahman-hajar-5430281a1/", "https://www.instagram.com/eng.rahman97/"]) {
    const anchor = profileNav && [...profileNav.matchAll(/<a\b[^>]*>/gi)].map(match => match[0]).find(tag => tag.includes('href="' + url + '"'));
    if (!anchor || !anchor.includes('target="_blank"') || !anchor.includes('rel="noopener noreferrer"')) {
      throw new Error("Hero profile navigation missing or unsafe: " + route + " " + url);
    }
  }
  if (!link || !link.includes('target="_blank"') ||
      !link.includes('rel="noopener noreferrer"') || !link.includes('aria-label="')) {
    throw new Error("Personal Instagram link missing or unsafe: " + route);
  }
}
// Premium product theatre must remain fully static-exportable and source-backed.
for (const marker of [
  "data-featured-showcase",
  "/projects/fitflow-real-interface.webp",
  "FitFlow",
  "Mizan Finance",
  "Choose a featured project",
]) {
  if (!homeHtml.includes(marker)) {
    throw new Error("Featured project theatre regression: " + marker);
  }
}
const spotlightSource = readFileSync(join(root, "app/experience/FeaturedShowcase.tsx"), "utf8");
const spotlightData = readFileSync(join(root, "app/experience/featured-showcase-data.ts"), "utf8");
for (const marker of [
  'aria-pressed={selected === item.id}',
  'onClick={() => { if (selected !== item.id) { setHasSelected(true); setSelected(item.id); } }}',
  'data-user-selected={hasSelected ? "true" : "false"}',
  'const [hasSelected, setHasSelected] = useState(false);',
  "/projects/mizan-live-dashboard.webp",
  "prefers-reduced-motion",
]) {
  const source = marker === "prefers-reduced-motion"
    ? readFileSync(join(root, "app/experience/FeaturedShowcase.module.css"), "utf8")
    : marker === "/projects/mizan-live-dashboard.webp" ? spotlightData : spotlightSource;
  if (!source.includes(marker)) {
    throw new Error("Featured showcase interaction/accessibility contract missing: " + marker);
  }
}

// Verify the projected records reach the static page, not just the source file.
for (const route of ["index.html", "ar/index.html", "tr/index.html"]) {
  const html = readFileSync(join(outDir, route), "utf8");
  for (const marker of ["/projects/fitflow-real-interface.webp", "/projects/mizan-live-dashboard.webp", 'data-showcase-project="mizan"']) {
    if (!html.includes(marker)) throw new Error("Featured showcase data missing from " + route + ": " + marker);
  }
}

// The first server-rendered image must remain static; later motion is opt-in.
if (!homeHtml.includes('data-active-project="fitflow" data-user-selected="false"') &&
    !/<[^>]*data-user-selected="false"[^>]*data-active-project="fitflow"/.test(homeHtml)) {
  throw new Error("Initial featured project must not run a user-triggered transition");
}

// The initial hero screenshot must win network priority over optional work
// previews and case-study route prefetches. Lighthouse reports the real hero
// screenshot as LCP on mobile, so keep this intentional priority contract.
if (!spotlightSource.includes('prefetch={false}') ||
    !spotlightSource.includes('fetchPriority={selected === "fitflow" ? "high" : "auto"}')) {
  throw new Error("Hero LCP priority or case-study prefetch policy regressed");
}
const explorerSource = readFileSync(join(root, "app/experience/ProjectExplorer.tsx"), "utf8");
if (!explorerSource.includes('loading="lazy" fetchPriority="low" decoding="async"')) {
  throw new Error("Secondary project screenshot loading must remain low priority");
}

// Guard against accidentally dropping the interactive atlas from the homepage.
for (const marker of [
  'id="ai-lab"',
  "AH / SYSTEMS ATLAS",
  "DISCIPLINE INSPECTOR",
  'data-atlas-node="interface"',
  "Neural portrait",
  "System flow",
  "Previous discipline",
  "Next discipline",
  "Explore AI Lab",
]) {
  if (!homeHtml.includes(marker)) {
    throw new Error("Interactive systems atlas is missing from the static homepage: " + marker);
  }
}

assertAtlasProductionContract(homeHtml);

// The production export always server-renders the network view. Guard additional
// client-only modes and the mobile fallback directly at their source.
const atlasSource = readFileSync(join(root, "app/ai-atlas.tsx"), "utf8");
const atlasStyles = readFileSync(join(root, "app/ai-atlas.module.css"), "utf8");
for (const marker of ["handleNodeKeyDown", "flowView", "portraitView", "prefers-reduced-motion", "signalParticle"]) {
  const source = marker === "prefers-reduced-motion" ? atlasStyles : atlasSource;
  if (!source.includes(marker)) throw new Error("Atlas interaction or accessibility regression: " + marker);
}
for (const marker of [".visualNetwork", ".network {", ".node {", "@media (max-width: 760px)"]) {
  if (!atlasStyles.includes(marker)) throw new Error("Atlas mobile layout regression: " + marker);
}

const robotsText = readFileSync(join(outDir, "robots.txt"), "utf8");
for (const expected of [
  `Host: ${canonicalHost}`,
  `Sitemap: ${canonicalHost}/sitemap.xml`,
]) {
  if (!robotsText.includes(expected)) throw new Error(`robots.txt is missing canonical host contract: ${expected}`);
}

const sitemapText = readFileSync(join(outDir, "sitemap.xml"), "utf8");
for (const path of ["/", "/resume/", "/work/eventify/", "/work/bookhaven/", "/work/fitflow/", "/work/mizan/", "/work/venues-api/"]) {
  if (!sitemapText.includes(`<loc>${canonicalHost}${path}</loc>`)) {
    throw new Error(`sitemap.xml is missing canonical route: ${path}`);
  }
}

const mizanHtml = readFileSync(join(outDir, "work/mizan/index.html"), "utf8");
for (const marker of ["Mizan Finance", "RTL", "/projects/mizan-live-dashboard.webp", "https://github.com/rahman-997/mizan-finance"]) {
  if (!mizanHtml.includes(marker)) throw new Error("Mizan case study missing expected proof: " + marker);
}
if (mizanHtml.includes("Open live system")) throw new Error("Mizan must not advertise an unverified live demo");

// Historical JPEG preview assets fail to decode in browsers. Keep the source files
// for forensic recovery but do not advertise broken covers in current pages.
for (const [slug, badCover] of [
  ["bookhaven", "/projects/bookhaven-cover.jpg"],
  ["eventify", "/projects/eventify-cover.jpg"],
]) {
  const projectHtml = readFileSync(join(outDir, "work", slug, "index.html"), "utf8");
  if (projectHtml.includes(badCover) || homeHtml.includes(badCover)) {
    throw new Error("Invalid legacy image remains referenced: " + badCover);
  }
}

// Human-reviewed real BookHaven landing capture, exact source recorded in PR QA.
// Binary magic/size checks prevent placeholder or malformed artwork reappearing.
const reviewedBookhaven = "/projects/bookhaven-real-interface.webp";
const bookhavenHtml = readFileSync(join(outDir, "work/bookhaven/index.html"), "utf8");
const bookhavenImage = readFileSync(join(outDir, "projects/bookhaven-real-interface.webp"));
if (bookhavenImage.length < 6000 || bookhavenImage.length > 100000 ||
    bookhavenImage.toString("ascii", 0, 4) !== "RIFF" ||
    bookhavenImage.toString("ascii", 8, 12) !== "WEBP" ||
    !homeHtml.includes(reviewedBookhaven) ||
    !bookhavenHtml.includes(reviewedBookhaven)) {
  throw new Error("Reviewed BookHaven cover missing, malformed, too large or unreferenced");
}

// LCP and gallery image transfer budgets: static export has no image
// optimizer at request time, so accidental PNG/WebP size spikes matter.
// These ceilings protect measured assets without suggesting LCP is solved.
for (const [file, maxBytes, format] of [
  ["projects/fitflow-real-interface.webp", 45000, "webp"],
  ["projects/mizan-live-dashboard.webp", 100000, "webp"],
]) {
  const bytes = readFileSync(join(outDir, file));
  const looksWebp = bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP";
  const looksPng = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (bytes.length < 5000 || bytes.length > maxBytes ||
      (format === "webp" && !looksWebp) ||
      (format === "png" && !looksPng)) {
    throw new Error(`Static hero/gallery asset ${file} exceeds ${maxBytes} bytes or has invalid ${format} signature`);
  }
}


 // V75: exact derived capture hashes, reviewed original hashes and responsive SSR.
const responsiveCaptures = [
  [
    "fitflow-real-interface-720.webp",
    13906,
    "4b829e349333b251c5e80bab49377f0c7f1fa4372e2efd56be164e7ca56cedcd",
    "36f9676c7938e92e83bbb1cc36c56a9b158a387bcc5574818c1a180f535f038f"
  ],
  [
    "fitflow-real-interface-960.webp",
    20062,
    "010d5ffeb279bc23af80e6ae6b8532ec950abd372a8f48dcf735662a2eb223d2",
    "36f9676c7938e92e83bbb1cc36c56a9b158a387bcc5574818c1a180f535f038f"
  ],
  [
    "mizan-live-dashboard-720.webp",
    19330,
    "d6ff205e8ad31a5f99d8270b7c36dae65dffdf4c520759bf7d14d39b1d0b9414",
    "e204c18c1fe2a93db6b907d1a2bd7819466c08b5b4095cce2fcfbd6d9b225052"
  ],
  [
    "mizan-live-dashboard-960.webp",
    28318,
    "d0522526df67a11360765df603a9efe261ab4056affd1260404f83acf4a3b894",
    "e204c18c1fe2a93db6b907d1a2bd7819466c08b5b4095cce2fcfbd6d9b225052"
  ]
];
for (const [name, bytes, digest, originalDigest] of responsiveCaptures) {
  const asset = readFileSync(join(outDir, "projects", name));
  const original = readFileSync(join(outDir, "projects", name.replace(/-(720|960)\.webp$/, ".webp")));
  if (asset.length !== bytes || asset.length >= original.length ||
      createHash("sha256").update(asset).digest("hex") !== digest ||
      createHash("sha256").update(original).digest("hex") !== originalDigest ||
      asset.toString("ascii", 0, 4) !== "RIFF" || asset.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("Responsive capture integrity failed: " + name);
  }
}
for (const route of ["index.html", "ar/index.html", "tr/index.html"]) {
  const html = readFileSync(join(outDir, route), "utf8");
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]);
  const responsive = links.filter(tag => /\brel="preload"/i.test(tag) && /\bas="image"/i.test(tag) &&
    /\bimagesrcset="[^"]*fitflow-real-interface-720\.webp 720w[^"]*"/i.test(tag) && /\bimagesizes="/i.test(tag));
  if (responsive.length !== 1 || links.some(tag => /\brel="preload"/i.test(tag) && /\bhref="\/projects\/fitflow-real-interface\.webp"/i.test(tag))) {
    throw new Error("Expected one responsive hero preload, without original-only duplicate: " + route);
  }
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
  for (const name of ["fitflow-real-interface", "mizan-live-dashboard"]) {
    if (!images.some(tag => tag.includes('/projects/' + name + '.webp') &&
       tag.includes('/projects/' + name + '-720.webp 720w') && tag.includes('/projects/' + name + '-960.webp 960w') && /\bsizes="/i.test(tag))) {
      throw new Error("Responsive capture srcset missing: " + route + " " + name);
    }
  }
}
console.log("V75 responsive capture integrity and preload verified.");

const fitflowHtml = readFileSync(join(outDir, "work/fitflow/index.html"), "utf8");
if (!fitflowHtml.includes("/projects/fitflow-real-interface.webp")) {
  throw new Error("FitFlow case study must render the first-party local cover asset");
}
if (fitflowHtml.includes(`<meta property="og:image" content="${canonicalHost}/projects/fitflow-cover.svg"`)) {
  throw new Error("FitFlow social metadata must use the PNG OpenGraph fallback instead of SVG");
}
if (!fitflowHtml.includes("https://fitflow-gym.onrender.com")) {
  throw new Error("FitFlow case study must point to the canonical Render production URL");
}

const manifest = JSON.parse(readFileSync(join(outDir, "manifest.webmanifest"), "utf8"));
for (const key of ["background_color", "theme_color"]) {
  if (manifest[key] !== "#1D1D1D") throw new Error(`Manifest ${key} must match the portfolio theme color`);
}

for (const expected of [
  ["/icons/icon-192.png", "192x192", "any"],
  ["/icons/icon-512.png", "512x512", "any"],
  ["/icons/icon-maskable-512.png", "512x512", "maskable"],
]) {
  const [src, sizes, purpose] = expected;
  const icon = manifest.icons?.find((entry) => entry.src === src);
  if (!icon || icon.sizes !== sizes || icon.purpose !== purpose) {
    throw new Error(`Manifest icon contract failed for ${src}`);
  }
}

function pngDimensions(path) {
  const png = readFileSync(path);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!png.subarray(0, 8).equals(signature)) throw new Error(`${path} is not a PNG`);
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
}
for (const [path, expected] of [
  ["icons/icon-192.png", [192, 192]],
  ["icons/icon-512.png", [512, 512]],
  ["icons/icon-maskable-512.png", [512, 512]],
  ["icons/apple-touch-icon.png", [180, 180]],
  ["icons/instagram-avatar.png", [512, 512]],
]) {
  const actual = pngDimensions(join(outDir, path));
  if (actual[0] !== expected[0] || actual[1] !== expected[1]) {
    throw new Error(`${path} has invalid dimensions ${actual.join("x")}`);
  }
}

const pdf = readFileSync(join(outDir, "Abdulrahman-Hajar-Resume.pdf"));
if (!pdf.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
  console.error("Résumé PDF verification failed: file does not have a valid PDF header.");
  process.exit(1);
}
if (pdf.length < 4000) {
  console.error(`Résumé PDF verification failed: suspiciously small file (${pdf.length} bytes).`);
  process.exit(1);
}

const frontendPdf = readFileSync(join(outDir, "Abdulrahman-Hajar-Frontend-Resume.pdf"));
if (!frontendPdf.subarray(0, 5).equals(Buffer.from("%PDF-")) || frontendPdf.length < 12000) {
  throw new Error("Frontend résumé must be a non-empty PDF document");
}
const frontendPrint = readFileSync(join(outDir, "Abdulrahman-Hajar-Frontend-Resume.html"), "utf8");
for (const fragment of ['name="robots" content="noindex,follow"', "Frontend Engineer", "Mizan Finance", "FitFlow"]) {
  if (!frontendPrint.includes(fragment)) throw new Error("Frontend résumé print view is incomplete: " + fragment);
}

const netlifyConfig = readFileSync(join(root, "netlify.toml"), "utf8");
const netlifyHeaderBlocks = netlifyConfig
  .split("\n[[headers]]")
  .slice(1)
  .map((block) => `[[headers]]${block}`);

function headerBlock(route) {
  const marker = `for = "${route}"`;
  const block = netlifyHeaderBlocks.find((section) =>
    section.split("\n").some((line) => line.trim() === marker),
  );
  if (!block) throw new Error(`Netlify config is missing required header block: ${route}`);
  return block;
}

const globalHeaders = headerBlock("/*");
for (const requiredHeader of [
  'X-Content-Type-Options = "nosniff"',
  'X-Frame-Options = "DENY"',
  'Cross-Origin-Opener-Policy = "same-origin"',
  'Cross-Origin-Resource-Policy = "same-origin"',
  'Strict-Transport-Security = "max-age=31536000; includeSubDomains"',
]) {
  if (!globalHeaders.includes(requiredHeader)) {
    throw new Error(`Netlify global security headers are missing: ${requiredHeader}`);
  }
}

const nextStaticHeaders = headerBlock("/_next/static/*");
if (!nextStaticHeaders.includes('Cache-Control = "public, max-age=31536000, immutable"')) {
  throw new Error("Content-hashed Next.js assets must remain immutable-cached");
}

const projectAssetHeaders = headerBlock("/projects/*");
if (projectAssetHeaders.includes("immutable")) {
  throw new Error("Stable-name portfolio project assets must remain refreshable across deployments");
}
if (!projectAssetHeaders.includes("max-age=3600")) {
  throw new Error("Portfolio project asset cache policy must stay bounded to a one-hour fresh window");
}

const manifestHeaders = headerBlock("/manifest.webmanifest");
if (!manifestHeaders.includes("max-age=0") || !manifestHeaders.includes("must-revalidate")) {
  throw new Error("PWA manifest must revalidate across portfolio deployments");
}

const renderConfig = readFileSync(join(root, "render.yaml"), "utf8");
for (const required of [
  "runtime: static",
  "staticPublishPath: ./out",
  "autoDeployTrigger: checksPass",
  "name: X-Frame-Options",
  "value: DENY",
  "name: Referrer-Policy",
  "name: Permissions-Policy",
  "name: Cross-Origin-Opener-Policy",
  "name: Cross-Origin-Resource-Policy",
  "path: /_next/static/*",
  "value: public, max-age=31536000, immutable",
  "path: /manifest.webmanifest",
  "value: public, max-age=0, must-revalidate",
]) {
  if (!renderConfig.includes(required)) throw new Error(`Render Blueprint contract is missing: ${required}`);
}

console.log(
  `Export verification passed: ${requiredPaths.length} required outputs, identity/canonical checks, internal links, branded PWA icons, social metadata, manifest consistency, résumé PDF sanity checks, and Render/Netlify hosting contracts.`,
);

const axisSource = readFileSync(join(outDir,"favicon.svg"),"utf8");
if(!axisSource.includes("M28 26H73L101 54L73 82H62L98 104H69L46 83V104H28Z M46 43V65H66L77 54L66 43Z")||!axisSource.includes('M92 23H104V35H92Z'))throw new Error("AXIS signature drift");

 
// V77: source-usage guard for retired experience CSS module selectors.
const prunedExperienceClasses = ["markDot","heroFoot","visualRing","visualOrbit","visualPanel","panelEyebrow","visualSymbol","panelFooter","floatingStatus","cardGlyph","featuredHeader","featureMain","featureSecondary","featureImage","featureInfo","projectPlaceholder"];
const experienceImporters = ["PortfolioExperience.tsx", "ProjectExplorer.tsx", "ExperienceControls.tsx", "MobileNavigation.tsx"];
const experienceSources = experienceImporters.map((file) => readFileSync(join(root, "app/experience", file), "utf8")).join(String.fromCharCode(10));
const experienceCss = readFileSync(join(root, "app/experience/experience.module.css"), "utf8");
for (const name of prunedExperienceClasses) {
  if (experienceSources.includes("styles." + name) ||
      new RegExp("\\." + name + "(?=$|[^A-Za-z0-9_-])").test(
        experienceCss.split("/*").map((part, index) => index === 0 ? part : part.slice(part.indexOf("*/") + 2)).join("/*")
      )) {
    throw new Error("Retired experience CSS selector was reintroduced or still referenced: " + name);
  }
}
if (/styles\s*\[/.test(experienceSources)) throw new Error("Dynamic experience CSS module lookup needs explicit pruning review");
console.log("V77: 16 unused legacy experience CSS classes pruned and source-usage guarded.");
