import {mkdirSync,writeFileSync} from "node:fs";
import {setTimeout as sleep} from "node:timers/promises";
import assert from "node:assert/strict";
const checks=[
 ["Eventify catalog via web proxy","https://eventify-web.onrender.com/api/v1/events?page=1&limit=2",x=>({valid:Array.isArray(x.data)&&x.page===1&&x.limit===2&&Number.isSafeInteger(x.total)&&x.total>=0&&x.data.length<=2&&x.data.length<=x.total&&x.data.every(v=>typeof v?.id==="string"&&typeof v?.title==="string"),count:Array.isArray(x.data)?x.data.length:null})],
 ["BookHaven readiness","https://bookbookhaven-free.onrender.com/api/health",x=>({valid:x.status==="ok"&&x.frontend==="ok"&&x.backend?.success===true&&x.backend?.data?.database==="up"&&["external","ephemeral"].includes(x.backend?.data?.storageMode)&&typeof x.backend?.data?.durable==="boolean",storageMode:["external","ephemeral"].includes(x.backend?.data?.storageMode)?x.backend.data.storageMode:null,durable:x.backend?.data?.durable===true})],
 ["BookHaven catalog via BFF","https://bookbookhaven-free.onrender.com/api/backend/books?page=1&limit=2",x=>({valid:x.success===true&&Array.isArray(x.data)&&x.data.length<=2&&x.data.every(v=>typeof v?.title==="string")&&!!x.meta&&typeof x.meta==="object",count:Array.isArray(x.data)?x.data.length:null})],
 ["Venues health","https://venues-api-rahman.onrender.com/health",x=>({valid:x.status==="ok"&&x.service==="venues-api"})],
 ["Venues list","https://venues-api-rahman.onrender.com/v1/venues?offset=0&limit=2",x=>({valid:Array.isArray(x.data)&&x.data.length<=2,count:Array.isArray(x.data)?x.data.length:null})]
];
async function boundedJson(r){
 if(!/^application\/(?:[\w.+-]+\+)?json(?:\s*;|$)/i.test(r.headers.get("content-type")??"")){await r.body?.cancel();throw Error("content-type");}
 const reader=r.body?.getReader();if(!reader)throw Error("body");
 let size=0;const chunks=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>262144)throw Error("limit");chunks.push(value);}
 const x=JSON.parse(Buffer.concat(chunks).toString("utf8"));if(!x||typeof x!=="object"||Array.isArray(x))throw Error("shape");return x;
 }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}
async function probe([name,url,validate]){
 const attempts=[];
 for(let i=1;i<=3;i++){
  const start=Date.now();let retry=false;
  try{const r=await fetch(url,{method:"GET",redirect:"manual",credentials:"omit",headers:{accept:"application/json"},signal:AbortSignal.timeout(25000)});
   attempts.push({attempt:i,httpStatus:r.status,durationMs:Date.now()-start});
   if(r.ok){const summary=validate(await boundedJson(r));return {name,outcome:summary.valid?"contract-pass":"contract-mismatch",summary,attempts};}
   await r.body?.cancel();retry=[502,503,504].includes(r.status);
  }catch{attempts.push({attempt:i,reason:"request-or-json-error"});retry=true;}
  if(!retry||i===3)break;await sleep(i===1?30000:45000);
 }return {name,outcome:"not-verified",attempts};
}
if(process.argv.includes("--self-test")){
 assert.equal(checks[0][2]({data:[],page:1,limit:2,total:0}).valid,true);
 assert.equal(checks[0][2]({data:[{title:"x"}],page:1,limit:2,total:1}).valid,false);
 assert.equal(checks[1][2]({status:"setup-required"}).valid,false);
 assert.equal(checks[1][2]({status:"ok",frontend:"ok",backend:{success:true,data:{database:"up",storageMode:"ephemeral",durable:false}}}).valid,true);
 assert.equal(checks[2][2]({success:true,data:[{title:"x"}],meta:{}}).valid,true);
 assert.equal(checks[2][2]({success:true,data:[{}],meta:{}}).valid,false);
 assert.equal(checks[3][2]({status:"ok",service:"other"}).valid,false);
 assert.equal(checks[4][2]({data:[1,2,3]}).valid,false);
 await assert.rejects(boundedJson(new Response("<html/>",{headers:{"content-type":"text/html"}})));
 await assert.rejects(boundedJson(new Response(JSON.stringify({large:"x".repeat(262144)}),{headers:{"content-type":"application/json"}})));
 console.log("10 local assertions passed");
}else{
 const results=await Promise.all(checks.map(probe));for(const r of results)console.log("CATALOG_EVIDENCE "+JSON.stringify(r));
 mkdirSync("demo-health-evidence",{recursive:true});writeFileSync("demo-health-evidence/catalog-contracts.json",JSON.stringify({checkedAt:new Date().toISOString(),scope:"GET only; no auth, redirects, mutations or stored records. Empty catalog is valid; no full functional or durability certification.",results},null,2)+"\n");
}
