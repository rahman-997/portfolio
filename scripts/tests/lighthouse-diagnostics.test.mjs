import { test } from "node:test";
import assert from "node:assert/strict";
import { lighthouseDiagnostics } from "../lighthouse-diagnostics.mjs";

test("missing diagnostics remain absent rather than invented zeros",()=>{
  assert.deepEqual(lighthouseDiagnostics({}),{lcpBreakdown:[],longTasks:[],opportunities:[],unusedJavaScriptFiles:[],unusedCssFiles:[],totalByteWeight:null});
});

test("nested LCP breakdown, savings and tasks retain finite measured values",()=>{
  const actual=lighthouseDiagnostics({audits:{
    "lcp-breakdown-insight":{details:{items:[{items:[{phase:"Render delay",duration:1800}]}]}},
    "long-tasks":{details:{items:[{duration:120,startTime:30}]}},
    "unused-javascript":{score:0.5,details:{overallSavingsMs:400,overallSavingsBytes:50000}},
    "total-byte-weight":{numericValue:90000}
  }});
  assert.deepEqual(actual.lcpBreakdown,[{phase:"Render delay",duration:1800}]);
  assert.deepEqual(actual.longTasks,[{durationMs:120,startMs:30}]);
  assert.equal(actual.opportunities[0].estimatedSavingsMs,400);
  assert.equal(actual.totalByteWeight,90000);
});


test("per-file savings are bounded and preserve unknown values",()=>{
  const rows=Array.from({length:10},(_,i)=>({url:"http://127.0.0.1/chunk-"+i+".js",totalBytes:1000,wastedBytes:i===0?400:undefined}));
  const result=lighthouseDiagnostics({audits:{"unused-javascript":{details:{items:rows}},"unused-css-rules":{details:{items:[{url:"/styles.css",totalBytes:200,wastedBytes:30}]}}}});
  assert.equal(result.unusedJavaScriptFiles.length,8);
  assert.deepEqual(result.unusedJavaScriptFiles[0],{url:"http://127.0.0.1/chunk-0.js",transferBytes:1000,estimatedUnusedBytes:400});
  assert.equal(result.unusedJavaScriptFiles[1].estimatedUnusedBytes,null);
  assert.equal(result.unusedCssFiles[0].estimatedUnusedBytes,30);
});
