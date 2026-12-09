import { readFileSync } from "node:fs";
import { join } from "node:path";

const printableResume = readFileSync(join(process.cwd(), "out", "resume.html"), "utf8");
const canonicalResume = "https://abdulrahman-hajar-portfolio.onrender.com/resume/";

if (!printableResume.includes('<meta name="robots" content="noindex,follow">')) {
  throw new Error("Printable resume.html must stay out of search indexes");
}

if (!printableResume.includes(`<link rel="canonical" href="${canonicalResume}">`)) {
  throw new Error("Printable resume.html must canonicalize to /resume/");
}

console.log("Printable résumé SEO contract passed (noindex + canonical /resume/).");

const webResume = readFileSync(join(process.cwd(), "out", "resume", "index.html"), "utf8");
if (!webResume.includes("data-resume-brand") || !webResume.includes('src="/favicon.svg"')) throw new Error("Résumé brand signature missing");
for (const asset of ["opengraph-image", "twitter-image"]) {
  const png = readFileSync(join(process.cwd(), "out", asset));
  if (png.length < 24 || png.subarray(0,8).toString("hex") !== "89504e470d0a1a0a" || png.readUInt32BE(16) !== 1200 || png.readUInt32BE(20) !== 630) throw new Error("Social preview raster contract failed: "+asset);
}
console.log("V13 résumé identity and social preview dimensions verified.");
