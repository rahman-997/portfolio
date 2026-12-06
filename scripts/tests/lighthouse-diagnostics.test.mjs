import { test } from "node:test";
import assert from "node:assert/strict";
import { lighthouseDiagnostics } from "../lighthouse-diagnostics.mjs";

test("missing diagnostics remain absent rather than invented zeros",()=>{
  assert.deepEqual(lighthouseDiagnostics({}),{lcpBreakdown:[],longTasks:[],opportunities:[],totalByteWeight:null,unusedJavaScript:[],unusedCssFiles:[],accessibilityFailures:[]});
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


test("diagnostics identify actionable local chunks and accessibility failures without HTML or query strings",()=>{
  const result=lighthouseDiagnostics({finalUrl:"https://example.test/ar/",categories:{accessibility:{auditRefs:[{id:"contrast"},{id:"passed"},{id:"manual"}]}},audits:{"unused-javascript":{details:{items:[{url:"https://example.test/_next/static/a.js?secret=ignored",totalBytes:100,wastedBytes:60},{url:"https://external.test/x.js",wastedBytes:20}]}},"contrast":{score:0,title:"Contrast",details:{items:[{node:{selector:".label",snippet:"do not retain"}}]}},"passed":{score:1},"manual":{score:null}}});
  assert.deepEqual(result.unusedJavaScript,[{path:"/_next/static/a.js",totalBytes:100,wastedBytes:60},{path:null,totalBytes:null,wastedBytes:20}]);
  assert.deepEqual(result.accessibilityFailures,[{id:"contrast",score:0,title:"Contrast",selectors:[".label"]}]);
  assert.ok(!JSON.stringify(result).includes("secret"));
  assert.ok(!JSON.stringify(result).includes("do not retain"));
});

test("CSS savings diagnostics preserve only local paths and finite estimates",()=>{
  const items=Array.from({length:14},(_,i)=>({url:i===1?"https://external.test/s.css":"/_next/static/css/"+i+".css?token=private",totalBytes:200,wastedBytes:i===2?undefined:30}));
  const result=lighthouseDiagnostics({finalUrl:"https://example.test/ar/",audits:{"unused-css-rules":{details:{items}}}});
  assert.equal(result.unusedCssFiles.length,12);
  assert.deepEqual(result.unusedCssFiles[0],{path:"/_next/static/css/0.css",totalBytes:200,wastedBytes:30});
  assert.equal(result.unusedCssFiles[1].path,null);
  assert.equal(result.unusedCssFiles[2].wastedBytes,null);
  assert.ok(!JSON.stringify(result).includes("token=private"));
});
