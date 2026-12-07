import { readFileSync, existsSync } from "node:fs";
const projectsSource=readFileSync("app/experience/projects.ts","utf8");
const check=(yes,message)=>{if(!yes)throw new Error(message)};
check((projectsSource.match(/id:"/g)||[]).length===7,"Expected 7 verified public GitHub repositories");
const allowedPublicIds = new Set(["eventify","bookbookhaven","fitflow-gym","venues-api","mizan-finance","portfolio","free-claude-code"]);
check(!projectsSource.includes("source:\"http://"),"Project sources must use HTTPS");
for(const language of ["en","ar","tr"]){
  const path=language==="en"?"out/index.html":`out/${language}/index.html`;
  check(existsSync(path),"Missing locale export "+path);
  const html=readFileSync(path,"utf8");
  const expected=language==="en"?"<html lang=\"en\"":"<html lang=\""+language+"\"";
  check(html.includes(expected),"Incorrect document language: "+path);
  if(language==="ar")check(/<html[^>]*dir="rtl"/.test(html),"Missing document RTL direction");
  check(html.includes('id="ai-lab"'),"Missing AI Atlas: "+path);
  check(html.includes('id="work"'),"Missing project gallery: "+path);
  check(html.includes('data-project-index') && (html.match(/data-project-permalink/g)??[]).length >= 7,"Missing shareable project index: "+path);
  for(const id of allowedPublicIds){
    check(html.includes('id="project-'+id+'"') && html.includes('href="#project-'+id+'"'),"Missing native project fragment: "+id+" in "+path);
  }
  check(html.includes('data-project-layout="gallery"') && html.includes('data-project-view="list"'),"Missing catalog display modes: "+path);
  check(html.includes('id="portfolio-project-sort"') && html.includes('value="study"') && html.includes('value="name"'),"Missing project sorting controls: "+path);
  check(html.includes('id="portfolio-availability"') && html.includes('id="portfolio-availability-note"'),"Missing availability filter and disclosure: "+path);
  for (const [kind,count] of [["demo",2],["limited",2],["source",2],["api",1]]) {
    check((html.match(new RegExp('data-availability="'+kind+'"','g'))??[]).length===count,"Wrong availability count for "+kind+": "+path);
  }
  const storageDisclosure={en:"Checked 7 Dec 2026: the public catalog responded; this demo uses temporary database storage. Data may reset; do not enter real customer or payment data.",ar:"فحص 7 كانون الأول 2026: استجاب كتالوج الكتب؛ تستخدم المعاينة قاعدة بيانات مؤقتة قد تُعاد تهيئتها. لا تُدخل بيانات عملاء أو دفع حقيقية.",tr:"7 Aralık 2026 kontrolü: kitap kataloğu yanıt verdi; demo geçici veritabanı kullanır. Veriler sıfırlanabilir; gerçek müşteri veya ödeme bilgisi girmeyin."}[language];
  const eventDisclosure={en:"Checked 7 Dec 2026: public catalog and readiness checks passed after startup. Booking and account flows are not verified; availability may vary.",ar:"فحص 7 كانون الأول 2026: نجح فحص كتالوج الفعاليات وجاهزية الخادم بعد الإقلاع. لم تُختبر الحجوزات والحسابات؛ وقد يتغيّر التوفر.",tr:"7 Aralık 2026 kontrolü: başlangıç sonrasında etkinlik listesi ve hazırlık kontrolleri başarılıydı. Rezervasyon ve hesap akışları doğrulanmadı; erişim değişebilir."}[language];
  check(html.includes(storageDisclosure)&&html.includes(eventDisclosure),"Missing dated demo limitations: "+path);
  for (const [kind,count] of [["real",3],["unavailable",4]]) {
    check((html.match(new RegExp('data-project-capture="'+kind+'"','g'))??[]).length===count,"Wrong capture evidence count for "+kind+": "+path);
  }
  check((html.match(/<a\b[^>]*data-card-study/g)??[]).length===5,"Missing explicitly labeled English case studies: "+path);
  for(const id of ["eventify","bookbookhaven","fitflow-gym","venues-api","mizan-finance","portfolio","free-claude-code"]){
    check(html.includes("https://github.com/rahman-997/"+id),"Missing public project "+id+" in "+path);
  }
  for(const match of html.matchAll(/https:\/\/github\.com\/rahman-997\/([A-Za-z0-9_.-]+)/g)){
    check(allowedPublicIds.has(match[1]),"Unexpected repository exposed in "+path);
  }
  for(const locale of ["/ar/","/tr/"])check(html.includes(locale),"Missing language navigation "+locale+" in "+path);
  check(html.includes('aria-label="')&&html.includes(language==="ar"?"وضع العرض":language==="tr"?"Görselleştirme modu":"Visualization mode"),"Accessibility controls missing");
}
console.log("V4 static exports verified: 3 languages, RTL, Atlas, 7 public sources, no private repos");
