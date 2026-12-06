import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const check = (condition, message) => {
  if (!condition) throw new Error("V5 new section regression: " + message);
};

// The previous photograph was visibly incomplete even though it decoded.
// Pin the manually reviewed replacement, not merely a successful image load.
const reviewedFitflowDigest = "36f9676c7938e92e83bbb1cc36c56a9b158a387bcc5574818c1a180f535f038f";
for (const file of ["public/projects/fitflow-real-interface.webp", "out/projects/fitflow-real-interface.webp"]) {
  check(existsSync(file), "Missing reviewed FitFlow capture: " + file);
  check(createHash("sha256").update(readFileSync(file)).digest("hex") === reviewedFitflowDigest, "FitFlow screenshot differs from visually reviewed image: " + file);
}

// Lossless WebP of a local build capture of mizan-finance main ed4e621 (PNG sha256 22fe4c799963879b135d52cc4e504e1122ca53f3e2df07cd2d38b74801cf7dc1); decoded pixels verified identical.
const reviewedMizanDigest = "e204c18c1fe2a93db6b907d1a2bd7819466c08b5b4095cce2fcfbd6d9b225052";
for (const file of ["public/projects/mizan-live-dashboard.webp", "out/projects/mizan-live-dashboard.webp"]) {
  check(existsSync(file), "Missing reviewed Mizan capture: " + file);
  check(createHash("sha256").update(readFileSync(file)).digest("hex") === reviewedMizanDigest, "Mizan screenshot differs from visually reviewed image: " + file);
}

const locales = [
  { id: "en", file: "out/index.html", titles: ["Engineering evidence, not vanity numbers.", "How a project moves forward.", "Ways to work together.", "Questions, answered."] },
  { id: "ar", file: "out/ar/index.html", titles: ["أدلة هندسية بلا أرقام دعائية.", "كيف أنقل الفكرة إلى التنفيذ.", "مجالات يمكننا التعاون فيها.", "أسئلة وأجوبة."] },
  { id: "tr", file: "out/tr/index.html", titles: ["Gösteriş değil, mühendislik kanıtı.", "Bir proje nasıl ilerler?", "Birlikte çalışabileceğimiz alanlar.", "Sorular ve yanıtlar."] },
];

function section(html, id, nextId) {
  const begin = html.indexOf('id="' + id + '"');
  check(begin >= 0, "Missing #" + id);
  const end = nextId ? html.indexOf('id="' + nextId + '"', begin) : -1;
  return html.slice(begin, end < 0 ? undefined : end);
}

for (const locale of locales) {
  check(existsSync(locale.file), "Missing " + locale.file);
  const html = readFileSync(locale.file, "utf8");
  for (const heading of locale.titles) check(html.includes(heading), locale.id + ": missing translated heading " + heading);
  const role = locale.id === "en" ? "Frontend Engineer" : locale.id === "ar" ? "مهندس واجهات" : "Frontend Mühendisi";
  check(html.includes(role), locale.id + ": missing frontend-first recruiter positioning");
  const evidence = section(html, "highlights", "ai-lab");
  for (const slug of ["eventify", "bookhaven", "fitflow", "mizan", "venues-api"]) {
    check(evidence.includes('/work/' + slug + '/'), locale.id + ": missing sourced case study " + slug);
  }
  const process = section(html, "process", "systems");
  const steps = [...process.matchAll(/data-workflow-step="\d"/g)];
  check(steps.length === 4, locale.id + ": expected four process stages");
  const hero = section(html, "top", "work");
  const inquiryLabel = { en: "Discuss your project", ar: "ناقش مشروعك", tr: "Projenizi konuşalım" }[locale.id];
  const inquiryLink = hero.match(/<a\b[^>]*data-studio-cta="hero"[^>]*>[\s\S]*?<\/a>/);
  check(inquiryLink && inquiryLink[0].includes('href="#collaborate"') && inquiryLink[0].includes(inquiryLabel), locale.id + ": missing localized project inquiry link in hero");
  check(hero.includes("data-hero-actions") && hero.includes("data-hero-work"), locale.id + ": missing distinct hero visitor paths");
  const cvLink = hero.match(/<a\b[^>]*data-hero-cv[^>]*>/);
  check(cvLink && cvLink[0].includes('href="/Abdulrahman-Hajar-Frontend-Resume.pdf"') && cvLink[0].includes('aria-describedby="hero-cv-context"') && /\bdownload(?:[\s=>])/.test(cvLink[0]), locale.id + ": missing accessible CV download");
  check((hero.match(/<li\b[^>]*data-hero-proof/g) ?? []).length === 3, locale.id + ": expected three hero capability labels");
  const collaboration = section(html, "collaborate", "faq");
  check(collaboration.includes("linkedin.com/in/"), locale.id + ": missing direct collaboration CTA");
  check((collaboration.match(/data-collaboration-card=/g) ?? []).length === 3, locale.id + ": expected 3 collaboration capabilities");
  const briefTitle = { en: "Start with a clear project brief.", ar: "ابدأ بوصف واضح لمشروعك.", tr: "Net bir proje özetiyle başlayın." }[locale.id];
  check(collaboration.includes(briefTitle), locale.id + ": missing localized inquiry brief");
  check(collaboration.includes('data-project-brief="true"'), locale.id + ": missing project brief panel");
  check((collaboration.match(/data-brief-item="true"/g) ?? []).length === 4, locale.id + ": expected four brief prompts");
  check(collaboration.includes('aria-describedby="inquiry-note"') && collaboration.includes('id="inquiry-note"'), locale.id + ": missing contact privacy disclosure");
  const serviceLinks = [...collaboration.matchAll(/<a\b[^>]*data-service-evidence="true"[^>]*>/g)];
  check(serviceLinks.length === 3, locale.id + ": expected three service evidence links");
  for (const slug of ["fitflow", "mizan", "bookhaven"]) {
    check(serviceLinks.some(link => link[0].includes('href="/work/' + slug + '/"')), locale.id + ": missing service evidence " + slug);
    check(existsSync("out/work/" + slug + "/index.html"), locale.id + ": service evidence target missing");
  }
  const briefPath = "/briefs/project-brief-" + locale.id + ".txt";
  const download = collaboration.match(/<a\b[^>]*data-brief-download="true"[^>]*>/);
  check(download && download[0].includes('href="' + briefPath + '"') && /\bdownload(?:[\s=>])/.test(download[0]), locale.id + ": missing brief download");
  check(existsSync("out" + briefPath), locale.id + ": missing exported brief file");
  const briefText = readFileSync("out" + briefPath, "utf8");
  check(briefText.length > 180 && briefText.includes("linkedin.com/in/") && ["1.", "2.", "3.", "4.", "5."].every(marker => briefText.includes(marker)), locale.id + ": incomplete brief template");
  const contactLink = collaboration.match(/href="(https:\/\/www\.linkedin\.com\/in\/[^"]+)"/);
  check(contactLink && briefText.includes(contactLink[1]), locale.id + ": brief contact destination differs from the rendered contact link");
  const faq = section(html, "faq", undefined);
  check((faq.match(/<details\b/g) ?? []).length >= 3, locale.id + ": expected native, keyboard-friendly FAQ");
  check(/<summary\b/.test(faq), locale.id + ": FAQ is not semantic");
}
console.log("V5 verified: localized evidence, process, collaboration and FAQ across all 3 static routes.");

// Server-only full-page copy must not be included in browser JS chunks.
const clientChunks = [];
function collectClientChunks(dir) {
  for (const entry of readdirSync(dir,{withFileTypes:true})) {
    const path=join(dir,entry.name);
    if(entry.isDirectory()) collectClientChunks(path);
    else if(entry.isFile() && path.endsWith(".js")) clientChunks.push(path);
  }
}
collectClientChunks("out/_next/static/chunks");
check(clientChunks.length>0,"No browser JavaScript chunks to inspect");
const serverOnlyCopy = ["Engineering evidence, not vanity numbers.", "Distinctive interfaces.", "Every system is a network of decisions.", "Trace product requirements through system boundaries, ownership, and failure paths before implementation."];
for(const file of clientChunks){
  const js=readFileSync(file,"utf8");
  for(const phrase of serverOnlyCopy) check(!js.includes(phrase),"Server-only copy leaked into browser chunk: "+file+" ("+phrase+")");
}
// The catalog must remain server-projected, not bundled in all three languages.
const catalogHeadlines = ["A fitness experience built to stay with you.","تجربة لياقة تستمر معك","Sizinle kalan bir fitness deneyimi."];
for(const file of clientChunks) {
  const js = readFileSync(file, "utf8");
  for(const phrase of catalogHeadlines) check(!js.includes(phrase), "Full multilingual catalog leaked into client JS: "+file);
}
for(const [index,route] of ["index.html","ar/index.html","tr/index.html"].entries()) {
  const html = readFileSync(join("out",route),"utf8");
  check(html.includes(catalogHeadlines[index]), route+": current locale catalog headline missing");
}
console.log("Client chunk and localized catalog copy isolation verified across "+clientChunks.length+" JS files.");

for (const slug of ["fitflow","mizan","bookhaven","eventify","venues-api"]) {
  const html=readFileSync("out/work/"+slug+"/index.html","utf8");
  check(html.includes("data-study-brand") && html.includes("data-study-contents") && html.includes("data-related-studies"),slug+": missing editorial case study navigation");
  for (const id of ["problem","solution","architecture","decisions","reliability","evidence"]) check(html.includes('id="'+id+'"') && html.includes('href="#'+id+'"'),slug+": missing case study section "+id);
}
console.log("V12 case study navigation verified across five static pages.");

for (const path of ["resume","work/fitflow","work/mizan","work/bookhaven","work/eventify","work/venues-api"]) {
  const html=readFileSync("out/"+path+"/index.html","utf8");
  check(html.includes("data-standalone-theme"),path+": standalone appearance control missing");
}
console.log("V14 standalone appearance controls verified.");

for (const path of ["resume","work/fitflow","work/mizan","work/bookhaven","work/eventify","work/venues-api"]) {
  const html=readFileSync("out/"+path+"/index.html","utf8");
  const fragment=path==="resume"?"about":"work";
  check(html.includes("data-reader-navigation") && html.includes('href="/ar/#'+fragment+'"') && html.includes('href="/tr/#'+fragment+'"'),path+": missing native language return navigation");
  if(path!=="resume") check(html.includes("data-localized-study-summary") && html.includes('lang="ar" dir="rtl"') && html.includes('lang="tr" dir="ltr"'),path+": missing localized overview");
}
console.log("V15 localized reader navigation and summaries verified.");

for(const file of ["out/index.html","out/ar/index.html","out/tr/index.html"]){
  const html=readFileSync(file,"utf8");
  check(html.includes("data-brief-builder") && (html.match(/data-brief-field=/g)??[]).length===4 && html.includes("data-brief-generate"),file+": missing local project brief builder");
}
console.log("V19 local brief builder verified across three static routes.");

for(const slug of ["fitflow","mizan","bookhaven","eventify","venues-api"]){const html=readFileSync("out/work/"+slug+"/index.html","utf8");for(const locale of ["ar","tr"])check(html.includes('data-study-translation="'+locale+'"'),slug+": missing translated case study "+locale);for(const section of ["summary","problem","solution","architecture","decisions","reliability","evidence","availability"])check((html.match(new RegExp('data-translation-section="'+section+'"',"g"))??[]).length===2,slug+": incomplete translated section "+section);}
console.log("V20 translated case study content verified.");

{const html=readFileSync("out/resume/index.html","utf8");for(const locale of ["ar","tr"])check(html.includes('data-resume-translation="'+locale+'"'),"missing resume translation "+locale);for(const section of ["profile","education","skills","projects","contact"])check((html.match(new RegExp('data-resume-section="'+section+'"',"g"))??[]).length===2,"incomplete translated resume "+section);}
console.log("V22 localized resume content verified.");

for(const route of ["resume","work/fitflow","work/mizan","work/bookhaven","work/eventify","work/venues-api"]){const html=readFileSync("out/"+route+"/index.html","utf8");const prefix=route==="resume"?"resume":"study";for(const lang of ["ar","tr"]){const id=prefix+"-"+lang;check(html.includes('href="#'+id+'"') && html.includes('id="'+id+'"'),route+": missing direct translation navigation "+lang);}}
console.log("V26 translation fragment targets verified.");

for(const route of ["resume","work/fitflow","work/mizan","work/bookhaven","work/eventify","work/venues-api"]){const html=readFileSync("out/"+route+"/index.html","utf8");check(html.indexOf("<h1")>=0&&html.indexOf("<h1")<html.indexOf("data-reader-navigation"),route+": title must precede expanded language panel");check(html.includes("data-hero-language-jump"),route+": missing compact language shortcuts");}
console.log("V32 first-screen hierarchy verified.");

for(const route of ["index.html","ar/index.html","tr/index.html"]){const html=readFileSync("out/"+route,"utf8");check(html.includes("data-development-directory")&&html.includes("data-development-count"),route+": development directory missing");const items=[...html.matchAll(/<li\b[^>]*\bdata-development-project="true"(?=[\s>])[^>]*>/g)];check(items.length===15,route+": development project inventory mismatch (found "+items.length+")");check(html.includes('id="tabzest"')&&html.includes("https://www.linkedin.com/feed/update/urn:li:activity:7534354177750278145/"),route+": TABZEST evidence anchor or link missing");}
console.log("V33 development directory inventory verified.");

for(const route of ["index.html","ar/index.html","tr/index.html"]){const html=readFileSync("out/"+route,"utf8");check((html.match(/<header\b[^>]*\bdata-portfolio-header="true"(?=[\s>])[^>]*>/g)??[]).length===1,route+": expected exactly one portfolio header");}
console.log("V35 primary header scope verified.");

for(const route of ["index.html","ar/index.html","tr/index.html"]){const html=readFileSync("out/"+route,"utf8");check(/<section\b[^>]*\bid="contact"(?=[\s>])/.test(html),route+": missing contact audit root");check(!html.includes("experience_contactStar"),route+": low-contrast decorative contact text returned");for(const [id,number,name] of [["fitflow","01","FitFlow"],["mizan","02","Mizan Finance"]]){const button=[...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)].find(([,attrs])=>attrs.includes('data-showcase-project="'+id+'"'));check(button&&!/\baria-label(?:ledby)?=/.test(button[1])&&button[2].replace(/<[^>]*>/g,"").includes(number+" "+name),route+": native showcase accessible name must include visible numbering: "+id);}}
console.log("V39 contact and showcase accessibility contract verified.");

// Preserve each locale's real showcase text, without bundling all translations into client JS.
const showcaseLabels = ["SELECTED PRODUCT / INTERACTIVE PREVIEW", "أعمال مختارة / معاينة تفاعلية", "SEÇİLİ ÜRÜNLER / ETKİLEŞİMLİ ÖNİZLEME"];
const showcaseDescriptions = ["Fitness flows that turn training plans and progress into a focused, installable experience.", "تجربة لياقة تجمع الخطط والتقدّم بمسارات واضحة وتطبيق قابل للتثبيت.", "Antrenman planlarını ve ilerlemeyi odaklı, kurulabilir bir deneyimde birleştiren fitness arayüzü."];
for (const file of clientChunks) {
  const js = readFileSync(file,"utf8");
  for (const text of [...showcaseLabels, ...showcaseDescriptions]) check(!js.includes(text), "Multilingual showcase copy leaked into client JS: "+file);
}
for (const [i,route] of ["index.html","ar/index.html","tr/index.html"].entries()) {
  const html = readFileSync(join("out",route),"utf8");
  check(html.includes(showcaseLabels[i]) && html.includes(showcaseDescriptions[i]),route+": localized showcase copy missing");
}
console.log("V45 localized showcase copy isolation verified.");

// Every existing development project has one stable localized directory anchor.
const directoryIds = ["dev-salespilot","tabzest","dev-smart-qr-pager","dev-sirahazir","dev-hajarcare","dev-hajar-studio","dev-athrua","dev-digital-rug","dev-media-transfer","dev-analysis-studio","dev-arena-x","dev-aura","dev-kivyro","dev-limavyra","dev-rana"];
for (const route of ["index.html","ar/index.html","tr/index.html"]) {
  const html = readFileSync(join("out",route),"utf8");
  for (const id of directoryIds) {
    const matches = [...html.matchAll(/<li\b[^>]*data-development-project="true"[^>]*>/g)].filter(([tag])=>tag.includes('id="'+id+'"'));
    check(matches.length===1,route+": missing or duplicate directory anchor "+id);
  }
  for (const group of ["business","tools","platforms","learning"]) {
    check(html.includes('data-development-group="'+group+'"') && html.includes('aria-labelledby="development-group-'+group+'"'),route+": missing labeled directory group "+group);
  }
}
console.log("V47 grouped development directory and stable anchors verified.");

// Public case studies must disclose documented free-host persistence limits.
for (const [route, phrase] of [
  ["work/bookhaven/index.html", "demo data may reset after sleep, restart, or redeployment"],
  ["work/venues-api/index.html", "demo data may reset after restart or redeployment"],
]) {
  const html = readFileSync("out/" + route, "utf8");
  check(html.includes(phrase), route + ": missing demo persistence limitation");
}
console.log("V53 documented demo persistence limits verified.");
