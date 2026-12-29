import assert from "node:assert/strict";
import{test}from "node:test";
import{STUDIES,PALETTES,DEFAULT,layout,tone,remap,normalize,createHistory}from "../site/model.mjs";
// Independent exact integer ratio and BigInt channel rounding.
function oracle(v,p,invert,palette){
  let n=v<=p?v:255+v-2*p,d=v<=p?2*p:2*(255-p);
  if(invert)n=d-n;
  const [a,b]=palette;
  const rgb=a.map((x,i)=>{
    const num=BigInt(x*d+(b[i]-x)*n),den=BigInt(d);
    return Number((2n*num+den)/(2n*den));
  });
  return {t:n/d,rgb,bin:Math.min(3,Math.floor(4*n/d))};
}
test("all states plus every byte and exact channel mapping",()=>{
  for(const study of Object.keys(STUDIES))for(const palette of Object.keys(PALETTES)){
    for(const pivot of [64,128,192])for(const invert of [false,true]){
      const m=layout({study,palette,pivot,invert});
      const src=[0,0,0,0],mapped=[0,0,0,0];let low=0;
      m.samples.forEach(p=>{
        const v=STUDIES[study][p.y][p.x],e=oracle(v,pivot,invert,PALETTES[palette]);
        assert.equal(p.v,v);assert.ok(Math.abs(p.t-e.t)<1e-12);
        assert.deepEqual(p.color,e.rgb);src[Math.min(3,Math.floor(v/64))]++;
        mapped[e.bin]++;if(v<=pivot)low++;
      });
      assert.deepEqual(m.histogram,src);assert.deepEqual(m.mapped,mapped);
      assert.equal(m.low,low);assert.equal(m.high,36-low);
      for(let v=0;v<256;v++){
        const e=oracle(v,pivot,invert,PALETTES[palette]);
        assert.ok(Math.abs(tone(v,pivot,invert)-e.t)<1e-12);
        assert.deepEqual(remap(v,pivot,invert,PALETTES[palette]),e.rgb);
      }
    }
  }
});
test("normalization and history",()=>{
  assert.deepEqual(normalize({study:"bad",palette:"bad",pivot:191,invert:true}),
    {study:"prism",palette:"amber",pivot:192,invert:true});
  const h=createHistory();assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.apply(DEFAULT),false);
  assert.equal(h.apply({...DEFAULT,pivot:64}),true);assert.equal(h.undo(),true);
  assert.deepEqual(h.current,DEFAULT);h.apply({...DEFAULT,invert:true});h.reset();
  assert.equal(h.canUndo,false);
});
