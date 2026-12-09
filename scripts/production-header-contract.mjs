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
  const body = html.match(/<body\b[^>]*>/i)?.[0] ?? "";
  const markers = [...body.matchAll(/\sdata-deploy-commit="([^"]+)"/g)];
  const actual = markers.length === 1 ? markers[0][1] : null;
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
