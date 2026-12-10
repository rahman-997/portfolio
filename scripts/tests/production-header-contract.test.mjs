import {test} from "node:test";
import assert from "node:assert/strict";
import {assertDocumentReferrerPolicy, assessSecurityHeaders, REQUIRED_SECURITY_HEADERS, PRODUCTION_HTML_ROUTES, assessProductionPage, assessProductionPageSet, validateExpectedSha, parseSecurityHeaderMode, assertProductionResponse, assertDeployCommit, assertProductionDocumentIdentity} from "../production-header-contract.mjs";
const correct=()=>new Headers(REQUIRED_SECURITY_HEADERS);
test("all five required policy headers match exact normalized tokens",()=>{
  const headers=correct();headers.set("X-Frame-Options"," DENY ");
  assert.equal(assessSecurityHeaders(headers).status,"pass");
});
test("missing and contradictory values are not passed",()=>{
  const headers=correct();headers.delete("referrer-policy");
  headers.set("cross-origin-opener-policy","same-origin-allow-popups");
  headers.set("x-frame-options","DENY, SAMEORIGIN");
  const result=assessSecurityHeaders(headers);
  assert.equal(result.status,"incomplete");
  assert.equal(result.checks.find(x=>x.name==="referrer-policy").status,"missing");
  assert.equal(result.checks.find(x=>x.name==="cross-origin-opener-policy").status,"mismatch");
  assert.equal(result.checks.find(x=>x.name==="x-frame-options").status,"mismatch");
});
test("empty values do not masquerade as missing or accepted values",()=>{
  const headers=correct();headers.set("x-content-type-options","");
  assert.equal(assessSecurityHeaders(headers).checks[0].status,"mismatch");
});

const sha = "a".repeat(40);
const other = "b".repeat(40);
const html = (commit = sha) => '<html><body data-deploy-commit="' + commit + '"></body></html>';
const pages = () => PRODUCTION_HTML_ROUTES.map(path => assessProductionPage(path, html(), correct(), sha));
test("every one of nine routes must carry exact revision and security headers", () => {
  const result = pages();
  assert.equal(result.length, 9);
  assert.deepEqual(assessProductionPageSet(result, sha), []);
  const headers = correct(); headers.delete("x-frame-options");
  result[8] = assessProductionPage(PRODUCTION_HTML_ROUTES[8], html(), headers, sha);
  assert.equal(assessProductionPageSet(result, sha)[0].path, "/work/venues-api/");
});
test("missing, duplicate, invalid or wrong document markers fail", () => {
  assert.throws(() => assessProductionPage("/ar/", "<body></body>", correct(), sha), /invalid deploy marker/);
  assert.throws(() => assessProductionPage("/ar/", html(other), correct(), sha), /mismatch/);
  assert.throws(() => assessProductionPage("/ar/", '<body data-deploy-commit="'+sha+'" data-deploy-commit="'+sha+'">', correct(), sha), /invalid deploy marker/);
  assert.throws(() => validateExpectedSha(""), /full lowercase/);
  assert.throws(() => validateExpectedSha("abc"), /full lowercase/);
});
test("route set rejects missing, duplicate and mixed cache revisions", () => {
  assert.throws(() => assessProductionPageSet(pages().slice(1), sha), /Missing production page/);
  const duplicate = pages(); duplicate[8] = duplicate[0];
  assert.throws(() => assessProductionPageSet(duplicate, sha), /Duplicate/);
  const mixed = pages(); mixed[8] = assessProductionPage(PRODUCTION_HTML_ROUTES[8], html(other), correct(), null);
  assert.throws(() => assessProductionPageSet(mixed, null), /Mixed production revisions/);
});


test("strict header mode cannot silently downgrade malformed input", () => {
  assert.equal(parseSecurityHeaderMode(undefined), false);
  assert.equal(parseSecurityHeaderMode("false"), false);
  assert.equal(parseSecurityHeaderMode("true"), true);
  for (const invalid of ["", "TRUE", "1", "yes", true, null]) {
    assert.throws(() => parseSecurityHeaderMode(invalid), /must be true or false/);
  }
});


const assetUrl = "https://example.com/resume.pdf";
const asset = (status = 200, type = "application/pdf", url = assetUrl) => ({
  status, url, headers: new Headers(type === null ? {} : {"content-type":type}),
});
test("strict response accepts exact media type with normalized parameters", () => {
  assert.doesNotThrow(() => assertProductionResponse(asset(200,"Application/PDF; charset=binary"), assetUrl, ["application/pdf"]));
});
test("strict response rejects HTML fallback and missing content type", () => {
  for (const type of ["text/html", null, "application/pdfx", "application/pdf, text/html"]) {
    assert.throws(() => assertProductionResponse(asset(200,type), assetUrl, ["application/pdf"]), /Unexpected content type/);
  }
});
test("strict response rejects partial or cross-origin success", () => {
  assert.throws(() => assertProductionResponse(asset(206), assetUrl, ["application/pdf"]), /Expected HTTP 200/);
  assert.throws(() => assertProductionResponse(asset(200,"application/pdf","https://other.example/resume.pdf"), assetUrl, ["application/pdf"]), /Unexpected response origin/);
});
test("deploy polling must not accept marker strings outside the opening body", () => {
  assert.throws(() => assertDeployCommit('<html><body data-deploy-commit="'+other+'"><script>const marker=\'data-deploy-commit="'+sha+'"\';</script></body></html>', "/", sha), /mismatch/);
});


const docUrl = path => "https://example.com" + path;
const docResponse = (path, type = "text/html; charset=utf-8") => asset(200, type, docUrl(path));
const docHtml = (path, lang = "en", dir = null, head = null) =>
  '<!DOCTYPE html><html lang="' + lang + '"' + (dir === null ? "" : ' dir="' + dir + '"') +
  '><head>' + (head ?? '<link rel="canonical" href="' + docUrl(path) + '"/>') + '</head>' + html().replace("<html>", "").replace("</html>", "") + '</html>';

test("all nine route identities require the canonical URL and expected locale", () => {
  for (const path of PRODUCTION_HTML_ROUTES) {
    const lang = path === "/ar/" ? "ar" : path === "/tr/" ? "tr" : "en";
    const dir = lang === "ar" ? "rtl" : "ltr";
    const result = assertProductionDocumentIdentity(docResponse(path), docUrl(path), docHtml(path, lang, lang === "en" ? null : dir));
    assert.deepEqual(result, {path, language:lang, direction:dir});
  }
});
test("same-origin wrong page, redirect query, and non-HTML response fail", () => {
  const path = "/work/fitflow/";
  assert.throws(() => assertProductionDocumentIdentity(docResponse("/work/mizan/"), docUrl(path), docHtml(path)), /Unexpected document destination/);
  assert.throws(() => assertProductionDocumentIdentity(docResponse(path + "?fallback=1"), docUrl(path), docHtml(path)), /Unexpected document destination/);
  assert.throws(() => assertProductionDocumentIdentity(docResponse(path, "application/json"), docUrl(path), docHtml(path)), /Unexpected content type/);
});
test("same-commit wrong canonical, missing canonical and duplicate canonicals fail", () => {
  const path = "/work/fitflow/";
  for (const document of [docHtml("/work/mizan/"), docHtml(path,"en",null,""), docHtml(path,"en",null,'<link rel="canonical" href="' + docUrl(path) + '"/><link rel="canonical" href="' + docUrl(path) + '"/>')]) {
    assert.throws(() => assertProductionDocumentIdentity(docResponse(path), docUrl(path), document), /document canonical/);
  }
});
test("fake canonical markup in comments or inline scripts is not metadata", () => {
  const path = "/work/fitflow/";
  const link = '<link rel="canonical" href="' + docUrl(path) + '"/>';
  for (const head of ["<!--" + link + "-->", "<script>const link = '" + link + "';</script>", "<template>" + link + "</template>"]) {
    assert.throws(() => assertProductionDocumentIdentity(docResponse(path), docUrl(path), docHtml(path,"en",null,head)), /document canonical/);
  }
});
test("Arabic direction and English/Turkish language cannot silently mismatch", () => {
  for (const [path, lang, dir] of [["/ar/","ar",null],["/ar/","ar","ltr"],["/ar/","en","rtl"],["/tr/","en","ltr"],["/","en","rtl"]]) {
    assert.throws(() => assertProductionDocumentIdentity(docResponse(path), docUrl(path), docHtml(path,lang,dir)), /document language or direction/);
  }
});


test("attribute-like text inside quoted values is not document identity", () => {
  const path = "/ar/";
  const fakeLanguage = docHtml(path,"en","rtl").replace('lang="en"', 'data-note=\'lang="ar"\'');
  assert.throws(() => assertProductionDocumentIdentity(docResponse(path), docUrl(path), fakeLanguage), /document language/);
  const fakeCanonical = '<link data-note=\'rel="canonical" href="' + docUrl(path) + '"\' rel="alternate" href="https://example.com/"/>';
  assert.throws(() => assertProductionDocumentIdentity(docResponse(path), docUrl(path), docHtml(path,"ar","rtl",fakeCanonical)), /document canonical/);
  const actualCanonical = '<link data-note=\'rel="alternate" href="https://example.com/"\' rel="canonical" href="' + docUrl(path) + '"/>';
  assert.doesNotThrow(() => assertProductionDocumentIdentity(docResponse(path), docUrl(path), docHtml(path,"ar","rtl",actualCanonical)));
});


test("deploy marker ignores comments, raw text and inert template markup", () => {
  const fake = '<body data-deploy-commit="' + sha + '">';
  for (const prefix of ["<!--" + fake + "-->", "<script>const marker='" + fake + "';</script>", "<style>/*" + fake + "*/</style>", "<template>" + fake + "</template>"]) {
    assert.throws(() => assertDeployCommit(prefix + html(other), "/", sha), /mismatch/);
    assert.equal(assertDeployCommit(prefix + html(sha), "/", sha), sha);
    assert.throws(() => assertDeployCommit(prefix, "/", sha), /invalid deploy marker/);
  }
});
test("deploy marker rejects quoted lookalikes and duplicate body or marker attributes", () => {
  const fakeAttribute = "<body data-note='data-deploy-commit=\"" + sha + "\"'>";
  assert.throws(() => assertDeployCommit(fakeAttribute, "/", sha), /invalid deploy marker/);
  assert.throws(() => assertDeployCommit(html(sha) + html(sha), "/", sha), /invalid deploy marker/);
  assert.throws(() => assertDeployCommit('<body data-deploy-commit="' + sha + '" DATA-DEPLOY-COMMIT="' + other + '">', "/", sha), /invalid deploy marker/);
  assert.equal(assertDeployCommit('<body title="a > b" data-deploy-commit="' + sha + '">', "/", sha), sha);
});


test("referrer metadata matches the hosting policy in the actual document head", () => {
  const meta = '<meta name="referrer" content="strict-origin-when-cross-origin">';
  assert.equal(assertDocumentReferrerPolicy("<html><head>" + meta + "</head><body></body></html>", "/"), "strict-origin-when-cross-origin");
  assert.equal(assertDocumentReferrerPolicy("<head><meta content='strict-origin-when-cross-origin' NAME='REFERRER'/></head>", "/ar/"), "strict-origin-when-cross-origin");
});
test("referrer policy rejects missing, weaker, duplicate and misleading metadata", () => {
  const meta = '<meta name="referrer" content="strict-origin-when-cross-origin">';
  for (const head of ["", '<meta name="referrer" content="origin-when-cross-origin">', meta + meta, '<meta name="referrer" content="strict-origin-when-cross-origin" content="unsafe-url">', '<meta data-note=\'name="referrer" content="strict-origin-when-cross-origin"\'>', "<!--" + meta + "-->", "<script>const fake='" + meta + "';</script>", "<template>" + meta + "</template>"]) {
    assert.throws(() => assertDocumentReferrerPolicy("<head>" + head + "</head><body></body>", "/"), /document referrer policy/);
  }
  assert.throws(() => assertDocumentReferrerPolicy("<head></head><body>" + meta + "</body>", "/"), /document referrer policy/);
  assert.throws(() => assertDocumentReferrerPolicy("<head>" + meta + "</head><body>" + meta + "</body>", "/"), /document referrer policy/);
});
