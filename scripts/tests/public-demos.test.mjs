import test from "node:test";
import assert from "node:assert/strict";
import { TARGETS, observePublicDemos } from "../observe-public-links.mjs";

test("checks only fixed public targets with bounded GET and no redirects or credentials", async () => {
  const calls=[];
  const results=await observePublicDemos(async (url,options)=>{
    calls.push(url);
    assert.equal(options.method,"GET");
    assert.equal(options.redirect,"manual");
    assert.equal(options.credentials,"omit");
    assert.ok(options.signal instanceof AbortSignal);
    const kind=TARGETS.find(t=>t.url===url).kind;
    return new Response(null,{status:200,headers:{"content-type":kind==="html"?"text/html; charset=utf-8":"application/json"}});
  });
  assert.deepEqual(calls,TARGETS.map(t=>t.url));
  assert.equal(results.length,6);
  assert.ok(results.every(r=>r.status==="responded"));
});

test("redirects, non-200, incorrect content types and network errors remain inconclusive",async()=>{
  const results=await observePublicDemos(async url=>{
    const id=TARGETS.find(t=>t.url===url).id;
    if(id==="fitflow")return new Response(null,{status:302,headers:{"location":"https://example.invalid/"}});
    if(id==="bookhaven")return new Response(null,{status:503});
    if(id==="eventify")throw new TypeError("private diagnostic should not persist");
    if(id==="eventify-api")return new Response(null,{status:200,headers:{"content-type":"text/html"}});
    if(id==="venues-api")throw new DOMException("timeout","TimeoutError");
    return new Response(null,{status:200,headers:{"content-type":"text/html"}});
  });
  assert.equal(results.filter(r=>r.status==="inconclusive").length,5);
  assert.equal(results.find(r=>r.id==="venues-api").reason,"timeout");
  assert.equal(results.find(r=>r.id==="eventify").reason,"request-failed");
  assert.ok(!JSON.stringify(results).includes("private diagnostic"));
});

test("does not read or persist response content",async()=>{
  let cancelled=0;
  const results=await observePublicDemos(async()=>{
    const body=new ReadableStream({cancel(){cancelled++;}});
    return new Response(body,{status:200,headers:{"content-type":"text/html"}});
  });
  assert.equal(cancelled,TARGETS.length);
  assert.ok(results.every(r=>!Object.hasOwn(r,"body")));
});
