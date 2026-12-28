/* Sales Desk charts: small SVG builders shared by Home, Performance and Analysis. No libraries.
   Every mark carries data-tip ("value|label" lines); one shared tooltip reads it on hover, tap and keyboard focus. */
window.DeskCharts=(()=>{
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const kfmt=n=>{const a=Math.abs(n);return (n<0?"-":"")+"$"+(a>=1e6?+(a/1e6).toFixed(1)+"M":a>=1e4?Math.round(a/1e3)+"K":Math.round(a).toLocaleString("en-US"))};
// round axis steps: 1, 2, 2.5 or 5 times a power of ten
function scale(mx,n=4,whole){const raw=Math.max(mx,whole?4:1)/n,p=10**Math.floor(Math.log10(raw));let st=[1,2,2.5,5,10].map(m=>m*p).find(s=>s>=raw);if(whole)st=Math.max(1,Math.ceil(st));const top=Math.ceil(Math.max(mx,whole?1:0)/st)*st||st*n;const t=[];for(let v=0;v<=top+1e-9;v+=st)t.push(v);return {top,t}}
const tip=L=>`data-tip="${esc(L.join("\n"))}"`;
function frame(svg,mx,o){const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return null;
  const S=scale(mx,W<420?3:4,o.whole),f=o.fmt||(v=>v.toLocaleString("en-US"));const ml=Math.max(28,...S.t.map(v=>f(v).length*7.4+12)),mr=o.mr||6,mt=o.mt||12,mb=26;
  const y=v=>mt+(H-mt-mb)*(1-v/S.top);
  return {W,H,ml,mr,mt,mb,pw:W-ml-mr,y,base:y(0),grid:S.t.map(v=>`<line x1="${ml}" x2="${W-mr}" y1="${y(v)}" y2="${y(v)}" stroke="${v?"var(--grid)":"var(--axis)"}"/><text x="${ml-8}" y="${y(v)+4}" text-anchor="end">${esc(f(v))}</text>`).join("")}}
// top corners rounded, square at the baseline
const cap=(x,y,w,h,r)=>{r=Math.min(r,w/2,h);return `M${x} ${y+h}V${y+r}Q${x} ${y} ${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h}Z`};
// stacked columns. rows: [{label, tip:[...], parts:[numbers]}], colors: bottom to top
function columns(svg,rows,colors,o={}){const mx0=Math.max(0,...rows.map(r=>r.parts.reduce((a,b)=>a+b,0))),mx=mx0&&Math.max(mx0,o.goal||0);if(!mx){const W=svg.clientWidth,H=svg.clientHeight;if(W&&H)svg.innerHTML=`<line x1="0" x2="${W}" y1="${H-26}" y2="${H-26}" stroke="var(--axis)"/><text x="${W/2}" y="${H/2}" text-anchor="middle">Nothing to show yet</text>`;return}
  const F=frame(svg,mx,o);if(!F)return;
  const bw=F.pw/rows.length,w=Math.max(3,Math.min(o.wide?56:24,bw*.66)),every=Math.ceil(rows.length/Math.max(2,Math.floor(F.pw/64)));let g=F.grid;
  rows.forEach((r,i)=>{const cx=F.ml+bw*(i+.5),x=cx-w/2;let acc=0;const last=r.parts.reduce((a,v,j)=>v>0?j:a,-1);let m="";
    r.parts.forEach((v,j)=>{if(!(v>0))return;const y1=F.y(acc+v),h=F.y(acc)-y1;acc+=v;const gap=j===last||h<3?0:2;m+=`<path d="${cap(x,y1+gap,w,Math.max(.8,h-gap),j===last?4:0)}" fill="${colors[j]}"/>`});
    g+=`<g class="hit" ${tip(r.tip)}><rect x="${F.ml+bw*i}" y="${F.mt}" width="${bw}" height="${F.base-F.mt}" fill="transparent"/>${m}</g>`;
    if(o.capLabel&&acc&&bw>44)g+=`<text class="vl" x="${cx}" y="${F.y(acc)-6}" text-anchor="middle">${esc(o.capLabel(acc))}</text>`;
    if(i%every===0)g+=`<text x="${cx}" y="${F.H-6}" text-anchor="middle">${esc(r.label)}</text>`});
  // dashed goal line across the first goalN columns (the ones the goal applies to)
  if(o.goal)g+=`<line x1="${F.ml}" x2="${F.ml+bw*(o.goalN||rows.length)}" y1="${F.y(o.goal)}" y2="${F.y(o.goal)}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="6 4" pointer-events="none"/>`;
  svg.innerHTML=g}
// running total against a goal. vals: cumulative numbers up to today; n: slots in the whole period
function pace(svg,o){const {vals,prev=[],n,goal}=o;const mx=Math.max(goal||0,...vals,...prev);const F=frame(svg,mx,{fmt:kfmt,mr:20});if(!F)return;
  const X=i=>F.ml+F.pw*(n<2?0:i/(n-1)),path=A=>A.map((v,i)=>`${i?"L":"M"}${X(i).toFixed(1)} ${F.y(v).toFixed(1)}`).join("");let g=F.grid;
  const l=vals.length-1;
  if(goal)g+=`<line x1="${X(0)}" x2="${X(n-1)}" y1="${F.y(goal/n)}" y2="${F.y(goal)}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  if(prev.length)g+=`<path d="${path(prev)}" fill="none" stroke="var(--gry)" stroke-width="2" stroke-linejoin="round"/>`;
  if(l>=0){g+=`<path d="${path(vals)}L${X(l)} ${F.base}L${X(0)} ${F.base}Z" fill="var(--pri)" opacity=".1"/><path d="${path(vals)}" fill="none" stroke="var(--pri)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(l)}" cy="${F.y(vals[l])}" r="5" fill="var(--pri)" stroke="#fff" stroke-width="2"/>`}
  const step=F.pw/Math.max(1,n-1);for(let i=0;i<n;i++)g+=`<g class="hit line" ${tip(o.tip(i))}><rect x="${X(i)-step/2}" y="${F.mt}" width="${step}" height="${F.base-F.mt}" fill="transparent"/><line class="xh" x1="${X(i)}" x2="${X(i)}" y1="${F.mt}" y2="${F.base}"/></g>`;
  const ev=Math.ceil(n/Math.max(2,Math.floor(F.pw/76)));for(let i=0;i<n;i+=ev)g+=`<text x="${X(i)}" y="${F.H-6}" text-anchor="${i?"middle":"start"}">${esc(o.label(i))}</text>`;
  svg.innerHTML=g}
// tiny trend line for a tile
function spark(vals){const W=100,H=26,mx=Math.max(1,...vals),n=vals.length;if(n<2||!vals.some(Boolean))return "";
  const P=vals.map((v,i)=>[i/(n-1)*(W-6)+3,H-4-v/mx*(H-8)]);
  return `<svg class="spk" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M${P.map(p=>p.map(z=>z.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="var(--pri)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
// one tooltip for every chart
let box=null,on=null;
function show(el,x,y){if(!box){box=document.createElement("div");box.className="ctip";box.setAttribute("role","status");document.body.appendChild(box)}
  if(on!==el){on?.classList.remove("hov");on=el;el.classList.add("hov");box.textContent="";el.dataset.tip.split("\n").forEach((l,i)=>{const [v,k]=l.split("|"),d=document.createElement("div");if(k==null){d.className=i?"tn":"th";d.textContent=v}else{const b=document.createElement("b"),s=document.createElement("span");b.textContent=v;s.textContent=k;d.append(b,s)}box.appendChild(d)})}
  box.classList.add("on");const r=box.getBoundingClientRect();box.style.left=Math.max(8,Math.min(innerWidth-r.width-8,x+14))+"px";box.style.top=(y-r.height-12<8?y+18:y-r.height-12)+"px"}
const hide=()=>{on?.classList.remove("hov");on=null;box?.classList.remove("on")};
document.addEventListener("pointermove",e=>{const el=e.target.closest?.("[data-tip]");el?show(el,e.clientX,e.clientY):on&&hide()});
document.addEventListener("pointerdown",e=>{const el=e.target.closest?.("[data-tip]");el?show(el,e.clientX,e.clientY):hide()});
document.addEventListener("focusin",e=>{const el=e.target.closest?.("[data-tip]");if(el){const r=el.getBoundingClientRect();show(el,r.left+r.width/2,r.top)}else hide()});
addEventListener("scroll",hide,{passive:true,capture:true});
return {columns,pace,spark,tip,kfmt};
})();
