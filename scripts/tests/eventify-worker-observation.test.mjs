import test from "node:test";
import assert from "node:assert/strict";
import {observeWorker,classify} from "../eventify-worker-observation.mjs";
const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json"}});
test("worker readiness requires exact dependency booleans and HTTP 200",async()=>{
  const good=await observeWorker(async(url,opts)=>{
    assert.equal(url,"https://eventify-worker.onrender.com/ready");
    assert.equal(opts.method,"GET");assert.equal(opts.credentials,"omit");assert.equal(opts.redirect,"manual");
    return response({status:"ready",database:true,redis:true,extra:"not retained"});
  });
  assert.deepEqual(good,{httpStatus:200,outcome:"ready",database:true,redis:true});
  assert.equal((await observeWorker(async()=>response({status:"degraded",database:false,redis:true},503))).outcome,"not-ready");
  assert.equal((await observeWorker(async()=>response({status:"ok"}))).outcome,"inconclusive");
});
test("does not accept redirects or oversized bodies",async()=>{
  assert.equal((await observeWorker(async()=>new Response(null,{status:302}))).outcome,"inconclusive");
  assert.equal((await observeWorker(async()=>response({data:"x".repeat(4097)}))).outcome,"inconclusive");
});
test("distinguish observed recovery, missing heartbeat and inconclusive results",()=>{
  const before={outcome:"contract-pass",worker:false},worker={outcome:"ready"};
  assert.equal(classify(before,worker,{outcome:"contract-pass",worker:true}),"heartbeat-recovered");
  assert.equal(classify(before,worker,{outcome:"contract-pass",worker:false}),"worker-ready-heartbeat-missing");
  assert.equal(classify(before,{outcome:"inconclusive"},{outcome:"contract-pass",worker:true}),"inconclusive");
  assert.equal(classify({outcome:"inconclusive"},worker,{outcome:"contract-pass",worker:true}),"heartbeat-observed");
});
