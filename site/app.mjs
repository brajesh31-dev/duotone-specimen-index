import{STUDIES,DEFAULT,normalize,layout,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory({...DEFAULT,study:Object.hasOwn(STUDIES,query)?query:DEFAULT.study});
const study=$("study"),palette=$("palette"),pivot=$("pivot"),invert=$("invert");
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function draft(){return normalize({study:study.value,palette:palette.value,pivot:pivot.value,
  invert:invert.checked});}
function reportDraft(){
  const d=draft(),c=history.current;
  $("draft-status").textContent=Object.keys(d).every(k=>d[k]===c[k])?
    "Applied settings":"Draft differs from applied settings";
}
function paint(){
  const m=layout(history.current),source=$("source"),mapped=$("mapped"),table=$("bins");
  source.replaceChildren();mapped.replaceChildren();table.replaceChildren();
  for(const p of m.samples){
    const attrs={x:20+p.x*60,y:20+p.y*60,width:60,height:60,
      "data-x":p.x,"data-y":p.y,"data-value":p.v};
    source.append(node("rect",{...attrs,fill:"rgb("+[p.v,p.v,p.v].join(",")+")"}));
    mapped.append(node("rect",{...attrs,fill:"rgb("+p.color.join(",")+")"}));
  }
  for(let i=0;i<4;i++){
    const tr=document.createElement("tr");
    for(const v of [i+1,m.histogram[i],m.mapped[i]]){
      const td=document.createElement("td");td.textContent=String(v);tr.append(td);
    }
    table.append(tr);
  }
  $("applied").textContent=m.state.study+" / "+m.state.palette+" / "+m.state.pivot+
    (m.state.invert?" / inverted":" / normal");
  $("low").textContent=String(m.low);$("high").textContent=String(m.high);
  const p=m.samples.find(s=>s.x===2&&s.y===2);
  $("sample").textContent=p.v+" / "+p.t.toFixed(4)+" / RGB("+p.color.join(", ")+")";
  $("undo").disabled=!history.canUndo;
}
function sync(){
  const s=history.current;study.value=s.study;palette.value=s.palette;
  pivot.value=String(s.pivot);invert.checked=s.invert;reportDraft();paint();
}
for(const e of [study,palette,pivot,invert])e.addEventListener("change",reportDraft);
$("apply").addEventListener("click",()=>{history.apply(draft());sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
