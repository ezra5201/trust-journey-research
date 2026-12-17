// Shared labels and data access for the Analysis and Journeys pages.
// All labels come from window.TJ_SPEC (spec.js), so the research pages use the
// questionnaire's own wording for every code.
window.TJ=(function(){
const SPEC=window.TJ_SPEC;
const T=(x,path)=>x==null?'':typeof x==='string'?x:('v' in x)?(path==='helper'?x.h:x.v):('one' in x)?x.one:String(x);
const scr=id=>SPEC.screens.find(s=>s.id===id);
const optMap=(opts,path)=>{const m={};(opts||[]).forEach(o=>{m[o[0]]=T(o[1],path)});return m};
const L={};
for(const s of SPEC.screens){if(s.opts)L[s.id]=optMap(s.opts,'victim');if(s.optsRef)L[s.id]=optMap(SPEC.lists[s.optsRef],'victim')}
L.traitsPos=optMap(SPEC.lists.traitsPos,'victim');L.traitsNeg=optMap(SPEC.lists.traitsNeg,'victim');
L.helpful=optMap(SPEC.meta.helpful_cols);
L.yn={1:'Yes',2:'No',3:'Not sure'};
// helper-path wording where options differ by path
L.scam_aware_h=optMap(scr('scam_aware').opts,'helper');L.scam_involved_h=L.scam_aware_h;
const groupScreen=scr('ecotrust_group_grid'),helpScreen=scr('ecohelp_grid');
// trust measures: self + each ecosystem group; [key, label, helperOnly]
const measures=[['self','Your own judgment',false]].concat(groupScreen.groups.map(g=>[g[0],T(g[1],'victim'),g[2]==='helper']));
const stages=groupScreen.rows.map(r=>r[0]); // before, after, future
const stageLabel={before:'Before',after:'Right after',future:'Future'};
const stageText={};groupScreen.rows.forEach(r=>stageText[r[0]]=r[1]);
const keys=k=>stages.map(st=>`ecotrust_${k}_${st}`);
const helpRows=helpScreen.rows.map(r=>[r[0],r[1],T(r[2],'victim')]); // [key, scam_involved code, label]
L.help={};helpRows.forEach(r=>L.help[r[0]]=r[2]);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lab=(map,code)=>L[map]&&L[map][code]!==undefined?L[map][code]:(code==null?'':String(code));
const labs=(map,arr)=>Array.isArray(arr)?arr.map(c=>lab(map,c)):[];
const num=v=>{const n=parseFloat(v);return isNaN(n)?null:n};
const mean=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((s,x)=>s+x,0)/a.length:null};
const fmt1=v=>v==null?'–':(Math.round(v*10)/10).toFixed(1);
const count=(rows,fn)=>{const m={};rows.forEach(r=>{(fn(r)||[]).forEach(c=>{m[c]=(m[c]||0)+1})});return m};
const openText=v=>v&&typeof v==='object'?(v.ns?null:v.text):null;

// ---- data access (no key: team-only links) ----
const norm=r=>({id:r.id,at:r.submitted_at,tester:r.tester,path:r.path,build:r.build,sim:!!(r.responses&&r.responses._simulated),R:r.responses||{}});
async function load(){
const r=await fetch('/api/responses');
if(r.status===503){const j=await r.json().catch(()=>({}));throw {notReady:true,msg:j.error||'Database not configured yet.'}}
if(!r.ok)throw {msg:'Server error '+r.status};
return (await r.json()).map(norm).filter(x=>x.build===SPEC.meta.build);
}
async function loadSim(){const r=await fetch('/sim_responses.json');return (await r.json()).map(norm)}
return {SPEC,L,T,measures,stages,stageLabel,stageText,keys,helpRows,esc,lab,labs,num,mean,fmt1,count,openText,load,loadSim};
})();
