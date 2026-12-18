// Global navigation bar, shared by every page. Fixed to the top; on the survey it auto-hides.
(function(){
const path=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';
const items=[['/','Home'],['/survey','Survey'],['/analysis','Analysis'],['/journeys','Journeys']];
const onSurvey=false; // the survey page is now a read-only reference, so the bar stays visible
const css=`
#gnav{position:fixed;top:0;left:0;right:0;z-index:50;height:44px;display:flex;align-items:center;gap:4px;padding:0 max(16px,calc((100vw - 960px)/2));
background:var(--card,#fff);border-bottom:1px solid var(--line,#d9dfdc);box-shadow:0 1px 6px rgba(0,0,0,.06);font-family:var(--body,system-ui,sans-serif);font-size:.9rem;
transition:transform .28s ease}
#gnav.hidden{transform:translateY(-100%)}
#gnav .brand{font-family:var(--display,Georgia,serif);font-weight:600;color:var(--fg,#1f2a2e);text-decoration:none;margin-right:14px;white-space:nowrap}
#gnav a.tab{color:var(--accent,#1f6f78);text-decoration:none;padding:6px 12px;border-radius:999px;white-space:nowrap}
#gnav a.tab.on{background:var(--soft,#e4f0f0);font-weight:600}
#gnav a.tab:hover{background:var(--soft,#e4f0f0)}
#gnav-hot{position:fixed;top:0;left:0;right:0;height:8px;z-index:49}
body.has-gnav{padding-top:60px}
body.gnav-float{padding-top:16px}
.top nav{display:none}
@media (max-width:560px){#gnav .brand{display:none}#gnav{padding-left:8px;padding-right:8px}}`;
const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
const bar=document.createElement('div');bar.id='gnav';
bar.innerHTML=`<a class="brand" href="/">Trust Journey</a>`+items.map(([h,n])=>`<a class="tab ${path===h?'on':''}" href="${h}">${n}</a>`).join('');
document.body.prepend(bar);
document.body.classList.add('has-gnav');
// "Last updated" line under the page title, from <meta name="last-updated"> (set by report/stamp.py), in four time zones.
const lu=document.querySelector('meta[name="last-updated"]'),h1=document.querySelector('h1');
if(lu&&h1&&!isNaN(new Date(lu.content))){const d=new Date(lu.content);
 const f=(tz,l)=>new Intl.DateTimeFormat('en-GB',{timeZone:tz,day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(d).replace(',','')+' '+l;
 const el=document.createElement('p');el.id='last-updated';
 el.style.cssText='margin:4px 0 10px;font-size:13px;line-height:1.5;color:var(--ink2,var(--muted,#5b6765))';
 el.innerHTML='<b style="font-weight:600">Last updated:</b> '+[['Europe/London','UK'],['America/Los_Angeles','PT'],['America/New_York','ET'],['America/Chicago','CT']].map(z=>'<span style="white-space:nowrap">'+f(z[0],z[1])+'</span>').join(' \u00b7 ');
 h1.insertAdjacentElement('afterend',el)}
if(!onSurvey)return;
// Survey: slide up after a short pause; reveal when the pointer reaches the top edge, or on keyboard focus.
const hot=document.createElement('div');hot.id='gnav-hot';document.body.prepend(hot);
let timer=setTimeout(()=>bar.classList.add('hidden'),1800);
const show=()=>{clearTimeout(timer);bar.classList.remove('hidden')};
const hideSoon=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!bar.matches(':focus-within'))bar.classList.add('hidden')},700)};
hot.addEventListener('mouseenter',show);
document.addEventListener('mousemove',e=>{if(e.clientY<=4)show();else if(e.clientY>64&&!bar.classList.contains('hidden')&&!bar.matches(':hover'))hideSoon()});
bar.addEventListener('mouseenter',show);
bar.addEventListener('mouseleave',hideSoon);
bar.addEventListener('focusin',show);
bar.addEventListener('focusout',hideSoon);
// Touch devices have no hover: a tap at the very top of the page toggles it.
document.addEventListener('touchstart',e=>{if(e.touches[0].clientY<=12){bar.classList.toggle('hidden')}},{passive:true});
})();
