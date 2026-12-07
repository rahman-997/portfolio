import {mkdirSync, writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";

const base = "https://backend2-api.onrender.com";
const origin = "https://eventify-web.onrender.com";
const MAX_BYTES = 131072;
const routes = Object.freeze([["readiness","/ready"],["catalog","/v1/events?page=1&limit=1"]]);

// Source contract: Eventify src/app.ts, src/events/events.service.ts and events.schemas.ts.
// Never store event records, response bodies, credentials, or error messages.
export function assess(kind, status, json, cors) {
  const object = json !== null && typeof json === "object" && !Array.isArray(json);
  if (kind === "readiness") {
    const valid = object && typeof json.database === "boolean" &&
      typeof json.redis === "boolean" && typeof json.worker === "boolean" &&
      (json.status === "ready" || json.status === "degraded");
    if (!valid) return {outcome:"inconclusive",reason:"unexpected-readiness-schema"};
    const database=json.database, redis=json.redis, worker=json.worker;
    const ready = status === 200 && json.status === "ready" && database && redis;
    return {outcome:ready && cors ? "contract-pass":"not-verified",database,redis,worker,cors};
  }
  if (kind === "catalog") {
    const shape=object && Array.isArray(json.data) && json.page === 1 &&
      json.limit === 1 && Number.isSafeInteger(json.total) && json.total >= 0 &&
      json.data.length <= 1 && json.data.length <= json.total &&
      (json.total === 0 || json.data.length === 1) &&
      json.data.every(item=>item && typeof item.id === "string" && typeof item.title === "string");
    return {outcome:status === 200 && shape && cors ? "contract-pass":"not-verified",
      schemaValid:!!shape,cors};
  }
  throw new Error("Unexpected probe kind");
}

async function boundedJson(response) {
  const reader=response.body?.getReader();
  if (!reader) throw new Error("missing-body");
  const decoder=new TextDecoder("utf-8",{fatal:true});
  let bytes=0, text="";
  try {
    while (true) {
      const {done,value}=await reader.read();
      if(done) break;
      bytes+=value.byteLength;
      if(bytes>MAX_BYTES) throw new Error("body-limit");
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  } finally {
    await reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

export async function probe(kind, path, fetcher=fetch) {
  try {
    const response=await fetcher(base+path,{
      method:"GET",redirect:"manual",credentials:"omit",
      headers:{origin,accept:"application/json","user-agent":"portfolio-eventify-contract/1.0"},
      signal:AbortSignal.timeout(20000)
    });
    const httpStatus=response.status;
    const type=(response.headers.get("content-type")??"").split(";")[0].trim().toLowerCase();
    const cors=response.headers.get("access-control-allow-origin")===origin;
    if(type!=="application/json" || ![200,503].includes(httpStatus)) {
      await response.body?.cancel();
      return {kind,httpStatus,outcome:"inconclusive",reason:"unexpected-response"};
    }
    const json=await boundedJson(response);
    return {kind,httpStatus,...assess(kind,httpStatus,json,cors)};
  } catch {
    return {kind,outcome:"inconclusive",reason:"request-or-parse-failed"};
  }
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const results=await Promise.all(routes.map(async ([kind,path])=>{
    const first=await probe(kind,path);
    if(first.outcome==="contract-pass") return {...first,attempts:1};
    await new Promise(resolve=>setTimeout(resolve,30000));
    return {...await probe(kind,path),attempts:2,firstOutcome:first.outcome};
  }));
  mkdirSync("demo-health-evidence",{recursive:true});
  writeFileSync("demo-health-evidence/eventify-contract.json",JSON.stringify({
    checkedAt:new Date().toISOString(),
    scope:"Public GET readiness/catalog schema and allowed frontend origin only; no response records saved. Does not prove frontend rendering, booking, login or worker functionality.",
    results
  },null,2)+"\n");
  for(const result of results) console.log("Eventify contract:",JSON.stringify(result));
}
