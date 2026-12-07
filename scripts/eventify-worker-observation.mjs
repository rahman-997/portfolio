import {mkdirSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {probe} from "./eventify-public-contract.mjs";

const URL="https://eventify-worker.onrender.com/ready";
export async function observeWorker(fetcher=fetch) {
  try {
    const response=await fetcher(URL,{method:"GET",redirect:"manual",credentials:"omit",
      signal:AbortSignal.timeout(90000),headers:{accept:"application/json","user-agent":"portfolio-worker-observation/1.0"}});
    const httpStatus=response.status;
    const type=(response.headers.get("content-type")??"").split(";")[0].trim().toLowerCase();
    if(type!=="application/json"||![200,503].includes(httpStatus)){
      await response.body?.cancel();
      return {httpStatus,outcome:"inconclusive",reason:"unexpected-response"};
    }
    const reader=response.body?.getReader();
    if(!reader) return {httpStatus,outcome:"inconclusive",reason:"missing-body"};
    let bytes=0,text="";
    const decoder=new TextDecoder("utf-8",{fatal:true});
    try {
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        bytes+=value.byteLength;
        if(bytes>4096)throw new Error("body-limit");
        text+=decoder.decode(value,{stream:true});
      }
      const data=JSON.parse(text+decoder.decode());
      if(!data || typeof data.database!=="boolean" || typeof data.redis!=="boolean" ||
        !["ready","degraded"].includes(data.status)) return {httpStatus,outcome:"inconclusive",reason:"invalid-schema"};
      return {httpStatus,outcome:httpStatus===200&&data.status==="ready"&&data.database&&data.redis?"ready":"not-ready",
        database:data.database,redis:data.redis};
    } finally {
      await reader.cancel().catch(()=>{});
      reader.releaseLock();
    }
  } catch {
    return {outcome:"inconclusive",reason:"request-or-parse-failed"};
  }
}
export function classify(before,worker,after){
  if(worker.outcome!=="ready" || after.outcome!=="contract-pass")return "inconclusive";
  if(after.worker===true && before.outcome==="contract-pass" && before.worker===false)return "heartbeat-recovered";
  if(after.worker===true)return "heartbeat-observed";
  if(after.worker===false)return "worker-ready-heartbeat-missing";
  return "inconclusive";
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const before=await probe("readiness","/ready");
  const worker=await observeWorker();
  // One bounded diagnostic, not a recurring keepalive. Normal HTTP access may wake the free service.
  await new Promise(resolve=>setTimeout(resolve,10000));
  const after=await probe("readiness","/ready");
  const result={checkedAt:new Date().toISOString(),before,worker,after,outcome:classify(before,worker,after),
    scope:"Single read-only observation; no authentication, config changes or response bodies saved. Normal worker startup may process already queued jobs. No booking or delivery certification."};
  mkdirSync("demo-health-evidence",{recursive:true});
  writeFileSync("demo-health-evidence/eventify-worker.json",JSON.stringify(result,null,2)+"\n");
  console.log("Worker observation:",JSON.stringify(result));
}
