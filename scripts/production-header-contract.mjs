// The currently committed hosting policy, evaluated without substring matches.
export const REQUIRED_SECURITY_HEADERS = Object.freeze({
  "x-content-type-options":"nosniff",
  "x-frame-options":"deny",
  "referrer-policy":"strict-origin-when-cross-origin",
  "cross-origin-opener-policy":"same-origin",
  "cross-origin-resource-policy":"same-origin",
});

export function assessSecurityHeaders(headers) {
  const checks=Object.entries(REQUIRED_SECURITY_HEADERS).map(([name,expected])=>{
    const actual=headers.get(name);
    const status=actual===null ? "missing" : actual.trim().toLowerCase()===expected ? "pass" : "mismatch";
    return {name,expected,actual,status};
  });
  return {status:checks.every(item=>item.status==="pass")?"pass":"incomplete",checks};
}


export const PRODUCTION_HTML_ROUTES = Object.freeze([
  "/", "/ar/", "/tr/", "/resume/", "/work/eventify/", "/work/bookhaven/",
  "/work/fitflow/", "/work/mizan/", "/work/venues-api/",
]);

export function validateExpectedSha(value) {
  if (value === null) return;
  if (!/^[a-f0-9]{40}$/.test(value)) throw new Error("Expected full lowercase Git SHA");
}

// Read only the actual opening body tag. Inline script strings are not evidence.
export function readDeployCommit(html, path) {
  // Tokenize generated export markup, ignoring comments and raw/inert elements.
  // This is intentionally an export contract, not a general HTML parser.
  const tags = html.matchAll(/<!--[\s\S]*?-->|<(script|style|template)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<([a-z][\w:-]*)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi);
  const bodies = [...tags].filter(match => match[2]?.toLowerCase() === "body");
  const body = bodies.length === 1 ? bodies[0][0] : "";
  const attrs = [...body.matchAll(/\s+([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g)];
  const markers = attrs.filter(item => item[1].toLowerCase() === "data-deploy-commit");
  const actual = markers.length === 1 ? markers[0][2] ?? markers[0][3] ?? markers[0][4] ?? null : null;
  if (!actual || !/^[a-f0-9]{40}$/.test(actual)) throw new Error("Missing or invalid deploy marker: " + path);
  return actual;
}

export function assertDeployCommit(html, path, expectedSha) {
  validateExpectedSha(expectedSha);
  const actual = readDeployCommit(html, path);
  if (expectedSha !== null && actual !== expectedSha) throw new Error("Commit marker mismatch: " + path + " expected " + expectedSha + ", got " + actual);
  return actual;
}

// Verify each document, not just the homepage: mixed cache revisions are not a pass.
export function assessProductionPage(path, html, headers, expectedSha) {
  if (!PRODUCTION_HTML_ROUTES.includes(path)) throw new Error("Unexpected production HTML route: " + path);
  return {path, commit:assertDeployCommit(html, path, expectedSha), ...assessSecurityHeaders(headers)};
}

export function assessProductionPageSet(pages, expectedSha) {
  validateExpectedSha(expectedSha);
  const seen = new Set();
  for (const page of pages) {
    if (!PRODUCTION_HTML_ROUTES.includes(page.path) || seen.has(page.path)) throw new Error("Duplicate or unexpected production page: " + page.path);
    seen.add(page.path);
    if (page.commit !== expectedSha && expectedSha !== null) throw new Error("Mixed revision: " + page.path);
  }
  for (const path of PRODUCTION_HTML_ROUTES) if (!seen.has(path)) throw new Error("Missing production page: " + path);
  if (new Set(pages.map(page => page.commit)).size !== 1) throw new Error("Mixed production revisions");
  return pages.filter(page => page.status !== "pass");
}

// Invalid configuration must not silently turn strict acceptance into advisory mode.
export function parseSecurityHeaderMode(value) {
  if (value === undefined || value === "false") return false;
  if (value === "true") return true;
  throw new Error("REQUIRE_SECURITY_HEADERS must be true or false");
}


// In strict release acceptance, HTTP 200 alone cannot certify a resource.
// Reject HTML fallbacks, partial responses and cross-origin redirects.
export function assertProductionResponse(response, requestedUrl, allowedTypes) {
  if (response.status !== 200) throw new Error("Expected HTTP 200: " + requestedUrl);
  if (new URL(response.url).origin !== new URL(requestedUrl).origin) {
    throw new Error("Unexpected response origin: " + requestedUrl);
  }
  const type = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!allowedTypes.includes(type)) {
    throw new Error("Unexpected content type for " + requestedUrl + ": " + (type || "missing"));
  }
}

// Generated static HTML identity: do not accept a different same-origin document
// with the same deploy marker. This is an export contract, not an HTML sanitizer.
export function assertProductionDocumentIdentity(response, requestedUrl, html) {
  assertProductionResponse(response, requestedUrl, ["text/html"]);
  const expected = new URL(requestedUrl);
  if (!PRODUCTION_HTML_ROUTES.includes(expected.pathname) || expected.search || expected.hash) {
    throw new Error("Unexpected requested document URL: " + requestedUrl);
  }
  if (new URL(response.url).href !== expected.href) {
    throw new Error("Unexpected document destination: " + requestedUrl);
  }
  const language = expected.pathname === "/ar/" ? "ar" : expected.pathname === "/tr/" ? "tr" : "en";
  const direction = language === "ar" ? "rtl" : "ltr";
  const opening = html.match(/^\s*(?:<!doctype\s+html\s*>\s*)?<html\b[^>]*>/i)?.[0] ?? "";
  const attr = (tag, name) => {
    // Consume complete attribute values, rather than matching names inside quotes.
    const attributes = [...tag.matchAll(/\s+([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g)];
    const values = attributes.filter(item => item[1].toLowerCase() === name);
    if (values.length > 1) throw new Error("Duplicate document attribute: " + name);
    return values.length ? values[0][2] ?? values[0][3] ?? values[0][4] ?? null : null;
  };
  if (attr(opening, "lang") !== language || (attr(opening, "dir") ?? "ltr") !== direction) {
    throw new Error("Unexpected document language or direction: " + requestedUrl);
  }
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1] ?? "";
  const metadata = head.replace(/<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "");
  const canonicals = [...metadata.matchAll(/<link\b[^>]*>/gi)]
    .map(match => match[0]).filter(tag => attr(tag, "rel")?.toLowerCase() === "canonical");
  if (canonicals.length !== 1 || attr(canonicals[0], "href") !== expected.href) {
    throw new Error("Unexpected or missing document canonical: " + requestedUrl);
  }
  return {path:expected.pathname, language, direction};
}


// Match the explicit static-document policy to the hosting contract. This
// is a generated HTML check, not a replacement for actual HTTP headers.
export function assertDocumentReferrerPolicy(html, path) {
  const tags = html.matchAll(/<!--[\s\S]*?-->|<(script|style|template|textarea|title)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<(\/?)([a-z][\w:-]*)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi);
  let inHead = false;
  const policies = [];
  for (const match of tags) {
    const name = match[3]?.toLowerCase();
    if (name === "head") { inHead = match[2] !== "/"; continue; }
    if (name !== "meta" || match[2] === "/") continue;
    const attrs = [...match[0].matchAll(/\s+([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g)];
    const values = key => attrs.filter(item => item[1].toLowerCase() === key).map(item => item[2] ?? item[3] ?? item[4] ?? "");
    const names = values("name");
    if (!names.some(value => value.toLowerCase() === "referrer")) continue;
    const content = values("content");
    policies.push(inHead && names.length === 1 && content.length === 1 ? content[0] : null);
  }
  if (policies.length !== 1 || policies[0] !== REQUIRED_SECURITY_HEADERS["referrer-policy"]) {
    throw new Error("Missing, duplicate or inconsistent document referrer policy: " + path);
  }
  return policies[0];
}
