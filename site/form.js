// Where leads are saved. This public key can only ADD leads; it cannot read them.
const CONFIG = { supabaseUrl: "https://yxpjitdqqodfyqxvwglv.supabase.co", supabaseAnonKey: "sb_publishable_jibRZ8TZlJvnEJGABG_Vbg_GGYHUhcg", table: "quote_leads" };
(function(){
  const f=document.getElementById('quote-form'); if(!f) return;
  const msg=document.getElementById('form-msg');
  f.addEventListener('submit', async e=>{
    e.preventDefault(); msg.className='msg'; msg.textContent='';
    const d=Object.fromEntries(new FormData(f).entries());
    if(d.website){ location.href='thanks.html'; return; } // spam trap
    const problems=[];
    if(!d.trade) problems.push('what you need');
    if(!d.service && f.querySelector('select#service')) problems.push('the service');
    if(!d.urgency) problems.push('how soon');
    if(!d.name||d.name.trim().length<2) problems.push('your name');
    if(!/^\d{5}$/.test(d.zip||'')) problems.push('a 5-digit zip code');
    if((d.phone||'').replace(/\D/g,'').length<10) problems.push('a phone number');
    if(d.email&&(!/^[A-Za-z0-9._%+'-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/.test(d.email.trim())||/\.\./.test(d.email))) problems.push('a valid email address (or leave it blank)');
    if(!f.consent.checked) problems.push('the agreement checkbox');
    if(problems.length){ msg.className='msg err'; msg.textContent='Please add '+problems.join(', ')+'.'; return; }
    const consentText=f.querySelector('.consent span').innerText;
    const row={trade:d.trade,service:d.service||null,urgency:d.urgency,details:d.details||null,name:d.name.trim(),zip:d.zip,
      phone:d.phone,email:(d.email||'').trim()||null,consent:true,consent_text:consentText,page:location.pathname,user_agent:navigator.userAgent};
    if(!CONFIG.supabaseUrl){ msg.className='msg err'; msg.textContent='This form is a preview and is not connected yet.'; console.log('Lead (not saved):',row); return; }
    const b=f.querySelector('button'); b.disabled=true; b.textContent='Sending...';
    try{
      const r=await fetch(CONFIG.supabaseUrl+'/rest/v1/'+CONFIG.table,{method:'POST',headers:{'Content-Type':'application/json',apikey:CONFIG.supabaseAnonKey,Prefer:'return=minimal'},body:JSON.stringify(row)});
      if(!r.ok) throw new Error(r.status);
      location.href='thanks.html';
    }catch(err){ b.disabled=false; b.textContent='Get my free quotes'; msg.className='msg err'; msg.textContent='Something went wrong. Please try again, or call us.'; }
  });
})();