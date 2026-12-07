import test from "node:test";
import assert from "node:assert/strict";
import {assess,probe} from "../eventify-public-contract.mjs";

test("readiness distinguishes worker status from API dependency readiness",()=>{
  assert.deepEqual(assess("readiness",200,{status:"ready",database:true,redis:true,worker:false},true),
    {outcome:"contract-pass",database:true,redis:true,worker:false,cors:true});
  assert.equal(assess("readiness",503,{status:"degraded",database:false,redis:true,worker:false},true).outcome,"not-verified");
  assert.equal(assess("readiness",200,{status:"ok"},true).outcome,"inconclusive");
});
test("catalog accepts valid empty or one-record page, not error payloads or wrong pagination",()=>{
  assert.equal(assess("catalog",200,{data:[],page:1,limit:1,total:0},true).outcome,"contract-pass");
  const item={id:"example",title:"Example title"};
  assert.equal(assess("catalog",200,{data:[item],page:1,limit:1,total:5},true).outcome,"contract-pass");
  for(const body of [{error:"failed"},{data:[],page:1,limit:1,total:3},{data:[item],page:2,limit:1,total:5}])
    assert.equal(assess("catalog",200,body,true).outcome,"not-verified");
  assert.equal(assess("catalog",200,{data:[],page:1,limit:1,total:0},false).outcome,"not-verified");
});
test("probe is bounded read-only, keeps no record values or error text",async()=>{
  const result=await probe("catalog","/v1/events?page=1&limit=1",async(url,options)=>{
    assert.equal(url,"https://backend2-api.onrender.com/v1/events?page=1&limit=1");
    assert.equal(options.method,"GET");
    assert.equal(options.credentials,"omit");
    assert.equal(options.redirect,"manual");
    assert.ok(options.signal instanceof AbortSignal);
    return new Response(JSON.stringify({data:[{id:"record",title:"do not persist"}],page:1,limit:1,total:1}),
      {status:200,headers:{"content-type":"application/json","access-control-allow-origin":"https://eventify-web.onrender.com"}});
  });
  assert.equal(result.outcome,"contract-pass");
  assert.ok(!JSON.stringify(result).includes("do not persist"));
  const large=await probe("catalog","/v1/events?page=1&limit=1",async()=>new Response("x".repeat(131073),{status:200,headers:{"content-type":"application/json"}}));
  assert.equal(large.outcome,"inconclusive");
});
