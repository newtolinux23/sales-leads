const SB_URL="https://yxpjitdqqodfyqxvwglv.supabase.co",SB_KEY="sb_publishable_jibRZ8TZlJvnEJGABG_Vbg_GGYHUhcg",DOMAIN="desk.example.com";
// Same sign-in as the Sales Desk: signed in there = signed in here.
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,storageKey:"msd-auth"}});
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SRC={site:"FewerScreen site",quotes:"Home Quotes"};
const TRADE={hvac:"Heating & AC",plumbing:"Plumbing",electrical:"Electrical"};
let items=[],sel=null,fStat="open",fSrc="",poll=null;
const key=x=>x.src+":"+x.id;

function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
function ago(ts){const s=(Date.now()-new Date(ts))/1e3;if(s<60)return"just now";if(s<3600)return Math.floor(s/60)+"m ago";if(s<86400)return Math.floor(s/3600)+"h ago";if(s<86400*7)return Math.floor(s/86400)+"d ago";return new Date(ts).toLocaleDateString("en-US",{month:"short",day:"numeric"})}
function when(ts){return new Date(ts).toLocaleString("en-US",{timeZone:"America/Chicago",weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})+" Central"}
const tel=p=>String(p||"").replace(/[^\d+]/g,"");
// FewerScreen form puts "Industry: X" etc. inside the notes; show the first useful line as a preview.
const preview=x=>x.src==="site"?(x.company?x.company+" · ":"")+(x.notes||"").replace(/\s+/g," "):[TRADE[x.trade]||x.trade,x.service,x.urgency,x.zip].filter(Boolean).join(" · ")+(x.details?" · "+x.details.replace(/\s+/g," "):"");

function gate(html){$("#app").hidden=true;$("#hdr").hidden=true;$("#gate").innerHTML='<div class="brand"><i></i><div>Leads inbox<small>by FewerScreen</small></div></div>'+html;$("#gate").hidden=false}
function loginForm(msg){
  gate(`<form id="lg"><label for="u">Username</label><input id="u" autocomplete="username" autocapitalize="none" required>
  <label for="p">Password</label><input id="p" type="password" autocomplete="current-password" required>
  <button class="btn pri" type="submit">Sign in</button><div class="err" id="lgErr">${esc(msg||"")}</div></form>`);
  $("#lg").addEventListener("submit",async e=>{e.preventDefault();$("#lgErr").textContent="";
    const user=$("#u").value.trim().toLowerCase(),pass=$("#p").value;
    const {error}=await sb.auth.signInWithPassword({email:user+"@"+DOMAIN,password:pass});
    if(error){$("#lgErr").textContent="That username and password didn't work.";return}
    start()});
}
async function start(){
  const {data:{session}}=await sb.auth.getSession();
  if(!session){loginForm();return}
  const {data:ok,error}=await sb.rpc("fs_inbox_ok");
  if(error||!ok){gate(`<p>This page is private.</p><p class="sub" style="color:var(--mute)">It's only open to the FewerScreen owner account.</p><button class="btn" id="o2" type="button">Sign out</button> <a class="btn" href="../">Back to Sales Desk</a>`);$("#o2").onclick=signOut;return}
  $("#gate").hidden=true;$("#app").hidden=false;$("#hdr").hidden=false;
  await load();
  clearInterval(poll);poll=setInterval(()=>{if(document.visibilityState==="visible")load(true)},60000);
}
async function signOut(){await sb.auth.signOut();clearInterval(poll);items=[];sel=null;loginForm()}
async function load(quiet){
  const {data,error}=await sb.rpc("fs_inbox");
  if(error){if(!quiet)toast("Couldn't load leads. Try Refresh.");return}
  const before=new Set(items.map(key));const fresh=items.length&&data.filter(x=>!before.has(key(x))).length;
  items=data||[];render();if(fresh)toast(fresh===1?"1 new lead":fresh+" new leads");
}
function shown(){const q=$("#q").value.trim().toLowerCase();
  return items.filter(x=>(fStat==="all"||(fStat==="open"?x.status!=="done":x.status===fStat))&&(!fSrc||x.src===fSrc)
    &&(!q||[x.name,x.company,x.email,x.phone,x.notes,x.details,x.zip,x.service].join(" ").toLowerCase().includes(q)))}
function render(){
  const nNew=items.filter(x=>x.status==="new").length,nOpen=items.filter(x=>x.status!=="done").length;
  $("#cNew").textContent=nNew||"";$("#cOpen").textContent=nOpen||"";document.title=(nNew?`(${nNew}) `:"")+"Leads inbox";
  const V=shown();
  $("#list").innerHTML=V.length?V.map(x=>`<button type="button" class="row ${esc(x.status)}${sel===key(x)?" sel":""}" data-k="${esc(key(x))}">
    <div class="t"><span class="n">${esc(x.name)}</span><span class="w">${esc(ago(x.created_at))}</span></div>
    <div class="p"><span class="tag ${x.src}">${x.src==="site"?"Site":"Quotes"}</span> ${esc(preview(x))}</div></button>`).join("")
    :`<div class="empty">${items.length?"Nothing here with these filters.":"No form submissions yet. New ones show up here on their own."}</div>`;
  const x=items.find(i=>key(i)===sel);if(x)card(x);else if(!document.body.classList.contains("open"))$("#card").innerHTML='<div class="empty">Pick a lead on the left to read it.</div>';
}
function card(x){
  const subj=x.src==="site"?"Your FewerScreen walkthrough request":"Your "+(TRADE[x.trade]||"home")+" quote request";
  const first=String(x.name||"").split(" ")[0];
  const body=`Hi ${first},\n\nThanks for reaching out through FewerScreen. `;
  const rows=x.src==="site"
    ?[["Company",x.company],["Email",x.email&&`<a href="mailto:${esc(x.email)}">${esc(x.email)}</a>`,1],["Form","fewerscreen.com contact form"],["Page",x.page]]
    :[["Phone",x.phone&&`<a href="tel:${esc(tel(x.phone))}">${esc(x.phone)}</a>`,1],["Email",x.email&&`<a href="mailto:${esc(x.email)}">${esc(x.email)}</a>`,1],["Trade",TRADE[x.trade]||x.trade],["Service",x.service],["How soon",x.urgency],["ZIP",x.zip],["Sent to",(x.sent_to||[]).join(", ")]];
  const msg=x.src==="site"?x.notes:x.details;
  $("#card").innerHTML=`<button class="btn back" type="button" id="bk">← All leads</button>
  <div style="margin-top:6px"><span class="tag ${x.src}">${SRC[x.src]}</span>${x.status==="done"?' <span class="tag done">Done</span>':""}</div>
  <h2>${esc(x.name)}</h2><div class="sub">${esc(when(x.created_at))}</div>
  <div class="acts">
    ${x.phone?`<a class="btn pri" href="tel:${esc(tel(x.phone))}">Call</a><a class="btn" href="sms:${esc(tel(x.phone))}">Text</a>`:""}
    ${x.email?`<a class="btn${x.phone?"":" pri"}" href="mailto:${esc(x.email)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}">Email</a>`:""}
    ${x.status==="done"?`<button class="btn" type="button" data-mark="read">Reopen</button>`:`<button class="btn" type="button" data-mark="done">Mark done</button>`}
    ${x.status!=="new"?`<button class="btn" type="button" data-mark="new">Mark unread</button>`:""}
  </div>
  ${msg?`<div class="msg">${esc(msg)}</div>`:""}
  <dl>${rows.filter(r=>r[1]).map(r=>`<dt>${r[0]}</dt><dd>${r[2]?r[1]:esc(r[1])}</dd>`).join("")}</dl>`;
  $("#bk").onclick=()=>{document.body.classList.remove("open");sel=null;render();window.scrollTo(0,0)};
}
async function mark(x,st,quiet){
  const old=x.status;x.status=st;render();
  const {error}=await sb.rpc("fs_inbox_mark",{p_src:x.src,p_id:x.id,p_status:st});
  if(error){x.status=old;render();toast("Couldn't save. Try again.");return}
  if(!quiet)toast(st==="done"?"Marked done":st==="new"?"Marked unread":"Reopened");
}
$("#list").addEventListener("click",e=>{const r=e.target.closest("[data-k]");if(!r)return;sel=r.dataset.k;const x=items.find(i=>key(i)===sel);
  document.body.classList.add("open");if(x.status==="new")mark(x,"read",1);else render();window.scrollTo(0,0)});
$("#card").addEventListener("click",e=>{const b=e.target.closest("[data-mark]");if(!b)return;const x=items.find(i=>key(i)===sel);if(x)mark(x,b.dataset.mark)});
for(const [id,set] of [["#fStat",v=>fStat=v],["#fSrc",v=>fSrc=v]])$(id).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  $(id).querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));set(b.dataset.v);render()});
$("#q").addEventListener("input",render);
$("#refresh").onclick=()=>load().then(()=>toast("Up to date"));
$("#out").onclick=signOut;
start();
