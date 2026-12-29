const freeze=a=>Object.freeze(a.map(r=>Object.freeze(r)));
export const STUDIES=Object.freeze({
  prism:freeze([[0,32,64,96,128,160],[32,64,96,128,160,192],[64,96,128,160,192,224],
    [96,128,160,192,224,255],[128,160,192,224,255,224],[160,192,224,255,224,192]]),
  lantern:freeze([[0,16,32,32,16,0],[16,64,96,96,64,16],[32,96,192,224,96,32],
    [32,96,224,255,96,32],[16,64,96,96,64,16],[0,16,32,32,16,0]]),
  terrace:freeze([[24,24,24,24,24,24],[48,48,96,96,48,48],[80,80,144,144,80,80],
    [112,112,192,192,112,112],[160,160,224,224,160,160],[208,208,255,255,208,208]]),
  eclipse:freeze([[255,224,192,192,224,255],[224,128,64,64,128,224],[192,64,0,0,64,192],
    [192,64,0,0,64,192],[224,128,64,64,128,224],[255,224,192,192,224,255]])
});
export const PALETTES=Object.freeze({
  amber:freeze([[26,36,58],[246,208,118]]),
  jade:freeze([[30,48,45],[185,236,205]]),
  violet:freeze([[43,25,62],[236,183,226]])
});
export const DEFAULT=Object.freeze({study:"prism",palette:"amber",pivot:128,invert:false});
export function normalize(s){
  const n=Number(s.pivot),choices=[64,128,192];
  return {study:Object.hasOwn(STUDIES,s.study)?s.study:DEFAULT.study,
    palette:Object.hasOwn(PALETTES,s.palette)?s.palette:DEFAULT.palette,
    pivot:Number.isFinite(n)?choices.reduce((a,b)=>Math.abs(n-b)<Math.abs(n-a)?b:a):128,
    invert:s.invert===true};
}
function ratio(v,pivot,invert){
  const d=v<=pivot?2*pivot:2*(255-pivot),n=v<=pivot?v:255+v-2*pivot;
  return [invert?d-n:n,d];
}
export function tone(v,pivot,invert){
  const [n,d]=ratio(v,pivot,invert);return n/d;
}
export function remap(v,pivot,invert,palette){
  const [n,d]=ratio(v,pivot,invert);
  return palette[0].map((a,i)=>Math.round((a*d+(palette[1][i]-a)*n)/d));
}
export function layout(state){
  const s=normalize(state),grid=STUDIES[s.study],palette=PALETTES[s.palette];
  const histogram=[0,0,0,0],mapped=[0,0,0,0];let low=0;
  const samples=grid.flatMap((r,y)=>r.map((v,x)=>{
    const t=tone(v,s.pivot,s.invert);
    histogram[Math.min(3,Math.floor(v/64))]++;
    mapped[Math.min(3,Math.floor(t*4))]++;
    if(v<=s.pivot)low++;
    const color=remap(v,s.pivot,s.invert,palette);
    return {x,y,v,t,color};
  }));
  return {state:s,samples,histogram,mapped,low,high:36-low};
}
export function createHistory(initial=DEFAULT){
  let current=normalize(initial),past=[];
  return{
    get current(){return {...current};},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(Object.keys(next).every(k=>next[k]===current[k]))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=normalize(DEFAULT);}
  };
}
