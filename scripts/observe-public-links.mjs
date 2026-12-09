import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Fixed public destinations, no credentials, user input, redirects or writes to remote services.
export const TARGETS = Object.freeze([
  { id: "fitflow", url: "https://fitflow-gym.onrender.com/", kind: "html" },
  { id: "bookhaven", url: "https://bookbookhaven-free.onrender.com/", kind: "html" },
  { id: "eventify", url: "https://eventify-web.onrender.com/", kind: "html" },
  { id: "eventify-api", url: "https://backend2-api.onrender.com/health", kind: "json" },
  { id: "venues-api", url: "https://venues-api-rahman.onrender.com/health", kind: "json" },
  { id: "portfolio", url: "https://abdulrahman-hajar-portfolio.onrender.com/", kind: "html" },
].map(Object.freeze));

export async function observePublicDemos(fetcher = fetch) {
  return Promise.all(TARGETS.map(async ({id,url,kind}) => {
    try {
      const response = await fetcher(url, {
        method: "GET", redirect: "manual", credentials: "omit",
        signal: AbortSignal.timeout(15000),
        headers: {"user-agent":"portfolio-public-link-observer/1.0"},
      });
      const status = response.status;
      const type = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
      await response.body?.cancel();
      const matches = kind === "html" ? type === "text/html" : type === "application/json" || type.endsWith("+json");
      return {id,url,httpStatus:status,contentType:type || null,
        status: status === 200 && matches ? "responded" : "inconclusive"};
    } catch (error) {
      return {id,url,status:"inconclusive",reason:error instanceof Error && ["TimeoutError","AbortError"].includes(error.name) ? "timeout" : "request-failed"};
    }
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const results = await observePublicDemos();
  const report = {checkedAt:new Date().toISOString(),
    scope:"Public GET response metadata only; no body saved, no live feature, data, or uptime certification.",results};
  mkdirSync("delivery-evidence",{recursive:true});
  writeFileSync("delivery-evidence/public-demos.json",JSON.stringify(report,null,2)+"\n");
  for (const result of results) console.log("Public demo:",result.id,result.status,result.httpStatus ?? result.reason ?? "");
  if (results.some(result=>result.status!=="responded")) console.warn("::warning::Some public link observations are inconclusive; review independently.");
}
