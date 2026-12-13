const SB_URL="https://yxpjitdqqodfyqxvwglv.supabase.co",SB_KEY="sb_publishable_jibRZ8TZlJvnEJGABG_Vbg_GGYHUhcg",TZ="America/Chicago";
const $=s=>document.querySelector(s);
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const band=p=>p>=75?"g":p>=50?"a":"r";
const money=n=>"$"+Math.round(n||0).toLocaleString("en-US");
// a signed-in desk user can open the board without a code; a TV uses its code
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,storageKey:"msd-auth"}});
let code=ls.get("msdtv.code")||"",every=+(ls.get("msdtv.every")||30),last=0,data=null,timer=null,failing=false;
const h=location.hash.match(/code=([A-Za-z0-9]+)/);if(h){code=h[1].toUpperCase();ls.set("msdtv.code",code);history.replaceState(null,"",location.pathname)}

async function fetchBoard(){
  const {data:d,error}=await sb.rpc("desk_tv_board",{p_code:code});
  if(error){if(/bad code|not allowed/.test(error.message||"")){return {bad:true}}throw error}
  return {d};
}
async function tick(){
  clearTimeout(timer);
  try{const r=await fetchBoard();
    if(r.bad){if(code){ls.set("msdtv.code",null);code="";showGate("That TV code isn't working. It may have been removed. Ask operations for a new one.")}else showGate("");return}
    data=r.d;last=Date.now();failing=false;showBoard();render()}
  catch(e){failing=true;upd()}
  timer=setTimeout(tick,failing?Math.min(every,30)*1000:every*1000)}
function showGate(msg){$("#board").hidden=true;$("#menu").hidden=true;$("#gate").hidden=false;$("#gErr").textContent=msg||"";setTimeout(()=>$("#gCode").focus(),50)}
function showBoard(){$("#gate").hidden=true;$("#board").hidden=false;wake()}
$("#gForm").addEventListener("submit",async e=>{e.preventDefault();const c=$("#gCode").value.trim().toUpperCase().replace(/[^A-Z0-9]/g,"");if(c.length<6){$("#gErr").textContent="Type the whole code.";return}
  $("#gGo").disabled=true;$("#gErr").textContent="";code=c;
  try{const r=await fetchBoard();if(r.bad){code="";$("#gErr").textContent="That code doesn't match. Check it and try again.";return}ls.set("msdtv.code",c);data=r.d;last=Date.now();showBoard();render();clearTimeout(timer);timer=setTimeout(tick,every*1000)}
  catch(err){code="";$("#gErr").textContent="Couldn't reach the desk. Check the internet and try again."}finally{$("#gGo").disabled=false}});

function render(){const d=data;if(!d)return;
  $("#bCo").textContent=d.company||"Sales board";$("#bSub").textContent="Today's numbers"+(d.screen?" · "+d.screen:"");
  const goal=+d.callGoal||0,cp=goal?Math.round(100*d.calls/goal):0;
  $("#tCalls").innerHTML=`${d.calls}${goal?`<small>/ ${goal}</small>`:""}`;$("#tCalls").className="v";
  const cb=$("#tCallsBar");cb.style.width=Math.min(100,cp)+"%";cb.className="bg-"+band(cp);
  $("#tCallsS").innerHTML=goal?`<span class="${band(cp)}">${cp}%</span> of today's goal`:"No daily goal set";
  $("#tQuotes").textContent=d.quotes;$("#tQuotesS").textContent=d.quotes&&d.calls?Math.round(100*d.quotes/d.calls)+"% of calls turned into a quote":"Quotes saved today";
  $("#tBooked").textContent=d.booked;$("#tBookedS").textContent=d.booked?money(d.revenue)+" in freight":"Loads booked today";
  const mg=+d.marginGoal||15;
  if(d.marginPct==null){$("#tMargin").innerHTML="–";$("#tMarginBar").style.width="0";$("#tMarginS").textContent=`Goal ${mg}% · shows after the first booked load`}
  else{const mp=+d.marginPct,pg=Math.round(100*mp/mg);$("#tMargin").innerHTML=`${mp}<small>%</small>`;$("#tMargin").className="v "+band(pg);const mb=$("#tMarginBar");mb.style.width=Math.min(100,pg)+"%";mb.className="bg-"+band(pg);$("#tMarginS").textContent=`${money(d.marginAmt)} profit · goal ${mg}%`}
  const R=d.reps||[];
  $("#reps").innerHTML=R.length?R.slice(0,8).map((r,i)=>{const p=r.target?Math.round(100*r.calls/r.target):0;return `<div class="rep"><span class="n">${i+1}</span><span class="nm">${esc(r.name)}</span><div class="bar"><i class="bg-${band(p)}" style="width:${Math.min(100,p)}%"></i></div><span class="st"><b>${r.calls}</b> / ${r.target} calls · <b>${r.quotes}</b> quotes · <b>${r.booked}</b> booked</span></div>`}).join(""):`<div class="empty">No reps yet.</div>`;
  const ap=(+d.apprPending||0)+(+d.apprInfo||0);$("#aBig").textContent=ap?ap:"✓";$("#aBig").className="big "+(ap?"wait":"none");
  if(!ap)$("#aSub").textContent="Nothing waiting";
  else{const mins=d.apprOldest?Math.max(0,Math.round((Date.now()-Date.parse(d.apprOldest))/60000)):0;const age=mins<60?mins+" min":Math.floor(mins/60)+" hr "+(mins%60)+" min";
    $("#aSub").innerHTML=`waiting for management<br>oldest <b>${age}</b>${d.apprInfo?`<br><b>${d.apprInfo}</b> need more info from the rep`:""}`}
  const H=d.hours||[];const mx=Math.max(1,...H.map(x=>Math.max(x.calls,x.quotes,x.booked)));const nowH=+new Intl.DateTimeFormat("en-US",{hour:"numeric",hourCycle:"h23",timeZone:TZ}).format(new Date());
  $("#hgrid").innerHTML=H.map(x=>{const lab=x.h===12?"12p":x.h>12?(x.h-12)+"p":x.h+"a";const t=`${x.calls} calls, ${x.quotes} quotes, ${x.booked} booked`;
    return `<div class="hc${x.h===nowH?" now":""}" title="${t}"><div class="hb"><i class="c1" style="height:${100*x.calls/mx}%"></i><i class="c2" style="height:${100*x.quotes/mx}%"></i><i class="c3" style="height:${100*x.booked/mx}%"></i></div><span>${lab}</span></div>`}).join("");
  upd()}
function upd(){const el=$("#bUpd");if(!last){el.textContent="";return}const s=Math.round((Date.now()-last)/1000);
  const t=s<60?"just now":s<3600?Math.floor(s/60)+" min ago":Math.floor(s/3600)+" hr ago";
  el.textContent=failing?"Offline, retrying… (updated "+t+")":"Updated "+t+" · "+({30:"every 30 sec",300:"every 5 min",3600:"every hour"}[every]||"");el.className="upd"+(failing?" off":"")}
function clock(){const n=new Date();$("#bTime").textContent=n.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit",timeZone:TZ});$("#bDate").textContent=n.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",timeZone:TZ});upd()}
setInterval(clock,1000);clock();
// keep the TV awake
let lock=null;async function wake(){try{if("wakeLock" in navigator&&!lock&&document.visibilityState==="visible"){lock=await navigator.wakeLock.request("screen");lock.addEventListener("release",()=>{lock=null})}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){wake();if(Date.now()-last>every*1000)tick()}});
// settings menu and hiding the mouse pointer
let idleT=null;function poke(){document.body.classList.remove("idle");clearTimeout(idleT);idleT=setTimeout(()=>{if($("#menu").hidden)document.body.classList.add("idle")},4000)}
["mousemove","keydown","touchstart"].forEach(ev=>document.addEventListener(ev,poke,{passive:true}));poke();
function marks(){document.querySelectorAll("[data-every]").forEach(b=>b.classList.toggle("on",+b.dataset.every===every))}
$("#bGear").addEventListener("click",()=>{$("#menu").hidden=!$("#menu").hidden;marks()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-every]");if(b){every=+b.dataset.every;ls.set("msdtv.every",String(every));marks();$("#menu").hidden=true;tick();return}
  if(e.target.closest("#mOut")){ls.set("msdtv.code",null);code="";$("#menu").hidden=true;$("#gCode").value="";clearTimeout(timer);showGate("");return}
  if(!e.target.closest("#menu,#bGear"))$("#menu").hidden=true});
tick();
