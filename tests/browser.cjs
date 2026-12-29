const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/duotone-specimen-index/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const proof=async(pivot,invert,palette,sourceHist,mappedHist)=>{
    const read=async(id)=>l(id).locator("rect").evaluateAll(es=>es.map(e=>({
      x:Number(e.dataset.x),y:Number(e.dataset.y),value:Number(e.dataset.value),
      bounds:["x","y","width","height"].map(k=>Number(e.getAttribute(k))),
      fill:getComputedStyle(e).fill
    })));
    const src=await read("source"),mapped=await read("mapped");
    assert.equal(src.length,36);assert.equal(mapped.length,36);
    src.forEach((a,i)=>{
      const b=mapped[i],v=a.value,p=pivot;
      assert.deepEqual(a.bounds,[20+60*a.x,20+60*a.y,60,60]);
      assert.deepEqual(b.bounds,a.bounds);assert.equal(b.value,v);
      assert.equal(a.fill,"rgb("+[v,v,v].join(", ")+")");
      const d=v<=p?2*p:2*(255-p);let n=v<=p?v:255+v-2*p;
      if(invert)n=d-n;
      const rgb=palette[0].map((x,k)=>{
        const num=BigInt(x*d+(palette[1][k]-x)*n);
        return Number((2n*num+BigInt(d))/(2n*BigInt(d)));
      });
      assert.equal(b.fill,"rgb("+rgb.join(", ")+")");
    });
    const rows=await l("bins").locator("tr").evaluateAll(es=>es.map(e=>
      [...e.children].map(c=>Number(c.textContent))));
    assert.deepEqual(rows,sourceHist.map((v,i)=>[i+1,v,mappedHist[i]]));
  };
  const amber=[[26,36,58],[246,208,118]],jade=[[30,48,45],[185,236,205]];
  await text("applied","prism / amber / 128 / normal");await text("low",15);
  await text("high",21);await text("sample","128 / 0.5000 / RGB(136, 122, 88)");
  await proof(128,false,amber,[3,7,11,15],[3,7,11,15]);
  await l("pivot").focus();await page.keyboard.press("Home");
  await l("palette").selectOption("jade");
  await text("applied","prism / amber / 128 / normal");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","prism / jade / 64 / normal");await text("low",6);
  await text("high",30);await text("sample","128 / 0.6675 / RGB(133, 173, 152)");
  await proof(64,false,jade,[3,7,11,15],[1,2,12,21]);
  await l("invert").focus();await page.keyboard.press("Space");await l("apply").click();
  await text("applied","prism / jade / 64 / inverted");
  await text("sample","128 / 0.3325 / RGB(82, 111, 98)");
  await proof(64,true,jade,[3,7,11,15],[21,9,3,3]);
  await l("undo").click();await text("applied","prism / jade / 64 / normal");
  await l("reset").click();await proof(128,false,amber,[3,7,11,15],[3,7,11,15]);
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=eclipse"]').click();
  await text("applied","eclipse / amber / 128 / normal");await text("low",16);
  await text("high",20);await text("sample","0 / 0.0000 / RGB(26, 36, 58)");
  await proof(128,false,amber,[4,8,4,20],[4,8,4,20]);await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted tone journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
