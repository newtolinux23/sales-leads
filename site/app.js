// zero-login demo (demo.js): true when the visitor pressed "Launch live demo"; then sb is an in-memory stand-in
const DEMO=!!window.DeskDemo?.on;
{
let LEADS=[];
const OUT={won:{l:"Sale / load booked",g:"won",c:"var(--hot)"},meet:{l:"Meeting set",g:"meet",c:"var(--steel)"},quote:{l:"Quote sent",g:"talk",c:"var(--brass)"},cb:{l:"Call back",g:"talk",c:"var(--brass)"},int:{l:"Interested",g:"talk",c:"var(--grn)"},ni:{l:"Not interested",g:"talk",c:"var(--gry)"},vm:{l:"Left voicemail",g:"none",c:"var(--gry)"},na:{l:"No answer",g:"none",c:"var(--gry)"},bad:{l:"Wrong number",g:"none",c:"var(--gry)"}};
const GROUPS=[["won","Sales","var(--hot)"],["meet","Meetings","var(--steel)"],["talk","Other conversations","var(--brass)"],["none","No contact","var(--gry)"]];
const CH={call:"Call",email:"Email",text:"Text"};const VERB={call:"called",email:"emailed",text:"texted"};
const FUDAYS={cb:2,meet:3,quote:4,int:5,vm:2,na:1};const NEEDFU=["cb","meet","quote","int"];

const SAMPLE_REPS=[{id:"s1",n:"Maya Chen",role:"rep",sample:1},{id:"s2",n:"Luis Ortega",role:"rep",sample:1},{id:"s3",n:"Dana Price",role:"rep",sample:1},{id:"s4",n:"Theo Walsh",role:"rep",sample:1}];
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dkey=d=>{d=new Date(d);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const addDays=(n,from=Date.now())=>dkey(from+n*864e5);
const money=n=>"$"+Math.round(n).toLocaleString("en-US");
const ago=t=>{if(!t)return"never";const m=Math.round((Date.now()-t)/6e4);if(m<1)return"just now";if(m<60)return m+"m ago";const h=Math.round(m/60);if(h<24)return h+"h ago";return Math.round(h/24)+"d ago"};
const fmtDay=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})};
const tel=p=>String(p||"").replace(/[^\d+]/g,"");
let byId={};
const ICON={call:'<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',email:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',text:'<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/></svg>',log:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'};
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

let viewsMap={},real=[],team={people:[],settings:{idle:1,target:20,views:80,company:""}},presence={},period=30,showSample=DEMO?false:ls.get("msd.sample2",false),shown=30,cur=null,me=null,rosterLoaded=false;
$("#sample").checked=showSample;
const isOps=()=>!!me&&me.role==="ops";
const sampleOn=()=>showSample&&isOps();

// sample activity: seeded, made up, never saved
let sample=[];
function buildSample(){let s=20261204;const r=()=>(s=s*16807%2147483647)/2147483647;const pick=a=>a[Math.floor(r()*a.length)];
  const skill={s1:[.09,.13,.3],s2:[.05,.1,.36],s3:[.07,.17,.28],s4:[.03,.07,.42]};const out=[];const now=new Date();now.setHours(0,0,0,0);
  for(let d=34;d>=0;d--){const day=new Date(now.getTime()-d*864e5);if(day.getDay()===0||day.getDay()===6)continue;
    for(const rp of SAMPLE_REPS){if(rp.id==="s4"&&d<4)continue;const n=2+Math.floor(r()*(rp.id==="s4"?5:4));const k=skill[rp.id];
      for(let i=0;i<n;i++){const lead=pick(LEADS);const x=r();let o;
        if(x<k[0])o="won";else if(x<k[0]+k[1])o="meet";else if(x<k[0]+k[1]+k[2])o=pick(["quote","cb","cb","int","ni"]);else o=pick(["na","na","vm","vm","bad"]);
        const ch=lead.e&&r()<.3?"email":r()<.15?"text":"call";const at=day.getTime()+(8.5+r()*8.5)*36e5;if(at>Date.now())continue;
        const fd=FUDAYS[o];const fu=fd&&!(rp.id==="s2"&&r()<.3)?dkey(at+(fd+Math.floor(r()*3))*864e5):"";
        out.push({id:"s"+out.length,sample:1,lead:lead.id,rep:rp.id,ch,out:o,at,fu,done:!!fu&&fu<dkey(Date.now())&&r()<.93,val:o==="won"?Math.round((1800+r()*7400)/50)*50:o==="quote"?Math.round((2000+r()*6000)/50)*50:0,note:o==="na"||o==="vm"||o==="bad"||(rp.id==="s2"&&r()<.4)?"":"Spoke with shipping"}) }}}
  out.forEach((x,i)=>{if(x.done)x.doneAt=Date.parse(x.fu+'T12:00')+((i*7919)%10<7?-0.4:1.6)*864e5});
  return out}
const SAMPLE_SEEN={s1:Date.now()-50*6e4,s2:Date.now()-3*36e5,s3:Date.now()-26*36e5,s4:Date.now()-4*864e5};
const reps=()=>team.people.filter(p=>p.role==="rep").concat(sampleOn()?SAMPLE_REPS:[]);
const everyone=()=>team.people.concat(SAMPLE_REPS);
const repName=id=>(everyone().find(r=>r.id===id)||{n:"Former team member"}).n;
const seen=id=>id.startsWith("s")?SAMPLE_SEEN[id]:presence[id]||0;
const all=()=>(sampleOn()?sample.concat(real):real).slice().sort((a,b)=>b.at-a.at);
const scoped=()=>isOps()?all():all().filter(x=>x.rep===me?.id);
const lastByLead=()=>{const m={};for(const x of all())if(!m[x.lead])m[x.lead]=x;return m};
const missing=x=>{const m=[];if(OUT[x.out].g!=="none"&&!x.note)m.push("note");if(NEEDFU.includes(x.out)&&!x.fu)m.push("follow-up date");if(x.out==="won"&&!x.val)m.push("deal value");return m};
const lastWorkday=()=>{let d=new Date();do{d=new Date(d.getTime()-864e5)}while(d.getDay()===0||d.getDay()===6);return dkey(d)};

function alertsFor(p){
  const A=[],today=dkey(Date.now()),lw=lastWorkday(),idle=+team.settings.idle||1,target=+p.target||+team.settings.target||20;const L=all().filter(x=>x.rep===p.id);const s=seen(p.id);
  if(!p.sample&&!p.uid)A.push({sev:"med",t:`${p.n} hasn't set up their sign-in yet`,d:"Give them their username and setup code from the Team page."});
  else if(!s)A.push({sev:"high",t:`${p.n} has never opened the app`,d:"No sign-in recorded."});
  else if(Date.now()-s>idle*864e5)A.push({sev:"high",t:`${p.n} hasn't opened the app in ${Math.floor((Date.now()-s)/864e5)} day${Math.floor((Date.now()-s)/864e5)===1?"":"s"}`,d:"Last seen "+ago(s)+"."});
  const wd=new Date().getDay();const tc=L.filter(x=>dkey(x.at)===today).length;
  if(wd>0&&wd<6&&new Date().getHours()>=11&&tc===0&&(p.sample||p.uid))A.push({sev:"med",t:`${p.n} has logged nothing today`,d:"It's after 11 AM."});
  const yc=L.filter(x=>dkey(x.at)===lw).length;if((p.sample||p.uid)&&yc<target)A.push({sev:yc<target/2?"high":"med",t:`${p.n} logged ${yc} of ${target} touches on ${fmtDay(lw)}`,d:"Daily target is "+target+"."});
  const od=openFu(L).filter(x=>x.fu<today).length;if(od)A.push({sev:od>=5?"high":"med",t:`${p.n} has ${od} overdue follow-up${od>1?"s":""}`,d:"Open Follow-ups to see them.",go:"followups"});
  const ot=tasks.filter(t=>t.owner===p.id&&!t.done&&t.due&&t.due<today).length;if(ot)A.push({sev:ot>=5?"high":"med",t:`${p.n} has ${ot} overdue task${ot>1?"s":""}`,d:"Open Follow-ups to see them.",go:"followups"});
  const inc=L.filter(x=>x.at>Date.now()-14*864e5&&missing(x).length).length;if(inc)A.push({sev:inc>=5?"high":"med",t:`${p.n} has ${inc} log${inc>1?"s":""} missing details`,d:"Missing notes, follow-up dates or deal values in the last 14 days."});
  const vw=viewsMap[p.id];if(vw&&vw.day===today&&vw.n>(+team.settings.views||80))A.push({sev:"high",t:`${p.n} opened ${vw.n} lead records today`,d:"More than the usual limit of "+(team.settings.views||80)+". Could be copying the list."});
  return A;
}
const teamAlerts=()=>reps().flatMap(p=>alertsFor(p)).sort((a,b)=>(a.sev==="high"?0:1)-(b.sev==="high"?0:1));
const alertHTML=A=>A.map(a=>`<div class="al ${a.sev}"><i></i><div><b>${esc(a.t)}</b><small>${esc(a.d)}</small></div>${a.go?`<a class="btn" href="#${a.go}">View</a>`:"<span></span>"}</div>`).join("");

function initLeadUI(){
const st=[...new Set(LEADS.map(l=>l.s))].sort();$("#fState").innerHTML='<option value="">All states</option>'+st.map(s=>`<option>${esc(s)}</option>`).join("");
const ty=[...new Set(LEADS.map(l=>l.t))].sort();$("#fStage").innerHTML='<option value="">Any stage</option>'+STAGES.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join("");$("#fType").innerHTML='<option value="">All types</option>'+ty.map(s=>`<option>${esc(s)}</option>`).join("");
}
function countUp(el,to,fmt){if(matchMedia("(prefers-reduced-motion: reduce)").matches){el.textContent=fmt(to);return}const t0=performance.now();const step=t=>{const p=Math.min(1,(t-t0)/900);el.textContent=fmt(to*(1-(1-p)**3));if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}

function dash(){
  const ops=isOps();const since=period?Date.now()-period*864e5:0;const L=scoped().filter(x=>x.at>=since);const today=dkey(Date.now());
  const conn=L.filter(x=>OUT[x.out].g!=="none"),won=L.filter(x=>x.out==="won"),meet=L.filter(x=>x.out==="meet"),quote=L.filter(x=>x.out==="quote");
  const B=allLoads().filter(x=>isRev(x)&&evAt(x)>=since&&(ops||x.rep===me.id));const rev=B.reduce((s,x)=>s+x.rate,0),MG=mgSum(B);const overdue=openFu(scoped()).filter(x=>x.fu<today).length;const touched=new Set(L.map(x=>x.lead)).size;
  // the same numbers for the period just before, so each tile can say whether it went up or down
  const P0=since-period*864e5,PL=period?scoped().filter(x=>x.at>=P0&&x.at<since):[],PB=period?allLoads().filter(x=>isRev(x)&&evAt(x)>=P0&&evAt(x)<since&&(ops||x.rep===me.id)):[];
  const prevOf=[PL.length,PL.length?PL.filter(x=>OUT[x.out].g!=="none").length/PL.length*100:0,PL.filter(x=>x.out==="meet").length,PB.length,PB.reduce((s,x)=>s+x.rate,0)];
  // only compare when the records reach back over the whole earlier period; otherwise a new desk shows silly jumps
  const back=(X,at)=>X.length&&Math.min(...X.map(at))<=P0+period*864e4,okL=back(scoped(),x=>x.at),okB=back(allLoads(),evAt);
  const delta=(i,v)=>{const p=prevOf[i];if(!period||!p||!(i<3?okL&&PL.length>=10:okB))return "";const pts=i===1,df=pts?Math.round(v)-Math.round(p):Math.round((v-p)/p*100);if(!df)return '<span class="dlt">No change</span><br>';return `<span class="dlt ${df>0?"up":"dn"}" title="Compared with the ${period} days before">${df>0?"▲":"▼"} ${Math.abs(df).toLocaleString()}${pts?" pts":"%"}</span><br>`};
  const K=[["Touches",L.length,n=>Math.round(n).toLocaleString(),`${touched} companies reached`],["Connect rate",L.length?conn.length/L.length*100:0,n=>Math.round(n)+"%",`${conn.length} live conversations`],["Meetings set",meet.length,n=>Math.round(n),`${quote.length} quotes out`],["Loads booked",B.length,n=>Math.round(n),B.length?`1 per ${Math.max(1,Math.round(L.length/B.length))} touches`:"none yet"],["Revenue booked",rev,money,B.length?`avg ${money(rev/B.length)}${MG.b?" · "+Math.round(MG.p)+"% margin":""}`:"",1],["Overdue follow-ups",overdue,n=>Math.round(n),ops?"across the team":"yours"]];
  $("#kpis").innerHTML=K.map((k,i)=>`<div class="kpi${k[4]?" hot":""}"><span class="l">${k[0]}</span><span class="fig-n" id="k${i}">0</span><span class="d">${i<5?delta(i,k[1]):""}${esc(k[3])}</span></div>`).join("");
  K.forEach((k,i)=>countUp($("#k"+i),k[1],k[2]));
  const R={};for(const p of reps())R[p.id]={id:p.id,t:0,call:0,email:0,text:0,conn:0,meet:0,won:0,rev:0,mg:0,mgb:0,od:0};
  for(const x of L){const r=R[x.rep];if(!r)continue;r.t++;r[x.ch]++;if(OUT[x.out].g!=="none")r.conn++;if(x.out==="meet")r.meet++}
  for(const x of B){const r=R[x.rep];if(!r)continue;r.won++;r.rev+=x.rate;if(x.cost){r.mg+=x.rate-x.cost;r.mgb+=x.rate}}
  for(const x of openFu(all()))if(x.fu<today&&R[x.rep])R[x.rep].od++;
  const rows=Object.values(R).sort((a,b)=>b.rev-a.rev||b.meet-a.meet||b.t-a.t);const maxRev=Math.max(1,...rows.map(r=>r.rev));
  $("#board").innerHTML=`<thead><tr><th>Rep</th><th>Last seen</th><th>Calls</th><th>Emails</th><th>Texts</th><th>Connect</th><th>Meetings</th><th>Loads</th><th>Revenue</th><th>Margin</th><th>Overdue</th></tr></thead><tbody>`+(rows.map((r,i)=>`<tr class="${i===0&&r.rev?"lead1":""}"><td>${esc(repName(r.id))}${r.id.startsWith("s")?' <small style="color:var(--mute)">sample</small>':""}</td><td>${ago(seen(r.id))}</td><td>${r.call}</td><td>${r.email}</td><td>${r.text}</td><td>${r.t?Math.round(r.conn/r.t*100):0}%</td><td>${r.meet}</td><td>${r.won}</td><td><span style="display:inline-block;width:${Math.round(r.rev/maxRev*60)}px;height:6px;border-radius:3px;background:var(--hot);margin-right:8px;vertical-align:middle"></span>${money(r.rev)}</td><td style="color:${r.mgb?mColor(r.mg,r.mgb):"var(--mute)"}">${r.mgb?money(r.mg)+" · "+Math.round(r.mg/r.mgb*100)+"%":"–"}</td><td style="color:${r.od?"var(--hot2)":"inherit"}">${r.od}</td></tr>`).join("")||`<tr><td colspan="11" style="text-align:center;color:var(--mute)">No reps yet</td></tr>`)+"</tbody>";
  const top=rows[0];
  $("#finding").textContent=!ops?`${me.n.split(" ")[0]}, you've logged ${L.length} touch${L.length===1?"":"es"}${rev?" and booked "+money(rev):""}`:top&&top.rev?`${repName(top.id)} leads the floor with ${money(top.rev)} booked`:L.length?`${L.length} touch${L.length===1?"":"es"} logged, no loads booked yet`:"No activity logged yet";
  $("#findSub").textContent=`${period?"Last "+period+" days":"All time"} · ${LEADS.length} metals shippers on the list, ${touched} contacted.${ops?(sampleOn()?" Includes sample activity.":" Real logged activity only."):""}`;
  const F=[["Touched",touched],["Talked to a buyer",new Set(conn.map(x=>x.lead)).size],["Meeting or quote",new Set(meet.concat(quote).map(x=>x.lead)).size],["Booked a load",new Set(B.map(x=>x.lead)).size]];
  const fm=Math.max(1,...F.map(f=>f[1]));$("#funnel").innerHTML=F.map((f,i)=>`<div class="fs"><div class="t"><span>${f[0]}</span><b>${f[1].toLocaleString()}</b></div><div class="fb"><i style="${f[1]?"":"display:none;"}width:${f[1]/fm*100}%;background:${["#8fb0ff","#5b86fb","#2457f5","var(--hot)"][i]}"></i></div>${i&&touched?`<small>${Math.round(f[1]/touched*100)}% of companies touched</small>`:""}</div>`).join("");
  $("#feed").innerHTML=L.slice(0,40).map(x=>`<div class="fi"><span class="dot" style="background:${OUT[x.out].c};margin-top:6px"></span><span><b>${esc(repName(x.rep))}</b> ${VERB[x.ch]} <button type="button" data-open="${esc(x.lead)}" style="border:0;background:none;padding:0;color:var(--steel);cursor:pointer;font:inherit;text-align:left">${esc(byId[x.lead]?.n||"a lead")}</button>: ${esc(OUT[x.out].l)}${x.val&&x.out==="won"?" · "+money(x.val):""}${x.note?`<br><small style="white-space:normal">${esc(x.note)}</small>`:""}</span><small>${ago(x.at)}</small></div>`).join("")||'<div class="empty">Nothing logged yet. Open a lead and log a call.</div>';
  $("#legend").innerHTML=GROUPS.map(g=>`<span><i style="background:${g[2]}"></i>${g[1]}</span>`).join("");
  dashCrm();drawRev();drawChart();
}
const shortDay=k=>fmtDay(k).replace(/^\w+, /,"");
function drawChart(){
  const days=period||30;const keys=[];for(let i=days-1;i>=0;i--)keys.push(addDays(-i));
  const B=Object.fromEntries(keys.map(k=>[k,{won:0,meet:0,talk:0,none:0}]));for(const x of scoped()){const k=dkey(x.at);if(B[k])B[k][OUT[x.out].g]++}
  const G=[...GROUPS].reverse();const tot=k=>G.reduce((s,g)=>s+B[k][g[0]],0);
  $("#actSub").textContent="Every call, email and text logged, by what happened"+(period?"":". Showing the last 30 days");
  DeskCharts.columns($("#chart"),keys.map(k=>({label:shortDay(k),parts:G.map(g=>B[k][g[0]]),tip:[fmtDay(k),tot(k)+"|touches",...GROUPS.filter(g=>B[k][g[0]]).map(g=>B[k][g[0]]+"|"+g[1].toLowerCase())]})),G.map(g=>g[2]),{whole:true});
  $("#actTbl").innerHTML=`<thead><tr><th>Day</th>${GROUPS.map(g=>`<th>${g[1]}</th>`).join("")}<th>Total</th></tr></thead><tbody>${keys.filter(tot).reverse().map(k=>`<tr><td>${esc(fmtDay(k))}</td>${GROUPS.map(g=>`<td>${B[k][g[0]]}</td>`).join("")}<td>${tot(k)}</td></tr>`).join("")||'<tr><td colspan="6">Nothing logged yet</td></tr>'}</tbody>`;
}
// booked revenue in even buckets: days for a week, weeks for 30 days, months for all time (last 12)
function revBuckets(L){const now=Date.now(),out=[];const d0=new Date();d0.setHours(0,0,0,0);
  if(period===7)for(let i=6;i>=0;i--){const a=new Date(d0);a.setDate(a.getDate()-i);const b=new Date(a);b.setDate(b.getDate()+1);out.push({a:+a,b:+b,l:shortDay(dkey(a)),t:fmtDay(dkey(a))})}
  else if(period){let a=now-period*864e5;const m=new Date(d0);m.setDate(m.getDate()-(m.getDay()+6)%7);const st=[];while(+m>a){st.unshift(+m);m.setDate(m.getDate()-7)}st.unshift(a);st.forEach((s,i)=>{const e=st[i+1]||now+1;out.push({a:s,b:e,l:shortDay(dkey(s)),t:shortDay(dkey(s))+" to "+shortDay(dkey(e-1))})})}
  else{const f=Math.min(now,...L.map(evAt)),n=new Date();let c=new Date(n.getFullYear(),n.getMonth()-11,1);const fs=new Date(new Date(f).getFullYear(),new Date(f).getMonth(),1);if(fs>c)c=fs;while(+c<=now){const e=new Date(c.getFullYear(),c.getMonth()+1,1);out.push({a:+c,b:+e,l:c.toLocaleDateString("en-US",{month:"short"}),t:c.toLocaleDateString("en-US",{month:"long",year:"numeric"})});c=e}}
  return out}
function drawRev(){const L=(isOps()?allLoads():loads.filter(x=>x.rep===me.id)).filter(isRev);
  const R=revBuckets(L).map(b=>{const X=L.filter(x=>evAt(x)>=b.a&&evAt(x)<b.b),rev=X.reduce((s,x)=>s+x.rate,0),un=X.filter(x=>!x.cost).reduce((s,x)=>s+x.rate,0),g=mgSum(X);const mg=Math.max(0,g.m);return {...b,rev,un,m:g.m,p:g.p,has:g.b>0,n:X.length,parts:[Math.max(0,rev-un-mg),un,mg]}});
  const un=R.some(r=>r.un),tot=R.reduce((s,r)=>s+r.rev,0);
  $("#revSub").textContent=tot?`${money(tot)} booked, by ${period===7?"day":period?"week":"month"}. What went to carriers, and what you kept.`:"No loads booked in this period yet.";
  DeskCharts.columns($("#revFig"),R.map(r=>({label:r.l,parts:r.parts,tip:[r.t,money(r.rev)+`|from ${r.n} load${r.n===1?"":"s"}`,...(r.has?[money(r.m)+`|margin (${Math.round(r.p)}%)`]:[]),...(r.un?[money(r.un)+"|has no carrier cost yet"]:[])]})),["var(--cost)","var(--gry)","var(--grn)"],{fmt:DeskCharts.kfmt,capLabel:DeskCharts.kfmt,mt:22});
  $("#revLg").innerHTML=`<span><i style="background:var(--grn)"></i>Margin</span><span><i style="background:var(--cost)"></i>Carrier cost</span>${un?'<span><i style="background:var(--gry)"></i>No carrier cost entered</span>':""}`;
  $("#revTbl").innerHTML=`<thead><tr><th>Period</th><th>Loads</th><th>Revenue</th><th>Margin</th><th>Margin %</th></tr></thead><tbody>${R.map(r=>`<tr><td>${esc(r.t)}</td><td>${r.n}</td><td>${money(r.rev)}</td><td>${r.has?money(r.m):"–"}</td><td>${r.has?Math.round(r.p)+"%":"–"}</td></tr>`).join("")}</tbody>`;
}
let rzT;const chartRO=new ResizeObserver(()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(!me)return;const v=document.querySelector(".view.on")?.id;if(v==="v-dashboard"){drawRev();drawChart()}else if(v==="v-home")paceView();else if(v==="v-analysis")nextView();else if(v==="v-forecast")fcChart()},80)});["#chart","#paceFig","#aNext","#fcFig"].forEach(s=>chartRO.observe($(s)));

function leadsView(){
  const q=$("#q").value.trim().toLowerCase(),src=$("#fSrc").value,s=$("#fState").value,t=$("#fType").value,f=$("#fStat").value;const last=lastByLead();const sg=$("#fStage").value,tg=$("#fTag").value,ow=xReady?$("#fOwn").value:"",cold=coldMap(last);
  const L=LEADS.filter(l=>{if(src&&l.src!==src)return false;if(s&&l.s!==s)return false;if(t&&l.t!==t)return false;
    if(q&&!(l.n+" "+l.c+" "+(l.ct||"")+" "+(l.t||"")).toLowerCase().includes(q))return false;const x=last[l.id];if(sg&&stageOf(l.id,last)!==sg)return false;if(tg&&(tg==="none"?!!accts[l.id]?.tag:accts[l.id]?.tag!==tg))return false;
    if(ow&&!ownMatch(l.id,ow,last))return false;if(f==="cold")return !!cold[l.id];if(f==="new")return!x;if(f==="hot")return x&&(x.out==="meet"||x.out==="quote");if(f==="won")return x&&x.out==="won";if(f==="cb")return x&&(x.out==="cb"||x.out==="int");if(f==="dead")return x&&x.out==="ni";return true});
  L.sort((a,b)=>f==="cold"?cold[b.id].d-cold[a.id].d:(b.src==="DFW")-(a.src==="DFW")||(+!!b.e)-(+!!a.e));bulkIds=L.map(l=>l.id);bulkFill();
  $("#leadSub").textContent=`${L.length} of ${LEADS.length} companies. ${LEADS.filter(l=>l.e).length} have a named buyer email. Tap a name for details and history.`;
  $("#list").innerHTML=L.slice(0,shown).map(l=>{const x=last[l.id];return `<div class="lead"><div><button class="nm" type="button" data-open="${esc(l.id)}">${esc(l.n)}</button><div class="meta">${esc(l.t)} · ${esc(l.c)}, ${esc(l.s)}${l.src==="DFW"?" · DFW list":""}</div>${x?`<span class="chip" style="color:${OUT[x.out].c};margin-top:6px">${esc(OUT[x.out].l)} · ${ago(x.at)}</span>`:`<span class="chip" style="color:var(--mute);margin-top:6px">Not contacted</span>`}${stageOf(l.id,last)!=="new"&&stageOf(l.id,last)!=="contacted"?` <span class="chip" style="color:var(--steel)">${STAGE[stageOf(l.id,last)]}</span>`:""} ${tagChip(l.id)} ${coldChip(cold[l.id])}${ownerOf(l.id)?`<div class="own">${ownIcon}${esc(ownerLabel(l.id))}</div>`:""}</div>
    <div class="ct">${l.ct?esc(l.ct)+(l.ti?", "+esc(l.ti):"")+"<br>":""}${l.p?`<a href="tel:${esc(tel(l.p))}">${esc(l.p)}</a>`:"No phone"}${l.e?`<br><a href="mailto:${esc(l.e)}">${esc(l.e)}</a>`:""}</div>
    <div class="acts">${actBtns(l)}</div></div>`}).join("")||'<div class="empty">No leads match these filters.</div>';
  $("#more").style.display=L.length>shown?"block":"none";
}
function actBtns(l,short){
  return `<a class="btn pri" data-act="call" data-id="${esc(l.id)}" href="tel:${esc(tel(l.p))}" ${l.p?"":'aria-disabled="true"'}>${ICON.call}Call</a><a class="btn" data-act="email" data-id="${esc(l.id)}" href="mailto:${esc(l.e||"")}" ${l.e?"":'aria-disabled="true"'} aria-label="Email">${ICON.email}${short?"":"Email"}</a><a class="btn" data-act="text" data-id="${esc(l.id)}" href="sms:${esc(tel(l.p))}" ${l.p?"":'aria-disabled="true"'} aria-label="Text">${ICON.text}${short?"":"Text"}</a><button class="btn" type="button" data-act="log" data-id="${esc(l.id)}">${ICON.log}Log</button>`;
}
// newest open follow-up per company and rep (older ones were replaced by it)
const openFu=L=>{const sn=new Set();return L.filter(x=>{if(!x.fu||x.done)return false;const k=x.rep+"|"+x.lead;if(sn.has(k))return false;sn.add(k);return true})};
function fuView(){
  const today=dkey(Date.now()),who=isOps()?$("#fuRep").value:me?.id;
  const U=openFu(all()).filter(x=>!who||x.rep===who).sort((a,b)=>a.fu<b.fu?-1:1);
  const cols=[U.filter(x=>x.fu<today),U.filter(x=>x.fu===today),U.filter(x=>x.fu>today).slice(0,40)];
  cols.forEach((c,i)=>{$("#c"+i).textContent=c.length;$("#fu"+i).innerHTML=c.map(x=>{const l=byId[x.lead]||{n:"Unknown",id:x.lead};return `<div class="fu${i===0?" late":""}"><button type="button" data-open="${esc(l.id)}" style="border:0;background:none;padding:0;text-align:left;cursor:pointer;font:inherit;font-weight:600">${esc(l.n)}</button><span class="when">${fmtDay(x.fu)} · ${esc(OUT[x.out].l)} · ${esc(repName(x.rep))}</span>${x.note?`<span style="font-size:14px">${esc(x.note)}</span>`:""}<div class="acts" style="justify-content:flex-start">${actBtns(l,1)}<button class="btn" type="button" data-done="${esc(x.id)}">Done</button></div></div>`}).join("")||'<div class="empty" style="margin-top:10px">Clear</div>'});
  const od=openFu(all()).filter(x=>x.fu<today&&(isOps()||x.rep===me?.id)).length+taskView();$("#fuN").textContent=od?String(od):"";
}
function teamView(){
  const P=team.people.filter(p=>!p.off||p.uid);
  $("#people").innerHTML=P.map(p=>`<div class="person"><input value="${esc(p.n)}" data-f="n" data-p="${esc(p.id)}" maxlength="40" aria-label="Name"><select data-f="role" data-p="${esc(p.id)}" aria-label="Role"><option value="rep" ${p.role==="rep"?"selected":""}>Sales rep</option><option value="ops" ${p.role==="ops"?"selected":""}>Operations</option></select>${p.role==="rep"?`<label class="fl" style="flex-direction:row">Daily target<input type="number" min="1" max="200" value="${esc(p.target||team.settings.target)}" data-f="target" data-p="${esc(p.id)}"></label>`:"<span></span>"}<span class="st">Username <b>${esc(p.username)}</b> · ${p.off?"Access off":p.uid?"Account set up":"Waiting for setup"} · last seen ${ago(presence[p.id])}</span><span class="acts">${p.id===me.id?"":`<button class="btn" type="button" data-off="${esc(p.id)}">${p.off?"Turn access on":"Turn access off"}</button>`}<button class="btn" type="button" data-code="${esc(p.id)}">${p.uid?"New setup code":"Show new setup code"}</button>${p.id===me.id?"":`<button class="btn" type="button" data-rm="${esc(p.id)}">Remove</button>`}</span></div>`).join("")||'<div class="empty">No one yet</div>';
}
function showCode(p,code){const b=$("#codeBox");b.style.display="block";b.innerHTML=`<b>${esc(p.n)}</b>: username <b>${esc(p.username)}</b>, setup code <b style="font-family:monospace;font-size:17px;letter-spacing:.08em">${esc(code)}</b>. Give them these and the link to this page. The code works once and expires in 72 hours.`;b.scrollIntoView({behavior:"smooth",block:"center"})}
function fillFu(){const v=$("#fuRep").value;$("#fuRep").innerHTML='<option value="">Everyone</option>'+reps().map(r=>`<option value="${esc(r.id)}">${esc(r.n)}</option>`).join("");$("#fuRep").value=v}

function openLead(id,ch){
  const l=byId[id];if(!l)return;cur=l;
  $("#dName").textContent=l.n;$("#dMeta").textContent=`${l.t} · ${l.c}, ${l.s}`;
  const kv=[["Contact",l.ct?(l.ct+(l.ti?", "+l.ti:"")):"Ask for shipping or logistics manager"],["Phone",l.p],["Email",l.e?(l.e+(l.ev?" ("+l.ev+")":"")):""],["Backup",l.e2],["Website",l.w],["Address",l.a],["Notes",l.no],["Google reviews",l.rv],["National chain",l.ch?"Yes":""]].filter(k=>k[1]);
  $("#dKv").innerHTML=kv.map(k=>`<dt>${k[0]}</dt><dd>${k[0]==="Website"?`<a href="https://${esc(String(k[1]).replace(/^https?:\/\//,""))}" target="_blank" rel="noopener">${esc(k[1])}</a>`:esc(k[1])}</dd>`).join("");
  $("#dActs").innerHTML=actBtns(l).replace(/<button[^]*<\/button>/,"");
  $("#oCh").innerHTML=Object.entries(CH).map(([k,v])=>`<label><input type="radio" name="ch" value="${k}" ${k===(ch||"call")?"checked":""}><span>${v}</span></label>`).join("");
  $("#oOut").innerHTML=Object.entries(OUT).map(([k,v])=>`<label><input type="radio" name="out" value="${k}"><span>${v.l}</span></label>`).join("");
  $("#fFu").value="";$("#fVal").value="";$("#fNote").value="";$("#fErr").textContent="";$("#vStat").textContent="";reqMarks("");$("#tSel").innerHTML=tplOptions(l);$("#tplBox").open=false;showTpl();countView();crmLead(l);dTab("overview");
  const H=all().filter(x=>x.lead===id);
  $("#dHist").innerHTML=H.map(x=>`<div style="--c:${OUT[x.out].c}"><b>${esc(OUT[x.out].l)}</b> by ${esc(repName(x.rep))} · ${CH[x.ch]}<br><small>${new Date(x.at).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}${x.fu?" · follow up "+fmtDay(x.fu)+(x.done?" (done)":""):""}${x.val?" · "+money(x.val):""}${x.sample?" · sample":""}</small>${x.note?`<br>${esc(x.note)}`:""}</div>`).join("")||"<small>No interactions yet</small>";
  if(!$("#dlg").open)$("#dlg").showModal();
}
function reqMarks(o){$("#lNote").classList.toggle("req",!!o&&OUT[o].g!=="none");$("#lFu").classList.toggle("req",NEEDFU.includes(o));$("#lVal").classList.toggle("req",o==="won")}
$("#oOut").addEventListener("change",e=>{const o=e.target.value;const d=fuDefault(o);if(d&&!$("#fFu").value)$("#fFu").value=addDays(d);reqMarks(o);$("#fErr").textContent=""});
$("#dClose").addEventListener("click",()=>$("#dlg").close());
$("#frm").addEventListener("submit",async e=>{e.preventDefault();
  const out=document.querySelector("input[name=out]:checked")?.value;if(!out){$("#fErr").textContent="Pick what happened first.";return}
  const rec={lead:cur.id,rep:me.id,ch:document.querySelector("input[name=ch]:checked").value,out,note:$("#fNote").value.trim().slice(0,600),fu:$("#fFu").value||"",val:Math.max(0,+$("#fVal").value||0),at:Date.now(),done:false};
  const m=missing(rec);if(m.length){$("#fErr").textContent="Please add: "+m.join(", ")+".";return}
  $("#save").disabled=true;
  try{await saveLog(rec);autoStage(rec.lead,rec.out);const pm=await planAfterLog(rec);toast(`Logged: ${OUT[out].l}${pm}`);$("#dlg").close()}catch(err){$("#fErr").textContent=err?.code==="quota_exceeded"?"Storage is full. Ask operations to archive old logs.":"Couldn't save. Your access may be view-only; ask operations to invite you as an Editor."}
  $("#save").disabled=false;
});

async function saveLog(rec){
  const {data,error}=await sb.from("desk_logs").insert({lead:rec.lead,rep:me.id,ch:rec.ch,out:rec.out,note:rec.note,fu:rec.fu||null,val:rec.val}).select().single();
  if(error)throw error;real.unshift(mapLog(data));render();
}
async function markDone(id){
  if(id.startsWith("s")){const x=sample.find(r=>r.id===id);if(x)x.done=true;render();toast("Sample follow-up cleared");return}
  const x=real.find(r=>r.id===id);if(!x)return;const set=real.filter(r=>r===x||(r.lead===x.lead&&r.rep===x.rep&&r.fu&&!r.done&&r.at<=x.at)),t=Date.now();
  set.forEach(r=>{r.done=true;r.doneAt=t});const undo=()=>{set.forEach(r=>{r.done=false;r.doneAt=0});render();toast("Couldn't update. Try again.")};
  for(let i=0;i<set.length;i+=100){const {error}=await sb.from("desk_logs").update({done:true,done_at:new Date(t).toISOString()}).in("id",set.slice(i,i+100).map(r=>r.id));if(error){undo();return}}
  render();toast("Follow-up done");
}
async function savePerson(p){const {error}=await sb.from("desk_people").update({name:p.n,role:p.role,target:p.target||null,active:!p.off}).eq("id",p.id);if(error){toast("Couldn't save. Try again.");loadAll(false).then(render).catch(()=>{});return false}render();return true}
async function saveSettings(){const {error}=await sb.from("desk_kv").upsert({key:"settings",value:team.settings});render();if(error)toast("Couldn't save settings. Try again.");return !error}

let toastT;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),2600)}

// ---------- accounts ----------
// ---------- live backend ----------
const SB_URL="https://yxpjitdqqodfyqxvwglv.supabase.co",SB_KEY="sb_publishable_jibRZ8TZlJvnEJGABG_Vbg_GGYHUhcg",DOMAIN="desk.example.com";
const sb=DEMO?DeskDemo.client():window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,storageKey:"msd-auth"}});
const fnCall=async(body)=>{if(DEMO)throw new Error("Adding or resetting sign-ins is turned off in the demo.");const {data:{session}}=await sb.auth.getSession();const r=await fetch(SB_URL+"/functions/v1/desk-account",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+(session?.access_token||SB_KEY)},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Something went wrong");return j};
const mapPerson=p=>({id:p.id,uid:p.user_id,username:p.username,n:p.name,role:p.role,target:p.target,phone:p.phone||"",off:!p.active});
const mapLog=v=>({id:v.id,lead:v.lead,rep:v.rep,ch:v.ch,out:v.out,note:v.note||"",fu:v.fu||"",val:+v.val||0,at:Date.parse(v.at),done:!!v.done,doneAt:v.done_at?Date.parse(v.done_at):0});
let lastSig=0;
async function pageAll(make){let out=[];for(let i=0;i<20000;i+=1000){const {data,error}=await make().range(i,i+999);if(error)return {error,data:out};out=out.concat(data||[]);if(!data||data.length<1000)break}return {data:out}}
async function loadAll(first){
  const q=[sb.from("desk_people").select("id,user_id,username,name,role,target,phone,active").order("created_at"),sb.from("desk_kv").select("key,value"),pageAll(()=>sb.from("desk_logs").select("*").order("at",{ascending:false})),sb.from("desk_msgs").select("*").order("at",{ascending:false}).limit(2000),sb.from("desk_presence").select("*"),pageAll(()=>sb.from("desk_accounts").select("*").order("lead")),pageAll(()=>sb.from("desk_contacts").select("*").order("created_at")),pageAll(()=>sb.from("desk_loads").select("*").order("created_at",{ascending:false})),pageAll(()=>sb.from("desk_tasks").select("*").order("created_at"))];
  q.push(sb.from("desk_merges").select("keep_id,drop_id"));q.push(first?pageAll(()=>sb.from("desk_leads").select("id,data").order("id")):pageAll(()=>sb.from("desk_leads").select("id,data").like("id","N%").order("id")));
  const [P,K,G,M,R,A,C,LO,T,MG,LD]=await Promise.all(q);
  // a failed read must not look like an empty desk: keep what is on screen and try again on the next refresh
  for(const r of [P,K,G,M,R,A,C,LO,T,LD])if(r.error)throw r.error;
  let sig=0;const raw=JSON.stringify([P.data,K.data,G.data,M.data,R.data,A.data,C.data,LO.data,T.data,MG.data,first?0:LD.data]);for(let i=0;i<raw.length;i++)sig=(sig*31+raw.charCodeAt(i))|0;let changed=sig!==lastSig;lastSig=sig;
  team.people=(P.data||[]).map(mapPerson);
  const kv=Object.fromEntries((K.data||[]).map(r=>[r.key,r.value]));team.settings={idle:1,target:20,views:80,company:"",...(kv.settings||{})};tpls=cleanTpl(kv.templates||null);plans=cleanPlans(kv.plans);notDupes=new Set(kv.notdupes?.list||[]);
  // these tables arrive with supabase/crm-features-2026-12-27.sql; until then owners, plans and merging stay hidden
  if(!MG.error)xReady=true;document.body.classList.toggle("nox",!xReady);
  real=(G.data||[]).map(mapLog);
  msgs=(M.data||[]).map(mapMsg);
  for(const r of R.data||[]){presence[r.person]=Date.parse(r.at);viewsMap[r.person]={day:r.view_day||"",n:r.views||0}}
  crmApply(A.data,C.data,LO.data,T.data);if(await crLoad())changed=true;
  {const RX=await sb.from("desk_reacts").select("msg,person,emoji");if(!RX.error){const rs=JSON.stringify(RX.data||[]);if(rs!==reactSig){reactSig=rs;reacts=RX.data||[];changed=true}}}
  if(!first&&LD.data){let add=0;for(const r of LD.data)if(!byId[r.id]){addLeadLocal(r.id,r.data);add++}if(add)initLeadUI()}
  if(first){LEADS=(LD.data||[]).map(r=>({...r.data,id:r.id})).sort((a,b)=>a.id<b.id?-1:1);byId=Object.fromEntries(LEADS.map(l=>[l.id,l]));initLeadUI();sample=buildSample()}
  if(MG.data)applyMerges(MG.data);
  return changed;
}
function gate(html){$("#gbox").innerHTML='<div class="brand"><i></i>Sales Desk</div><div style="font-size:12px;opacity:.65;margin:-4px 0 10px">by FewerScreen</div>'+html;$("#gate").hidden=false}
function loginForm(mode,msg,pre){
  const setup=mode==="setup";
  gate(`<h2>${setup?"Set up your account":"Sign in"}</h2>${setup?"<p>Enter the username and setup code you were given, then choose your password.</p>":""}
  <form id="lgForm" class="pick" autocomplete="on">
    <label class="fl">Username<input id="lgUser" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="30" required></label>
    ${setup?'<label class="fl">Setup code<input id="lgCode" autocomplete="one-time-code" autocapitalize="characters" maxlength="12" required></label>':""}
    <label class="fl">${setup?"New password (8 or more characters)":"Password"}<input id="lgPass" type="password" autocomplete="${setup?"new-password":"current-password"}" maxlength="72" required></label>
    ${setup?'<label class="fl">Type it again<input id="lgPass2" type="password" autocomplete="new-password" maxlength="72" required></label>':""}
    <div class="err" id="lgErr">${esc(msg||"")}</div>
    <button class="btn pri" type="submit" id="lgGo" style="justify-content:center;min-height:48px">${setup?"Create password and sign in":"Sign in"}</button>
  </form>
  <button class="${setup?"link":"btn"}" type="button" id="lgSwap" style="${setup?"":"justify-content:center;min-height:44px"}">${setup?"Already set up? Sign in":"First time? Use your setup code"}</button>
  ${setup?"":`<div class="demoGo"><span>No account? Explore a fictional brokerage with sample shippers, loads and carrier costs. Nothing you change is saved.</span><button class="btn" type="button" id="lgDemo">Launch live demo</button></div>`}`);
  if($("#lgDemo"))$("#lgDemo").onclick=()=>DeskDemo.start();
  $("#lgSwap").onclick=()=>loginForm(setup?"login":"setup");
  if(pre){$("#lgUser").value=pre.user||"";if($("#lgCode"))$("#lgCode").value=pre.code||""}
  setTimeout(()=>(pre?$("#lgPass"):$("#lgUser")).focus(),50);
  $("#lgForm").onsubmit=async e=>{e.preventDefault();const err=$("#lgErr"),go=$("#lgGo");err.textContent="";
    const user=$("#lgUser").value.trim().toLowerCase(),pass=$("#lgPass").value;
    if(!/^[a-z0-9._-]{2,30}$/.test(user)){err.textContent="Check your username.";return}
    go.disabled=true;
    try{
      if(setup){if(pass.length<8){throw new Error("Password must be at least 8 characters.")}if(pass!==$("#lgPass2").value)throw new Error("The two passwords don't match.");
        await fnCall({action:"setup",username:user,code:$("#lgCode").value,password:pass})}
      const {error}=await sb.auth.signInWithPassword({email:user+"@"+DOMAIN,password:pass});
      if(error){if(!setup&&/^[A-Za-z0-9]{10}$/.test(pass.trim())&&/invalid/i.test(error.message)){loginForm("setup","That looks like a setup code. Choose your new password below to finish setting up.",{user,code:pass.trim().toUpperCase()});return}
        throw new Error(/invalid/i.test(error.message)?"Wrong username or password. First time here? Tap the setup code button below.":"Couldn't sign in. Try again.")}
      await startSession();
    }catch(x){err.textContent=x.message||"Couldn't sign in."}
    go.disabled=false};
}
async function startSession(){
  gate('<p>Loading your desk…</p>');
  const {data:{user}}=await sb.auth.getUser();if(!user){loginForm("login");return}
  try{await loadAll(true)}catch(e){gate(`<p>Couldn't load the desk. Check your connection and reload.</p>`);return}
  const p=team.people.find(x=>x.uid===user.id);
  if(!p||p.off){await sb.auth.signOut();loginForm("login","This account doesn't have access. Contact operations.");return}
  signIn(p);
  clearInterval(window.__poll);window.__poll=setInterval(async()=>{if(document.visibilityState!=="visible"||!me)return;try{const ch=await loadAll(false);const q=team.people.find(x=>x.id===me.id);if(!q||q.off){signOut();return}me=q;if(ch&&cur&&$("#dlg").open)crmLead(cur,1);const ae=document.activeElement;if(ch&&!(ae&&ae.matches("input,textarea,select")&&ae.closest("main,.view")&&!ae.closest("#dlg")))render();else if(ch)fuView()}catch(e){}},30000);
}
function signIn(p){
  me=p;$("#gate").hidden=true;
  $("#meName").textContent=p.n;$("#meRole").textContent=isOps()?"Operations":"Sales rep";
  document.querySelectorAll(".ops").forEach(e=>e.style.display=isOps()?"":"none");
  
  // Leads inbox icon: only for the FewerScreen owner account (not every ops login).
  if(!DEMO)sb.rpc("fs_inbox_ok").then(({data})=>{if(!data)return;$("#inboxLnk").hidden=false;sb.rpc("fs_inbox").then(({data:L})=>{const n=(L||[]).filter(x=>x.status==="new").length;$("#inboxN").textContent=n?String(n):""})});
  sb.rpc("desk_touch",{add_views:0}).then(()=>{presence[p.id]=Date.now()});
  if(DEMO&&!$("#demoBar")){const b=document.createElement("div");b.id="demoBar";b.setAttribute("role","status");b.innerHTML=`<b>Live demo</b><span>Fictional brokerage, sample data. Edits stay in this tab and reset on reload.</span><button class="btn" type="button" id="demoR">View as ${isOps()?"a sales rep":"operations"}</button><button class="btn" type="button" id="demoX">Exit demo</button>`;document.body.prepend(b);$("#demoX").onclick=()=>DeskDemo.exit();$("#demoR").onclick=()=>DeskDemo.start(isOps()?"rep":"1")}
  fillFu();fillARep();fillLRep();watermark();route();chatStart();
}
async function signOut(){$("#inboxLnk").hidden=true;$("#inboxN").textContent="";if(DEMO){DeskDemo.exit();return}try{flushViews()}catch(e){}clearInterval(window.__poll);chatStop();await sb.auth.signOut();me=null;location.hash="";document.querySelectorAll(".view").forEach(s=>s.classList.remove("on"));loginForm("login")}
function pwDialog(){gate(`<h2>Change password</h2><form id="pwForm" class="pick"><label class="fl">New password (8 or more characters)<input id="pw1" type="password" autocomplete="new-password" maxlength="72"></label><label class="fl">Type it again<input id="pw2" type="password" autocomplete="new-password" maxlength="72"></label><div class="err" id="pwErr"></div><button class="btn pri" type="submit" style="justify-content:center;min-height:48px">Save password</button></form><button class="link" type="button" id="pwX">Cancel</button>`);
  $("#pwX").onclick=()=>{$("#gate").hidden=true};
  $("#pwForm").onsubmit=async e=>{e.preventDefault();const a=$("#pw1").value;if(a.length<8){$("#pwErr").textContent="At least 8 characters.";return}if(a!==$("#pw2").value){$("#pwErr").textContent="The two passwords don't match.";return}
    const {error}=await sb.auth.updateUser({password:a});if(error){$("#pwErr").textContent="Couldn't change it. Try again.";return}$("#gate").hidden=true;toast("Password changed")}}


// ---------- layout: sections, sub-pages, home ----------
const ROUTES={home:["v-home","home"],companies:["v-leads","sales"],pipeline:["v-pipeline","sales"],quotes:["v-quotes","sales"],followups:["v-followups","sales"],templates:["v-templates","sales"],loads:["v-loads","loads"],carriers:["v-carriers","loads"],performance:["v-dashboard","reports"],forecast:["v-forecast","reports"],analysis:["v-analysis","reports"],report:["v-report","reports",1],chat:["v-messages","mail"],team:["v-team","settings",1],goals:["v-alerts","settings",1],company:["v-company","settings",1],duplicates:["v-dupes","settings",1]};
const ALIAS={dashboard:"home",leads:"companies",messages:"chat",mail:"chat",alerts:"home"};
const SUB={loads:[["loads","Quotes and loads"],["carriers","Carriers"]],sales:[["companies","Companies"],["pipeline","Pipeline"],["quotes","Quotes"],["followups","Follow-ups"],["templates","Templates"]],reports:[["performance","Performance"],["forecast","Forecast"],["analysis","Analysis"],["report","Daily report",1]],settings:[["team","Team and logins"],["goals","Goals and alerts"],["company","Company info"],["duplicates","Duplicates"]]};
let curRoute="home";
function route(){if(!me)return;let v=(location.hash||"#home").slice(1);if(ALIAS[v]){v=ALIAS[v];history.replaceState(null,"","#"+v)}
  if(!ROUTES[v]||(ROUTES[v][2]&&!isOps()))v="home";curRoute=v;const [view,sec]=ROUTES[v];
  document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id===view));
  document.querySelectorAll("[data-sec]").forEach(a=>a.classList.toggle("on",a.dataset.sec===sec));
  const subs=(SUB[sec]||[]).filter(x=>!x[2]||isOps());
  $("#subnav").innerHTML=subs.length>1?subs.map(([k,l])=>`<a href="#${k}" class="${k===v?"on":""}">${l}${k==="followups"?'<b id="fuN2"></b>':""}</a>`).join(""):"";
  $("#subnav").hidden=subs.length<2;
  if(!$("#dlg").open)scrollTo({top:0});render()}
const VIEWS={"v-home":()=>homeView(),"v-dashboard":()=>dash(),"v-leads":()=>leadsView(),"v-pipeline":()=>pipeView(),"v-loads":()=>loadsView(),"v-carriers":()=>crView(),"v-quotes":()=>quoteView(),"v-followups":()=>{},"v-alerts":()=>goalsView(),"v-report":()=>reportPage(),"v-team":()=>teamView(),"v-messages":()=>msgView(),"v-analysis":()=>anaView(),"v-templates":()=>tplView(),"v-company":()=>companyView(),"v-forecast":()=>forecastView(),"v-dupes":()=>dupesView()};
function homeView(){const ops=isOps(),today=dkey(Date.now());const h=new Date().getHours();
  $("#hello").textContent=(h<12?"Good morning":h<17?"Good afternoon":"Good evening")+", "+me.n.split(" ")[0];
  const A=ops?teamAlerts():[];
  $("#helloSub").textContent=new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})+(ops?(A.length?` · ${A.length} thing${A.length===1?"":"s"} need${A.length===1?"s":""} attention`:" · all clear"):"");
  $("#myAlerts").innerHTML=isOps()?"":alertHTML(alertsFor(me).filter(a=>!/sign-in|opened the app/.test(a.t)).map(a=>({...a,t:a.t.replace(me.n+" has","You have").replace(me.n+" logged","You logged")})));
  gaugeView();
  const mineF=x=>ops||x.rep===me.id;const seenL=new Set();
  const F=openFu(all()).filter(x=>x.fu<=today&&mineF(x)).sort((a,b)=>a.fu<b.fu?-1:1).filter(x=>{if(seenL.has(x.lead))return false;seenL.add(x.lead);return true});
  const T=tasks.filter(t=>!t.done&&t.due&&t.due<=today&&(ops||t.owner===me.id));
  const rows=F.map(x=>({late:x.fu<today,when:x.fu,lead:x.lead,what:OUT[x.out].l+(x.note?": "+x.note:""),who:x.rep,kind:"Follow-up"})).concat(T.map(t=>({late:t.due<today,when:t.due,lead:t.lead,what:t.title,who:t.owner,kind:"Task",step:t.plan_run&&!t.done?t.id:""}))).sort((a,b)=>a.when<b.when?-1:1);
  $("#dueN").textContent=rows.length?`(${rows.length})`:"";
  $("#dueList").innerHTML=rows.slice(0,5).map(r=>{const d=Math.round((Date.parse(today)-Date.parse(r.when))/864e5);return `<div class="due${r.late?" late":""}"><span class="dot" style="background:${r.late?"var(--hot)":"var(--brass)"}"></span><div><b>${r.lead&&byId[r.lead]?`<button type="button" class="linkish" ${r.step?"data-step":"data-open"}="${esc(r.step||r.lead)}">${esc(byId[r.lead].n)}</button>`:esc(r.kind)}</b><small>${esc(r.what)}${ops?" · "+esc(repName(r.who)):""}</small></div><span class="when${r.late?"":" t"}">${r.late?d+"d late":"Today"}</span></div>`}).join("")||'<div class="empty">Nothing due today. Nice.</div>';
  $("#dueMore").hidden=false;$("#dueMore").textContent=rows.length>5?`See all ${rows.length}`:"See all";
  coldCard();
}
function goalsView(){$("#setIdle").value=team.settings.idle;$("#setTarget").value=team.settings.target;$("#setViews").value=team.settings.views;goalsFill();coldFill()}
function reportPage(){if(document.activeElement?.id!=="rTo")$("#rTo").value=team.settings.reportTo||"";reportView()}
function companyView(){if(document.activeElement?.id!=="broker")$("#broker").value=team.settings.company||"";termsFill()}
// company page tabs
function dTab(k){document.querySelectorAll("#dlg [data-tab]").forEach(b=>{b.classList.toggle("on",b.dataset.tab===k);b.setAttribute("aria-selected",b.dataset.tab===k)});document.querySelectorAll("#dlg [data-pane]").forEach(p=>p.classList.toggle("on",p.dataset.pane===k));$("#dlg .dl").scrollTop=0}
document.addEventListener("click",e=>{const t=e.target.closest("#dlg [data-tab]");if(t)dTab(t.dataset.tab)});

function render(){if(!me)return;
  if(team.people.some(p=>p.id===me.id))me=team.people.find(p=>p.id===me.id);
  fuView();if(isOps()){const n=teamAlerts().filter(a=>a.sev==="high").length;$("#alN").textContent=n?String(n):""}
  const v=document.querySelector(".view.on")?.id;VIEWS[v]?.();const u=unread();$("#msgN").textContent=u?String(u):"";$("#msgN").classList.toggle("at",anyMention());if($("#fuN2"))$("#fuN2").textContent=$("#fuN").textContent}

document.addEventListener("click",e=>{
  const b=e.target.closest(".btn,.seg button,.pick button");if(b){const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height);const s=document.createElement("span");s.className="rip";s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),600)}
    const o=e.target.closest("[data-open]");if(o){openLead(o.dataset.open);return}
  const a=e.target.closest("[data-act]");if(a){const act=a.dataset.act;if(act==="log")e.preventDefault();setTimeout(()=>openLead(a.dataset.id,act==="log"?"call":act),act==="log"?0:400);return}
  const dn=e.target.closest("[data-done]");if(dn){markDone(dn.dataset.done);return}
  const rm=e.target.closest("[data-rm]");if(rm){const p=team.people.find(x=>x.id===rm.dataset.rm);if(!p||p.id===me.id)return;if(rm.dataset.sure!=="1"){rm.dataset.sure="1";rm.textContent="Tap again to remove";setTimeout(()=>{if(rm.isConnected){rm.dataset.sure="";rm.textContent="Remove"}},4000);return}
    rm.disabled=true;fnCall({action:"remove",id:p.id}).then(async()=>{await loadAll(false);render();toast(p.n+" removed. Their logs stay in the history.")}).catch(x=>{rm.disabled=false;toast(x.message)});return}
  const of=e.target.closest("[data-off]");if(of){const p=team.people.find(x=>x.id===of.dataset.off);if(!p||p.id===me.id)return;p.off=!p.off;savePerson(p).then(ok=>{if(ok)toast(p.n+(p.off?" can no longer sign in":" can sign in again"))});return}
  const cd=e.target.closest("[data-code]");if(cd){const p=team.people.find(x=>x.id===cd.dataset.code);if(!p)return;cd.disabled=true;fnCall({action:"reset",id:p.id}).then(r=>{cd.disabled=false;showCode(p,r.code)}).catch(x=>{cd.disabled=false;toast(x.message)});return}
  const p=e.target.closest("#period button");if(p){period=+p.dataset.d;document.querySelectorAll("#period button").forEach(x=>x.classList.toggle("on",x===p));dash()}
});
document.addEventListener("change",e=>{const f=e.target.closest("[data-f]");if(!f)return;const p=team.people.find(x=>x.id===f.dataset.p);if(!p)return;
  if(f.dataset.f==="n"){const v=f.value.trim().slice(0,40);if(v&&v!==p.n){p.n=v;savePerson(p)}}
  if(f.dataset.f==="role"&&(f.value==="rep"||f.value==="ops")){if(p.id===me.id&&f.value==="rep"){f.value="ops";toast("Another operations person has to change your role");return}p.role=f.value;if(p.role==="rep"&&!p.target)p.target=+team.settings.target||20;savePerson(p)}
  if(f.dataset.f==="target"){const v=Math.min(200,Math.max(1,Math.round(+f.value||0)));p.target=v;savePerson(p)}});
$("#addP").addEventListener("click",async()=>{const n=$("#newName").value.trim().slice(0,40),u=$("#newUser").value.trim().toLowerCase();if(!n){toast("Type their full name");return}if(!/^[a-z0-9._-]{2,30}$/.test(u)){toast("Username: 2 to 30 letters or numbers, no spaces");return}
  const role=$("#newRole").value,b=$("#addP");b.disabled=true;
  try{const r=await fnCall({action:"create",name:n,username:u,role,target:+team.settings.target||20});await loadAll(false);render();showCode({n,username:u},r.code);$("#newName").value="";$("#newUser").value=""}catch(x){toast(x.message)}
  b.disabled=false});
$("#saveSet").addEventListener("click",()=>{team.settings={...team.settings,idle:Math.min(14,Math.max(1,Math.round(+$("#setIdle").value||1))),target:Math.min(200,Math.max(1,Math.round(+$("#setTarget").value||20))),views:Math.min(1000,Math.max(10,Math.round(+$("#setViews").value||80)))};saveSettings().then(ok=>ok&&toast("Alert settings saved"))});
$("#switch").addEventListener("click",signOut);$("#pwBtn").addEventListener("click",pwDialog);
$("#fuRep").addEventListener("change",fuView);
$("#sample").addEventListener("change",e=>{showSample=e.target.checked;ls.set("msd.sample2",showSample);fillFu();fillARep();render()});
let qT;$("#q").addEventListener("input",()=>{clearTimeout(qT);qT=setTimeout(()=>{shown=30;leadsView()},150)});
["#fSrc","#fState","#fType","#fStat","#fStage","#fTag","#fOwn"].forEach(s=>$(s).addEventListener("change",()=>{shown=30;leadsView()}));
$("#more").addEventListener("click",()=>{shown+=30;leadsView()});
addEventListener("hashchange",route);
let pqT;$("#pQ").addEventListener("input",()=>{clearTimeout(pqT);pqT=setTimeout(()=>{pipeQ=$("#pQ").value.trim();pipeMore=25;pipeView()},150)});$("#pTag").addEventListener("change",()=>{pipeTag=$("#pTag").value;pipeView()});

// ---------- templates ----------
const SIG="\n\nBest regards,\n\n{rep}\nLogistics Account Executive\n{broker}\n{repPhone}";
const DEF_TPL=[
 {id:"t1",name:"First email: introduction",kind:"email",stage:"first",subject:"Flatbed and open-deck capacity for {company}",body:"Hi {first},\n\nMy name is {rep}, and I work with metals shippers at {broker}, a freight brokerage specializing in flatbed, step deck and open-deck freight throughout the continental U.S.\n\nCompanies that ship {ships} tend to face the same challenges: finding qualified flatbed capacity on short notice, carriers who know how to properly secure coil, plate and long material, and consistent communication from pickup to delivery.\n\nHere is how we support shippers like {company}:\n\n• Vetted carriers with active operating authority, verified insurance and metals securement experience\n• Same-day coverage for spot loads, plus backup capacity for your contracted lanes\n• Tracking updates at pickup, in transit and at delivery, with one dedicated point of contact\n• Competitive rates on regional and long-haul lanes out of {city}\n\nWould you be open to a brief call this week, or to sending one or two lanes you'd like priced? I'm happy to provide rates with no obligation."+SIG},
 {id:"t2",name:"First text",kind:"text",stage:"first",subject:"",body:"Hi {first}, this is {rep} with {broker}, a freight brokerage specializing in flatbed and open-deck freight for metals shippers. If you have lanes out of {city} that need reliable capacity, I'd be glad to send a no-obligation quote. Is this the best number to reach you?"},
 {id:"t3",name:"Voicemail script",kind:"call",stage:"first",subject:"",body:"Hi {first}, this is {rep} with {broker}. We're a freight brokerage that specializes in flatbed and open-deck freight for metals shippers, and I'm calling to see whether {company} could use additional capacity or a competitive quote on any outbound lanes. You can reach me directly at {repPhone}. Again, this is {rep} with {broker}, {repPhone}. Thank you, and I look forward to speaking with you."},
 {id:"t4",name:"Follow-up: no answer",kind:"email",stage:"follow",subject:"Following up: flatbed capacity for {company}",body:"Hi {first},\n\nI tried to reach you by phone {lastWhen} and wanted to follow up by email.\n\nIf it's easier, simply reply with a lane you'd like priced (origin, destination, commodity, weight and pickup date) and I'll send a quote the same business day.\n\nThank you for your time."+SIG},
 {id:"t5",name:"Follow-up: after a quote",kind:"email",stage:"follow",subject:"Following up on your quote from {broker}",body:"Hi {first},\n\nI wanted to follow up on the quote I sent {lastWhen}. Flatbed capacity can tighten quickly, so I'd be glad to confirm availability and secure a truck as soon as you're ready to move forward.\n\nIf anything needs adjusting, such as the pickup window, equipment type or accessorials like tarping, let me know and I'll revise the quote promptly."+SIG},
 {id:"t6",name:"Follow-up: after a meeting",kind:"email",stage:"follow",subject:"Thank you, and next steps for {company}",body:"Hi {first},\n\nThank you for taking the time to speak with me {lastWhen}. I appreciated learning more about {company}'s shipping needs.\n\nAs discussed, the next step is to price a few of your lanes. If you can share your most frequent or hardest-to-cover lanes, I'll return rates within one business day. I'm also happy to send our setup packet, including our W-9, certificate of insurance and broker authority, for your vendor file.\n\nI look forward to working with you."+SIG},
 {id:"t7",name:"Follow-up text",kind:"text",stage:"follow",subject:"",body:"Hi {first}, {rep} with {broker} following up. Do you have any upcoming flatbed or open-deck loads I can quote? Just reply with the lane and pickup date and I'll send rates today."},
 {id:"t8",name:"Check-in: went quiet",kind:"email",stage:"follow",subject:"Checking in on {company}'s freight needs",body:"Hi {first},\n\nIt has been some time since we last connected, and I wanted to check in. Many of the metals shippers we work with keep us on as a dependable backup when their primary carriers can't cover a load.\n\nIf you have upcoming shipments out of {city}, or a lane that has been difficult to cover, I'd be glad to help."+SIG}];
let tpls=DEF_TPL.map(t=>({...t}));
const cleanTpl=v=>Array.isArray(v?.list)&&v.list.length?v.list.filter(t=>t&&t.id).slice(0,40).map(t=>({id:String(t.id).slice(0,40),name:String(t.name||"Template").slice(0,80),kind:["email","text","call"].includes(t.kind)?t.kind:"email",stage:t.stage==="follow"?"follow":"first",subject:String(t.subject||"").slice(0,200),body:String(t.body||"").slice(0,4000)})):DEF_TPL.map(t=>({...t}));
const firstName=l=>{const c=String(l.ct||"");if(!c||/manager|shipping|plant|ask|or /i.test(c))return"there";return c.split(/\s+/)[0]};
const SHIP={"steel mill":"steel coil and plate","metals producer":"steel and metal products","service center / distributor":"steel and metal products","fabricator":"fabricated steel","metal fabrication":"fabricated steel","scrap metal":"scrap metal","pipe and tube":"pipe and tube","aluminum":"aluminum","foundry":"castings","metal processor":"processed metals"};
const shipsOf=l=>{const k=String(l.t||"").toLowerCase();if(SHIP[k])return SHIP[k];const s=k.replace(/\s*\(.*?\)\s*/g,"").trim();return s&&s.length<50&&!/service|distribution|goods|parts/.test(s)?s.replace(/, ([^,]*)$/," and $1"):"metal products"};
function fillTpl(s,l){const last=all().find(x=>x.lead===l.id);const P={first:firstName(l),company:l.n,ships:shipsOf(l),city:l.c,state:l.s,rep:me?.n||"",repPhone:me?.phone||"",broker:team.settings.company||"[company name]",lastWhen:last?"on "+fmtDay(dkey(last.at)):"earlier this week"};
  return String(s).replace(/\{(\w+)\}/g,(m,k)=>k in P?P[k]:m).replace(/ · \n/g,"\n").replace(/ · $/gm,"").replace(/\n+$/,"")}
function tplOptions(l){const stage=all().some(x=>x.lead===l.id)?"follow":"first";const T=tpls.slice().sort((a,b)=>(b.stage===stage)-(a.stage===stage));return T.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}${t.stage===stage?" (suggested)":""}</option>`).join("")}
function showTpl(){const t=tpls.find(x=>x.id===$("#tSel").value)||tpls[0];if(!t||!cur)return;$("#tSubj").value=fillTpl(t.subject,cur);$("#tBody").value=fillTpl(t.body,cur);$("#tSubjL").style.display=t.kind==="email"?"":"none";
  $("#tSend").textContent=t.kind==="email"?"Open in email":t.kind==="text"?"Open in texts":"Call now";$("#tSend").dataset.kind=t.kind}
$("#tSel").addEventListener("change",showTpl);
$("#tSend").addEventListener("click",()=>{const k=$("#tSend").dataset.kind,b=$("#tBody").value,s=$("#tSubj").value;let href;
  if(k==="email"){if(!cur.e){toast("No email on file for this lead. Copy the message instead.");return}href=`mailto:${cur.e}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`}
  else{if(!cur.p){toast("No phone on file");return}href=k==="text"?`sms:${tel(cur.p)}?&body=${encodeURIComponent(b)}`:`tel:${tel(cur.p)}`}
  const a=document.createElement("a");a.href=href;a.click();const r=document.querySelector(`input[name=ch][value=${k==="call"?"call":k}]`);if(r)r.checked=true;toast("Now log what happened below")});
$("#tCopy").addEventListener("click",async()=>{const t=($("#tSubjL").style.display!=="none"&&$("#tSubj").value?"Subject: "+$("#tSubj").value+"\n\n":"")+$("#tBody").value;try{allowCopy=true;await navigator.clipboard.writeText(t);toast("Message copied")}catch(e){toast("Copy was blocked. Select the text and copy it.")}finally{allowCopy=false}});
function tplView(){const ops=isOps();plansView();
  $("#tplList").innerHTML=tpls.map(t=>`<div class="card tpl"><div class="row2" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr)"><input value="${esc(t.name)}" data-tf="name" data-t="${esc(t.id)}" aria-label="Template name" ${ops?"":"readonly"}><select data-tf="kind" data-t="${esc(t.id)}" aria-label="Type" ${ops?"":"disabled"}><option value="email" ${t.kind==="email"?"selected":""}>Email</option><option value="text" ${t.kind==="text"?"selected":""}>Text</option><option value="call" ${t.kind==="call"?"selected":""}>Call script</option></select><select data-tf="stage" data-t="${esc(t.id)}" aria-label="Stage" ${ops?"":"disabled"}><option value="first" ${t.stage==="first"?"selected":""}>First contact</option><option value="follow" ${t.stage==="follow"?"selected":""}>Follow-up</option></select></div>${t.kind==="email"?`<input value="${esc(t.subject)}" data-tf="subject" data-t="${esc(t.id)}" aria-label="Subject" placeholder="Subject" ${ops?"":"readonly"}>`:""}<textarea data-tf="body" data-t="${esc(t.id)}" aria-label="Message" rows="6" ${ops?"":"readonly"}>${esc(t.body)}</textarea>${ops?`<div class="acts"><button class="btn" type="button" data-tdel="${esc(t.id)}">Delete</button></div>`:""}</div>`).join("");
  $("#tplAdd").style.display=ops?"":"none";$("#brokerRow").style.display=ops?"":"none";$("#broker").value=team.settings.company||"";$("#myPhone").value=me?.phone||""}
let tplQ=Promise.resolve();function saveTpls(){const snap=JSON.parse(JSON.stringify({list:tpls}));tplQ=tplQ.then(async()=>{const {error}=await sb.from("desk_kv").upsert({key:"templates",value:snap});if(error)throw error}).catch(()=>toast("Couldn't save templates. Try again."))}
document.addEventListener("change",e=>{const f=e.target.closest("[data-tf]");if(!f||!isOps())return;const t=tpls.find(x=>x.id===f.dataset.t);if(!t)return;t[f.dataset.tf]=f.value.slice(0,f.dataset.tf==="body"?4000:200);saveTpls();toast("Template saved");if(f.dataset.tf==="kind")tplView()});
$("#tplAdd").addEventListener("click",()=>{tpls.push({id:"t"+Date.now().toString(36),name:"New template",kind:"email",stage:"follow",subject:"",body:"Hi {first},\n\n\n{rep}\n{broker} · {repPhone}"});saveTpls();tplView()});
$("#broker").addEventListener("change",()=>{team.settings.company=$("#broker").value.trim().slice(0,60);saveSettings().then(ok=>ok&&toast("Company name saved"))});
$("#myPhone").addEventListener("change",async()=>{const v=$("#myPhone").value.trim().slice(0,30);const {error}=await sb.rpc("desk_set_phone",{p:v});if(error){toast("Couldn't save your phone");return}me.phone=v;const p=team.people.find(x=>x.id===me.id);if(p)p.phone=v;toast("Phone saved for your messages")});

// ---------- voice ----------
let rec=null,dictOn=false;
function parseSpeech(t){const s=" "+t.toLowerCase()+" ";const R={};
  const rules=[["won",/\b(booked|book(ed)? (a|the) load|got the load|closed|sold|signed)\b/],["ni",/\b(not interested|no thanks|don'?t need|not a fit|do not call)\b/],["bad",/\b(wrong number|disconnected|bad number)\b/],["meet",/\b(meeting|appointment|sit down|demo)\b/],["quote",/\b(quote|quoted|sent (a|the|them a) rate|rate request)\b/],["cb",/\b(call (him|her|them|me)? ?back|callback|try again|reach out again)\b/],["vm",/\b(voicemail|voice mail|left (a )?message)\b/],["na",/\b(no answer|didn'?t answer|no one answered|nobody answered|didn'?t pick up)\b/],["int",/\b(interested|wants? (more )?info|send (him|her|them) info)\b/]];
  for(const [k,re] of rules)if(re.test(s)){R.out=k;break}
  if(/\b(e-?mail(ed)?)\b/.test(s))R.ch="email";else if(/\b(text(ed)?|sms)\b/.test(s))R.ch="text";else if(/\b(call(ed)?|phone|spoke|talked)\b/.test(s))R.ch="call";
  const base=new Date();base.setHours(12,0,0,0);let d=null;const wd=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];const mo=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  let m;if(/\btoday\b/.test(s))d=base;else if(/\btomorrow\b/.test(s))d=new Date(base.getTime()+864e5);else if((m=s.match(/\bin (\d+|a|one|two|three|four|five|six|seven) (day|days|week|weeks)\b/))){const n={a:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7}[m[1]]??+m[1];d=new Date(base.getTime()+n*(m[2].startsWith("week")?7:1)*864e5)}
  else if(/\bnext week\b/.test(s))d=new Date(base.getTime()+7*864e5);
  else if((m=s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})(st|nd|rd|th)?\b/))){d=new Date(base.getFullYear(),mo.indexOf(m[1]),+m[2],12);if(d<base)d.setFullYear(d.getFullYear()+1)}
  else{for(let i=0;i<7;i++)if(new RegExp("\\b"+wd[i]+"\\b").test(s)){let k=(i-base.getDay()+7)%7||7;d=new Date(base.getTime()+k*864e5);break}}
  if(d)R.fu=dkey(d);
  if((m=s.match(/\$\s?([\d,]+(?:\.\d+)?)\s?(k|thousand)?/))||(m=s.match(/\b([\d,]+(?:\.\d+)?)\s?(k|thousand)?\s?(dollars|bucks)\b/))){let v=+m[1].replace(/,/g,"");if(m[2])v*=1000;if(v>0)R.val=Math.round(v)}
  return R}
function applyParsed(R,note){const msg=[];if(R.out&&OUT[R.out]){const r=document.querySelector(`input[name=out][value=${R.out}]`);if(r){r.checked=true;reqMarks(R.out);msg.push(OUT[R.out].l)}}
  if(R.ch&&CH[R.ch]){const r=document.querySelector(`input[name=ch][value=${R.ch}]`);if(r)r.checked=true}
  if(R.fu&&/^\d{4}-\d\d-\d\d$/.test(R.fu)){$("#fFu").value=R.fu;msg.push("follow up "+fmtDay(R.fu))}else if(R.out&&fuDefault(R.out)&&!$("#fFu").value)$("#fFu").value=addDays(fuDefault(R.out));
  if(R.val>0){$("#fVal").value=R.val;msg.push(money(R.val))}if(note)$("#fNote").value=String(note).slice(0,600);
  $("#vStat").textContent=msg.length?"Filled in: "+msg.join(", ")+". Check it, then save.":"Couldn't tell the outcome. Pick it above."}
$("#vFill").addEventListener("click",async()=>{const t=$("#fNote").value.trim();if(!t){$("#vStat").textContent="Say or type what happened first.";return}
  applyParsed(parseSpeech(t))});
function setupSpeech(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;$("#vMic").hidden=false;$("#vTip").textContent='Tap "Speak", say what happened (who you talked to, the outcome, follow-up day, any dollar amount), then tap Stop. The form fills in for you to check.';
  let base="";
  $("#vMic").addEventListener("click",()=>{if(dictOn){rec?.stop();return}
    rec=new SR();rec.lang="en-US";rec.continuous=true;rec.interimResults=true;base=$("#fNote").value.trim();
    rec.onresult=ev=>{let fin="",tmp="";for(let i=0;i<ev.results.length;i++){const r=ev.results[i];if(r.isFinal)fin+=r[0].transcript;else tmp+=r[0].transcript}$("#fNote").value=((base?base+" ":"")+fin.trim()).slice(0,600);$("#vStat").textContent=tmp?"Hearing: "+tmp:"Listening…"};
    rec.onerror=ev=>{if(ev.error==="not-allowed"||ev.error==="service-not-allowed")$("#vStat").textContent="Microphone is blocked. Allow it in your browser settings, or use your keyboard's mic.";else if(ev.error==="no-speech")$("#vStat").textContent="Didn't hear anything. Try again.";else $("#vStat").textContent="Voice stopped. Try again or type."};
    rec.onend=()=>{dictOn=false;$("#vMic").classList.remove("live");$("#vMic").lastChild.textContent=" Speak";if($("#fNote").value.trim()&&$("#fNote").value.trim()!==base)$("#vFill").click()};
    try{rec.start();dictOn=true;$("#vMic").classList.add("live");$("#vMic").lastChild.textContent=" Stop";$("#vStat").textContent="Listening…"}catch(e){$("#vStat").textContent="Voice isn't available here. Type instead."}});
  $("#dlg").addEventListener("close",()=>{if(dictOn)rec?.stop()})}
setupSpeech();

let msgs=[];
// ---------- team chat: rooms, direct messages, replies, mentions, reactions, pins, files, approvals ----------
const ROOMS=[["all","Everyone","Company news and quick questions"],["sales","Sales","Sales team talk"],["approvals","Approvals","Ask management to approve a rate or terms"],["ops","Management","Operations only"]];
const RKEYS=ROOMS.map(r=>r[0]);const EMOJI=["👍","✅","👀","🙏","❗","😂"];
const FILE_OK=/^(application\/pdf|image\/(jpeg|png|gif|webp|heic)|text\/(plain|csv)|application\/vnd\.ms-excel|application\/vnd\.openxmlformats-officedocument\.(spreadsheetml\.sheet|wordprocessingml\.document)|application\/msword)$/;
let chatAppr=false,chatOpened=false,reacts=[],reactSig="",chatRoom="",chatThread=null,chatLead="",chatFile=null,chatQ="",chatChan=null,chatSeen=null,chatSig="",chatEdit=null,chatSel=null,chatPins=false,chatAsk=null;
const mapMsg=m=>({id:m.id,from:m.from_id,to:m.to_key,lead:m.lead||"",body:m.body||"",at:Date.parse(m.at),parent:m.parent||null,edited:!!m.edited_at,deleted:!!m.deleted,kind:m.kind||"msg",status:m.status||"",decidedBy:m.decided_by||"",decidedAt:m.decided_at?Date.parse(m.decided_at):0,note:m.decide_note||"",infoBy:m.info_by||"",infoAt:m.info_at?Date.parse(m.info_at):0,pinned:!!m.pinned,mentions:m.mentions||[],file:m.file_path?{path:m.file_path,name:m.file_name||"file",type:m.file_type||"",size:m.file_size||0}:null});
const roomOf=m=>RKEYS.includes(m.to)?m.to:"dm:"+(m.from===me.id?m.to:m.from);
const roomTo=k=>k.startsWith("dm:")?k.slice(3):k;
const roomOk=k=>k.startsWith("dm:")?team.people.some(p=>p.id===k.slice(3)&&!p.off&&p.id!==me.id):k!=="ops"||isOps();
const roomName=k=>k.startsWith("dm:")?repName(k.slice(3)):(ROOMS.find(r=>r[0]===k)||[,k])[1];
const roomLabel=k=>k.startsWith("dm:")?repName(k.slice(3)):"# "+roomName(k);
const readKey=k=>"msd.r."+me.id+"."+k;
const lastReadIn=k=>+ls.get(readKey(k),+ls.get("msd.read."+me.id,0));
const markRead=k=>ls.set(readKey(k),Date.now());
const visibleMsgs=()=>msgs.filter(m=>roomOk(roomOf(m)));
function unreadIn(k){const lr=lastReadIn(k);return msgs.filter(m=>!m.deleted&&m.from!==me.id&&m.at>lr&&roomOf(m)===k).length}
function mentionIn(k){const lr=lastReadIn(k);return msgs.some(m=>!m.deleted&&m.from!==me.id&&m.at>lr&&roomOf(m)===k&&m.mentions.includes(me.id))}
function chatRooms(){const R=ROOMS.filter(r=>roomOk(r[0])).map(r=>r[0]);const P=team.people.filter(p=>!p.off&&p.id!==me.id).map(p=>"dm:"+p.id);return R.concat(P)}
function unread(){if(!me)return 0;return chatRooms().reduce((s,k)=>s+unreadIn(k),0)}
function anyMention(){return me?chatRooms().some(mentionIn):false}
const initials=n=>String(n||"?").split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
const avColor=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return `hsl(${Math.abs(h)%360} 55% 45%)`};
const fsize=n=>n>1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB";
const tShort=t=>new Date(t).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
function dayLabel(t){const d=new Date(t),n=new Date();const k=x=>x.toDateString();if(k(d)===k(n))return"Today";const y=new Date(n);y.setDate(n.getDate()-1);if(k(d)===k(y))return"Yesterday";return d.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}
function fmtBody(s){let h=esc(s);h=h.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
  h=h.replace(/(^|[\s(])@([a-z0-9._-]{2,30})/g,(x,a,u)=>{const p=team.people.find(q=>q.username===u);return p?`${a}<b class="men${p.id===me.id?" me":""}" title="${esc(p.n)}">@${esc(p.n.split(" ")[0])}</b>`:x});return h.replace(/\n/g,"<br>")}
function mentionIds(s){const ids=new Set();for(const x of s.matchAll(/(^|[\s(])@([a-z0-9._-]{2,30})/g)){const p=team.people.find(q=>q.username===x[2]&&!q.off);if(p&&p.id!==me.id)ids.add(p.id)}return [...ids]}
// ----- file links (private, signed for one hour) -----
const urlCache={};
async function fileUrl(path){const c=urlCache[path];if(c&&c.exp>Date.now())return c.url;const {data,error}=await sb.storage.from("desk-files").createSignedUrl(path,3600);if(error)throw error;urlCache[path]={url:data.signedUrl,exp:Date.now()+3300e3};return data.signedUrl}
function fillImages(root){root.querySelectorAll("img[data-img]:not([src])").forEach(async im=>{try{im.src=await fileUrl(im.dataset.img)}catch(e){im.replaceWith(Object.assign(document.createElement("span"),{className:"sub",textContent:"Picture not available"}))}})}
// ----- one message -----
function msgHTML(m,inThread){const own=m.from===me.id,l=byId[m.lead];const R={};for(const r of reacts)if(r.msg===m.id){(R[r.emoji]??=[]).push(r.person)}
  const replies=inThread?[]:msgs.filter(x=>x.parent===m.id&&!x.deleted);
  if(m.deleted)return `<div class="cm del" id="m-${esc(m.id)}"><div class="av" style="background:#aab5c4">${esc(initials(repName(m.from)))}</div><div class="cb"><div class="ch"><b>${esc(repName(m.from))}</b><small>${tShort(m.at)}</small></div><div class="ct gone">This message was deleted.</div>${replies.length?`<button type="button" class="crep" data-thread="${esc(m.id)}">${replies.length} repl${replies.length===1?"y":"ies"}</button>`:""}</div></div>`;
  const f=m.file;const img=f&&/^image\/(jpeg|png|gif|webp)$/.test(f.type);
  const appr=m.kind==="approval"?apprHTML(m,own):"";
  const acts=`<div class="cact" role="toolbar" aria-label="Message actions"><button type="button" title="React" data-rpick="${esc(m.id)}">☺</button>${inThread?"":`<button type="button" title="Reply" data-thread="${esc(m.id)}">↩</button>`}${!m.parent?`<button type="button" title="${m.pinned?"Unpin":"Pin to the top"}" data-pin="${esc(m.id)}">${m.pinned?"📍":"📌"}</button>`:""}${own?`<button type="button" title="Edit" data-edit="${esc(m.id)}">✎</button>`:""}${own||isOps()?`<button type="button" title="Delete" data-del="${esc(m.id)}">🗑</button>`:""}</div>`;
  const body=chatEdit===m.id?`<div class="cedit"><textarea id="eBody" maxlength="4000" rows="3">${esc(m.body)}</textarea><div class="row-btns"><button type="button" class="btn pri" data-esave="${esc(m.id)}">Save</button><button type="button" class="btn" data-ecancel>Cancel</button></div></div>`:(m.body?`<div class="ct">${fmtBody(m.body)}</div>`:"");
  return `<div class="cm${own?" own":""}${m.mentions.includes(me.id)?" ment":""}${chatSel===m.id?" sel":""}" id="m-${esc(m.id)}" data-mid="${esc(m.id)}"><div class="av" style="background:${avColor(m.from)}">${esc(initials(repName(m.from)))}</div><div class="cb">
    <div class="ch"><b>${esc(repName(m.from))}</b><small>${tShort(m.at)}</small>${m.edited?'<small>(edited)</small>':""}${m.pinned?'<small class="pinmark">📌 pinned</small>':""}</div>${appr}${body}
    ${l?`<button type="button" class="ctag" data-open="${esc(l.id)}">🏢 ${esc(l.n)}</button>`:""}
    ${f?(img?`<a class="cimgw" href="#" data-file="${esc(f.path)}"><img data-img="${esc(f.path)}" alt="${esc(f.name)}" loading="lazy"></a>`:`<button type="button" class="cfile" data-file="${esc(f.path)}"><span>📄</span><span><b>${esc(f.name)}</b><small>${fsize(f.size)}</small></span></button>`):""}
    ${Object.keys(R).length?`<div class="creact">${EMOJI.filter(e=>R[e]).map(e=>`<button type="button" class="${R[e].includes(me.id)?"on":""}" data-react="${e}" data-mid="${esc(m.id)}" title="${esc(R[e].map(repName).join(", "))}">${e} ${R[e].length}</button>`).join("")}</div>`:""}
    ${replies.length?`<button type="button" class="crep" data-thread="${esc(m.id)}">${replies.length} repl${replies.length===1?"y":"ies"} · last ${ago(Math.max(...replies.map(r=>r.at)))}</button>`:""}
  </div>${acts}</div>`}
// approval card: status line, who decided and when, reason, and Approve / Need more info / Decline for management
function apprHTML(m,own){const st=m.status==="pending"&&m.infoAt?"info":m.status;
  const head={approved:"✅ Approved",declined:"❌ Declined",info:"❓ More info needed",pending:"⏳ Waiting for approval"}[st];
  const who=st==="approved"||st==="declined"?(m.decidedBy?`by ${esc(repName(m.decidedBy))} · ${ago(m.decidedAt)}`:""):st==="info"?`asked by ${esc(repName(m.infoBy))} · ${ago(m.infoAt)}`:"Management can approve, decline or ask a question";
  const note=m.note&&(st==="approved"||st==="declined")?`<div class="anote">${st==="declined"?"Reason":"Note"}: ${esc(m.note)}</div>`:"";
  const ask=chatAsk&&chatAsk.id===m.id;let acts="";
  if(m.status==="pending"&&isOps()&&!ask)acts=`<span class="aacts"><button type="button" class="btn pri" data-decide="approved" data-mid="${esc(m.id)}">Approve</button><button type="button" class="btn" data-ask="info" data-mid="${esc(m.id)}">Need more info</button><button type="button" class="btn dng" data-ask="declined" data-mid="${esc(m.id)}">Decline</button></span>`;
  else if(st==="info"&&own)acts=`<span class="aacts"><button type="button" class="btn pri" data-thread="${esc(m.id)}">Reply with the info</button></span>`;
  const form=ask?`<div class="aask"><label>${chatAsk.mode==="info"?"What do you need to know?":"Reason for declining (optional)"}<textarea class="aaskT" maxlength="500" rows="2" placeholder="${chatAsk.mode==="info"?"e.g. What is the carrier cost and pickup date?":"e.g. Margin too thin, try $2,450"}">${esc(chatAsk.text||"")}</textarea></label><div class="row-btns"><button type="button" class="btn ${chatAsk.mode==="info"?"pri":"dng"}" data-asksend="${esc(m.id)}">${chatAsk.mode==="info"?"Send question":"Decline"}</button><button type="button" class="btn" data-askx>Cancel</button></div></div>`:"";
  return `<div class="appr ${st}"><div class="ahead"><b>${head}</b><small>${who}</small></div>${note}${acts}${form}</div>`}
function listHTML(M,inThread){let out="",day="",prev=null;for(const m of M){const d=dayLabel(m.at);if(d!==day&&!inThread){out+=`<div class="cday"><span>${d}</span></div>`;day=d;prev=null}
  out+=msgHTML(m,inThread);prev=m}return out}
// ----- the page -----
function roomsHTML(){const q=x=>x;const R=ROOMS.filter(r=>roomOk(r[0]));const P=team.people.filter(p=>!p.off&&p.id!==me.id);
  const item=(k,label,sub,dot)=>{const u=unreadIn(k),mn=mentionIn(k);return `<button type="button" class="croom${k===chatRoom?" on":""}${u?" unr":""}" data-room="${esc(k)}">${dot??""}<span class="rn">${label}</span>${mn?'<b class="rb at">@</b>':""}${u?`<b class="rb">${u}</b>`:""}${sub?`<small>${esc(sub)}</small>`:""}</button>`};
  return `<div class="cgrp">Rooms</div>${R.map(r=>item(r[0],"# "+esc(r[1]))).join("")}<div class="cgrp">Direct messages</div>${P.map(p=>item("dm:"+p.id,esc(p.n),"",`<i class="pdot${Date.now()-(presence[p.id]||0)<5*6e4?" on":""}"></i>`)).join("")||'<p class="sub" style="padding:0 10px">No one else on the team yet.</p>'}`}
function msgView(){if(!me)return;const C=$("#chat");if(!C)return;
  if(!chatRoom||!roomOk(chatRoom))chatRoom=ls.get("msd.room."+me.id,"all");if(!roomOk(chatRoom))chatRoom="all";
  const hdr=document.querySelector("header");if(hdr)document.documentElement.style.setProperty("--hdr",hdr.offsetHeight+"px");
  $("#cRooms").innerHTML=roomsHTML();
  const sig=JSON.stringify([chatRoom,chatThread,chatQ,chatEdit,chatSel,chatPins,chatAsk&&chatAsk.id+chatAsk.mode,msgs.length,msgs.reduce((s,m)=>s+(m.edited?1:0)+(m.deleted?2:0)+(m.pinned?4:0)+(m.status==="pending"?0:8)+(m.infoAt?16:0),0),reactSig,team.people.length,LEADS.length,msgs[0]?.id]);
  const list=$("#cList");const nearBottom=list.scrollHeight-list.scrollTop-list.clientHeight<80;
  C.classList.toggle("inroom",chatOpened);C.classList.toggle("th",!!chatThread);
  $("#cTitle").textContent=roomLabel(chatRoom);$("#cSub").textContent=chatRoom.startsWith("dm:")?"Direct message":(ROOMS.find(r=>r[0]===chatRoom)||[])[2]||"";
  $("#cBody").placeholder=chatAppr?"What needs approval? Company, lane, rate and why":"Message "+roomLabel(chatRoom);
  $("#cApprNote").hidden=!chatAppr;$("#cApprBtn").classList.toggle("on",chatAppr);$("#cApprBtn").setAttribute("aria-pressed",chatAppr);
  const pins=msgs.filter(m=>m.pinned&&!m.deleted&&!m.parent&&roomOf(m)===chatRoom).sort((a,b)=>b.at-a.at);
  $("#cPinN").textContent=pins.length||"";$("#cPins").hidden=!pins.length;$("#cPinned").hidden=!chatPins||!pins.length;
  const force=chatSig==="__";if(sig!==chatSig){chatSig=sig;
    $("#cPinned").innerHTML=pins.map(m=>`<button type="button" class="cpin" data-jump="${esc(m.id)}"><b>${esc(repName(m.from))}</b> ${esc((m.body||m.file?.name||"").slice(0,120))}</button>`).join("");
    if(chatQ.length>=2){const q=chatQ.toLowerCase();const hits=visibleMsgs().filter(m=>!m.deleted&&((m.body||"").toLowerCase().includes(q)||repName(m.from).toLowerCase().includes(q)||(byId[m.lead]?.n||"").toLowerCase().includes(q)||(m.file?.name||"").toLowerCase().includes(q))).sort((a,b)=>b.at-a.at).slice(0,60);
      list.innerHTML=`<div class="csearch"><b>${hits.length} result${hits.length===1?"":"s"}</b> for "${esc(chatQ)}" <button type="button" class="linkish" data-qclear>Clear</button></div>`+(hits.map(m=>`<button type="button" class="chit" data-jump="${esc(m.id)}"><small>${esc(roomLabel(roomOf(m)))} · ${esc(repName(m.from))} · ${ago(m.at)}</small><span>${esc((m.body||m.file?.name||"").slice(0,200))}</span></button>`).join("")||'<p class="sub" style="padding:12px">Nothing found.</p>')}
    else{const M=msgs.filter(m=>!m.parent&&roomOf(m)===chatRoom).sort((a,b)=>a.at-b.at);
      list.innerHTML=M.length?listHTML(M,false):`<div class="cempty"><b>${esc(roomLabel(chatRoom))}</b><p>No messages yet. Say hello, share a file, or tag a company.</p></div>`;
      if(nearBottom||force)list.scrollTop=list.scrollHeight}
    fillImages(list);
    if(chatThread){const p=msgs.find(m=>m.id===chatThread);if(!p){chatThread=null}else{const Rp=msgs.filter(m=>m.parent===p.id).sort((a,b)=>a.at-b.at);
      $("#thList").innerHTML=msgHTML(p,true)+`<div class="cday"><span>${Rp.length} repl${Rp.length===1?"y":"ies"}</span></div>`+listHTML(Rp,true);fillImages($("#thList"));$("#thList").scrollTop=$("#thList").scrollHeight}}
    $("#cThread").hidden=!chatThread}
  if(document.visibilityState==="visible"&&$("#v-messages").classList.contains("on")){markRead(chatRoom);const u=unread();$("#msgN").textContent=u?String(u):"";$("#msgN").classList.toggle("at",anyMention());$("#cRooms").innerHTML=roomsHTML()}
  $("#cLeadChip").hidden=!chatLead;$("#cLeadChip span").textContent=chatLead?"🏢 "+(byId[chatLead]?.n||""):"";
  $("#cFileChip").hidden=!chatFile;$("#cFileChip span").textContent=chatFile?"📎 "+chatFile.name+" · "+fsize(chatFile.size):"";
  $("#cChips").hidden=!chatLead&&!chatFile}
function openRoom(k){chatRoom=k;chatAppr=k==="approvals";ls.set("msd.room."+me.id,k);chatThread=null;chatQ="";$("#cSearch").value="";chatPins=false;chatSel=null;chatOpened=true;chatSig="__";msgView();if(matchMedia("(min-width:761px)").matches)$("#cBody").focus()}
// ----- sending -----
async function uploadFile(file){if(file.size>10485760)throw new Error("big");const safe=file.name.replace(/[^A-Za-z0-9._-]+/g,"_").slice(-80)||"file";const path=`${me.id}/${crypto.randomUUID()}-${safe}`;
  const {error}=await sb.storage.from("desk-files").upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;return {file_path:path,file_name:file.name.slice(0,120),file_type:file.type,file_size:file.size}}
async function postMsg(o){const row={from_id:me.id,to_key:o.to,lead:o.lead||null,body:(o.body||"").slice(0,4000),parent:o.parent||null,kind:o.kind||"msg",status:o.kind==="approval"?"pending":null,mentions:mentionIds(o.body||""),...(o.fileRow||{})};
  const {data,error}=await sb.from("desk_msgs").insert(row).select().single();if(error)throw error;const m=mapMsg(data);if(!msgs.some(x=>x.id===m.id))msgs.unshift(m);return m}
async function sendMain(){const body=$("#cBody").value.trim();if(!body&&!chatFile){$("#cBody").focus();return}
  const b=$("#cSend");b.disabled=true;try{let fileRow=null;if(chatFile){toast("Uploading "+chatFile.name+"…");fileRow=await uploadFile(chatFile)}
    const asked=chatAppr;await postMsg({to:asked?"approvals":roomTo(chatRoom),lead:chatLead,body,fileRow,kind:asked?"approval":"msg"});
    $("#cBody").value="";chatLead="";chatFile=null;$("#cBody").style.height="";chatSig="__";
    if(asked&&chatRoom!=="approvals"){toast("Sent to # Approvals");openRoom("approvals")}else msgView()}
  catch(e){toast(e.message==="big"?"That file is over 10 MB.":"Couldn't send. Check your connection and try again.")}finally{b.disabled=false}}
async function sendReply(){const body=$("#thBody").value.trim();if(!body)return;const p=msgs.find(m=>m.id===chatThread);if(!p)return;const b=$("#thSend");b.disabled=true;
  try{await postMsg({to:roomTo(roomOf(p)),body,parent:p.id});$("#thBody").value="";chatSig="";msgView()}catch(e){toast("Couldn't send. Try again.")}finally{b.disabled=false}}
// ----- live updates -----
let chatTimer=null;
function chatSoon(){clearTimeout(chatTimer);chatTimer=setTimeout(chatRefresh,250)}
async function chatRefresh(){if(!me)return;const [M,X]=await Promise.all([sb.from("desk_msgs").select("*").order("at",{ascending:false}).limit(2000),sb.from("desk_reacts").select("msg,person,emoji")]);if(M.error)return;
  const before=new Set(msgs.map(m=>m.id));msgs=(M.data||[]).map(mapMsg);if(!X.error){reacts=X.data||[];reactSig=JSON.stringify(reacts)}
  const open=$("#v-messages").classList.contains("on")&&document.visibilityState==="visible";
  for(const m of msgs)if(!before.has(m.id)&&m.from!==me.id&&!m.deleted&&roomOk(roomOf(m))&&!(open&&roomOf(m)===chatRoom)){toast(`${repName(m.from)}${m.mentions.includes(me.id)?" mentioned you":""}${roomOf(m).startsWith("dm:")?"":" in "+roomLabel(roomOf(m))}: ${(m.body||m.file?.name||"").slice(0,60)}`);break}
  chatSig="";if(open)msgView();const u=unread();$("#msgN").textContent=u?String(u):"";$("#msgN").classList.toggle("at",anyMention());document.title=(u?`(${u}) `:"")+"Sales Desk"}
function chatStart(){chatStop();try{chatChan=sb.channel("desk-chat").on("postgres_changes",{event:"*",schema:"public",table:"desk_msgs"},chatSoon).on("postgres_changes",{event:"*",schema:"public",table:"desk_reacts"},chatSoon).subscribe()}catch(e){}chatRefresh()}
function chatStop(){if(chatChan){try{sb.removeChannel(chatChan)}catch(e){}chatChan=null}}
// ----- events -----
$("#cForm").addEventListener("submit",e=>{e.preventDefault();sendMain()});
$("#thForm").addEventListener("submit",e=>{e.preventDefault();sendReply()});
for(const id of ["cBody","thBody"]){const t=$("#"+id);
  t.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&matchMedia("(hover:hover)").matches&&!$("#cMention").classList.contains("on")){e.preventDefault();id==="cBody"?sendMain():sendReply()}
    if($("#cMention").classList.contains("on")&&(e.key==="Enter"||e.key==="Tab")){const f=$("#cMention button");if(f){e.preventDefault();f.click()}}if(e.key==="Escape")$("#cMention").classList.remove("on")});
  t.addEventListener("input",()=>{t.style.height="";t.style.height=Math.min(160,t.scrollHeight)+"px";mentionPop(t)})}
function mentionPop(t){const pre=t.value.slice(0,t.selectionStart);const x=pre.match(/(^|[\s(])@([a-z0-9._-]*)$/i);const box=$("#cMention");
  if(!x){box.classList.remove("on");return}const q=x[2].toLowerCase();const P=team.people.filter(p=>!p.off&&p.id!==me.id&&(p.username.startsWith(q)||p.n.toLowerCase().includes(q))).slice(0,6);
  if(!P.length){box.classList.remove("on");return}box.innerHTML=P.map(p=>`<button type="button" data-men="${esc(p.username)}"><b>${esc(p.n)}</b> <small>@${esc(p.username)}</small></button>`).join("");box.dataset.for=t.id;
  const r=t.getBoundingClientRect();box.style.left=Math.max(8,r.left)+"px";box.style.bottom=(innerHeight-r.top+6)+"px";box.style.width=Math.min(320,r.width)+"px";box.classList.add("on")}
$("#cSearch").addEventListener("input",e=>{chatQ=e.target.value.trim();chatSig="";msgView()});
$("#cAttach").addEventListener("click",()=>$("#cFile").click());
$("#cApprBtn").addEventListener("click",()=>{chatAppr=!chatAppr;msgView();$("#cBody").focus()});
$("#cFile").addEventListener("change",e=>{const f=e.target.files[0];e.target.value="";if(!f)return;if(f.size>10485760){toast("That file is over 10 MB.");return}if(f.type&&!FILE_OK.test(f.type)){toast("Send PDFs, pictures, Word, Excel, CSV or text files.");return}chatFile=f;msgView()});
$("#cTagBtn").addEventListener("click",()=>{const r=$("#cTagRow");r.hidden=!r.hidden;if(!r.hidden){const dl=$("#cCoList");if(+dl.dataset.n!==LEADS.length){dl.innerHTML=LEADS.map(l=>`<option value="${esc(l.n)}">${esc(l.c)}, ${esc(l.s)}</option>`).join("");dl.dataset.n=LEADS.length}$("#cTagIn").value="";$("#cTagIn").focus()}});
$("#cTagIn").addEventListener("change",()=>{const v=$("#cTagIn").value.trim().toLowerCase();const l=LEADS.find(x=>x.n.toLowerCase()===v);if(l){chatLead=l.id;$("#cTagRow").hidden=true;msgView();$("#cBody").focus()}});
$("#cBack").addEventListener("click",()=>{chatOpened=false;msgView()});
$("#thClose").addEventListener("click",()=>{chatThread=null;chatSig="";msgView()});
$("#cPins").addEventListener("click",()=>{chatPins=!chatPins;msgView()});
function jumpTo(id){const m=msgs.find(x=>x.id===id);if(!m)return;const k=roomOf(m);if(k!==chatRoom||chatQ){chatRoom=k;ls.set("msd.room."+me.id,k);chatQ="";$("#cSearch").value=""}
  chatThread=m.parent||null;chatPins=false;chatOpened=true;chatSig="";msgView();const el=document.getElementById("m-"+(m.parent||m.id));if(el){el.scrollIntoView({block:"center"});el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1600)}}
document.addEventListener("click",async e=>{const t=e.target;if(!t.closest)return;
  let x;
  if((x=t.closest("[data-room]"))){openRoom(x.dataset.room);return}
  if((x=t.closest("[data-men]"))){const ta=$("#"+$("#cMention").dataset.for);const pos=ta.selectionStart;const pre=ta.value.slice(0,pos).replace(/@([a-z0-9._-]*)$/i,"@"+x.dataset.men+" ");ta.value=pre+ta.value.slice(pos);ta.focus();ta.selectionStart=ta.selectionEnd=pre.length;$("#cMention").classList.remove("on");return}
  if(!t.closest("#cMention"))$("#cMention").classList.remove("on");
  if(!t.closest("#chat,#cRpick"))return;
  if((x=t.closest("[data-thread]"))){chatThread=x.dataset.thread;chatSig="";msgView();setTimeout(()=>$("#thBody").focus(),50);return}
  if((x=t.closest("[data-jump]"))){jumpTo(x.dataset.jump);return}
  if(t.closest("[data-qclear]")){chatQ="";$("#cSearch").value="";chatSig="";msgView();return}
  if(t.closest("#cLeadX")){chatLead="";msgView();return}
  if(t.closest("#cFileX")){chatFile=null;msgView();return}
  if((x=t.closest("[data-file]"))){e.preventDefault();const w=window.open("","_blank");if(w)w.opener=null;try{const u=await fileUrl(x.dataset.file);if(w)w.location=u;else location.href=u}catch(err){if(w)w.close();toast("Couldn't open that file.")}return}
  if((x=t.closest("[data-rpick]"))){const id=x.dataset.rpick;const P=$("#cRpick");P.innerHTML=EMOJI.map(em=>`<button type="button" data-react="${em}" data-mid="${esc(id)}">${em}</button>`).join("");const r=x.getBoundingClientRect();P.style.top=Math.max(8,r.top-48)+"px";P.style.left=Math.max(8,Math.min(innerWidth-260,r.left-200))+"px";P.classList.add("on");return}
  $("#cRpick").classList.remove("on");
  if((x=t.closest("[data-react]"))){const id=x.dataset.mid,em=x.dataset.react;const has=reacts.some(r=>r.msg===id&&r.person===me.id&&r.emoji===em);
    if(has){reacts=reacts.filter(r=>!(r.msg===id&&r.person===me.id&&r.emoji===em));chatSig="";msgView();const {error}=await sb.from("desk_reacts").delete().match({msg:id,person:me.id,emoji:em});if(error)toast("Couldn't remove that reaction.")}
    else{reacts.push({msg:id,person:me.id,emoji:em});reactSig=JSON.stringify(reacts);chatSig="";msgView();const {error}=await sb.from("desk_reacts").insert({msg:id,person:me.id,emoji:em});if(error)toast("Couldn't add that reaction.")}chatSoon();return}
  if((x=t.closest("[data-pin]"))){const m=msgs.find(y=>y.id===x.dataset.pin);if(!m)return;const {error}=await sb.rpc("desk_msg_pin",{p_id:m.id,p_on:!m.pinned});if(error){toast("Couldn't pin that message.");return}m.pinned=!m.pinned;chatSig="";msgView();toast(m.pinned?"Pinned to the top of "+roomLabel(roomOf(m)):"Unpinned");return}
  if((x=t.closest("[data-edit]"))){chatEdit=x.dataset.edit;chatSig="";msgView();const ta=$("#eBody");if(ta){ta.focus();ta.selectionStart=ta.value.length}return}
  if(t.closest("[data-ecancel]")){chatEdit=null;chatSig="";msgView();return}
  if((x=t.closest("[data-esave]"))){const v=$("#eBody").value.trim();if(!v){toast("Type something, or delete the message instead.");return}const {error}=await sb.rpc("desk_msg_edit",{p_id:x.dataset.esave,p_body:v});if(error){toast("Couldn't save the change.");return}const m=msgs.find(y=>y.id===x.dataset.esave);if(m){m.body=v;m.edited=true}chatEdit=null;chatSig="";msgView();return}
  if((x=t.closest("[data-del]"))){if(!await ask("Delete this message for everyone?","Delete"))return;const {error}=await sb.rpc("desk_msg_delete",{p_id:x.dataset.del});if(error){toast("Couldn't delete that message.");return}const m=msgs.find(y=>y.id===x.dataset.del);if(m){m.deleted=true;m.body="";m.file=null;m.pinned=false}chatSig="";msgView();return}
  if((x=t.closest("[data-decide]"))){x.disabled=true;await apprSend(x.dataset.mid,"approved","");return}
  if((x=t.closest("[data-ask]"))){chatAsk={id:x.dataset.mid,mode:x.dataset.ask};chatSig="";msgView();const ta=document.querySelector(`#chat .aask .aaskT`);if(ta)ta.focus();return}
  if(t.closest("[data-askx]")){chatAsk=null;chatSig="";msgView();return}
  if((x=t.closest("[data-asksend]"))){const ta=x.closest(".aask").querySelector(".aaskT");const v=ta.value.trim();if(chatAsk.mode==="info"&&!v){toast("Type your question first.");ta.focus();return}x.disabled=true;await apprSend(x.dataset.asksend,chatAsk.mode,v);return}
  const cm=t.closest(".cm");if(cm&&!t.closest("a,button,textarea")&&matchMedia("(hover:none)").matches){chatSel=chatSel===cm.dataset.mid?null:cm.dataset.mid;chatSig="";msgView()}});
async function apprSend(id,mode,note){const {error}=mode==="info"?await sb.rpc("desk_msg_ask_info",{p_id:id,p_note:note}):await sb.rpc("desk_msg_decide",{p_id:id,p_status:mode,p_note:note});
  if(error){toast(/already/.test(error.message||"")?"Someone already answered this request.":"Couldn't record that.");chatAsk=null;await chatRefresh();chatSig="";msgView();return}
  const m=msgs.find(y=>y.id===id);if(m){if(mode==="info"){m.infoBy=me.id;m.infoAt=Date.now()}else{m.status=mode;m.decidedBy=me.id;m.decidedAt=Date.now();m.note=note}}
  chatAsk=null;await chatRefresh();chatSig="";msgView();toast(mode==="info"?"Question sent. They'll get an @mention.":mode==="approved"?"Approved. They'll get an @mention.":"Declined. They'll get an @mention.")}
document.addEventListener("input",e=>{if(chatAsk&&e.target.classList&&e.target.classList.contains("aaskT"))chatAsk.text=e.target.value});
// company page: discuss a company in team chat
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#askOps")){const id=cur?.id;$("#dlg").close();location.hash="#chat";setTimeout(()=>{chatLead=id||"";chatOpened=true;msgView();$("#cBody").focus()},60)}});
// quotes: ask management to approve a low-margin quote
$("#qAsk").addEventListener("click",async()=>{const d=qData();if(!qCheck(d))return;const l=byId[d.lead]||{};const b=$("#qAsk");b.disabled=true;
  const body=`Approval needed: ${l.n||"Quote"}, ${d.origin} to ${d.dest}${d.commodity?", "+d.commodity:""}, ${d.equip}${d.weight?", "+d.weight.toLocaleString()+" lbs":""}.\nShipper all-in ${money(d.sell)}, carrier ${money(d.cost)}, margin ${d.mp}% (goal ${d.goal}%).${d.note?"\nNote: "+d.note:""}`;
  try{await postMsg({to:"approvals",lead:d.lead,body,kind:"approval"});toast("Sent to Approvals in Team chat")}catch(err){toast("Couldn't send. Try again.")}finally{b.disabled=false}});
addEventListener("resize",()=>{const h=document.querySelector("header");if(h)document.documentElement.style.setProperty("--hdr",h.offsetHeight+"px")});


// ---------- analysis ----------
function hbars(rows,fmt,color){const mx=Math.max(1e-9,...rows.map(r=>r[1]));return rows.map(r=>`<div class="brow"><div class="t"><span>${esc(r[0])}</span><b>${fmt(r[1])}${r[2]!=null?` <small style="color:var(--mute);font-weight:400">${esc(r[2])}</small>`:""}</b></div><div class="track"><i style="width:${r[1]/mx*100}%;background:${color}"></i></div></div>`).join("")}
function nextView(){const who=isOps()?$("#aRep").value:me.id;const F=openFu(all()).filter(x=>!who||x.rep===who);
  DeskCharts.columns($("#aNext"),[0,1,2,3,4,5,6].map(i=>{const k=addDays(i),n=F.filter(x=>x.fu===k).length;return {label:i?fmtDay(k).split(",")[0]:"Today",parts:[n],tip:[fmtDay(k),n+`|follow-up${n===1?"":"s"} due`]}}),["var(--steel)"],{whole:true,capLabel:n=>n,mt:22})}
function anaView(){
  const who=isOps()?$("#aRep").value:me.id;const since=Date.now()-(+$("#aPer").value)*864e5;const today=dkey(Date.now());
  const L=all().filter(x=>x.at>=since&&(!who||x.rep===who));const isConn=x=>OUT[x.out].g!=="none";const pct=n=>Math.round(n*100)+"%";
  // outcomes
  $("#aOut").innerHTML=L.length?`<div class="segb">${GROUPS.map(g=>{const n=L.filter(x=>OUT[x.out].g===g[0]).length;return n?`<i style="flex:${n} 0 0;background:${g[2]}" ${DeskCharts.tip([g[1],pct(n/L.length)+"|of touches",n.toLocaleString()+"|touches"])}></i>`:""}).join("")}</div><div class="olist">${GROUPS.map(g=>{const X=L.filter(x=>OUT[x.out].g===g[0]);if(!X.length)return "";const O=Object.keys(OUT).filter(k=>OUT[k].g===g[0]).map(k=>[OUT[k].l,X.filter(x=>x.out===k).length]).filter(o=>o[1]).sort((a,b)=>b[1]-a[1]);
    return `<div class="gh"><span><i style="background:${g[2]}"></i>${g[1]}</span><b>${pct(X.length/L.length)}</b></div>${O.length>1?O.map(o=>`<div class="oi"><span>${esc(o[0])}</span><span>${o[1].toLocaleString()}</span></div>`).join(""):""}`}).join("")}</div>`:'<p class="sub">No interactions in this period.</p>';
  // hour of day
  const H=[];for(let h=7;h<=18;h++){const X=L.filter(x=>new Date(x.at).getHours()===h);H.push([h,X.length,X.length?X.filter(isConn).length/X.length:0])}
  const best=H.filter(h=>h[1]>=3).sort((a,b)=>b[2]-a[2])[0];const hl=h=>(h%12||12)+(h<12?" AM":" PM");
  // weekday by hour; a cell needs 3 touches before it gets a color, so one lucky call doesn't stand out
  const C={};for(const x of L){const d=new Date(x.at),c=C[d.getDay()+"-"+d.getHours()]??=[0,0];c[0]++;if(isConn(x))c[1]++}
  const hrs=H.map(h=>h[0]),top=Math.max(.01,...Object.values(C).filter(c=>c[0]>=3).map(c=>c[1]/c[0]));const shade=t=>t<.34?["#e3ebff","#8fb0ff",t/.34]:t<.67?["#8fb0ff","#2457f5",(t-.34)/.33]:["#2457f5","#12308f",(t-.67)/.33];
  const DN=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  $("#aHour").innerHTML=L.length?`<table class="heat"><thead><tr><th></th>${hrs.map(h=>`<th scope="col">${hl(h).replace(" ","").toLowerCase().slice(0,-1)}</th>`).join("")}</tr></thead><tbody>${[1,2,3,4,5].map(d=>`<tr><th scope="row">${DN[d].slice(0,3)}</th>${hrs.map(h=>{const c=C[d+"-"+h]||[0,0],r=c[0]?c[1]/c[0]:0,t=r/top;const tp=DeskCharts.tip([DN[d]+", "+hl(h),pct(r)+"|reached a person",c[0]+`|touch${c[0]===1?"":"es"}`]);if(c[0]<3)return `<td class="few" ${tp}>${c[0]?"·":""}</td>`;const s=shade(t);return `<td style="background:color-mix(in srgb,${s[1]} ${Math.round(s[2]*100)}%,${s[0]});color:${t>.5?"#fff":"var(--ink)"}" ${tp}>${Math.round(r*100)}</td>`}).join("")}</tr>`).join("")}</tbody></table><div class="ramp"><span>0%</span><i></i><span>${pct(top)}</span><span>· Grey cells have fewer than 3 touches</span></div>`:'<p class="sub">No interactions in this period.</p>';
  // by channel
  $("#aCh").innerHTML=hbars(Object.keys(CH).map(c=>{const X=L.filter(x=>x.ch===c);return[CH[c],X.length?X.filter(isConn).length/X.length:0,X.length+" sent"]}),pct,"var(--steel)");
  // by lead type
  const T={};for(const x of L){const t=byId[x.lead]?.t||"Other";(T[t]??=[0,0,0]);T[t][0]++;if(isConn(x))T[t][1]++;if(x.out==="meet"||x.out==="won")T[t][2]++}
  const TR=Object.entries(T).filter(t=>t[1][0]>=3).sort((a,b)=>b[1][2]/b[1][0]-a[1][2]/a[1][0]).slice(0,6);
  $("#aType").innerHTML=TR.length?hbars(TR.map(t=>[t[0],t[1][2]/t[1][0],t[1][0]+" touches"]),pct,"var(--hot)"):'<p class="sub">Not enough data yet.</p>';
  // attempts to reach
  const byLead={};for(const x of L.slice().sort((a,b)=>a.at-b.at))(byLead[x.lead]??=[]).push(x);
  const att=[];for(const xs of Object.values(byLead)){const i=xs.findIndex(isConn);if(i>=0)att.push(i+1)}const avgAtt=att.length?att.reduce((a,b)=>a+b,0)/att.length:0;
  // follow-ups
  const F=all().filter(x=>x.fu&&x.at>=since&&(!who||x.rep===who));const doneF=F.filter(x=>x.done);const onTime=doneF.filter(x=>x.doneAt&&dkey(x.doneAt)<=x.fu).length;
  const od=openFu(all()).filter(x=>x.fu<today&&(!who||x.rep===who));const lateDays=od.length?od.reduce((s,x)=>s+(Date.parse(today)-Date.parse(x.fu))/864e5,0)/od.length:0;
  const noFu=L.filter(x=>NEEDFU.includes(x.out)&&!x.fu).length;
  const fuLeads=new Set(F.map(x=>x.lead));const conv=[...fuLeads].filter(id=>all().some(y=>y.lead===id&&(y.out==="meet"||y.out==="won")&&y.at>Math.min(...F.filter(f=>f.lead===id).map(f=>f.at)))).length;
  const K=[["Follow-ups set",F.length,""],["Completed",F.length?pct(doneF.length/F.length):"–",doneF.length+" done"],["On time",doneF.length?pct(onTime/doneF.length):"–","of the ones done"],["Overdue now",od.length,od.length?"avg "+lateDays.toFixed(1)+" days late":"none"],["Turned into meeting or load",fuLeads.size?pct(conv/fuLeads.size):"–",conv+" of "+fuLeads.size+" leads"],["Skipped follow-up date",noFu,"logs that needed one"]];
  $("#aFu").innerHTML=K.map(k=>`<div class="kpi"><span class="l">${k[0]}</span><span class="fig-n">${esc(k[1])}</span><span class="d">${esc(k[2])}</span></div>`).join("");
  nextView();
  // findings
  const fs=[];const connR=L.length?L.filter(isConn).length/L.length:0;
  if(best)fs.push(`Best time to call is around ${hl(best[0])}: ${pct(best[2])} of touches reach a person, versus ${pct(connR)} overall.`);
  if(avgAtt)fs.push(`It takes ${avgAtt.toFixed(1)} touches on average to reach a buyer, so don't drop a lead after one no-answer.`);
  if(TR[0])fs.push(`${TR[0][0]} leads convert best: ${pct(TR[0][1][2]/TR[0][1][0])} of touches end in a meeting or a booked load.`);
  if(F.length)fs.push(`${pct(doneF.length/F.length)} of follow-ups get done${doneF.length?`, ${pct(onTime/doneF.length)} of them on time`:""}.${od.length?` ${od.length} are overdue right now.`:""}`);
  if(noFu)fs.push(`${noFu} callbacks, meetings or quotes were logged without a follow-up date.`);
  $("#aFind").innerHTML=fs.map(f=>`<li>${esc(f)}</li>`).join("")||"<li>Log some calls to see findings here.</li>";
}
["#aRep","#aPer"].forEach(s=>$(s).addEventListener("change",anaView));
function fillARep(){const v=$("#aRep").value;$("#aRep").innerHTML='<option value="">Whole team</option>'+reps().map(r=>`<option value="${esc(r.id)}">${esc(r.n)}</option>`).join("");$("#aRep").value=v}

// ---------- CRM: pipeline, contacts, quotes and loads, tasks, tags, import/export, daily report ----------
const STAGES=[["new","New"],["contacted","Contacted"],["quoting","Quoting"],["trial","Trial load"],["active","Active customer"],["lost","Lost"]];
const STAGE=Object.fromEntries(STAGES);const SIDX=Object.fromEntries(STAGES.map((s,i)=>[s[0],i]));
const TAGS={hot:["Hot","var(--hot)"],warm:["Warm","var(--brass)"],cold:["Cold","var(--steel)"],dnc:["Do not contact","var(--gry)"]};
const LSTAT={quoted:["Quoted","var(--brass)"],booked:["Booked","var(--hot)"],delivered:["Delivered","var(--grn)"],lost:["Lost","var(--gry)"],cancelled:["Cancelled","var(--gry)"]};
let accts={},contacts=[],loads=[],tasks=[];
const mapLoad=v=>({...v,rate:+v.rate||0,cost:+v.cost||0,at:Date.parse(v.created_at)});
const mapTask=v=>({...v,at:Date.parse(v.created_at)});
function crmApply(A,C,LD,T){accts=Object.fromEntries((A||[]).map(a=>[a.lead,a]));contacts=C||[];loads=(LD||[]).map(mapLoad);tasks=(T||[]).map(mapTask)}
const stageOf=(id,last)=>accts[id]?.stage||((last||lastByLead())[id]?"contacted":"new");
const tagChip=id=>{const t=TAGS[accts[id]?.tag];return t?`<span class="chip" style="color:${t[1]}">${t[0]}</span>`:""};
const myLoads=()=>isOps()?loads:loads.filter(x=>x.rep===me?.id);
const margin=x=>x.rate-x.cost;
const isRev=x=>x.status==="booked"||x.status==="delivered";
// the date a load counts on: the day it was booked, or the day it was quoted while it is still a quote
const evAt=x=>isRev(x)&&x.booked_at?Date.parse(x.booked_at):x.at;
const stampBooked=x=>{if(isRev(x)){if(!x.booked_at)x.booked_at=new Date().toISOString()}else x.booked_at=null};
// Money comes from ONE place: desk_loads. Revenue = rate of booked + delivered loads; gross margin = rate − carrier cost,
// counted only on loads that have a carrier cost (so a missing cost never shows as 100% margin).
// Sample mode turns the sample reps' "won" touches into sample loads, so the sample also runs through this path.
let sampleL=null,sampleLFor=null;
const sampleLoads=()=>{if(!sampleOn())return [];if(sampleLFor!==sample){sampleLFor=sample;sampleL=sample.filter(x=>x.out==="won"&&x.val).map((x,i)=>{const mp=[.06,.11,.13,.14,.15,.16,.17,.18,.19,.21][i%10];return {id:"sl"+x.id,sample:1,lead:x.lead,rep:x.rep,status:x.at<Date.now()-5*864e5?"delivered":"booked",rate:x.val,cost:Math.round(x.val*(1-mp)),at:x.at}})}return sampleL};
const allLoads=()=>sampleOn()?loads.concat(sampleLoads()):loads;
const mgSum=L=>{let m=0,b=0;for(const x of L)if(x.cost){m+=x.rate-x.cost;b+=x.rate}return {m,b,p:b?m/b*100:0}};
const closedLoad=x=>x.status==="delivered"||x.status==="lost"||x.status==="cancelled";
const canEditLoad=x=>!x.sample&&(isOps()||(x.rep===me?.id&&!closedLoad(x)));
const mColor=(m,base)=>m<0?"var(--hot)":base&&m/base*100<gset("marginGoal")?"var(--brass)":"var(--grn)";
const mText=x=>x.cost?`<b style="color:${mColor(margin(x),x.rate)}">${money(margin(x))}${x.rate?" · "+Math.round(margin(x)/x.rate*100)+"%":""}</b>`:'<span style="color:var(--mute)">no carrier cost</span>';

async function saveAcct(id,patch){const cur0=accts[id]||{lead:id,stage:stageOf(id),tag:null,lanes:""};const row={lead:id,stage:cur0.stage,tag:cur0.tag||null,lanes:cur0.lanes||"",...patch,updated_by:me.id,updated_at:new Date().toISOString()};
  // owner is only sent when it is what changed, so an old screen can't undo someone else's assignment
  const prev=accts[id];accts[id]={owner:cur0.owner||null,...row};const {error}=await sb.from("desk_accounts").upsert(row);if(error){if(prev)accts[id]=prev;else delete accts[id];toast("Couldn't save. Try again.");return false}return true}
// move the company forward automatically when something happens
function autoStage(id,out){const s=stageOf(id),i=SIDX[s];let to=null;
  if(out==="won"||out==="booked")to=i<SIDX.trial?"trial":null;else if(out==="quote"||out==="quoted")to=i<SIDX.quoting?"quoting":null;else if(!accts[id]&&s==="contacted")to="contacted";else if(s==="new")to="contacted";
  if(s==="lost"&&(out==="won"||out==="booked"))to="trial";
  if(to&&to!==accts[id]?.stage)saveAcct(id,{stage:to})}

// ---------- pipeline board ----------
let pipeQ="",pipeTag="",pipeMore=25,dragId=null;
function pipeView(){
  const last=lastByLead();const q=pipeQ.toLowerCase();const cols=Object.fromEntries(STAGES.map(s=>[s[0],[]]));
  const cold=coldMap(last),pRep=$("#pRep").value,pMg=$("#pMg").value,goal=gset("marginGoal");
  const by={};for(const x of allLoads())(by[x.lead]??=[]).push(x);// one pass over loads instead of one per company
  const S={};for(const [id,L] of Object.entries(by)){const b=L.filter(isRev);S[id]={oq:L.filter(x=>x.status==="quoted").reduce((s,x)=>s+x.rate,0),rv:b.reduce((s,x)=>s+x.rate,0),mg:mgSum(b),lane:L.map(x=>(x.origin||"")+" "+(x.dest||"")).join(" ").toLowerCase(),reps:new Set(L.map(x=>x.rep))}}
  const Z={oq:0,rv:0,mg:{m:0,b:0,p:0},lane:"",reps:new Set()};
  for(const l of LEADS){const z=S[l.id]||Z;if(pipeTag&&(accts[l.id]?.tag||"")!==pipeTag)continue;
    if(q&&!(l.n+" "+l.c+" "+l.s+" "+(accts[l.id]?.lanes||"")+" "+z.lane).toLowerCase().includes(q))continue;
    if(pRep&&!ownMatch(l.id,pRep,last,z.reps))continue;if($("#pCold").checked&&!cold[l.id])continue;
    if(pMg==="low"&&!(z.mg.b&&z.mg.p<goal))continue;if(pMg==="neg"&&!(z.mg.b&&z.mg.m<0))continue;
    cols[stageOf(l.id,last)].push(l)}
  const openQ=id=>(S[id]||Z).oq,rev=id=>(S[id]||Z).rv,mgOf=id=>(S[id]||Z).mg;
  const mgChip=g=>g.b?`<span class="chip" style="color:${mColor(g.m,g.b)}">${money(g.m)} · ${Math.round(g.p)}% margin</span>`:"";
  $("#pipe").innerHTML=STAGES.map(([k,label])=>{const L=cols[k].sort((a,b)=>(Date.parse(accts[b.id]?.updated_at||0)||last[b.id]?.at||0)-(Date.parse(accts[a.id]?.updated_at||0)||last[a.id]?.at||0));
    const tot=k==="quoting"?L.reduce((s,l)=>s+openQ(l.id),0):(k==="active"||k==="trial")?L.reduce((s,l)=>s+rev(l.id),0):0;const shownL=L.slice(0,k==="new"?pipeMore:200);
    const sm=L.reduce((a,l)=>{const g=mgOf(l.id);a.m+=g.m;a.b+=g.b;return a},{m:0,b:0});
    return `<div class="pcol" data-stage="${k}"><div class="ph"><b>${label}</b><span>${L.length}${tot?" · "+money(tot):""}${sm.b&&k!=="quoting"?` · <b style="color:${mColor(sm.m,sm.b)}" title="Gross margin on booked loads">${money(sm.m)} (${Math.round(sm.m/sm.b*100)}%)</b>`:""}</span></div><div class="pcards">${shownL.map(l=>{const x=last[l.id],oq=openQ(l.id),rv=rev(l.id);return `<div class="pcard${cold[l.id]?" cold":""}" draggable="true" data-pid="${esc(l.id)}"><button type="button" class="nm" data-open="${esc(l.id)}">${esc(l.n)}</button><small>${esc(l.c)}, ${esc(l.s)}${x?" · "+esc(OUT[x.out].l)+" "+ago(x.at):""}${ownerOf(l.id)?" · "+esc(ownerLabel(l.id)):""}</small><div class="pm">${coldChip(cold[l.id])}${tagChip(l.id)}${oq?`<span class="chip" style="color:var(--brass)">${money(oq)} quoted</span>`:""}${rv?`<span class="chip" style="color:var(--hot2)">${money(rv)} booked</span>`:""}${mgChip(mgOf(l.id))}</div><select data-move="${esc(l.id)}" aria-label="Move to stage">${STAGES.map(s=>`<option value="${s[0]}" ${s[0]===k?"selected":""}>${s[0]===k?"Stage: ":"Move to "}${s[1]}</option>`).join("")}</select></div>`}).join("")||'<div class="empty">None</div>'}${L.length>shownL.length?`<button class="btn" type="button" id="pMore" style="width:100%;justify-content:center">Show ${Math.min(25,L.length-shownL.length)} more of ${L.length-shownL.length}</button>`:""}</div></div>`}).join("");
}
document.addEventListener("change",e=>{const m=e.target.closest("[data-move]");if(!m)return;const id=m.dataset.move;saveAcct(id,{stage:m.value}).then(ok=>{if(ok){toast((byId[id]?.n||"Company")+" moved to "+STAGE[m.value]);render()}})});
document.addEventListener("dragstart",e=>{const c=e.target.closest?.(".pcard");if(!c)return;dragId=c.dataset.pid;e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",dragId)}catch(x){}c.classList.add("drag")});
document.addEventListener("dragend",e=>{e.target.closest?.(".pcard")?.classList.remove("drag");document.querySelectorAll(".pcol.over").forEach(c=>c.classList.remove("over"))});
document.addEventListener("dragover",e=>{const col=e.target.closest?.(".pcol");if(!col||!dragId)return;e.preventDefault();document.querySelectorAll(".pcol.over").forEach(c=>c!==col&&c.classList.remove("over"));col.classList.add("over")});
document.addEventListener("drop",e=>{const col=e.target.closest?.(".pcol");if(!col||!dragId)return;e.preventDefault();const id=dragId;dragId=null;col.classList.remove("over");const st=col.dataset.stage;if(stageOf(id)===st)return;
  saveAcct(id,{stage:st}).then(ok=>{if(ok){toast((byId[id]?.n||"Company")+" moved to "+STAGE[st]);render()}})});
document.addEventListener("click",e=>{if(e.target.closest("#pMore")){pipeMore+=25;pipeView()}});

// ---------- lead dialog: stage, tag, lanes, contacts, loads, tasks ----------
function crmLead(l,soft){if(!l)return;const id=l.id;const a=accts[id]||{};const ae=document.activeElement;
  if(!soft||ae!==$("#dStage"))$("#dStage").value=stageOf(id);if(!soft||ae!==$("#dTag"))$("#dTag").value=a.tag||"";if(!soft||ae!==$("#dLanes"))$("#dLanes").value=a.lanes||"";
  ownerField(id);planBox(id);
  const C=contacts.filter(c=>c.lead===id);$("#ctN0").textContent=C.length?`(${C.length})`:"";
  $("#dCts").innerHTML=C.map(c=>`<div class="sub-row"><div><b>${esc(c.name)}</b>${c.title?`<small> · ${esc(c.title)}</small>`:""}<br><small>${c.phone?`<a href="tel:${esc(tel(c.phone))}">${esc(c.phone)}</a>`:""}${c.phone&&c.email?" · ":""}${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:""}</small></div><span class="acts">${c.phone?`<a class="btn" href="sms:${esc(tel(c.phone))}" aria-label="Text">${ICON.text}</a>`:""}${(c.created_by===me.id||isOps())?`<button class="btn" type="button" data-ctdel="${esc(c.id)}" aria-label="Delete contact">×</button>`:""}</span></div>`).join("")||'<small class="sub">No extra contacts yet. Add the shipping manager, plant manager or buyer.</small>';
  const LD=loads.filter(x=>x.lead===id).sort((a,b)=>b.at-a.at);const rv=LD.filter(isRev).reduce((s,x)=>s+x.rate,0);const statSel=x=>`<select data-lstat="${esc(x.id)}" aria-label="Status" ${canEditLoad(x)?"":"disabled"}>${Object.entries(LSTAT).map(([k,v])=>`<option value="${k}" ${k===x.status?"selected":""}>${v[0]}</option>`).join("")}</select>`;$("#ldN0").textContent=LD.length?`(${LD.length}${rv?", "+money(rv)+" booked":""})`:"";
  $("#dLoads").innerHTML=LD.map(x=>`<div class="sub-row" data-ld="${esc(x.id)}"><div>${x.quote_no?`<small>${esc(x.quote_no)}</small> `:""}<b>${esc(x.origin||"?")} → ${esc(x.dest||"?")}</b><small> · ${esc(x.equip||"")}${x.commodity?" · "+esc(x.commodity):""}</small><br><small>${money(x.rate)} rate${x.cost?` · ${money(x.cost)} carrier`:""} · ${mText(x)}${x.pickup?" · pickup "+fmtDay(x.pickup):""} · ${esc(repName(x.rep))}</small></div><span class="acts">${canEditLoad(x)?`<button class="btn" type="button" data-ledit="${esc(x.id)}">Edit</button>`:""}${statSel(x)}</span></div>`).join("")||'<small class="sub">No quotes or loads yet.</small>';
  const T=tasks.filter(t=>t.lead===id&&!t.skipped).sort((a,b)=>(a.done-b.done)||((a.due||"9")<(b.due||"9")?-1:1));$("#tkN0").textContent=T.filter(t=>!t.done).length?`(${T.filter(t=>!t.done).length} open)`:"";
  $("#dTasks").innerHTML=T.map(taskRow).join("")||'<small class="sub">No tasks for this company.</small>';
  if(!soft){$("#tkOwner").innerHTML=team.people.filter(p=>!p.off).map(p=>`<option value="${esc(p.id)}" ${p.id===me.id?"selected":""}>${esc(p.id===me.id?"Me":p.n)}</option>`).join("");$("#tkOwnerL").style.display=isOps()?"":"none"}
}
function taskRow(t){const today=dkey(Date.now());const late=!t.done&&t.due&&t.due<today;return `<div class="sub-row task${t.done?" done":""}"><label class="tk"><input type="checkbox" data-tkdone="${esc(t.id)}" ${t.done?"checked":""}><span>${esc(t.title)}<br><small style="color:${late?"var(--hot2)":"var(--mute)"}">${t.due?(late?"Overdue · ":"Due ")+fmtDay(t.due):"No due date"}${t.owner!==me.id?" · "+esc(repName(t.owner)):""}${t.lead&&byId[t.lead]&&!$("#dlg").open?` · <button type="button" class="linkish" data-open="${esc(t.lead)}">${esc(byId[t.lead].n)}</button>`:""}</small></span></label>${stepBtn(t)}${!t.plan_run&&(t.created_by===me.id||isOps())?`<button class="btn" type="button" data-tkdel="${esc(t.id)}" aria-label="Delete task">×</button>`:""}</div>`}
$("#dStage").addEventListener("change",async e=>{if(await saveAcct(cur.id,{stage:e.target.value})){toast("Stage: "+STAGE[e.target.value]);render()}});
$("#dTag").addEventListener("change",async e=>{if(await saveAcct(cur.id,{tag:e.target.value||null})){toast(e.target.value?"Tagged "+TAGS[e.target.value][0]:"Tag cleared");render()}});
$("#dLanes").addEventListener("change",async e=>{if(await saveAcct(cur.id,{lanes:e.target.value.trim().slice(0,2000)}))toast("Lane notes saved")});
$("#ctAdd").addEventListener("click",async()=>{const n=$("#ctName").value.trim();if(!n){toast("Type the contact's name");return}
  const row={lead:cur.id,name:n.slice(0,80),title:$("#ctTitle").value.trim().slice(0,80)||null,phone:$("#ctPhone").value.trim().slice(0,30)||null,email:$("#ctEmail").value.trim().slice(0,120)||null,created_by:me.id};
  if(row.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email)){toast("Check the email address");return}
  const {data,error}=await sb.from("desk_contacts").insert(row).select().single();if(error){toast("Couldn't add the contact");return}
  contacts.push(data);["#ctName","#ctTitle","#ctPhone","#ctEmail"].forEach(s=>$(s).value="");crmLead(cur,1);toast("Contact added")});
$("#tkAdd").addEventListener("click",async()=>{const t=$("#tkTitle").value.trim();if(!t){toast("Type the task");return}const owner=isOps()?$("#tkOwner").value:me.id;
  const {data,error}=await sb.from("desk_tasks").insert({lead:cur.id,owner,title:t.slice(0,200),due:$("#tkDue").value||null,created_by:me.id}).select().single();if(error){toast("Couldn't add the task");return}
  tasks.push(mapTask(data));$("#tkTitle").value="";$("#tkDue").value="";crmLead(cur,1);render();toast("Task added")});
document.addEventListener("change",async e=>{
  const s=e.target.closest("[data-lstat]");if(s){const x=loads.find(y=>y.id===s.dataset.lstat);if(!x)return;const old=x.status,to=s.value;if(to==="lost"){e.held=true;s.value=old;lsOpen(x.id);return}
    if(!isOps()&&closedLoad({status:to})&&!pickAgain(x.id+to)){e.held=true;s.value=old;toast(`Only operations can change it after that. Pick ${LSTAT[to][0]} again to confirm.`);return}
    x.status=to;const {error}=await sb.from("desk_loads").update({status:to,updated_at:new Date().toISOString()}).eq("id",x.id);if(error){x.status=old;s.value=old;toast("Couldn't update");return}stampBooked(x);if(isRev(x))autoStage(x.lead,"booked");toast("Marked "+LSTAT[to][0]);if(cur&&$("#dlg").open)crmLead(cur,1);render();return}
  const d=e.target.closest("[data-tkdone]");if(d){const t=tasks.find(y=>y.id===d.dataset.tkdone);if(!t)return;t.done=d.checked;t.done_at=d.checked?new Date().toISOString():null;const {error}=await sb.from("desk_tasks").update({done:t.done,done_at:t.done_at}).eq("id",t.id);if(error){t.done=!t.done;toast("Couldn't update");}else if(t.done)await planShift(t);if(cur&&$("#dlg").open)crmLead(cur,1);render()}});
document.addEventListener("click",async e=>{
  const c=e.target.closest("[data-ctdel]");if(c){const id=c.dataset.ctdel;const {error}=await sb.from("desk_contacts").delete().eq("id",id);if(error){toast("Couldn't delete");return}contacts=contacts.filter(x=>x.id!==id);crmLead(cur,1);return}
  const t=e.target.closest("[data-tkdel]");if(t){const id=t.dataset.tkdel;const {error}=await sb.from("desk_tasks").delete().eq("id",id);if(error){toast("Couldn't delete");return}tasks=tasks.filter(x=>x.id!==id);if(cur&&$("#dlg").open)crmLead(cur,1);render()}});

// ---------- edit a load in place: rate, carrier cost, accessorials, pickup, status ----------
// cost on a load = linehaul + accessorials (same as a saved quote), so the drawer splits it back out.
let leId=null;
const leNum=id=>Math.max(0,Math.round(+$("#"+id).value||0));
function leCalc(){let ex={},exT=0;for(const [k] of QX){const v=$("#lex_"+k).value;if(v!==""){const n=Math.max(0,Math.round(+v||0));ex[k]=n;exT+=n}}const rate=leNum("leRate"),line=leNum("leLine"),cost=line+exT;return {rate,line,ex,exT,cost,mg:rate-cost}}
function leRender(){const c=leCalc();const col=c.cost?mColor(c.mg,c.rate):"var(--mute)";
  $("#leOut").innerHTML=`<div><span>Carrier cost</span><b>${money(c.cost)}</b></div><div><span>Shipper rate</span><b>${money(c.rate)}</b></div><div><span>Gross margin</span><b style="color:${col}">${c.cost?money(c.mg)+(c.rate?" · "+Math.round(c.mg/c.rate*100)+"%":""):"–"}</b></div>`}
function openLoadEdit(id){const x=loads.find(y=>y.id===id);if(!x)return;if(!canEditLoad(x)){toast(closedLoad(x)?"Closed loads can only be changed by operations":"Only the rep on this load or operations can edit it");return}
  leId=id;const ex=x.extras||{};const exT=QX.reduce((s,[k])=>s+(+ex[k]||0),0);
  $("#leMeta").textContent=`${x.quote_no||"Load"} · ${byId[x.lead]?.n||""} · ${x.origin||"?"} → ${x.dest||"?"}`;
  $("#leRate").value=x.rate||"";$("#leLine").value=x.cost?Math.max(0,x.cost-exT):"";
  $("#leExtras").innerHTML=QX.map(([k,n])=>`<label class="fl">${esc(n)}<input id="lex_${k}" type="number" min="0" step="any" inputmode="decimal" value="${ex[k]!=null?esc(ex[k]):""}" placeholder="none"></label>`).join("");
  $("#lePick").value=x.pickup||"";$("#leNote").value=x.note||"";
  $("#leStat").innerHTML=Object.entries(LSTAT).map(([k,v])=>`<option value="${k}" ${k===x.status?"selected":""}>${v[0]}</option>`).join("");
  $("#leErr").textContent="";leRender();$("#leDlg").showModal();setTimeout(()=>$("#leLine").focus(),50)}
$("#leForm").addEventListener("input",leRender);
$("#leX").addEventListener("click",()=>$("#leDlg").close());$("#leCancel").addEventListener("click",()=>$("#leDlg").close());
$("#leForm").addEventListener("submit",async e=>{e.preventDefault();const x=loads.find(y=>y.id===leId);if(!x)return;const c=leCalc();
  if(!c.rate){$("#leErr").textContent="Enter the shipper's all-in rate.";return}
  if(c.rate>10000000||c.cost>10000000){$("#leErr").textContent="Check the amounts.";return}
  const status=$("#leStat").value;if(!isOps()&&closedLoad({status})&&!confirmClose(status))return;
  const keep=Object.fromEntries(Object.entries(x.extras||{}).filter(([k])=>!QX.some(q=>q[0]===k)));
  const row={rate:c.rate,cost:c.cost,extras:{...keep,...c.ex},pickup:$("#lePick").value||null,note:$("#leNote").value.trim().slice(0,600)||null,status,margin_pct:c.rate?Math.round(c.mg/c.rate*1000)/10:null,updated_at:new Date().toISOString()};
  const b=$("#leSave");b.disabled=true;const {data,error}=await sb.from("desk_loads").update(row).eq("id",x.id).select().single();b.disabled=false;
  if(error){$("#leErr").textContent="Couldn't save. "+(closedLoad(x)?"Closed loads can only be changed by operations.":"Try again.");return}
  const was=x.status;Object.assign(x,mapLoad(data||{...x,...row}));stampBooked(x);if(isRev(x)&&!isRev({status:was}))autoStage(x.lead,"booked");
  $("#leDlg").close();toast(`Saved ${x.quote_no||"load"}: ${money(x.rate)} rate, ${x.cost?money(margin(x))+" margin":"no carrier cost"}`);if(cur&&$("#dlg").open)crmLead(cur,1);render()});
// reps can't reopen a delivered, lost or cancelled load, so say so before they close one
let pickKey="",pickAt=0;function pickAgain(k){const ok=pickKey===k&&Date.now()-pickAt<10000;pickKey=ok?"":k;pickAt=Date.now();return ok}
let leConfirm=0;function confirmClose(st){if(Date.now()-leConfirm<8000)return true;leConfirm=Date.now();$("#leErr").textContent=`After you mark it ${LSTAT[st][0].toLowerCase()}, only operations can change this load. Tap Save again to confirm.`;return false}
document.addEventListener("click",e=>{const b=e.target.closest("[data-ledit]");if(b)openLoadEdit(b.dataset.ledit)});

// ---------- tasks on the follow-ups page ----------
function taskView(){const who=isOps()?$("#fuRep").value:me.id;const today=dkey(Date.now());
  const T=tasks.filter(t=>!t.done&&(!who||t.owner===who)).sort((a,b)=>(a.due||"9")<(b.due||"9")?-1:1);const D=tasks.filter(t=>t.done&&!t.skipped&&(!who||t.owner===who)&&t.done_at&&Date.now()-Date.parse(t.done_at)<3*864e5);
  $("#tkList").innerHTML=T.concat(D).map(taskRow).join("")||'<div class="empty">No open tasks.</div>';
  $("#tkC").textContent=T.length;$("#gtOwner").innerHTML=team.people.filter(p=>!p.off).map(p=>`<option value="${esc(p.id)}" ${p.id===me.id?"selected":""}>${esc(p.id===me.id?"Me":p.n)}</option>`).join("");$("#gtOwner").style.display=isOps()?"":"none";
  return T.filter(t=>t.due&&t.due<today).length}
$("#gtAdd").addEventListener("click",async()=>{const t=$("#gtTitle").value.trim();if(!t){toast("Type the task");return}const owner=isOps()?$("#gtOwner").value:me.id;
  const {data,error}=await sb.from("desk_tasks").insert({owner,title:t.slice(0,200),due:$("#gtDue").value||null,created_by:me.id}).select().single();if(error){toast("Couldn't add the task");return}
  tasks.push(mapTask(data));$("#gtTitle").value="";$("#gtDue").value="";render();toast("Task added")});

// ---------- quotes and loads page ----------
function loadsView(){const who=isOps()?$("#lRep").value:me.id;const st=$("#lStat").value;const since=+$("#lPer").value?Date.now()-(+$("#lPer").value)*864e5:0;
  const L=loads.filter(x=>(!who||x.rep===who)&&evAt(x)>=since);const V=L.filter(x=>!st||x.status===st);
  const q=L.filter(x=>x.status==="quoted"),b=L.filter(isRev),lost=L.filter(x=>x.status==="lost");const rev=b.reduce((s,x)=>s+x.rate,0),MG=mgSum(b),mg=MG.m;const decided=b.length+lost.length;
  const K=[["Open quotes",money(q.reduce((s,x)=>s+x.rate,0)),q.length+" quote"+(q.length===1?"":"s")],["Loads booked",b.length,b.filter(x=>x.status==="delivered").length+" delivered"],["Revenue",money(rev),b.length?"avg "+money(rev/b.length)+" per load":"none yet",1],["Gross margin",money(mg),MG.b?Math.round(MG.p)+"% on "+b.filter(x=>x.cost).length+" costed loads":"add carrier costs"],["Quote win rate",decided?Math.round(b.length/decided*100)+"%":"–",decided?b.length+" won of "+decided+" decided":"no decisions yet"]];
  $("#lKpis").innerHTML=K.map(k=>`<div class="kpi${k[3]?" hot":""}"><span class="l">${k[0]}</span><span class="fig-n">${esc(k[1])}</span><span class="d">${esc(k[2])}</span></div>`).join("");
  $("#lTable").innerHTML=`<thead><tr><th>Quote</th><th>Company</th><th>Lane</th><th>Pickup</th><th>Rate</th><th>Carrier pay</th><th>Margin</th><th>Status and carrier</th>${isOps()?"<th>Rep</th>":""}<th>Added</th><th></th></tr></thead><tbody>`+(V.map(x=>`<tr><td>${esc(x.quote_no||"")}</td><td><button type="button" class="linkish" data-open="${esc(x.lead)}">${esc(byId[x.lead]?.n||"Company")}</button></td><td>${esc(x.origin||"")} → ${esc(x.dest||"")}${x.equip?`<br><small class="sub" style="margin:0">${esc(x.equip)}</small>`:""}</td><td>${x.pickup?fmtDay(x.pickup):""}</td><td>${money(x.rate)}</td><td>${x.cost?money(x.cost):""}</td><td>${mText(x)}</td><td><select data-lstat="${esc(x.id)}" aria-label="Status" ${canEditLoad(x)?"":"disabled"}>${Object.entries(LSTAT).map(([k,v])=>`<option value="${k}" ${k===x.status?"selected":""}>${v[0]}</option>`).join("")}</select>${crCell(x)}</td>${isOps()?`<td>${esc(repName(x.rep))}</td>`:""}<td>${ago(x.at)}</td><td>${canEditLoad(x)?`<button class="btn" type="button" data-ledit="${esc(x.id)}">Edit</button>`:""}</td></tr>`).join("")||`<tr><td colspan="11" style="text-align:center;color:var(--mute)">No quotes or loads yet. Make one on the Quotes page.</td></tr>`)+"</tbody>";
  const C={};for(const x of b){(C[x.lead]??=0);C[x.lead]+=x.rate}const top=Object.entries(C).sort((a,b)=>b[1]-a[1]).slice(0,8);
  $("#lTop").innerHTML=top.length?hbars(top.map(t=>[byId[t[0]]?.n||"Company",t[1],null]),money,"var(--hot)"):'<p class="sub">Book a load to see your top customers here.</p>';
}
["#lRep","#lStat","#lPer"].forEach(s=>$(s).addEventListener("change",loadsView));
["#pRep","#pMg","#pCold"].forEach(s=>$(s).addEventListener("change",pipeView));
function fillLRep(){fillOwners();const v=$("#lRep").value;$("#lRep").innerHTML='<option value="">Whole team</option>'+team.people.filter(p=>p.role==="rep").map(r=>`<option value="${esc(r.id)}">${esc(r.n)}</option>`).join("");$("#lRep").value=v}

// ---------- add a company, import, export ----------
const newLeadId=()=>"N"+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
let alOk="";
function addLeadLocal(id,d){const l={...d,id};LEADS.push(l);byId[id]=l}
$("#addLead").addEventListener("click",()=>{$("#alForm").reset();$("#alErr").textContent="";alOk="";$("#alDlg").showModal();setTimeout(()=>$("#alName").focus(),50)});
$("#alX").addEventListener("click",()=>$("#alDlg").close());
$("#alForm").addEventListener("submit",async e=>{e.preventDefault();const g=s=>$(s).value.trim();const n=g("#alName");if(!n){$("#alErr").textContent="Company name is required.";return}
  if(LEADS.some(l=>l.n.toLowerCase()===n.toLowerCase()&&l.c.toLowerCase()===g("#alCity").toLowerCase())){$("#alErr").textContent="That company is already on the list.";return}
  const d={n:n.slice(0,120),t:g("#alType").slice(0,80)||"Metals shipper",c:g("#alCity").slice(0,60),s:g("#alState").toUpperCase().slice(0,20),p:g("#alPhone").slice(0,30),e:g("#alEmail").slice(0,120),ct:g("#alCt").slice(0,80),ti:g("#alTi").slice(0,80),w:g("#alWeb").slice(0,120),src:"Added",by:me.id};
  const near=dupesOf(d);if(near.length&&alOk!==n){alOk=n;$("#alErr").textContent=`This looks like ${near[0].l.n}${near[0].l.c?" in "+near[0].l.c:""} (${near[0].why.join(", ").toLowerCase()}). Tap Add company again if it really is a different one.`;return}
  const id=newLeadId();const {error}=await sb.from("desk_leads").insert({id,data:d});if(error){$("#alErr").textContent="Couldn't add it. Try again.";return}
  addLeadLocal(id,d);if(xReady&&!isOps())await saveAcct(id,{owner:me.id});initLeadUI();$("#alDlg").close();toast(n+" added");render();openLead(id)});
function parseCSV(t){const rows=[];let r=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===","){r.push(f);f=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&t[i+1]==="\n")i++;r.push(f);rows.push(r);r=[];f=""}else f+=c}if(f||r.length){r.push(f);rows.push(r)}return rows.filter(x=>x.some(v=>v.trim()))}
const COLS={n:/^(company|company name|name|business|account)$/,c:/^(city|town)$/,s:/^(state|st|province)$/,p:/^(phone|phone number|telephone|tel|main phone)$/,e:/^(email|e-mail|email address)$/,ct:/^(contact|contact name|person|first and last name|full name)$/,ti:/^(title|job title|position|role)$/,t:/^(type|industry|category|segment)$/,w:/^(website|web|url|site|domain)$/,a:/^(address|street|street address)$/,no:/^(notes|note|comments)$/};
$("#impFile").addEventListener("change",async e=>{const file=e.target.files[0];e.target.value="";if(!file)return;if(file.size>3e6){toast("That file is too big. Keep it under 3 MB.");return}
  if(!/\.(csv|txt)$/i.test(file.name)){toast("Save the spreadsheet as CSV first (File, Save as, CSV), then import that.");return}
  const rows=parseCSV(await file.text());if(rows.length<2){toast("No rows found in that file");return}
  const head=rows[0].map(h=>h.trim().toLowerCase());const idx={};for(const [k,re] of Object.entries(COLS)){const i=head.findIndex(h=>re.test(h));if(i>=0)idx[k]=i}
  if(idx.n==null){toast('The file needs a "Company" column');return}
  const seen=new Set(LEADS.map(l=>(l.n+"|"+l.c).toLowerCase()));const add=[];
  for(const r of rows.slice(1)){const g=k=>idx[k]!=null?String(r[idx[k]]||"").trim():"";const n=g("n");if(!n)continue;const key=(n+"|"+g("c")).toLowerCase();if(seen.has(key))continue;seen.add(key);
    add.push({id:newLeadId()+add.length,data:{n:n.slice(0,120),t:g("t").slice(0,80)||"Metals shipper",c:g("c").slice(0,60),s:g("s").toUpperCase().slice(0,20),p:g("p").slice(0,30),e:g("e").slice(0,120),ct:g("ct").slice(0,80),ti:g("ti").slice(0,80),w:g("w").slice(0,120),a:g("a").slice(0,200),no:g("no").slice(0,600),src:"Imported",by:me.id}})}
  if(!add.length){toast("Nothing new to import. Every company is already on the list.");return}
  if(add.length>2000){toast("Import up to 2,000 companies at a time");return}
  const skipped=rows.length-1-add.length;toast(`Importing ${add.length} companies…`);
  let done=0,failed=false;for(let i=0;i<add.length;i+=200){const {error}=await sb.from("desk_leads").insert(add.slice(i,i+200));if(error){failed=true;break}add.slice(i,i+200).forEach(x=>addLeadLocal(x.id,x.data));done+=Math.min(200,add.length-i)}
  initLeadUI();render();toast(failed?`Imported ${done} of ${add.length} companies, then the import stopped. Import the same file again to add the rest; companies already added are skipped.`:`Imported ${add.length} companies${skipped>0?`, skipped ${skipped} already on the list or blank`:""}`);if(failed){clearTimeout(toastT);toastT=setTimeout(()=>$("#toast").classList.remove("on"),9000)}});
function csvDownload(name,rows){const c=v=>{let s=String(v??"");if(typeof v==="string"&&/^[=+\-@\t\r]/.test(s)&&!/^[+\-]?[\d\s().-]+$/.test(s))s="'"+s;return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};const blob=new Blob(["\ufeff"+rows.map(r=>r.map(c).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name+"-"+dkey(Date.now())+".csv";document.body.appendChild(a);allowCopy=true;a.click();allowCopy=false;setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast("Downloaded. It opens in Excel.")}
function exportLeads(){const last=lastByLead();csvDownload("companies",[["Company","Type","City","State","Phone","Email","Contact","Title","Website","Stage","Tag","Lane notes","Last outcome","Last touch","Other contacts","Booked revenue","List","Owner"]].concat(LEADS.map(l=>{const x=last[l.id];return [l.n,l.t,l.c,l.s,l.p,l.e,l.ct,l.ti,l.w,STAGE[stageOf(l.id,last)],TAGS[accts[l.id]?.tag]?.[0]||"",accts[l.id]?.lanes||"",x?OUT[x.out].l:"",x?new Date(x.at).toLocaleString("en-US"):"",contacts.filter(c=>c.lead===l.id).map(c=>[c.name,c.title,c.phone,c.email].filter(Boolean).join(" / ")).join("; "),loads.filter(y=>y.lead===l.id&&isRev(y)).reduce((s,y)=>s+y.rate,0)||"",l.src||"",ownerOf(l.id)?repName(ownerOf(l.id)):""]})))}
function exportLogs(){csvDownload("activity",[["Date","Rep","Company","Channel","Outcome","Note","Follow-up","Follow-up done","Deal value"]].concat(real.slice().sort((a,b)=>b.at-a.at).map(x=>[new Date(x.at).toLocaleString("en-US"),repName(x.rep),byId[x.lead]?.n||"",CH[x.ch],OUT[x.out].l,x.note,x.fu,x.done?"Yes":"",x.val||""])))}
function exportLoads(){csvDownload("quotes-and-loads",[["Added","Company","Origin","Destination","Equipment","Commodity","Pickup","Rate","Carrier cost","Margin","Status","Rep","Note"]].concat(loads.map(x=>[new Date(x.at).toLocaleDateString("en-US"),byId[x.lead]?.n||"",x.origin,x.dest,x.equip,x.commodity,x.pickup,x.rate,x.cost,margin(x),LSTAT[x.status][0],repName(x.rep),x.note])))}
function exportTasks(){csvDownload("tasks",[["Task","Company","Owner","Due","Done"]].concat(tasks.map(t=>[t.title,byId[t.lead]?.n||"",repName(t.owner),t.due,t.skipped?"Skipped":t.done?"Yes":""])))}
document.addEventListener("click",e=>{const x=e.target.closest("[data-export]");if(!x||!isOps())return;({leads:exportLeads,logs:exportLogs,loads:exportLoads,tasks:exportTasks})[x.dataset.export]?.()});

// ---------- daily report ----------
const pl=(n,w,ws)=>n+" "+(n===1?w:(ws||w+"s"));
function reportText(day){const D=real.filter(x=>dkey(x.at)===day),LD=loads.filter(x=>dkey(evAt(x))===day),today=dkey(Date.now());const R=team.people.filter(p=>p.role==="rep"&&!p.off);
  const lines=[`Daily sales report, ${fmtDay(day)}`,`${team.settings.company||"Sales Desk"}`,"",`Team: ${pl(D.length,"touch","touches")}, ${pl(D.filter(x=>OUT[x.out].g!=="none").length,"conversation")}, ${pl(D.filter(x=>x.out==="meet").length,"meeting")}, ${pl(D.filter(x=>x.out==="quote").length+LD.filter(x=>x.status==="quoted").length,"quote")}, ${pl(LD.filter(isRev).length,"load")} booked (${money(LD.filter(isRev).reduce((s,x)=>s+x.rate,0))}).`,""];
  for(const p of R){const X=D.filter(x=>x.rep===p.id),Y=LD.filter(x=>x.rep===p.id);const od=openFu(real).filter(x=>x.rep===p.id&&x.fu<today).length,ot=tasks.filter(t=>t.owner===p.id&&!t.done&&t.due&&t.due<today).length;
    lines.push(`${p.n}: ${X.length} of ${p.target||team.settings.target} touches (${pl(X.filter(x=>x.ch==="call").length,"call")}, ${pl(X.filter(x=>x.ch==="email").length,"email")}, ${pl(X.filter(x=>x.ch==="text").length,"text")}), ${pl(X.filter(x=>OUT[x.out].g!=="none").length,"conversation")}, ${pl(X.filter(x=>x.out==="meet").length,"meeting")}, ${pl(Y.filter(isRev).length,"load")} booked. Overdue: ${pl(od,"follow-up")}, ${pl(ot,"task")}. Last seen ${ago(presence[p.id])}.`)}
  const wins=LD.filter(isRev);if(wins.length){lines.push("","Loads booked:");wins.forEach(x=>lines.push(`- ${byId[x.lead]?.n||"Company"}: ${x.origin} to ${x.dest}, ${money(x.rate)}${x.cost?" ("+money(margin(x))+" margin)":""}, ${repName(x.rep)}`))}
  const mt=D.filter(x=>x.out==="meet");if(mt.length){lines.push("","Meetings set:");mt.forEach(x=>lines.push(`- ${byId[x.lead]?.n||"Company"} (${repName(x.rep)})${x.fu?", "+fmtDay(x.fu):""}`))}
  const st={};for(const l of LEADS){const s=stageOf(l.id);st[s]=(st[s]||0)+1}lines.push("","Pipeline: "+STAGES.filter(s=>s[0]!=="new").map(s=>`${s[1]} ${st[s[0]]||0}`).join(", ")+".");
  const al=teamAlerts().filter(a=>a.sev==="high"&&!/^(Maya|Luis|Dana|Theo)/.test(a.t));if(al.length){lines.push("","Needs attention:");al.forEach(a=>lines.push("- "+a.t))}
  return lines.join("\n")}
function reportView(){const day=$("#rDay").value==="y"?lastWorkday():dkey(Date.now());$("#rText").value=reportText(day)}
$("#rDay").addEventListener("change",reportView);
$("#rMail").addEventListener("click",()=>{const day=$("#rDay").value==="y"?lastWorkday():dkey(Date.now());const a=document.createElement("a");a.href=`mailto:${encodeURIComponent($("#rTo").value.trim())}?subject=${encodeURIComponent("Daily sales report, "+fmtDay(day))}&body=${encodeURIComponent($("#rText").value)}`;a.click()});
$("#rTo").addEventListener("change",()=>{team.settings.reportTo=$("#rTo").value.trim().slice(0,200);saveSettings()});
$("#rCopy").addEventListener("click",async()=>{try{allowCopy=true;await navigator.clipboard.writeText($("#rText").value);toast("Report copied")}catch(e){toast("Select the text and copy it")}finally{allowCopy=false}});

// ---------- pipeline on the dashboard ----------
function dashCrm(){const since=period?Date.now()-period*864e5:0;const L=(isOps()?allLoads():loads.filter(x=>x.rep===me?.id)).filter(x=>evAt(x)>=since);
  const T={};for(const x of L)if(isRev(x)&&x.origin&&x.dest)(T[x.origin+" → "+x.dest]??=[]).push(x);
  const top=Object.entries(T).map(([k,X])=>[k,X.reduce((s,x)=>s+x.rate,0),X.length+(X.length===1?" load":" loads")]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  $("#dLanesTop").innerHTML=top.length?hbars(top,money,"var(--steel)"):'<p class="sub">Book a load to see your best lanes here.</p>';
  const W={};for(const x of L)if(x.status==="lost"){const k=x.extras?.lost_reason||"No reason given";W[k]=(W[k]||0)+1}const lost=Object.entries(W).sort((a,b)=>b[1]-a[1]);
  $("#dLost").innerHTML=lost.length?hbars(lost.map(([k,n])=>[k,n,null]),n=>n,"var(--gry)"):'<p class="sub">No lost quotes in this period.</p>'}
document.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const r=e.target.closest?.(".addrow");if(!r||e.target.tagName==="TEXTAREA")return;e.preventDefault();r.querySelector("button")?.click()});


// ---------- live gauges ----------
const G_DEF={connGoal:30,revGoal:50000,marginGoal:15,fuGoal:90,winGoal:40};
const gset=k=>+team.settings[k]||G_DEF[k];
function gauge(o){// o: {v,max,label,val,sub,goal}
  const pct=Math.max(0,Math.min(1,o.max?o.v/o.max:0));const R=70,cx=90,cy=86,len=Math.PI*R;
  const ratio=o.goal?o.v/o.goal:pct;const col=ratio>=1?"var(--grn)":ratio>=.6?"var(--brass)":"var(--hot)";
  const a=Math.PI*(1-pct),nx=cx+Math.cos(a)*(R-14),ny=cy-Math.sin(a)*(R-14);
  const gp=o.goal&&o.max?Math.min(1,o.goal/o.max):null;const ga=gp!=null?Math.PI*(1-gp):0;
  const ticks=[0,.25,.5,.75,1].map(t=>{const ta=Math.PI*(1-t);return `<line x1="${cx+Math.cos(ta)*(R+8)}" y1="${cy-Math.sin(ta)*(R+8)}" x2="${cx+Math.cos(ta)*(R+13)}" y2="${cy-Math.sin(ta)*(R+13)}" stroke="var(--line)" stroke-width="2"/>`}).join("");
  return `<div class="gauge"><svg viewBox="0 0 180 104" role="img" aria-label="${esc(o.label)}: ${esc(o.val)}">
    <path d="M${cx-R} ${cy} A${R} ${R} 0 0 1 ${cx+R} ${cy}" fill="none" stroke="var(--panel2)" stroke-width="14" stroke-linecap="round"/>
    <path class="garc" d="M${cx-R} ${cy} A${R} ${R} 0 0 1 ${cx+R} ${cy}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${len}" style="--to:${len*(1-pct)};filter:drop-shadow(0 0 6px ${col})"/>
    ${ticks}${gp!=null?`<line x1="${cx+Math.cos(ga)*(R-9)}" y1="${cy-Math.sin(ga)*(R-9)}" x2="${cx+Math.cos(ga)*(R+11)}" y2="${cy-Math.sin(ga)*(R+11)}" stroke="var(--ink)" stroke-width="2.5"><title>Goal</title></line>`:""}
    <g class="gneedle" style="--rot:${-90+pct*180}deg;transform-origin:${cx}px ${cy}px"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-R+16}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/></g><circle cx="${cx}" cy="${cy}" r="6" fill="var(--ink)"/>
  </svg><b class="gv" style="color:${col}">${esc(o.val)}</b><span class="gl">${esc(o.label)}</span><small>${esc(o.sub||"")}</small></div>`}

function pipeStrip(){const last=lastByLead();const C={},V={};for(const l of LEADS){const k=stageOf(l.id,last);C[k]=(C[k]||0)+1}
  let open=0,on=0;for(const x of allLoads())if(byId[x.lead]&&x.status==="quoted"){const k=stageOf(x.lead,last);V[k]=(V[k]||0)+x.rate;open+=x.rate;on++}
  $("#pSub").textContent=on?`${on} open quote${on===1?"":"s"} worth ${money(open)}`:"Companies by stage. No open quotes.";
  const mx=Math.max(1,...STAGES.filter(s=>s[0]!=="new").map(s=>C[s[0]]||0));
  return STAGES.map(([k,l])=>`<a href="#pipeline" class="pr"><span>${esc(l.replace(" customer",""))}</span><span class="track"><i style="width:${Math.min(100,(C[k]||0)/mx*100)}%;background:${k==="active"?"var(--grn)":k==="lost"||k==="new"?"var(--gry)":"var(--steel)"}"></i></span><b>${(C[k]||0).toLocaleString()}</b><em>${V[k]?DeskCharts.kfmt(V[k])+" out":""}</em></a>`).join("")}
// revenue booked so far this month, day by day, against an even pace to the goal and last month
function paceView(){const n=new Date(),y=n.getFullYear(),m=n.getMonth(),dim=new Date(y,m+1,0).getDate(),day=n.getDate();const L=(isOps()?allLoads():loads.filter(x=>x.rep===me.id)).filter(isRev);
  const run=(yy,mm,upTo)=>{const D=Array(new Date(yy,mm+1,0).getDate()).fill(0);for(const x of L){const d=new Date(evAt(x));if(d.getFullYear()===yy&&d.getMonth()===mm)D[d.getDate()-1]+=x.rate}let s=0;return D.map(v=>s+=v).slice(0,upTo)};
  const vals=run(y,m,day),lm=new Date(y,m-1,1),pv=run(lm.getFullYear(),lm.getMonth(),dim),hasPrev=pv[pv.length-1]>0,goal=revGoalOf(),now=vals[day-1],pace=goal*day/dim,lab=i=>shortDay(dkey(new Date(y,m,i+1)));
  $("#paceSub").textContent=now?`${money(now)} booked, ${money(Math.abs(now-pace))} ${now>=pace?"ahead of":"behind"} the pace for ${money(goal)}`:`Nothing booked yet this month. The goal is ${money(goal)}.`;
  DeskCharts.pace($("#paceFig"),{vals,prev:hasPrev?pv:[],n:dim,goal,label:lab,tip:i=>[lab(i),...(i<day?[money(vals[i])+"|booked"]:[]),money(goal*(i+1)/dim)+"|goal pace",...(hasPrev&&pv[i]!=null?[money(pv[i])+"|last month"]:[])]});
  $("#paceLg").innerHTML=`<span><i class="ln" style="border-color:var(--pri)"></i>This month</span>${hasPrev?'<span><i class="ln" style="border-color:var(--gry)"></i>Last month</span>':""}<span><i class="ds"></i>Goal pace</span>`}
const revGoalOf=()=>isOps()?gset("revGoal"):gset("revGoal")/Math.max(1,team.people.filter(p=>p.role==="rep"&&!p.off).length);
// compact goal tile: value colored against the goal, a thin bar with the goal marked
function tile(o){const none=o.val==="–";const ratio=o.goal?o.v/o.goal:1;const cls=none?"none":ratio>=1?"ok":ratio>=.6?"mid":"low";
  const pct=o.max?Math.min(100,o.v/o.max*100):0,gp=o.max&&o.goal?Math.min(100,o.goal/o.max*100):null;
  const col=cls==="ok"?"var(--grn)":cls==="mid"?"var(--brass)":cls==="low"?"var(--hot2)":"var(--gry)";
  const st=none?"":`<span class="tst ${cls}">${cls==="ok"?"✓ On goal":cls==="mid"?"● Close":"▼ Behind"}</span> · `;
  return `<div class="tile"><span class="tl">${esc(o.label)}</span><span class="tt"><span class="tv ${cls}">${esc(o.val)}</span>${o.trend?DeskCharts.spark(o.trend):""}</span><span class="tb" style="color:${col}"><i style="width:${none?0:pct}%"></i>${gp!=null?`<b style="left:calc(${gp}% - 1px)" title="Goal"></b>`:""}</span><small>${o.rest?"":st}${esc(o.sub||"")}</small></div>`}
// one row per rep: today vs goal, yesterday, overdue, last seen, and short flags from the alerts
function teamRows(R,today){const lw=lastWorkday();
  const rows=R.map(p=>{const n=all().filter(x=>x.rep===p.id&&dkey(x.at)===today).length,t=+p.target||+team.settings.target||20;const y=all().filter(x=>x.rep===p.id&&dkey(x.at)===lw).length;
    const od=openFu(all()).filter(x=>x.rep===p.id&&x.fu<today).length;const A=alertsFor(p).filter(a=>!/ touches on /.test(a.t)&&!/overdue follow-up/.test(a.t));
    const fl=A.map(a=>{let t=a.t.replace(p.n+" ","").replace(/^has never opened the app$/,"Never signed in").replace(/^hasn't opened the app in (\d+) days?$/,(m,d)=>"Away "+d+(d==="1"?" day":" days")).replace(/^has (\d+) logs? missing details$/,"$1 incomplete logs").replace(/^has logged nothing today$/,"Nothing logged today").replace(/^opened (\d+) lead records today$/,"Opened $1 records today").replace(/^hasn't set up their sign-in yet$/,"No sign-in yet").replace(/^has /,"");return `<span class="flag ${a.sev}" title="${esc(a.d)}">${esc(t.charAt(0).toUpperCase()+t.slice(1))}</span>`}).join("");
    const pc=Math.min(100,n/t*100),col=n>=t?"var(--grn)":pc>=60?"var(--brass)":"var(--hot)";const hi=A.filter(a=>a.sev==="high").length;
    return {hi,n,html:`<tr><td class="nm">${esc(p.n)}<div class="show-s">${fl}</div></td><td><div class="tbar"><span><i style="width:${pc}%;background:${col}"></i></span><b>${n} / ${t}</b></div></td><td class="n hide-s">${y} / ${t}</td><td class="n">${od?`<a href="#followups" style="color:${od>=5?"var(--hot2)":"var(--brass)"};font-weight:600">${od}</a>`:"0"}</td><td class="n hide-s">${seen(p.id)?ago(seen(p.id)):"never"}</td><td class="hide-s">${fl||(od?"":'<span class="flag ok">On track</span>')}</td></tr>`}});
  rows.sort((a,b)=>b.hi-a.hi||a.n-b.n);
  return rows.length?`<thead><tr><th>Rep</th><th>Touches today</th><th class="hide-s">${esc(fmtDay(lw))}</th><th>Overdue</th><th class="hide-s">Last seen</th><th class="hide-s">Needs attention</th></tr></thead><tbody>${rows.map(r=>r.html).join("")}</tbody>`:'<tbody><tr><td class="sub">Add reps on the Team page.</td></tr></tbody>'}
let gUpdated=Date.now();
function gaugeView(){const ops=isOps();const today=dkey(Date.now());const mine=x=>ops||x.rep===me.id;
  const T=all().filter(x=>dkey(x.at)===today&&mine(x));const R=reps().filter(p=>!p.off);const target=ops?R.reduce((s,p)=>s+(+p.target||+team.settings.target||20),0):(+me.target||+team.settings.target||20);
  const W7=all().filter(x=>x.at>Date.now()-7*864e5&&mine(x));const conn=W7.length?W7.filter(x=>OUT[x.out].g!=="none").length/W7.length*100:0;
  const F=all().filter(x=>x.fu&&x.fu>=addDays(-14)&&x.fu<=today&&mine(x));const onT=F.filter(x=>x.done&&x.doneAt&&dkey(x.doneAt)<=x.fu).length;const fuP=F.length?onT/F.length*100:0;
  const mStart=(()=>{const d=new Date();d.setDate(1);d.setHours(0,0,0,0);return d.getTime()})();
  const L=(ops?allLoads():loads.filter(x=>x.rep===me.id));const LM=L.filter(x=>evAt(x)>=mStart&&isRev(x));const rev=LM.reduce((s,x)=>s+x.rate,0);
  const {m:mg,b:mgBase,p:mgP}=mgSum(LM);
  const L30=L.filter(x=>evAt(x)>Date.now()-30*864e5);const won=L30.filter(isRev).length,lost=L30.filter(x=>x.status==="lost").length;const winP=won+lost?won/(won+lost)*100:0;
  const revGoal=revGoalOf();
  const day=new Date().getDate(),dim=new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate();
  // 10-workday trend lines for the two activity tiles; weekends carry no goal
  const wk=[];for(let i=0;wk.length<10;i++){const d=new Date(Date.now()-i*864e5);if(d.getDay()%6)wk.unshift(dkey(d))}const by={};for(const x of all()){if(!mine(x))continue;const b=by[dkey(x.at)]??=[0,0];b[0]++;if(OUT[x.out].g!=="none")b[1]++}
  const rest=new Date().getDay()%6===0;
  const G=[
    {v:T.length,max:Math.max(target,T.length),goal:rest?0:target,rest,label:"Touches today",val:rest?String(T.length):T.length+" / "+target,trend:wk.map(k=>by[k]?.[0]||0),sub:rest?"Weekend, no goal today":ops?`${R.length} rep${R.length===1?"":"s"}`:"your daily goal"},
    {v:conn,max:100,goal:gset("connGoal"),label:"Connect rate",val:W7.length?Math.round(conn)+"%":"–",trend:wk.map(k=>by[k]?by[k][1]/by[k][0]:0),sub:`goal ${gset("connGoal")}%, last 7 days`},
    {v:fuP,max:100,goal:gset("fuGoal"),label:"Follow-ups on time",val:F.length?Math.round(fuP)+"%":"–",sub:F.length?`${onT} of ${F.length} in 14 days`:"none due yet"},
    {v:winP,max:100,goal:gset("winGoal"),label:"Quote win rate",val:won+lost?Math.round(winP)+"%":"–",sub:won+lost?`${won} won, ${lost} lost in 30 days`:"no decided quotes yet"},
    {v:rev,max:Math.max(revGoal,rev),goal:revGoal*day/dim,label:"Revenue this month",val:money(rev),sub:`goal ${money(revGoal)}`},
    {v:mgP,max:Math.max(30,mgP),goal:gset("marginGoal"),label:"Margin this month",val:mgBase?Math.round(mgP)+"%":"–",sub:mgBase?`${money(mg)}, goal ${gset("marginGoal")}%`:`goal ${gset("marginGoal")}%`}];
  $("#gauges").innerHTML=G.map(tile).join("");
  paceView();
  if(ops){$("#teamToday").innerHTML=teamRows(R,today);$("#pStrip").innerHTML=pipeStrip()}
  $("#gTitle").textContent=ops?"Live operations":"My day";gUpdated=Date.now();$("#gStamp").textContent="Updated just now · refreshes every 30 seconds";
}
setInterval(()=>{const s=$("#gStamp");if(s&&me)s.textContent="Updated "+ago(gUpdated)+" · refreshes every 30 seconds"},15000);
$("#saveGoals").addEventListener("click",()=>{const c=(id,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(+$(id).value||0)));team.settings={...team.settings,connGoal:c("#gConn",1,100),fuGoal:c("#gFu",1,100),winGoal:c("#gWin",1,100),marginGoal:c("#gMargin",1,100),revGoal:c("#gRev",100,100000000)};saveSettings().then(ok=>ok&&toast("Goals saved"))});
function goalsFill(){$("#gConn").value=gset("connGoal");$("#gFu").value=gset("fuGoal");$("#gWin").value=gset("winGoal");$("#gMargin").value=gset("marginGoal");$("#gRev").value=gset("revGoal")}


// ---------- quotes: read a shipper email, check the load, price it, send it ----------
const QEQUIP=["48' Flatbed","53' Flatbed","Step deck","Conestoga","RGN / double drop","Dry van"];
const QX=[["tarp","Tarps"],["chains","Coil racks / chains"],["permit","Permits"],["pilot","Pilot car / escort"]];
const qv=id=>$("#"+id).value.trim();const qn=id=>Math.max(0,+$("#"+id).value||0);
let qLead="",qAddr="",qSaved=null;
function qTerms(){return team.settings.quote||{}}
// --- read the email with plain rules ---
function readEmail(t){const R={},s=t.replace(/\r/g,""),lo=s.toLowerCase();
  const num=x=>+String(x).replace(/,/g,"");
  let m;
  if((m=s.match(/(\d{1,3}(?:,\d{3})+|\d{4,6})\s*(?:lbs?\b|pounds|#)/i)))R.weight=num(m[1]);
  else if((m=s.match(/(\d{1,3}(?:\.\d)?)\s*k\s*(?:lbs?\b|pounds)/i)))R.weight=Math.round(num(m[1])*1000);
  else if((m=s.match(/(\d{1,2}(?:\.\d+)?)\s*(?:tons?)\b/i)))R.weight=Math.round(num(m[1])*2000);
  if((m=s.match(/length\s*[:\-]?\s*(\d{1,3}(?:\.\d)?)\s*(?:ft|feet|foot|'|’)?/i))||(m=s.match(/(\d{2,3}(?:\.\d)?)\s*(?:ft|feet|foot|'|’)\s*(?:long|length)/i))||(m=s.match(/(\d{2,3})\s*(?:ft|feet|')\b/i)))R.length=num(m[1]);
  if((m=s.match(/width\s*[:\-]?\s*(\d{1,2}(?:\.\d+)?)\s*(?:ft|feet|foot|'|’)?/i))||(m=s.match(/(\d{1,2}(?:\.\d+)?)\s*(?:ft|feet|foot|'|’)\s*wide/i)))R.width=num(m[1]);
  const place="([A-Z][A-Za-z.' -]{1,30},?\\s*[A-Z]{2}(?:\\s+\\d{5})?)";
  const lab=(names)=>{const re=new RegExp("(?:^|\\n)\\s*[-•*]?\\s*(?:"+names+")\\s*[:\\-]\\s*([^\\n|]+)","i");const x=s.match(re);return x?x[1].trim().replace(/\s+$/,""):""};
  R.origin=lab("origin|pickup|pick up|pick-up|ship from|shipper location|loading at|from location");
  R.dest=lab("destination|dest|deliver to|delivery|consignee|ship to|drop");
  if(!R.origin||!R.dest){const x=s.match(new RegExp(place+"\\s+(?:to|->|→|-)\\s+"+place));if(x){R.origin=R.origin||x[1].trim();R.dest=R.dest||x[2].trim()}}
  R.commodity=lab("commodity|cargo|product|material|freight");
  if(!R.commodity){const K=[["hot-rolled coil","Hot-rolled steel coils"],["cold-rolled","Cold-rolled steel coils"],["coil","Steel coils"],["i-beam","Structural steel beams"],["beam","Structural steel beams"],["rebar","Rebar"],["plate","Steel plate"],["pipe","Pipe"],["tube","Tube"],["extrusion","Aluminum extrusions"],["sheet","Sheet metal"],["scrap","Scrap metal"],["angle","Steel angle"],["channel","Steel channel"],["bar","Steel bar"]];for(const [k,v] of K)if(lo.includes(k)){R.commodity=v;break}}
  if(/conestoga|rolling tarp|100% dry|must stay dry|keep dry/.test(lo))R.equip="Conestoga";else if(/\brgn\b|lowboy|double drop/.test(lo))R.equip="RGN / double drop";else if(/step ?deck|stepdeck/.test(lo))R.equip="Step deck";else if(/\bdry van\b|\bvan\b/.test(lo)&&!/flatbed/.test(lo))R.equip="Dry van";else if(/53\s*(?:'|ft|foot)\s*flat/.test(lo)||(R.length>48&&R.length<=53))R.equip="53' Flatbed";else R.equip="48' Flatbed";
  R.x={tarp:/tarp/.test(lo)&&!/no tarps?|tarps? not|without tarp/.test(lo)&&R.equip!=="Conestoga",chains:/coil rack|chains|coil/.test(lo),permit:/permit|overweight|over weight|overlength|over length|oversize|over-dimensional|\bod\b/.test(lo),pilot:/pilot car|escort/.test(lo)};
  if((m=s.match(/(\d{2,4})\s*(?:mi|miles)\b/i)))R.miles=num(m[1]);
  const fu=parseSpeech(s.replace(/^from:.*$/gim,"")).fu;if(fu)R.pickup=fu;
  if((m=s.match(/^from:\s*"?([^<"\n]+?)"?\s*<([^>]+)>/im))){R.contact=m[1].trim();R.email=m[2].trim()}
  const dom=(R.email||"").split("@")[1]?.toLowerCase();
  let lead=dom&&!/gmail|yahoo|outlook|hotmail|aol|icloud/.test(dom)?LEADS.find(l=>(l.e||"").toLowerCase().endsWith("@"+dom)||(l.w||"").toLowerCase().replace(/^https?:\/\//,"").replace(/^www\./,"").startsWith(dom.replace(/^www\./,""))):null;
  if(!lead)lead=LEADS.filter(l=>l.n.length>4).find(l=>lo.includes(l.n.toLowerCase().replace(/,? (inc|llc|co|corp|company|ltd)\.?$/,"")));
  if(lead)R.lead=lead.id;
  return R}
function legal(){const w=qn("qWeight"),L=qn("qLength"),W=+$("#qWidth").value||0;const F=[];
  if(w>48000)F.push(`Overweight: ${w.toLocaleString()} lbs is over the usual 48,000 lb flatbed limit`);
  if(L>53)F.push(`Overlength: ${L} ft is longer than 53 ft`);
  if(W>8.5)F.push(`Overwidth: ${W} ft is wider than 8.5 ft`);
  $("#qLegal").className="legal "+(F.length?"bad":"ok");$("#qLegal").innerHTML=F.length?`<b>Permits likely needed</b>${F.map(f=>`<span>${esc(f)}</span>`).join("")}`:(w||L||W?"<b>Legal load</b><span>Within standard weight and size limits</span>":"<b>Load size</b><span>Add weight and size to check permits</span>");
  return F}
// --- pricing ---
function qCalc(){const miles=qn("qMiles"),rpm=qn("qRpm"),line=miles*rpm;const ex={};let exT=0;for(const [k] of QX){const on=$("#qx_"+k).checked;const v=on?qn("qxv_"+k):0;ex[k]=on?v:null;exT+=v}
  const cost=Math.round(line+exT);const mp=Math.min(60,Math.max(0,+$("#qMargin").value||0));const sell=mp<100?Math.round(cost/(1-mp/100)/5)*5:cost;const mg=sell-cost;const mpReal=sell?mg/sell*100:0;
  return {miles,rpm,line:Math.round(line),ex,exT,cost,mp,mpReal,sell,mg,goal:gset("marginGoal")}}
function qRender(){const c=qCalc();legal();
  $("#qLine").textContent=money(c.line);$("#qMarginV").textContent=c.mp+"%";$("#qRpmV").textContent="$"+c.rpm.toFixed(2);
  for(const [k] of QX){const on=$("#qx_"+k).checked;$("#qxv_"+k).disabled=!on;$("#qxr_"+k).classList.toggle("need",on&&!qn("qxv_"+k))}
  const ok=c.mpReal>=c.goal;if($("#qAsk"))$("#qAsk").hidden=ok||!c.cost;
  $("#qOut").innerHTML=`<div><span>Carrier cost</span><b>${money(c.cost)}</b><small>${c.miles?"$"+(c.cost/c.miles).toFixed(2)+"/mi":""}</small></div><div class="${ok?"ok":"low"}"><span>Your margin</span><b>${money(c.mg)}</b><small>${c.mpReal.toFixed(1)}% after rounding · goal ${c.goal}%</small></div><div class="sell"><span>Shipper all-in</span><b>${money(c.sell)}</b><small>${c.miles?"$"+(c.sell/c.miles).toFixed(2)+"/mi":""}</small></div>`;
  $("#qMap").href=qv("qFrom")&&qv("qTo")?"https://www.google.com/maps/dir/"+encodeURIComponent(qv("qFrom"))+"/"+encodeURIComponent(qv("qTo")):"https://www.google.com/maps";
  const l=byId[qLead];$("#qWho").innerHTML=l?`<b>${esc(l.n)}</b> · ${esc(l.c)}, ${esc(l.s)} <button type="button" class="linkish" data-open="${esc(l.id)}">open</button>${othersLead(l.id)?`<br><span class="ownw">${esc(repName(ownerOf(l.id)))} owns this company. Check with them before you quote.</span>`:""}`:'<span class="sub" style="margin:0">Pick the company</span>';rcView(c)}
function qFill(R){qAddr=R.email||"";if(R.lead)qSetLead(R.lead);if(R.contact)$("#qContact").value=R.contact;if(R.origin)$("#qFrom").value=R.origin;if(R.dest)$("#qTo").value=R.dest;if(R.miles)$("#qMiles").value=R.miles;if(R.commodity)$("#qCom").value=R.commodity;if(R.equip){$("#qEquip").value=R.equip}
  if(R.weight)$("#qWeight").value=R.weight;if(R.length)$("#qLength").value=R.length;if(R.width)$("#qWidth").value=R.width;if(R.pickup)$("#qPick").value=R.pickup;
  if(R.x)for(const [k] of QX)$("#qx_"+k).checked=!!R.x[k];if(R.weight>48000||R.length>53||R.width>8.5)$("#qx_permit").checked=true;qRender();
  const got=[R.lead&&"company",R.origin&&"origin",R.dest&&"destination",R.commodity&&"commodity",R.weight&&"weight",R.length&&"length",R.pickup&&"pickup date"].filter(Boolean);
  const miss=[!R.origin&&"origin",!R.dest&&"destination",!R.weight&&"weight",!R.miles&&"miles"].filter(Boolean);
  $("#qStat").textContent=got.length?`Filled in ${got.join(", ")}.${miss.length?" Still need: "+miss.join(", ")+".":""} Check everything before sending.`:"Couldn't find load details in that text. Fill them in below."}
function qSetLead(id){qLead=id||"";$("#qCo").value=byId[id]?.n||"";const l=byId[id];if(l&&!$("#qContact").value&&l.ct)$("#qContact").value=l.ct;qRender()}
function qClear(){["qEmail","qContact","qFrom","qTo","qMiles","qCom","qWeight","qLength","qWidth","qPick","qNote","qCo"].forEach(i=>$("#"+i).value="");qLead="";$("#qEquip").value=QEQUIP[0];$("#qRpm").value=2.85;$("#qMargin").value=gset("marginGoal");for(const [k] of QX){$("#qx_"+k).checked=false;$("#qxv_"+k).value=""}$("#qStat").textContent="";qAddr="";qSaved=null;qRender()}
function quoteView(){if(!$("#qCoList").dataset.n||+$("#qCoList").dataset.n!==LEADS.length){$("#qCoList").innerHTML=LEADS.map(l=>`<option value="${esc(l.n)}">${esc(l.c)}, ${esc(l.s)}</option>`).join("");$("#qCoList").dataset.n=LEADS.length}
  if(!$("#qMargin").dataset.set){$("#qMargin").value=gset("marginGoal");$("#qMargin").dataset.set=1}qRender();
  const Q=(isOps()?loads:loads.filter(x=>x.rep===me.id)).filter(x=>x.quote_no).slice(0,15);
  $("#qRecent").innerHTML=Q.length?`<div class="scroll"><table><thead><tr><th>Quote</th><th>Company</th><th>Lane</th><th>Shipper all-in</th><th>Margin</th><th>Status</th><th></th></tr></thead><tbody>${Q.map(x=>`<tr><td>${esc(x.quote_no)}</td><td><button type="button" class="linkish" data-open="${esc(x.lead)}">${esc(byId[x.lead]?.n||"")}</button></td><td>${esc(x.origin||"")} → ${esc(x.dest||"")}</td><td>${money(x.rate)}</td><td>${mText(x)}</td><td><span class="chip" style="color:${LSTAT[x.status][1]}">${LSTAT[x.status][0]}</span></td><td><button class="btn" type="button" data-qcopy="${esc(x.id)}">Quote again</button></td></tr>`).join("")}</tbody></table></div>`:'<p class="sub">Saved quotes show here. "Quote again" reloads a lane for a repeat shipment.</p>'}
$("#qCo").addEventListener("change",()=>{const v=qv("qCo").toLowerCase();const l=LEADS.find(x=>x.n.toLowerCase()===v);if(l)qSetLead(l.id);else{qLead="";qRender()}});
$("#qRead").addEventListener("click",()=>{const t=$("#qEmail").value;if(!t.trim()){$("#qStat").textContent="Paste the shipper's email first.";return}qFill(readEmail(t))});
$("#qClear").addEventListener("click",qClear);
$("#qEquip").addEventListener("change",qRender);
document.addEventListener("input",e=>{if(e.target.closest("#v-quotes .qcol"))qRender()});
document.addEventListener("change",e=>{if(e.target.closest("#v-quotes .qcol"))qRender()});
function qData(){const c=qCalc();return {...c,lead:qLead,contact:qv("qContact"),origin:qv("qFrom"),dest:qv("qTo"),commodity:qv("qCom"),equip:$("#qEquip").value,weight:qn("qWeight"),length:+$("#qLength").value||0,width:+$("#qWidth").value||0,pickup:$("#qPick").value,note:qv("qNote")}}
function qCheck(d){const miss=[!d.lead&&"company",!d.origin&&"origin",!d.dest&&"destination",!d.miles&&"miles",!d.rpm&&"carrier rate per mile"].filter(Boolean);if(miss.length){toast("Add: "+miss.join(", "));return false}
  const open=QX.filter(([k])=>$("#qx_"+k).checked&&!qn("qxv_"+k)).map(x=>x[1].toLowerCase());if(open.length){toast("Enter a cost for "+open.join(" and ")+", or untick it");return false}return true}

$("#qSave").addEventListener("click",async()=>{const d=qData();if(!qCheck(d))return;const b=$("#qSave");b.disabled=true;
  const row={lead:d.lead,rep:me.id,status:"quoted",origin:d.origin.slice(0,80),dest:d.dest.slice(0,80),equip:d.equip,commodity:d.commodity.slice(0,80)||null,pickup:d.pickup||null,rate:d.sell,cost:d.cost,note:d.note.slice(0,600)||null,contact:d.contact.slice(0,80)||null,miles:Math.round(d.miles),weight:Math.round(d.weight)||null,length_ft:d.length||null,width_ft:d.width||null,rpm:d.rpm,margin_pct:d.sell?Math.round(d.mpReal*10)/10:null,extras:d.ex};
  const {data,error}=await sb.from("desk_loads").insert(row).select().single();b.disabled=false;if(error){toast("Couldn't save the quote. Try again.");return}
  loads.unshift(mapLoad(data));qSaved=data;autoStage(d.lead,"quoted");toast(`Saved quote ${data.quote_no}`);quoteView()});
function qTermsList(){const t=qTerms();const L=[`Rate valid for ${+t.valid||24} hours and subject to truck availability at booking.`];
  if(t.detFree&&t.detRate)L.push(`Detention: ${t.detFree} hours free at shipper and receiver, then ${money(t.detRate)} per hour.`);
  if(t.tonu)L.push(`Truck ordered not used (canceled after dispatch): ${money(t.tonu)}.`);if(t.layover)L.push(`Layover: ${money(t.layover)} per day.`);
  if(t.cargo)L.push(`Cargo insurance: ${money(t.cargo)} per load. Higher coverage on request before loading.`);if(t.extra)L.push(String(t.extra));return L}
const qNo=()=>qSaved&&qSaved.lead===qLead?qSaved.quote_no:"Draft";
$("#qPrint").addEventListener("click",()=>{const d=qData();if(!qCheck(d))return;const t=qTerms(),l=byId[d.lead]||{},co=team.settings.company||"[Company name]";
  const lines=[["Linehaul, "+d.equip+", "+d.miles.toLocaleString()+" miles",d.sell-Object.values(d.ex).reduce((s,v)=>s+(v||0),0)]].concat(QX.filter(([k])=>d.ex[k]!=null).map(([k,n])=>[n,d.ex[k]]));
  const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print the quote");return}w.opener=null;
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Quote ${esc(qNo())} - ${esc(l.n||"")}</title><style>body{font:14px/1.5 Inter,Arial,sans-serif;color:#0f1b2d;margin:40px;max-width:760px}h1{font-size:26px;margin:0}header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #2457f5;padding-bottom:14px;margin-bottom:20px}.k{color:#5d6b7e;font-size:12px;text-transform:uppercase;letter-spacing:.06em}table{width:100%;border-collapse:collapse;margin:14px 0}td,th{padding:9px 6px;border-bottom:1px solid #e1e7f0;text-align:left}td:last-child,th:last-child{text-align:right}.tot td{font-weight:700;font-size:17px;border-bottom:0;border-top:2px solid #0f1b2d}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px 30px}ul{padding-left:18px;color:#36455a;font-size:12.5px}@media print{body{margin:18mm}}</style></head><body>
  <header><div><h1>${esc(co)}</h1><div>${t.mc?"MC# "+esc(t.mc)+" · ":""}${esc(me.n)}${me.phone?" · "+esc(me.phone):""}${t.email?" · "+esc(t.email):""}</div></div><div style="text-align:right"><div class="k">Freight quote</div><b style="font-size:18px">${esc(qNo())}</b><div>${new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}</div></div></header>
  <div class="grid"><div><div class="k">Prepared for</div><b>${esc(l.n||"")}</b><br>${esc(d.contact||"")}</div><div><div class="k">Pickup</div>${d.pickup?esc(fmtDay(d.pickup)):"To be scheduled"}</div>
  <div><div class="k">Origin</div>${esc(d.origin)}</div><div><div class="k">Destination</div>${esc(d.dest)}</div>
  <div><div class="k">Commodity</div>${esc(d.commodity||"")}</div><div><div class="k">Equipment and size</div>${esc(d.equip)}${d.weight?" · "+d.weight.toLocaleString()+" lbs":""}${d.length?" · "+d.length+" ft":""}${d.width?" x "+d.width+" ft":""}</div></div>
  <table><thead><tr><th>Charge</th><th>Amount (USD)</th></tr></thead><tbody>${lines.map(x=>`<tr><td>${esc(x[0])}</td><td>${money(x[1])}</td></tr>`).join("")}<tr class="tot"><td>Total all-in</td><td>${money(d.sell)}</td></tr></tbody></table>
  ${d.note?`<p><b>Notes:</b> ${esc(d.note)}</p>`:""}<div class="k">Terms</div><ul>${qTermsList().map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
  </body></html>`);w.document.close();w.focus();setTimeout(()=>{try{w.print()}catch(e){}},300)});
$("#qMail").addEventListener("click",()=>{const d=qData();if(!qCheck(d))return;const l=byId[d.lead]||{};const first=(d.contact||"").split(" ")[0]||"there";const co=team.settings.company||"[company name]";
  const body=`Hi ${first},\n\nThank you for the opportunity. Here is our all-in rate:\n\n${d.origin} to ${d.dest}\n${d.commodity?d.commodity+", ":""}${d.weight?d.weight.toLocaleString()+" lbs, ":""}${d.equip}${d.pickup?"\nPickup: "+fmtDay(d.pickup):""}\n\nAll-in rate: ${money(d.sell)}${QX.some(([k])=>d.ex[k]!=null)?" (includes "+QX.filter(([k])=>d.ex[k]!=null).map(x=>x[1].toLowerCase()).join(", ")+")":""}\n\n${qTermsList().join("\n")}\n\nReply to this email or call me to book, and I'll get a truck confirmed.\n\nBest regards,\n\n${me.n}\n${co}${qTerms().mc?"\nMC# "+qTerms().mc:""}${me.phone?"\n"+me.phone:""}`;
  const subj=`Quote ${qNo()}: ${d.origin} to ${d.dest}`;const nm=(d.contact||"").toLowerCase();const to=qAddr||(contacts.find(c=>c.lead===d.lead&&c.email&&nm&&c.name.toLowerCase()===nm)||{}).email||l.e||"";const a=document.createElement("a");a.href=`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;a.click()});
$("#qPost").addEventListener("click",async()=>{const d=qData();if(!d.origin||!d.dest){toast("Add origin and destination");return}
  const ex=QX.filter(([k])=>$("#qx_"+k).checked).map(x=>x[1]).join(", ");
  const txt=`${d.equip.toUpperCase()} | ${d.origin} to ${d.dest}${d.miles?" | "+d.miles.toLocaleString()+" mi":""}${d.weight?" | "+d.weight.toLocaleString()+" lbs":""}${d.length?" | "+d.length+" ft":""}${d.width?" x "+d.width+" ft":""}${d.commodity?" | "+d.commodity:""}${ex?" | "+ex:""}${d.pickup?" | Pickup "+fmtDay(d.pickup):""}${d.cost?" | Pay "+money(d.cost):""} | Call ${me.n}${me.phone?" "+me.phone:""}${qTerms().mc?" | MC# "+qTerms().mc:""}`;
  try{allowCopy=true;await navigator.clipboard.writeText(txt);toast("Load board post copied. It leaves out the shipper and your margin.")}catch(e){toast("Copy was blocked")}finally{allowCopy=false}});
document.addEventListener("click",e=>{const c=e.target.closest("[data-qcopy]");if(c){const x=loads.find(y=>y.id===c.dataset.qcopy);if(!x)return;qClear();qSetLead(x.lead);$("#qContact").value=x.contact||"";$("#qFrom").value=x.origin||"";$("#qTo").value=x.dest||"";$("#qMiles").value=x.miles||"";$("#qCom").value=x.commodity||"";$("#qEquip").value=QEQUIP.includes(x.equip)?x.equip:QEQUIP[0];$("#qWeight").value=x.weight||"";$("#qLength").value=x.length_ft||"";$("#qWidth").value=x.width_ft||"";if(x.rpm)$("#qRpm").value=x.rpm;if(x.margin_pct!=null)$("#qMargin").value=x.margin_pct;for(const [k] of QX){const v=x.extras?.[k];$("#qx_"+k).checked=v!=null;$("#qxv_"+k).value=v??""}qRender();scrollTo({top:0,behavior:"smooth"});toast("Lane loaded. Update the pickup date and price.");return}
  if(e.target.closest("#ldNew")){const id=cur?.id;$("#dlg").close();location.hash="#quotes";setTimeout(()=>{qClear();qSetLead(id)},60)}});
// company info: quote terms
function termsFill(){const t=qTerms();for(const k of ["mc","email","valid","detFree","detRate","tonu","layover","cargo","extra"]){const el=$("#qt_"+k);if(el&&document.activeElement!==el)el.value=t[k]??""}}
$("#saveTerms").addEventListener("click",()=>{const t={};for(const k of ["mc","email","extra"])t[k]=$("#qt_"+k).value.trim().slice(0,k==="extra"?300:80);for(const k of ["valid","detFree","detRate","tonu","layover","cargo"]){const v=+$("#qt_"+k).value;if(v>0)t[k]=Math.min(10000000,v)}team.settings={...team.settings,quote:t};saveSettings().then(ok=>ok&&toast("Quote terms saved"))});

// ---------- protection ----------
let allowCopy=false,views=0,viewsSaved=0;
function watermark(){const t=`${me.n} · ${new Date().toLocaleDateString("en-US")} · confidential`;const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="240"><text x="20" y="140" transform="rotate(-22 210 120)" font-family="Inter,sans-serif" font-size="15" fill="#888">${esc(t)}</text></svg>`;$("#wm").style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;document.body.classList.toggle("rep",!isOps())}
document.addEventListener("copy",e=>{if(allowCopy||isOps())return;const n=document.activeElement;if(n&&(n.tagName==="TEXTAREA"||n.tagName==="INPUT"))return;e.preventDefault();toast("Copying lead data is turned off. Use the message buttons instead.")});
document.addEventListener("contextmenu",e=>{if(!isOps()&&e.target.closest(".lead,.kv,.fu,#feed,#list"))e.preventDefault()});
function countView(){if(!me||isOps())return;views++;const k=dkey(Date.now());if(views-viewsSaved>=5)flushViews()}
function flushViews(){if(!me||views===viewsSaved)return;const d=views-viewsSaved;viewsSaved=views;sb.rpc("desk_touch",{add_views:d}).then(()=>{},()=>{})}
addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")flushViews()});

// boot
(async()=>{
  const {data:{session}}=await sb.auth.getSession();
  if(session)startSession();else loginForm("login");
  sb.auth.onAuthStateChange(ev=>{if(ev==="SIGNED_OUT"&&me){me=null;loginForm("login")}});
})();

// ----- TV screens (operations) -----
const tvUrl=()=>location.origin+location.pathname.replace(/[^/]*$/,"")+"tv/";
function tvWhen(t){if(!t)return "never connected";const m=Math.round((Date.now()-Date.parse(t))/60000);return m<3?"on now":m<60?"seen "+m+" min ago":m<1440?"seen "+Math.round(m/60)+" hr ago":"seen "+new Date(t).toLocaleDateString()}
async function tvLoad(){if(!isOps()||!$("#tvList"))return;document.querySelectorAll(".tvUrl").forEach(e=>e.textContent=tvUrl().replace(/^https?:\/\//,""));
  const {data,error}=await sb.rpc("desk_tv_list");if(error){$("#tvList").innerHTML='<p class="sub">Couldn\'t load TV screens.</p>';return}
  $("#tvList").innerHTML=data.length?data.map(t=>`<div class="tvrow"><span>📺 <b>${esc(t.name)}</b> <small>${tvWhen(t.last_seen)}</small></span><button type="button" class="btn" data-tvdel="${esc(t.id)}">Remove</button></div>`).join(""):'<p class="sub" style="margin:8px 0 0">No TV screens yet.</p>'}
$("#tvAdd").addEventListener("click",async()=>{const b=$("#tvAdd");b.disabled=true;const name=$("#tvName").value.trim()||"Office TV";
  const {data,error}=await sb.rpc("desk_tv_add",{p_name:name});b.disabled=false;if(error){toast("Couldn't add the screen.");return}
  $("#tvName").value="";const box=$("#tvCode");box.hidden=false;
  box.innerHTML=`<div><b>TV code for ${esc(name)}: <span class="tvc">${esc(data)}</span></b><br>On the TV, open <b>${esc(tvUrl().replace(/^https?:\/\//,""))}</b> and type this code. It's shown only once, so write it down now. Lost it? Remove the screen and add it again.</div>`;tvLoad()});
document.addEventListener("click",async e=>{const x=e.target.closest&&e.target.closest("[data-tvdel]");if(!x)return;if(!await ask("Remove this TV screen? It will stop showing the board.","Remove"))return;
  const {error}=await sb.rpc("desk_tv_remove",{p_id:x.dataset.tvdel});if(error){toast("Couldn't remove it.");return}$("#tvCode").hidden=true;toast("TV screen removed");tvLoad()});
new MutationObserver(()=>{if($("#v-team").classList.contains("on"))tvLoad()}).observe($("#v-team"),{attributes:true,attributeFilter:["class"]});
// ---------- carriers: scorecards for trucking companies and drivers ----------
let carriers=[],reviews=[],crReady=false,crSig="",crCur=null,crLoadId=null,lsLoadId=null;
const CRF=[["pu_on_time","Picked up on time",1],["del_on_time","Delivered on time",1],["calls_kept","Kept check calls",1],["fell_off","Fell off after booking",0],["rate_hike","Asked for more money after booking",0],["damage","Damage or claim",0]];
const CRB={g:["Good","var(--grn)"],y:["Watch","var(--brass)"],r:["Problem","var(--hot2)"],n:["New","var(--gry)"],x:["Do not use","var(--hot2)"]};
const LOST_WHY=["Our price was too high","They went with another broker","They used their own trucks","We couldn't find a truck","Shipper cancelled the load","Other"];
async function crLoad(){const [C,R]=await Promise.all([pageAll(()=>sb.from("desk_carriers").select("*").order("name")),pageAll(()=>sb.from("desk_carrier_reviews").select("*").order("at",{ascending:false}))]);
  if(crReady&&(C.error||R.error))return false;
  crReady=!C.error&&!R.error;const s=JSON.stringify([C.data,R.data]);if(s===crSig)return false;crSig=s;
  carriers=crReady?C.data||[]:[];reviews=crReady?(R.data||[]).map(r=>({...r,t:Date.parse(r.at)})):[];return true}
const crById=id=>carriers.find(c=>c.id===id);
// score: share of good marks across every answered question; badge also looks at the last 90 days
function crScore(R,dnu){const o={n:R.length,good:0,ans:0,k:{}};for(const [f,,pos] of CRF){const a=R.filter(r=>r[f]!==null&&r[f]!==undefined);const yes=a.filter(r=>r[f]).length;o.k[f]={yes,ans:a.length};o.ans+=a.length;o.good+=pos?yes:a.length-yes}
  o.score=o.ans?Math.round(o.good/o.ans*100):null;const R90=R.filter(r=>r.t>Date.now()-90*864e5);const bad=R90.filter(r=>r.fell_off||r.damage).length,hike=R90.filter(r=>r.rate_hike).length;
  o.b=dnu?"x":R.length<3||o.score===null?"n":o.score<75||bad>=2?"r":o.score<90||bad||hike?"y":"g";return o}
const crBadge=(o,big)=>`<span class="cbadge ${o.b==="x"?"dnu":o.b}${big?" big":""}"><i></i>${CRB[o.b][0]}${o.score!==null&&o.b!=="n"?` <b>${o.score}</b>`:""}</span>`;
const crOf=id=>{const c=crById(id);return crScore(reviews.filter(r=>r.carrier===id),c?.dnu)};
const pct=(k)=>k.ans?Math.round(k.yes/k.ans*100)+"%":"–";
function crView(){const q=($("#crQ").value||"").toLowerCase().trim(),f=$("#crF").value;
  if(!crReady){$("#crKpis").innerHTML="";$("#crTable").innerHTML='<tbody><tr><td class="sub" style="text-align:center">Carrier scorecards are being switched on. Check back shortly.</td></tr></tbody>';return}
  const rows=carriers.map(c=>({c,o:crOf(c.id),last:Math.max(0,...reviews.filter(r=>r.carrier===c.id).map(r=>r.t)),used:loads.filter(x=>x.carrier_id===c.id).length}));
  const all=crScore(reviews);const red=rows.filter(r=>r.o.b==="r"||r.o.b==="x").length;
  const K=[["Carriers",carriers.length,rows.filter(r=>r.o.b==="g").length+" in good standing"],["Loads rated",reviews.length,reviews.filter(r=>r.t>Date.now()-30*864e5).length+" in the last 30 days"],["On-time delivery",pct(all.k.del_on_time),"across all carriers"],["Problems",red,red?"carriers to avoid or watch closely":"none right now",red?1:0]];
  $("#crKpis").innerHTML=K.map(k=>`<div class="kpi${k[3]?" hot":""}"><span class="l">${k[0]}</span><span class="fig-n">${esc(String(k[1]))}</span><span class="d">${esc(k[2])}</span></div>`).join("");
  const order={x:0,r:1,y:2,n:3,g:4};
  const V=rows.filter(r=>(!f||r.o.b===f||(f==="r"&&r.o.b==="x"))&&(!q||(r.c.name+" "+(r.c.mc||"")+" "+(r.c.dot||"")).toLowerCase().includes(q))).sort((a,b)=>order[a.o.b]-order[b.o.b]||(b.last-a.last));
  $("#crTable").innerHTML=`<thead><tr><th>Carrier</th><th>Standing</th><th>Loads</th><th>On-time pickup</th><th>On-time delivery</th><th>Check calls</th><th>Fell off</th><th>Rate hikes</th><th>Damage</th><th>Last load</th></tr></thead><tbody>`+(V.map(({c,o,last,used})=>`<tr><td><button type="button" class="linkish" data-cr="${esc(c.id)}">${esc(c.name)}</button>${c.mc?`<br><small class="sub" style="margin:0">MC ${esc(c.mc)}</small>`:""}</td><td>${crBadge(o)}</td><td>${Math.max(used,o.n)}</td><td>${pct(o.k.pu_on_time)}</td><td>${pct(o.k.del_on_time)}</td><td>${pct(o.k.calls_kept)}</td><td class="${o.k.fell_off.yes?"crbad":""}">${o.k.fell_off.yes}</td><td class="${o.k.rate_hike.yes?"crbad":""}">${o.k.rate_hike.yes}</td><td class="${o.k.damage.yes?"crbad":""}">${o.k.damage.yes}</td><td>${last?ago(last):"–"}</td></tr>`).join("")||`<tr><td colspan="10" style="text-align:center;color:var(--mute)">${carriers.length?"No carriers match.":"No carriers yet. Add one here, or pick a carrier when a load is booked on the Loads page."}</td></tr>`)+"</tbody>"}
["#crQ","#crF"].forEach(s=>$(s).addEventListener("input",crView));
// carrier page (dialog)
function crOpen(id){crCur=id||null;const c=crById(id)||{};const o=id?crOf(id):null;const ops=isOps();
  const R=reviews.filter(r=>r.carrier===id);const D={};for(const r of R){const k=(r.driver||"").trim();if(!k)continue;(D[k.toLowerCase()]??={n:k,R:[]}).R.push(r)}
  $("#crBox").innerHTML=`<div class="top"><h2>${id?esc(c.name):"Add a carrier"}</h2>${o?crBadge(o,1):""}<button class="x" type="button" data-crx aria-label="Close">×</button></div>
  ${o?`<div class="crk">${CRF.map(([f,l,pos])=>`<div class="${!pos&&o.k[f].yes?"bad":""}"><span>${l}</span><b>${pos?pct(o.k[f]):o.k[f].yes}</b><small>${pos?`${o.k[f].yes} of ${o.k[f].ans}`:o.k[f].yes===1?"time":"times"}</small></div>`).join("")}</div>`:""}
  <div class="row2"><label class="fl">Company name<input id="crName" maxlength="120" value="${esc(c.name||"")}"></label><label class="fl">Dispatcher<input id="crCt" maxlength="80" value="${esc(c.contact||"")}"></label></div>
  <div class="row2"><label class="fl">MC number<input id="crMc" maxlength="12" inputmode="numeric" value="${esc(c.mc||"")}"></label><label class="fl">DOT number<input id="crDot" maxlength="12" inputmode="numeric" value="${esc(c.dot||"")}"></label></div>
  <div class="row2"><label class="fl">Phone<input id="crPh" maxlength="30" inputmode="tel" value="${esc(c.phone||"")}"></label><label class="fl">Email<input id="crEm" type="email" maxlength="120" value="${esc(c.email||"")}"></label></div>
  <label class="fl">Notes<textarea id="crNote" rows="2" maxlength="1000" placeholder="Equipment, lanes they like, anything to know">${esc(c.notes||"")}</textarea></label>
  ${ops?`<label class="sw"><input type="checkbox" id="crDnu" ${c.dnu?"checked":""}> Do not use this carrier</label>`:c.dnu?'<p class="crwarn">Management marked this carrier "Do not use".</p>':""}
  <div class="crfm"><b>Authority check</b><span>Coming soon: checks their operating authority, insurance and safety rating from the MC number.</span></div>
  ${id?`<h3>Drivers</h3>${Object.values(D).map(d=>{const s=crScore(d.R);return `<div class="sub-row"><div><b>${esc(d.n)}</b><br><small>${d.R.length} load${d.R.length===1?"":"s"} · on-time delivery ${pct(s.k.del_on_time)}</small></div>${crBadge(s)}</div>`}).join("")||'<p class="sub">Driver names show here once loads are rated.</p>'}
  <h3>Recent loads</h3>${R.slice(0,8).map(r=>{const x=loads.find(y=>y.id===r.load);return `<div class="sub-row"><div><b>${x?esc((x.origin||"?")+" → "+(x.dest||"?")):"Load"}</b><small> · ${ago(r.t)}${r.driver?" · "+esc(r.driver):""}</small><br><small>${CRF.filter(([f])=>r[f]!==null&&r[f]!==undefined).map(([f,l,pos])=>`<span class="${(pos?r[f]:!r[f])?"okm":"badm"}">${(pos?r[f]:!r[f])?"✓":"✗"} ${pos?l:l.replace(" after booking","")}</span>`).join(" ")}</small>${r.note?`<br><small>${esc(r.note)}</small>`:""}</div></div>`}).join("")||'<p class="sub">No rated loads yet.</p>'}`:""}
  <div class="err" id="crErr"></div><div class="acts"><button class="btn pri" type="button" data-crsave>${id?"Save changes":"Add carrier"}</button></div>`;
  if(!$("#crDlg").open)$("#crDlg").showModal()}
async function crSave(){const name=$("#crName").value.trim();if(!name){$("#crErr").textContent="Add the company name.";return null}
  const row={name,contact:$("#crCt").value.trim(),mc:$("#crMc").value.replace(/\D/g,""),dot:$("#crDot").value.replace(/\D/g,""),phone:$("#crPh").value.trim(),email:$("#crEm").value.trim(),notes:$("#crNote").value.trim(),updated_at:new Date().toISOString()};
  if(isOps()&&$("#crDnu"))row.dnu=$("#crDnu").checked;
  const dup=carriers.find(c=>c.id!==crCur&&(c.name.toLowerCase()===name.toLowerCase()||(row.mc&&c.mc===row.mc)));if(dup){$("#crErr").textContent=`${dup.name} is already on the list.`;return null}
  const r=crCur?await sb.from("desk_carriers").update(row).eq("id",crCur).select().single():await sb.from("desk_carriers").insert({...row,created_by:me.id}).select().single();
  if(r.error){$("#crErr").textContent="Couldn't save. Try again.";return null}crSig="";await crLoad();toast(crCur?"Carrier saved":"Carrier added");return r.data}
document.addEventListener("click",async e=>{const t=e.target;if(!t.closest)return;let x;
  if((x=t.closest("[data-cr]"))){e.preventDefault();crOpen(x.dataset.cr);return}
  if(t.closest("#crAdd")){crOpen(null);setTimeout(()=>$("#crName").focus(),50);return}
  if(t.closest("[data-crx]")){$("#crDlg").close();return}
  if(t.closest("[data-crsave]")){const d=await crSave();if(d){$("#crDlg").close();render()}return}
  if((x=t.closest("[data-ldcr]"))){ldOpen(x.dataset.ldcr);return}
  if(t.closest("[data-ldx]")){$("#ldDlg").close();return}
  if(t.closest("[data-ldsave]")){await ldSave();return}
  if(t.closest("[data-lsx]")){$("#lsDlg").close();return}
  if(t.closest("[data-lsskip]")){await lsSave(1);return}
  if(t.closest("[data-lssave]")){await lsSave();return}});
// carrier on a load: who is hauling it, and how did it go
function crCell(x){if(!["booked","delivered","cancelled"].includes(x.status)&&!x.carrier_id)return "";const c=crById(x.carrier_id);const can=x.rep===me.id||isOps();
  const rated=reviews.some(r=>r.load===x.id&&r.carrier===x.carrier_id);
  if(!c)return can&&x.status!=="cancelled"?`<div class="lcr"><button type="button" class="btn sm" data-ldcr="${esc(x.id)}">Add carrier</button></div>`:"";
  return `<div class="lcr"><button type="button" class="linkish" data-cr="${esc(c.id)}">${esc(c.name)}</button>${crBadge(crOf(c.id))}${x.status==="delivered"&&!rated&&can?`<button type="button" class="btn sm warn" data-ldcr="${esc(x.id)}">Rate this load</button>`:can?`<button type="button" class="linkish small" data-ldcr="${esc(x.id)}">${rated?"Edit rating":"Change carrier"}</button>`:""}</div>`}
function ldOpen(id){crLoadId=id;const x=loads.find(y=>y.id===id);if(!x)return;const c=crById(x.carrier_id);const rv=reviews.find(r=>r.load===id&&r.carrier===x.carrier_id)||{};
  const after=x.status==="delivered"||x.status==="cancelled";
  $("#ldBox").innerHTML=`<div class="top"><h2>Carrier for ${esc(x.quote_no||"this load")}</h2><button class="x" type="button" data-ldx aria-label="Close">×</button></div>
  <p class="sub">${esc(x.origin||"?")} → ${esc(x.dest||"?")} · ${esc(byId[x.lead]?.n||"")}${x.pickup?" · pickup "+fmtDay(x.pickup):""}</p>
  <div class="row2"><label class="fl">Carrier<input id="ldCr" list="ldCrList" maxlength="120" placeholder="Start typing, or a new name" value="${esc(c?.name||"")}"><datalist id="ldCrList">${carriers.map(c=>`<option value="${esc(c.name)}">${c.mc?"MC "+esc(c.mc):""}${c.dnu?" · DO NOT USE":""}</option>`).join("")}</datalist></label><label class="fl">MC number (new carrier)<input id="ldMc" maxlength="12" inputmode="numeric" placeholder="Optional"></label></div>
  <p class="crwarn" id="ldWarn" hidden></p>
  <div class="row2"><label class="fl">Driver<input id="ldDrv" maxlength="80" placeholder="Name" value="${esc(x.driver||rv.driver||"")}"></label><label class="fl">Driver phone<input id="ldDph" maxlength="30" inputmode="tel" value="${esc(x.driver_phone||"")}"></label></div>
  <h3>How did it go?</h3><p class="sub">${after?"Answer what you know. Skip anything that doesn't apply.":"You can rate this now or after delivery."}</p>
  <div class="crq">${CRF.map(([f,l])=>`<div><span>${l}</span><span class="seg" role="radiogroup" aria-label="${l}"><button type="button" data-yn="${f}" data-v="1" class="${rv[f]===true?"on":""}">Yes</button><button type="button" data-yn="${f}" data-v="0" class="${rv[f]===false?"on":""}">No</button></span></div>`).join("")}</div>
  <label class="fl">Note (optional)<input id="ldNote" maxlength="500" placeholder="e.g. Driver tarped well, but no call at pickup" value="${esc(rv.note||"")}"></label>
  <div class="err" id="ldErr"></div><div class="acts"><button class="btn pri" type="button" data-ldsave>Save</button></div>`;
  ldWarn();if(!$("#ldDlg").open)$("#ldDlg").showModal()}
function ldWarn(){const v=($("#ldCr")?.value||"").trim().toLowerCase();const c=carriers.find(c=>c.name.toLowerCase()===v);const w=$("#ldWarn");if(!w)return;
  if(c){const o=crOf(c.id);w.hidden=!(o.b==="r"||o.b==="x"||o.b==="y");w.className="crwarn"+(o.b==="y"?" y":"");w.textContent=o.b==="x"?`Management marked ${c.name} "Do not use".`:o.b==="r"?`${c.name} has a problem record: on-time delivery ${pct(o.k.del_on_time)}, fell off ${o.k.fell_off.yes}, damage ${o.k.damage.yes}.`:`Watch ${c.name}: on-time delivery ${pct(o.k.del_on_time)}, rate hikes ${o.k.rate_hike.yes}, fell off ${o.k.fell_off.yes}.`;$("#ldMc").disabled=true;$("#ldMc").value=c.mc||""}
  else{w.hidden=true;$("#ldMc").disabled=false}}
document.addEventListener("input",e=>{if(e.target.id==="ldCr")ldWarn()});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-yn]");if(!b)return;const on=b.classList.contains("on");b.parentElement.querySelectorAll("button").forEach(x=>x.classList.remove("on"));if(!on)b.classList.add("on")});
async function ldSave(){const x=loads.find(y=>y.id===crLoadId);if(!x)return;const name=$("#ldCr").value.trim();if(!name){$("#ldErr").textContent="Pick or type the carrier.";return}
  let c=carriers.find(c=>c.name.toLowerCase()===name.toLowerCase());
  if(!c){const r=await sb.from("desk_carriers").insert({name,mc:$("#ldMc").value.replace(/\D/g,""),created_by:me.id}).select().single();if(r.error){$("#ldErr").textContent="Couldn't add that carrier.";return}c=r.data;carriers.push(c)}
  const A={};for(const [f] of CRF){const on=document.querySelector(`#ldBox [data-yn="${f}"].on`);A[f]=on?on.dataset.v==="1":null}
  const any=Object.values(A).some(v=>v!==null)||$("#ldNote").value.trim();const driver=$("#ldDrv").value.trim();
  const upd={carrier_id:A.fell_off?null:c.id,driver:A.fell_off?null:driver,driver_phone:A.fell_off?null:$("#ldDph").value.trim(),updated_at:new Date().toISOString()};
  const loadChanged=upd.carrier_id!==(x.carrier_id||null)||upd.driver!==(x.driver||"")||upd.driver_phone!==(x.driver_phone||"");
  if(loadChanged||!x.carrier_id){if(!canEditLoad(x)){if(!any){$("#ldErr").textContent="Closed loads can only be changed by operations.";return}}
    else{const u=await sb.from("desk_loads").update(upd).eq("id",x.id);if(u.error){$("#ldErr").textContent="Couldn't save. Try again.";return}Object.assign(x,upd)}}
  if(any){const row={carrier:c.id,load:x.id,driver,...A,note:$("#ldNote").value.trim(),rep:me.id};const r=await sb.from("desk_carrier_reviews").upsert(row,{onConflict:"load,carrier"});if(r.error){$("#ldErr").textContent="Saved the carrier, but couldn't save the rating.";return}}
  crSig="";await crLoad();$("#ldDlg").close();toast(A.fell_off?`${c.name} marked as fell off. Pick a new carrier.`:any?"Rating saved":"Carrier saved");render()}
// lost quotes: why, and what the other side charged
function lsOpen(id){lsLoadId=id;const x=loads.find(y=>y.id===id);if(!x)return;const e=x.extras||{};
  $("#lsBox").innerHTML=`<div class="top"><h2>Why did we lose ${esc(x.quote_no||"it")}?</h2><button class="x" type="button" data-lsx aria-label="Close">×</button></div>
  <p class="sub">${esc(x.origin||"?")} → ${esc(x.dest||"?")} · we quoted ${money(x.rate)}${x.miles?` ($${(x.rate/x.miles).toFixed(2)}/mi)`:""}</p>
  <label class="fl">Reason<select id="lsWhy"><option value="">Pick one</option>${LOST_WHY.map(w=>`<option ${e.lost_reason===w?"selected":""}>${w}</option>`).join("")}</select></label>
  <label class="fl">Their all-in rate, if you know it<input id="lsRate" type="number" min="0" step="25" placeholder="$" value="${e.comp_rate||""}"></label>
  <p class="sub">This feeds the rate check on the Quotes page, so next time you know what it takes to win this lane.</p>
  <div class="acts"><button class="btn" type="button" data-lsskip>Skip</button><button class="btn pri" type="button" data-lssave>Save</button></div>`;$("#lsDlg").showModal()}
// reason and status go in one save: once a load is lost, only operations can change it
async function lsSave(skip){const x=loads.find(y=>y.id===lsLoadId);if(!x)return;const ex=skip?(x.extras||{}):{...(x.extras||{}),lost_reason:$("#lsWhy").value||null,comp_rate:+$("#lsRate").value||null};
  const {data,error}=await sb.from("desk_loads").update({status:"lost",extras:ex,updated_at:new Date().toISOString()}).eq("id",x.id).select().single();if(error||!data){toast("Couldn't save that. Try again.");return}
  Object.assign(x,mapLoad(data));stampBooked(x);$("#lsDlg").close();toast(skip?"Marked Lost":"Marked Lost. Thanks, the reason helps future quotes.");if(cur&&$("#dlg").open)crmLead(cur,1);render()}
document.addEventListener("change",e=>{const s=e.target.closest&&e.target.closest("[data-lstat]");if(!s||e.held)return;const id=s.dataset.lstat,to=s.value;
  setTimeout(()=>{const x=loads.find(y=>y.id===id);if(!x||x.status!==to)return;
    if(crReady&&x.status==="booked"&&!x.carrier_id)ldOpen(id);else if(crReady&&x.status==="delivered"&&x.carrier_id&&!reviews.some(r=>r.load===id&&r.carrier===x.carrier_id))ldOpen(id)},700)});
// ---------- rate check on the Quotes page ----------
const stOf=s=>{const m=String(s||"").toUpperCase().match(/\b([A-Z]{2})\b(?:\s*\d{5})?\s*$/);return m?m[1]:""};
const cityOf=s=>String(s||"").split(",")[0].trim().toLowerCase();
function rcView(c){const B=$("#qRate");if(!B)return;const o=stOf(qv("qFrom")),d=stOf(qv("qTo"));
  if(!o||!d){B.innerHTML=`<h2>Rate check</h2><p class="sub">Add the origin and destination (City, ST) to see what this lane has paid before.</p>`;return}
  const H=loads.filter(x=>x.miles>0&&x.rate>0&&stOf(x.origin)===o&&stOf(x.dest)===d&&x.id!==qSaved?.id);
  const same=H.filter(x=>cityOf(x.origin)===cityOf(qv("qFrom"))&&cityOf(x.dest)===cityOf(qv("qTo"))).length;
  const W=H.filter(isRev),L=H.filter(x=>x.status==="lost"),LC=L.filter(x=>x.extras?.comp_rate>0);
  const avg=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:0,f2=v=>"$"+v.toFixed(2);
  const wS=avg(W.map(x=>x.rate/x.miles)),wC=avg(W.filter(x=>x.cost>0).map(x=>x.cost/x.miles)),wM=avg(W.filter(x=>x.cost>0).map(x=>(x.rate-x.cost)/x.rate*100));
  const cR=avg(LC.map(x=>x.extras.comp_rate/x.miles));
  const my=c.miles?c.sell/c.miles:0,myC=c.miles?c.cost/c.miles:0;
  let v=["n","Not enough history yet","Save and track a few quotes on this lane and the desk will compare them here."];
  if(my&&(W.length||LC.length)){const ref=W.length?wS:cR;const diff=Math.round((my-ref)/ref*100);
    if(LC.length&&my>cR*1.02)v=["r","Higher than the rates that beat us",`Your ${f2(my)}/mi is above the ${f2(cR)}/mi that won ${LC.length===1?"a lost quote":LC.length+" lost quotes"} on this lane.`];
    else if(diff>7)v=["y",`${diff}% above what has won here`,`Shippers have paid about ${f2(wS)}/mi on this lane. You're at ${f2(my)}/mi.`];
    else if(diff<-7)v=["b",`${-diff}% below what has won here`,`Shippers have paid about ${f2(ref)}/mi. You may have room to raise the price.`];
    else v=["g","In range",`Your ${f2(my)}/mi is close to the ${f2(ref)}/mi that has won on this lane.`]}
  const cNote=myC&&wC?`this quote: ${f2(myC)}/mi`:"";
  B.innerHTML=`<div class="rchead"><h2>Rate check <small>${esc(o)} → ${esc(d)}</small></h2><span class="sub" style="margin:0">${H.length?`${H.length} past quote${H.length===1?"":"s"} on this lane${same?`, ${same} from the same cities`:""}`:"No past quotes on this lane yet"}</span></div>
  <div class="rcv ${v[0]}"><b>${esc(v[1])}</b><span>${esc(v[2])}</span></div>
  <div class="rcg">
    <div><span>Won on this lane</span><b>${W.length?f2(wS)+"/mi":"–"}</b><small>${W.length?`${W.length} load${W.length===1?"":"s"} · avg margin ${Math.round(wM)}%`:"no booked loads yet"}</small></div>
    <div><span>Carrier pay on this lane</span><b>${wC?f2(wC)+"/mi":"–"}</b><small>${cNote||"what we paid trucks before"}</small></div>
    <div><span>Lost to others at</span><b>${LC.length?f2(cR)+"/mi":"–"}</b><small>${L.length?`${L.length} lost · ${LC.length} with their rate`:"no lost quotes yet"}</small></div>
    <div class="mkt"><span>Market rate</span><b>Not connected</b><small>From Truckstop Rate Insights, once your account is linked.</small></div>
  </div>`}

// ---------- yes or no question in the desk's own style ----------
let askDone=null;
function ask(text,yes="Yes"){$("#askT").textContent=text;$("#askY").textContent=yes;$("#askDlg").showModal();return new Promise(r=>{askDone=r})}
$("#askY").addEventListener("click",()=>{const r=askDone;askDone=null;$("#askDlg").close();r?.(true)});
$("#askN").addEventListener("click",()=>$("#askDlg").close());
$("#askDlg").addEventListener("close",()=>{const r=askDone;askDone=null;r?.(false)});

// ---------- company owners ----------
// xReady: the database has the columns and table from supabase/crm-features-2026-12-27.sql
let xReady=false,bulkIds=[];
const onTeam=id=>team.people.some(p=>p.id===id&&!p.off);
const ownerOf=id=>{const o=accts[id]?.owner;return xReady&&o&&onTeam(o)?o:""};
const ownerLabel=id=>ownerOf(id)===me.id?"You":repName(ownerOf(id));
const othersLead=id=>!isOps()&&!!ownerOf(id)&&ownerOf(id)!==me.id;
const ownIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
// a company with no owner still counts for the rep who last worked it
const ownMatch=(id,who,last,reps)=>{const o=ownerOf(id);return who==="none"?!o:o?o===who:last[id]?.rep===who||!!reps?.has(who)};
function fillOwners(){const P=team.people.filter(p=>!p.off),opt=(v,l)=>`<option value="${esc(v)}">${esc(l)}</option>`;const others=P.filter(p=>p.id!==me.id&&(p.role==="rep"||Object.values(accts).some(a=>a.owner===p.id))).map(p=>opt(p.id,p.n)).join("");
  for(const s of ["#pRep","#fOwn"]){const v=$(s).value;$(s).innerHTML=opt("","Any owner")+opt(me.id,"My companies")+(xReady?opt("none","No owner"):"")+others;$(s).value=v}}
function ownerField(id){const el=$("#dOwner"),o=ownerOf(id);if(document.activeElement!==el){
    const P=isOps()?team.people.filter(p=>!p.off):team.people.filter(p=>p.id===me.id||p.id===o);
    el.innerHTML='<option value="">No owner</option>'+P.map(p=>`<option value="${esc(p.id)}">${esc(p.id===me.id?"Me":p.n)}</option>`).join("");el.value=o;el.disabled=othersLead(id)}
  $("#dOwnW").hidden=!othersLead(id);$("#dOwnW").textContent=othersLead(id)?`${repName(o)} owns this company. Check with them before you reach out.`:""}
$("#dOwner").addEventListener("change",async e=>{const id=cur.id,o=e.target.value||null;if(await saveAcct(id,{owner:o}))toast(!o?"No owner now":o===me.id?"This company is yours":"Assigned to "+repName(o));else await loadAll(false).catch(()=>{});e.target.blur();if(cur&&cur.id===id)crmLead(cur,1);render()});
function bulkFill(){const n=bulkIds.length;$("#bulkOwn").innerHTML=`<option value="">Assign ${n===1?"this company":"these "+n+" companies"} to…</option>`+team.people.filter(p=>!p.off).map(p=>`<option value="${esc(p.id)}">${esc(p.id===me.id?"Me":p.n)}</option>`).join("")+'<option value="none">No owner</option>';$("#bulkOwn").disabled=!n}
$("#bulkOwn").addEventListener("change",async e=>{const v=e.target.value,ids=bulkIds.slice();if(!v||!isOps())return;const owner=v==="none"?null:v,who=owner?repName(owner):"no owner";
  if(!await ask(`Assign ${ids.length} compan${ids.length===1?"y":"ies"} to ${who}? This replaces any owner they have now.`,"Assign")){e.target.value="";return}
  const last=lastByLead(),have=ids.filter(id=>accts[id]).map(lead=>({lead,owner,updated_by:me.id})),fresh=ids.filter(id=>!accts[id]).map(lead=>({lead,stage:stageOf(lead,last),owner,updated_by:me.id}));let bad=false;
  for(const set of [have,fresh])for(let i=0;i<set.length&&!bad;i+=200){const {error}=await sb.from("desk_accounts").upsert(set.slice(i,i+200));if(error)bad=true}
  await loadAll(false).catch(()=>{});render();toast(bad?"Some companies couldn't be assigned. Try again.":`${ids.length} compan${ids.length===1?"y":"ies"} assigned to ${who}`)});

// ---------- going cold ----------
// days without contact before a company is flagged, by stage; "book" is days since an active customer's last booked load; 0 turns one off
const COLD_DEF={contacted:14,quoting:5,trial:10,active:21,book:30};
const coldDays=k=>{const v=team.settings.cold?.[k];return v==null?COLD_DEF[k]:+v||0};
function coldMap(last){const out={},touch={},book={},today=dkey(Date.now()),now=Date.now();
  for(const id in last)touch[id]=last[id].at;
  for(const x of allLoads()){touch[x.lead]=Math.max(touch[x.lead]||0,x.at,evAt(x));if(isRev(x))book[x.lead]=Math.max(book[x.lead]||0,evAt(x))}
  const planned=new Set(openFu(all()).filter(x=>x.fu>=today).map(x=>x.lead));for(const t of tasks)if(!t.done&&t.lead&&t.due&&t.due>=today)planned.add(t.lead);
  for(const l of LEADS){const a=accts[l.id];if(a?.tag==="dnc")continue;const st=stageOf(l.id,last),lim=coldDays(st);if(COLD_DEF[st]==null)continue;const W=[];let d=0;
    const t=touch[l.id]||Date.parse(a?.updated_at||0)||now,q=Math.floor((now-t)/864e5);if(lim&&q>=lim&&!planned.has(l.id)){W.push(`No contact in ${q} days`);d=q}
    if(st==="active"&&coldDays("book")&&book[l.id]){const b=Math.floor((now-book[l.id])/864e5);if(b>=coldDays("book")){W.push(`No load in ${b} days`);d=Math.max(d,b)}}
    if(W.length)out[l.id]={d,t:W}}
  return out}
const coldChip=c=>c?`<span class="flag high" title="${esc(c.t.join(". "))}">${esc(c.t[c.t.length-1])}</span>`:"";
function coldCard(){const last=lastByLead(),M=coldMap(last),R=Object.entries(M).filter(([id])=>isOps()||ownMatch(id,me.id,last)).sort((a,b)=>b[1].d-a[1].d);
  $("#coldN").textContent=R.length?`(${R.length})`:"";$("#coldMore").hidden=!R.length;
  $("#coldList").innerHTML=R.slice(0,5).map(([id,c])=>`<div class="due late"><span class="dot" style="background:var(--hot)"></span><div><b><button type="button" class="linkish" data-open="${esc(id)}">${esc(byId[id].n)}</button></b><small>${esc(STAGE[stageOf(id,last)])}${isOps()?" · "+esc(ownerOf(id)?ownerLabel(id):last[id]?"last worked by "+repName(last[id].rep):"no owner"):""}</small></div><span class="when">${esc(c.t[c.t.length-1])}</span></div>`).join("")||'<div class="empty">Every company has been contacted lately.</div>'}
$("#coldMore").addEventListener("click",()=>{["#q","#fSrc","#fState","#fType","#fStage","#fTag"].forEach(s=>$(s).value="");$("#fStat").value="cold";$("#fOwn").value=isOps()?"":me.id;shown=30;location.hash="#companies"});
const COLDK=["contacted","quoting","trial","active","book"];
function coldFill(){for(const k of COLDK)if(document.activeElement!==$("#cold_"+k))$("#cold_"+k).value=coldDays(k)}
$("#saveCold").addEventListener("click",()=>{const c={};for(const k of COLDK)c[k]=Math.min(365,Math.max(0,Math.round(+$("#cold_"+k).value||0)));team.settings={...team.settings,cold:c};saveSettings().then(ok=>ok&&toast("Going cold settings saved"))});

// ---------- follow-up plans ----------
// a plan is a list of steps (day, channel, template). Starting one puts each step on the rep's task list; logging the touch
// ticks the step off, and reaching a person stops the rest.
const DEF_PLANS=[
  {id:"p1",name:"New shipper",steps:[{d:0,ch:"call",tpl:"t3"},{d:3,ch:"email",tpl:"t4"},{d:7,ch:"call",tpl:"t3"},{d:14,ch:"email",tpl:"t8"}]},
  {id:"p2",name:"After a quote",steps:[{d:1,ch:"call",tpl:""},{d:3,ch:"email",tpl:"t5"},{d:6,ch:"call",tpl:""}]},
  {id:"p3",name:"Win back a quiet customer",steps:[{d:0,ch:"call",tpl:""},{d:2,ch:"email",tpl:"t8"},{d:7,ch:"text",tpl:"t7"},{d:14,ch:"call",tpl:""}]}];
const cleanPlans=v=>(Array.isArray(v?.list)?v.list:DEF_PLANS).filter(p=>p&&p.id).slice(0,20).map(p=>({id:String(p.id).slice(0,40),name:String(p.name||"Plan").slice(0,60),steps:(Array.isArray(p.steps)?p.steps:[]).slice(0,12).map(s=>({d:Math.min(180,Math.max(0,Math.round(+s.d||0))),ch:CH[s.ch]?s.ch:"call",tpl:String(s.tpl||"").slice(0,40)}))}));
let plans=cleanPlans(null);
const planSteps=run=>tasks.filter(t=>t.plan_run===run).sort((a,b)=>(a.due||"")<(b.due||"")?-1:1);
const planOpen=id=>tasks.filter(t=>t.lead===id&&t.plan_run&&!t.done).sort((a,b)=>(a.due||"")<(b.due||"")?-1:1);
// while a plan is running, a missed call doesn't need its own follow-up date: the next step is already booked
const fuDefault=o=>OUT[o]?.g==="none"&&cur&&planOpen(cur.id).length?0:FUDAYS[o];
const workday=(k,n)=>{const [y,m,d]=k.split("-").map(Number),x=new Date(y,m-1,d+n,12);if(x.getDay()===6)x.setDate(x.getDate()+2);else if(x.getDay()===0)x.setDate(x.getDate()+1);return dkey(x)};
const dayGap=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const stepBtn=t=>t.plan_run&&!t.done&&t.lead?`<button class="btn" type="button" data-step="${esc(t.id)}">${ICON[t.ch]||""}${CH[t.ch]||"Open"}</button>`:"";
function openStep(id){const t=tasks.find(x=>x.id===id);if(!t||!byId[t.lead])return;openLead(t.lead,t.ch);if(tpls.some(x=>x.id===t.tpl)){$("#tSel").value=t.tpl;showTpl();$("#tplBox").open=true}}
function planBox(id){const B=$("#dPlan");if(!xReady||B.contains(document.activeElement)&&document.activeElement.tagName==="SELECT")return;const O=planOpen(id);
  if(O.length){const n=O[0],S=planSteps(n.plan_run),mine=n.owner===me.id||isOps();
    B.innerHTML=`<div class="planh"><b>${esc(n.plan_name||"Follow-up plan")}</b><small>step ${S.findIndex(s=>s.id===n.id)+1} of ${S.length}${n.owner!==me.id?" · "+esc(repName(n.owner)):""}</small></div><ol class="plans">${S.map(s=>`<li class="${s.skipped?"sk":s.done?"dn":s.id===n.id?"nx":""}"><b>${CH[s.ch]}</b><small>${s.skipped?"Skipped":s.done?"Done":s.due<dkey(Date.now())?"Overdue":shortDay(s.due)}</small></li>`).join("")}</ol>${mine?`<div class="acts" style="justify-content:flex-start"><button class="btn pri" type="button" data-step="${esc(n.id)}">${ICON[n.ch]}${n.ch==="call"?"Call now":n.ch==="email"?"Write the email":"Write the text"}</button><button class="btn" type="button" data-planstop="${esc(n.plan_run)}">Stop plan</button></div>`:""}`;return}
  B.innerHTML=accts[id]?.tag==="dnc"?'<small class="sub" style="margin:0">Tagged Do not contact, so no follow-up plan can start.</small>':plans.some(p=>p.steps.length)?`<label class="fl">Follow-up plan<span class="planpick"><select id="planSel">${plans.filter(p=>p.steps.length).map(p=>`<option value="${esc(p.id)}">${esc(p.name)} (${p.steps.length} step${p.steps.length===1?"":"s"}, ${Math.max(...p.steps.map(s=>s.d))+1} days)</option>`).join("")}</select><button class="btn" type="button" id="planGo">Start plan</button></span></label>`:""}
async function planStart(id,pid){const p=plans.find(x=>x.id===pid);if(!p||planOpen(id).length)return;const run=crypto.randomUUID(),today=workday(dkey(Date.now()),0),owner=isOps()?ownerOf(id)||me.id:me.id,S=p.steps.slice().sort((a,b)=>a.d-b.d);
  const {data,error}=await sb.from("desk_tasks").insert(S.map((s,i)=>({lead:id,owner,title:`${CH[s.ch]}: ${p.name}, step ${i+1} of ${S.length}`,due:workday(today,s.d),created_by:me.id,plan_run:run,plan_name:p.name,ch:s.ch,tpl:s.tpl||null}))).select();
  if(error){toast("Couldn't start the plan. Try again.");return}tasks.push(...(data||[]).map(mapTask));if(cur)crmLead(cur,1);render();toast(`${p.name} started${owner!==me.id?" for "+repName(owner):""}. First step: ${CH[S[0].ch].toLowerCase()} ${fmtDay(workday(today,S[0].d))}`)}
async function planEnd(T){if(!T.length)return true;const at=new Date().toISOString();const {error}=await sb.from("desk_tasks").update({done:true,skipped:true,done_at:at}).in("id",T.map(t=>t.id));if(error)return false;T.forEach(t=>{t.done=true;t.skipped=true;t.done_at=at});return true}
// a step done late pushes the rest back by the same number of days, so they don't pile up
async function planShift(t){if(!t.plan_run||!t.due)return;const late=dayGap(t.due,dkey(Date.now()));if(late<=0)return;for(const s of planSteps(t.plan_run).filter(s=>!s.done&&s.due>=t.due)){const due=workday(s.due,late);const {error}=await sb.from("desk_tasks").update({due}).eq("id",s.id);if(!error)s.due=due}}
async function planAfterLog(rec){try{const O=planOpen(rec.lead).filter(t=>t.owner===me.id||isOps());if(!O.length)return "";const n=O[0],hit=n.ch===rec.ch;
    if(hit){const at=new Date().toISOString();const {error}=await sb.from("desk_tasks").update({done:true,done_at:at}).eq("id",n.id);if(error)return "";n.done=true;n.done_at=at}
    if(OUT[rec.out].g!=="none"){const ok=await planEnd(O.filter(t=>!t.done));render();return ok?". You reached them, so the plan is finished":""}
    if(!hit)return "";await planShift(n);render();const next=O.find(t=>!t.done);return next?`. Next step: ${CH[next.ch].toLowerCase()} ${fmtDay(next.due)}`:". That was the last step of the plan"}catch(e){return ""}}
document.addEventListener("click",async e=>{let x;if((x=e.target.closest("[data-step]"))){openStep(x.dataset.step);return}
  if(e.target.closest("#planGo")){const b=$("#planGo");b.disabled=true;await planStart(cur.id,$("#planSel").value);b.disabled=false;return}
  if((x=e.target.closest("[data-planstop]"))){x.disabled=true;const ok=await planEnd(planSteps(x.dataset.planstop).filter(t=>!t.done));toast(ok?"Plan stopped":"Couldn't stop the plan. Try again.");x.disabled=false;if(cur)crmLead(cur,1);render()}});
// plan editor on the Templates page (operations edit, reps read)
function plansView(){const ops=isOps(),B=$("#planList");if(!xReady||B.contains(document.activeElement)&&document.activeElement.tagName!=="BUTTON")return;const tn=id=>tpls.find(t=>t.id===id)?.name;
  B.innerHTML=plans.map(p=>`<div class="card planc" data-plan="${esc(p.id)}">${ops?`<input value="${esc(p.name)}" data-pf="name" maxlength="60" aria-label="Plan name">`:`<h3>${esc(p.name)}</h3>`}${p.steps.map((s,i)=>ops?`<div class="pstep" data-i="${i}"><label>Day <input type="number" min="0" max="180" value="${s.d}" data-pf="d" aria-label="Day"></label><select data-pf="ch" aria-label="Channel">${Object.entries(CH).map(([k,v])=>`<option value="${k}" ${k===s.ch?"selected":""}>${v}</option>`).join("")}</select><select data-pf="tpl" aria-label="Template"><option value="">No template</option>${tpls.filter(t=>t.kind===s.ch).map(t=>`<option value="${esc(t.id)}" ${t.id===s.tpl?"selected":""}>${esc(t.name)}</option>`).join("")}</select><button class="btn" type="button" data-pstepdel aria-label="Remove step">×</button></div>`:`<div class="oi"><span>Day ${s.d}: ${CH[s.ch]}</span><span>${esc(tn(s.tpl)||"")}</span></div>`).join("")}${ops?`<div class="acts" style="justify-content:flex-start"><button class="btn" type="button" data-pstepadd>Add step</button><button class="btn" type="button" data-pdel>Delete plan</button></div>`:""}</div>`).join("")||'<p class="sub">No plans yet.</p>';$("#planAdd").hidden=!ops}
let planQ=Promise.resolve();function savePlans(msg){const snap=JSON.parse(JSON.stringify({list:plans}));planQ=planQ.then(async()=>{const {error}=await sb.from("desk_kv").upsert({key:"plans",value:snap});if(error)throw error;toast(msg)}).catch(()=>toast("Couldn't save the plan. Try again."))}
document.addEventListener("change",e=>{const f=e.target.closest("[data-pf]");if(!f||!isOps())return;const p=plans.find(x=>x.id===f.closest("[data-plan]").dataset.plan);if(!p)return;const k=f.dataset.pf;if(k==="name")p.name=f.value.trim().slice(0,60)||"Plan";else{const s=p.steps[+f.closest("[data-i]").dataset.i];if(k==="d")s.d=Math.min(180,Math.max(0,Math.round(+f.value||0)));else if(k==="ch"){s.ch=f.value;s.tpl=""}else s.tpl=f.value}f.blur();savePlans("Plan saved");plansView()});
document.addEventListener("click",async e=>{const c=e.target.closest("[data-plan]");if(e.target.closest("#planAdd")&&isOps()){plans.push({id:"p"+Date.now().toString(36),name:"New plan",steps:[{d:0,ch:"call",tpl:""},{d:3,ch:"email",tpl:""}]});savePlans("Plan added");plansView();return}
  if(!c||!isOps())return;const p=plans.find(x=>x.id===c.dataset.plan);if(!p)return;
  if(e.target.closest("[data-pstepadd]")){if(p.steps.length>=12){toast("A plan can have up to 12 steps");return}p.steps.push({d:Math.min(180,(p.steps.length?Math.max(...p.steps.map(s=>s.d)):-3)+3),ch:"call",tpl:""});savePlans("Step added");plansView()}
  else if(e.target.closest("[data-pstepdel]")){p.steps.splice(+e.target.closest("[data-i]").dataset.i,1);savePlans("Step removed");plansView()}
  else if(e.target.closest("[data-pdel]")){if(!await ask(`Delete the plan "${p.name}"? Companies already on it keep their steps.`,"Delete plan"))return;plans=plans.filter(x=>x!==p);savePlans("Plan deleted");plansView()}});

// ---------- forecast ----------
// chance an open quote is won = the desk's own record over 180 days (kept between 5% and 95%, since nothing is certain), split into repeat customers and new ones once each has 10 decided quotes
function winOdds(){const first={};for(const x of allLoads())if(isRev(x))first[x.lead]=Math.min(first[x.lead]??Infinity,evAt(x));const rep=x=>first[x.lead]<x.at;
  const D=allLoads().filter(x=>(isRev(x)||x.status==="lost")&&x.at>Date.now()-180*864e5),rate=L=>L.length>=10?Math.min(.95,Math.max(.05,L.filter(isRev).length/L.length)):null,al=rate(D),fb=gset("winGoal")/100;
  return {rep,n:D.length,own:al!=null,ofRep:rate(D.filter(rep))??al??fb,ofNew:rate(D.filter(x=>!rep(x)))??al??fb,of(x){return rep(x)?this.ofRep:this.ofNew}}}
let fcRows=[];
function forecastView(){const W=winOdds(),mine=x=>isOps()||x.rep===me.id,now=new Date(),today=dkey(now),goal=revGoalOf(),mk=i=>dkey(new Date(now.getFullYear(),now.getMonth()+i,1)).slice(0,7),name=k=>new Date(+k.slice(0,4),+k.slice(5)-1,1).toLocaleDateString("en-US",{month:"long"});
  const M=[0,1,2].map(i=>({k:mk(i),l:name(mk(i)),bk:0,ex:0,n:0})),later={k:"later",l:"Later",bk:0,ex:0,n:0},none={k:"none",l:"No date",bk:0,ex:0,n:0};
  const slot=k=>M.find(m=>m.k===k)||(k>M[2].k?later:null);
  for(const x of allLoads())if(mine(x)&&isRev(x)){const s=slot((x.pickup||dkey(evAt(x))).slice(0,7));if(s)s.bk+=x.rate}
  const Q=allLoads().filter(x=>mine(x)&&x.status==="quoted").map(x=>({x,p:W.of(x),stale:!!x.pickup&&x.pickup<today}));
  for(const q of Q)if(!q.stale){const s=q.x.pickup?slot(q.x.pickup.slice(0,7)):none;if(s){s.ex+=q.x.rate*q.p;s.n++}}
  const live=Q.filter(q=>!q.stale),stale=Q.length-live.length,raw=live.reduce((s,q)=>s+q.x.rate,0),ex=live.reduce((s,q)=>s+q.x.rate*q.p,0),pc=n=>Math.round(n*100)+"%",tot=m=>m.bk+m.ex;
  const K=[[name(M[0].k),money(tot(M[0])),`${money(M[0].bk)} booked · goal ${money(goal)}`],[name(M[1].k),money(tot(M[1])),`${money(M[1].bk)} booked · goal ${money(goal)}`],["Open quotes",money(raw),live.length+" quote"+(live.length===1?"":"s")],["Expected from open quotes",money(ex),raw?pc(ex/raw)+" of their value":"no open quotes"]];
  $("#fcKpis").innerHTML=K.map(k=>`<div class="kpi"><span class="l">${esc(k[0])}</span><span class="fig-n">${esc(k[1])}</span><span class="d">${esc(k[2])}</span></div>`).join("");
  $("#fcOdds").textContent=W.own?`Chances come from your last ${W.n} decided quotes: ${W.ofRep===W.ofNew?pc(W.ofNew)+" are won.":pc(W.ofRep)+" are won with repeat customers and "+pc(W.ofNew)+" with new ones."}`:`Until 10 quotes are decided, the chance is your ${gset("winGoal")}% win rate goal.`;
  $("#fcStale").hidden=!stale;$("#fcStale").innerHTML=`${stale} open quote${stale===1?" is":"s are"} past the pickup date and left out. <a href="#loads">Mark ${stale===1?"it":"them"} booked or lost</a>.`;
  fcRows=M.concat([later,none].filter(tot)).map(m=>({label:m.l,parts:[m.bk,m.ex],tip:[m.l,money(tot(m))+"|expected in all",money(m.bk)+"|booked",money(m.ex)+`|likely from ${m.n} quote${m.n===1?"":"s"}`]}));fcChart();
  $("#fcLg").innerHTML='<span><i style="background:var(--pri)"></i>Booked</span><span><i style="background:var(--cost)"></i>Likely from open quotes</span><span><i class="ds"></i>Monthly goal</span>';
  const R=Q.sort((a,b)=>a.stale-b.stale||b.x.rate*b.p-a.x.rate*a.p).slice(0,50);
  $("#fcTbl").innerHTML=`<thead><tr><th>Company</th><th>Quote</th><th>Lane</th><th>Pickup</th>${isOps()?"<th>Rep</th>":""}<th>Rate</th><th>Chance</th><th>Expected</th></tr></thead><tbody>${R.map(({x,p,stale})=>`<tr><td><button type="button" class="linkish" data-open="${esc(x.lead)}">${esc(byId[x.lead]?.n||"Company")}</button></td><td>${esc(x.quote_no||"")}</td><td>${esc(x.origin||"")} → ${esc(x.dest||"")}</td><td>${x.pickup?fmtDay(x.pickup):"No date"}</td>${isOps()?`<td>${esc(repName(x.rep))}</td>`:""}<td>${money(x.rate)}</td><td>${stale?'<span class="flag high">Pickup passed</span>':pc(p)}</td><td>${stale?"–":money(x.rate*p)}</td></tr>`).join("")||`<tr><td colspan="8" style="text-align:center;color:var(--mute)">No open quotes. New ones start on the Quotes page.</td></tr>`}</tbody>`}
function fcChart(){DeskCharts.columns($("#fcFig"),fcRows,["var(--pri)","var(--cost)"],{fmt:DeskCharts.kfmt,capLabel:DeskCharts.kfmt,mt:22,goal:revGoalOf(),goalN:3,wide:1})}

// ---------- duplicates ----------
let notDupes=new Set(),merges={};
function applyMerges(L){merges=Object.fromEntries(L.map(m=>[m.drop_id,m.keep_id]));const end=id=>{for(let i=0;i<50&&merges[id];i++)id=merges[id];return id};
  if(LEADS.some(l=>merges[l.id]))LEADS=LEADS.filter(l=>!merges[l.id]);for(const d in merges){const k=byId[end(d)];if(k)byId[d]=k}}
const digits=p=>{const d=String(p||"").replace(/(?:x|ext).*$/i,"").replace(/\D/g,"").slice(-10);return d.length===10?d:""};
const FREE_MAIL=/^(gmail|yahoo|outlook|hotmail|aol|icloud|msn|live|att|comcast|sbcglobal|verizon)\./;
const siteOf=l=>{const w=String(l.w||"").toLowerCase().replace(/^https?:\/\//,"").replace(/^www\./,"").split(/[/?#]/)[0].trim();if(w)return w;const m=String(l.e||"").toLowerCase().split("@")[1]||"";return FREE_MAIL.test(m)?"":m};
const nameKey=n=>String(n||"").toLowerCase().replace(/&/g," and ").replace(/['’.]/g,"").replace(/[^a-z0-9]+/g," ").replace(/\b(the|inc|incorporated|llc|co|corp|corporation|company|companies|ltd|limited|lp|llp)\b/g," ").replace(/\s+/g," ").trim();
const alike=(a,b)=>{a=a.replace(/ /g,"");b=b.replace(/ /g,"");if(a.length<5||b.length<5)return 0;const g={};for(let i=0;i<a.length-1;i++){const k=a.slice(i,i+2);g[k]=(g[k]||0)+1}let h=0;for(let i=0;i<b.length-1;i++){const k=b.slice(i,i+2);if(g[k]>0){g[k]--;h++}}return 2*h/(a.length+b.length-2)};
const dkeyOf=l=>({l,p:digits(l.p),w:siteOf(l),n:nameKey(l.n),c:String(l.c||"").toLowerCase().trim(),s:String(l.s||"").toUpperCase().trim()});
// same phone always counts; a shared name or website only counts in the same city, because chains have branches
function dupWhy(a,b){const why=[],near=!a.c||!b.c||a.c===b.c&&(!a.s||!b.s||a.s===b.s);let sc=0;
  if(a.p&&a.p===b.p){why.push("Same phone");sc+=3}
  if(a.n&&a.n===b.n){why.push("Same name");sc+=near?3:1}else if(near&&alike(a.n,b.n)>=.8){why.push("Similar name");sc+=2}
  if(a.w&&a.w===b.w){why.push("Same website");sc+=near?2:1}
  if(!why.length||!near&&why[0]!=="Same phone")return null;if(!near)why.push("Different city, may be a branch");return {why,sc:near?sc:sc-3}}
const dupesOf=d=>{const a=dkeyOf(d);return LEADS.map(l=>({l,...dupWhy(a,dkeyOf(l))})).filter(x=>x.why).sort((x,y)=>y.sc-x.sc)};
const pairKey=(a,b)=>[a,b].sort().join("|");
function dupPairs(){const X=LEADS.map(dkeyOf),B={},out={};for(const x of X)for(const k of [x.p&&"p"+x.p,x.w&&"w"+x.w,x.n&&"n"+x.n,x.n&&"c"+x.n.slice(0,3)+x.s])if(k)(B[k]??=[]).push(x);
  for(const L of Object.values(B))for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const k=pairKey(L[i].l.id,L[j].l.id);if(out[k]!==undefined||notDupes.has(k))continue;const y=dupWhy(L[i],L[j]);out[k]=y?{k,a:L[i].l,b:L[j].l,...y}:null}
  return Object.values(out).filter(Boolean).sort((a,b)=>b.sc-a.sc||(a.a.n<b.a.n?-1:1))}
const dupKeep={};
function dupesView(){const P=dupPairs();const cnt=id=>({logs:real.filter(x=>x.lead===id).length,loads:loads.filter(x=>x.lead===id).length,cts:contacts.filter(x=>x.lead===id).length});
  $("#dupSub").textContent=P.length?`${P.length} pair${P.length===1?"":"s"} to check.`:"";
  $("#dupList").innerHTML=P.slice(0,50).map(d=>{const S=[d.a,d.b].map(l=>({l,c:cnt(l.id)})),w=s=>s.c.loads*5+s.c.logs*2+s.c.cts*2+["p","e","ct","w","a"].filter(k=>s.l[k]).length/10;const keep=dupKeep[d.k]||(w(S[1])>w(S[0])?S[1].l.id:S[0].l.id);
    return `<div class="card dup" data-dup="${esc(d.k)}"><div class="pm">${d.why.map(y=>`<span class="flag ${y[0]==="D"?"med":"info"}">${esc(y)}</span>`).join("")}</div><div class="dup2">${S.map(({l,c})=>`<label class="dupc${l.id===keep?" on":""}"><span class="dupk"><input type="radio" name="dk-${esc(d.k)}" value="${esc(l.id)}" ${l.id===keep?"checked":""}> ${l.id===keep?"Keep this one":"Merge into the other"}</span><b>${esc(l.n)}</b><small>${esc([l.c,l.s].filter(Boolean).join(", ")||"No city")}</small><small>${esc(l.p||"No phone")}</small><small>${esc(l.w||l.e||"No website")}</small><small>${esc(l.ct||"No named contact")}</small><small class="duph">${pl(c.logs,"touch","touches")}, ${pl(c.loads,"quote or load","quotes and loads")}${ownerOf(l.id)?" · "+esc(ownerLabel(l.id)):""}</small></label>`).join("")}</div><div class="acts"><button class="btn" type="button" data-dupno>Not a duplicate</button>${xReady?'<button class="btn pri" type="button" data-dupgo>Merge</button>':""}</div></div>`}).join("")||'<div class="empty">No likely duplicates.</div>'}
document.addEventListener("change",e=>{const r=e.target.closest("[data-dup] input[type=radio]");if(r){dupKeep[r.closest("[data-dup]").dataset.dup]=r.value;dupesView()}});
document.addEventListener("click",async e=>{const c=e.target.closest("[data-dup]");if(!c||!isOps())return;const k=c.dataset.dup;
  if(e.target.closest("[data-dupno]")){notDupes.add(k);const {error}=await sb.from("desk_kv").upsert({key:"notdupes",value:{list:[...notDupes]}});if(error){notDupes.delete(k);toast("Couldn't save. Try again.");return}dupesView();toast("Won't be suggested again");return}
  const b=e.target.closest("[data-dupgo]");if(!b)return;const keep=c.querySelector("input:checked").value,drop=k.split("|").find(x=>x!==keep);
  if(!await ask(`Merge ${byId[drop].n} into ${byId[keep].n}? All calls, quotes, contacts and tasks move to ${byId[keep].n}, and the other one is hidden.`,"Merge"))return;
  b.disabled=true;const {data,error}=await sb.rpc("desk_merge_leads",{p_keep:keep,p_drop:drop});if(error){b.disabled=false;toast(/already merged/.test(error.message||"")?"Someone already merged one of these. Reload the page.":"Couldn't merge them. Nothing changed.");return}
  if(data)Object.assign(byId[keep],data);await loadAll(false).catch(()=>{});applyMerges(Object.entries(merges).map(([drop_id,keep_id])=>({drop_id,keep_id})).concat({drop_id:drop,keep_id:keep}));initLeadUI();render();toast("Merged into "+byId[keep].n)});

// ---------- search everything ----------
let gsHits=[],gsAt=0;
function gsFind(q){const T=q.toLowerCase().split(/\s+/).filter(Boolean),num=/^[\d\s().+-]+$/.test(q)?q.replace(/\D/g,""):"";if(q.length<2)return [];
  const hit=(s,ph)=>{const h=s.toLowerCase();return T.every(t=>h.includes(t))||num.length>=3&&!!ph&&String(ph).replace(/\D/g,"").includes(num)};const place=l=>[l.c,l.s].filter(Boolean).join(", ");
  const starts=s=>s.toLowerCase().startsWith(T[0])?0:1,cut=(L)=>L.sort((a,b)=>starts(a.t)-starts(b.t)||(a.t<b.t?-1:1));const G=[];
  const co=cut(LEADS.filter(l=>hit(l.n+" "+place(l),l.p)).map(l=>({t:l.n,s:place(l)+(ownerOf(l.id)?" · "+ownerLabel(l.id):""),go:()=>openLead(l.id)})));
  const ct=cut(LEADS.filter(l=>l.ct&&hit(l.ct+" "+(l.e||""))).map(l=>({t:l.ct,s:(l.ti?l.ti+", ":"")+l.n,go:()=>openLead(l.id)})).concat(contacts.filter(c=>byId[c.lead]&&hit(c.name+" "+(c.email||""),c.phone)).map(c=>({t:c.name,s:(c.title?c.title+", ":"")+byId[c.lead].n,go:()=>{openLead(c.lead);dTab("contacts")}}))));
  const ld=loads.filter(x=>byId[x.lead]&&hit([x.quote_no,x.origin,x.dest,x.commodity,byId[x.lead].n].join(" "))).sort((a,b)=>b.at-a.at).map(x=>({t:`${x.quote_no||"Load"} · ${x.origin||"?"} → ${x.dest||"?"}`,s:`${byId[x.lead].n} · ${LSTAT[x.status][0]} · ${money(x.rate)}`,go:()=>{openLead(x.lead);dTab("loads");const r=$(`#dLoads [data-ld="${CSS.escape(x.id)}"]`);if(r){r.scrollIntoView({block:"center"});r.classList.add("found")}}}));
  const cr=cut(carriers.filter(c=>hit(c.name+" "+(c.mc||"")+" "+(c.dot||"")+" "+(c.contact||""),c.phone)).map(c=>({t:c.name,s:"Carrier"+(c.mc?" · MC "+c.mc:""),go:()=>crOpen(c.id)})));
  for(const [h,L] of [["Companies",co],["Contacts",ct],["Quotes and loads",ld],["Carriers",cr]])if(L.length)G.push({h,n:L.length,L:L.slice(0,6)});return G}
function gsRender(){const q=$("#gsQ").value.trim(),G=gsFind(q);gsHits=G.flatMap(g=>g.L);gsAt=Math.min(gsAt,Math.max(0,gsHits.length-1));let i=0;
  $("#gsOut").innerHTML=G.map(g=>`<div class="cgrp">${g.h}${g.n>g.L.length?` (first ${g.L.length} of ${g.n})`:""}</div>${g.L.map(x=>`<button type="button" role="option" id="gs${i}" class="gsr${i===gsAt?" on":""}" aria-selected="${i===gsAt}" data-gs="${i++}"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></button>`).join("")}`).join("")||`<p class="sub" style="margin:0;padding:14px 10px">${q.length<2?"Type a company, person, city, phone, quote number or carrier.":"Nothing found. Try fewer letters."}</p>`;
  $("#gsQ").setAttribute("aria-activedescendant",gsHits.length?"gs"+gsAt:"")}
function gsOpen(){if(!me||!$("#gate").hidden||document.querySelector("dialog[open]"))return;gsAt=0;$("#gsQ").value="";gsRender();$("#gsDlg").showModal();$("#gsQ").focus()}
function gsGo(i){const h=gsHits[i];if(!h)return;$("#gsDlg").close();h.go()}
$("#gsBtn").addEventListener("click",gsOpen);$("#gsX").addEventListener("click",()=>$("#gsDlg").close());
$("#gsQ").addEventListener("input",()=>{gsAt=0;gsRender()});
$("#gsDlg").addEventListener("click",e=>{if(e.target===$("#gsDlg")){$("#gsDlg").close();return}const b=e.target.closest("[data-gs]");if(b)gsGo(+b.dataset.gs)});
$("#gsQ").addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();$("#gsDlg").close()}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!gsHits.length)return;gsAt=(gsAt+(e.key==="ArrowDown"?1:-1)+gsHits.length)%gsHits.length;gsRender();$("#gs"+gsAt).scrollIntoView({block:"nearest"})}else if(e.key==="Enter"){e.preventDefault();gsGo(gsAt)}});
document.addEventListener("keydown",e=>{const k=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k",typing=e.target.closest?.("input,textarea,select,[contenteditable]");if(k||e.key==="/"&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();gsOpen()}});
}
