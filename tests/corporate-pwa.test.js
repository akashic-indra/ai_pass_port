import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";
const source = await readFile(new URL("../corporate-sw.js", import.meta.url), "utf8");
function worker({offline=false,status=200,redirected=false}={}) {
  const handlers={}, stored=[], deleted=[];
  vm.runInNewContext(source, {
    URL, Response,
    self:{location:{origin:"https://aipass.io.vn"},addEventListener:(name,handler)=>{handlers[name]=handler;},clients:{claim:async()=>{}},skipWaiting:async()=>{}},
    fetch:async()=>{if(offline)throw new Error("offline");return {ok:status>=200&&status<300,status,redirected,type:"basic",clone:()=>new Response("network"),text:async()=>"network"};},
    caches:{open:async()=>({addAll:async()=>{},put:async(key)=>stored.push(key)}),keys:async()=>["unrelated","aipass-pilot-shell-v2","aipassport-shell-v3","aipass-corporate-shell-old","aipass-corporate-shell-development"],delete:async(key)=>deleted.push(key),match:async(key)=>new Response(new URL(key).pathname)},
  });
  function request(path,method="GET") {
    let response;const pending=[];
    handlers.fetch({request:{url:path.startsWith("http")?path:"https://aipass.io.vn"+path,method,mode:"navigate"},respondWith:(p)=>{response=p;},waitUntil:(p)=>pending.push(p)});
    return {get response(){return response;},pending};
  }
  return {handlers,stored,deleted,request};
}
test("corporate worker leaves product, private queries, APIs, callbacks, third parties and unknown pages to the network",()=>{
  const w=worker();
  for(const path of ["/aipassport/","/src/app.js","/api/mirror","/api/profile","/callback","/?token=private","/en/?source=pwa&token=private","/docs/HANDOFF.md","/unknown/","https://example.com/src/corporate/app.js"])
    assert.equal(w.request(path).response,undefined,path);
  assert.equal(w.request("/","POST").response,undefined);
});
test("offline locale and installed-app launch resolve to the same cached public page",async()=>{
  const w=worker({offline:true});
  for(const path of ["/","/en/","/zh/","/en/?source=pwa"])
    assert.equal(await(await w.request(path).response).text(),new URL(path,"https://aipass.io.vn").pathname);
});
test("failed and redirected responses do not replace a working cached shell",async()=>{
  for(const config of [{status:500},{status:404},{redirected:true}]) {
    const w=worker(config);const request=w.request("/en/");await request.response;await Promise.all(request.pending);assert.deepEqual(w.stored,[]);
  }
});
test("corporate activation retires legacy caches while preserving product data and unrelated caches",async()=>{
  const w=worker();let completed;
  w.handlers.activate({waitUntil:p=>{completed=p;}});await completed;
  assert.deepEqual(w.deleted,["aipass-pilot-shell-v2","aipass-corporate-shell-old"]);
});
