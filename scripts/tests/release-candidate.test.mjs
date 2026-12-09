import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from "node:fs";
import {join,dirname} from "node:path";
import {tmpdir} from "node:os";
import {inventoryExport,verifyInventory} from "../release-candidate.mjs";

const SHA="a".repeat(40);
const required=["index.html","ar/index.html","tr/index.html","404.html","resume/index.html","work/fitflow/index.html","work/mizan/index.html","work/bookhaven/index.html","work/eventify/index.html","work/venues-api/index.html","briefs/project-brief-en.txt","briefs/project-brief-ar.txt","briefs/project-brief-tr.txt","Abdulrahman-Hajar-Frontend-Resume.pdf","robots.txt","sitemap.xml","manifest.webmanifest"];
function fixture(t){
  const root=mkdtempSync(join(tmpdir(),"portfolio-release-"));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  for(const path of required){
    const full=join(root,path);mkdirSync(dirname(full),{recursive:true});
    writeFileSync(full,'<body data-deploy-commit="'+SHA+'">test</body>');
  }
  return root;
}
test("inventory is reproducible and verifies exact export",t=>{
  const root=fixture(t),manifest=inventoryExport(root,SHA);
  assert.equal(manifest.fileCount,required.length);
  assert.deepEqual(verifyInventory(root,manifest),manifest);
});
test("modified and extra files fail verification",t=>{
  const root=fixture(t),manifest=inventoryExport(root,SHA);
  writeFileSync(join(root,"robots.txt"),"changed");
  assert.throws(()=>verifyInventory(root,manifest),/inventory mismatch/);
  writeFileSync(join(root,"robots.txt"),'<body data-deploy-commit="'+SHA+'">test</body>');
  writeFileSync(join(root,"extra.txt"),"unexpected");
  assert.throws(()=>verifyInventory(root,manifest),/inventory mismatch/);
});
test("missing required files, secret-looking files and incorrect SHA fail",t=>{
  const root=fixture(t);
  assert.throws(()=>inventoryExport(root,"b".repeat(40)),/Commit marker mismatch/);
  writeFileSync(join(root,".env.local"),"dummy");
  assert.throws(()=>inventoryExport(root,SHA),/Forbidden release file/);
  rmSync(join(root,".env.local"));rmSync(join(root,"briefs/project-brief-ar.txt"));
  assert.throws(()=>inventoryExport(root,SHA),/Required release file missing/);
});

test("all nine HTML routes must contain the exact body revision",t=>{
  const root=fixture(t),path=join(root,"work/venues-api/index.html");
  writeFileSync(path,'<body data-deploy-commit="'+"b".repeat(40)+'">stale</body>');
  assert.throws(()=>inventoryExport(root,SHA),/Commit marker mismatch: work\/venues-api/);
  writeFileSync(path,'<body><script>const marker=\'data-deploy-commit="'+SHA+'"\';</script></body>');
  assert.throws(()=>inventoryExport(root,SHA),/invalid deploy marker/);
});
test("duplicate body revision markers fail before manifest creation",t=>{
  const root=fixture(t);
  writeFileSync(join(root,"resume/index.html"),'<body data-deploy-commit="'+SHA+'" data-deploy-commit="'+SHA+'">test</body>');
  assert.throws(()=>inventoryExport(root,SHA),/invalid deploy marker/);
});
