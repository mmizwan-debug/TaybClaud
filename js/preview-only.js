/* PREVIEW BRANCH ONLY, never merge: no tracking, no sends, links stay inside the preview. */
(function(){
  window['ga-disable-G-TC0PL992N7']=true; window['ga-disable-AW-18529136473']=true;
  var f=window.fetch; window.fetch=function(u,o){
    if(String(u&&u.url||u).indexOf('cloudfunctions.net')<0) return f.apply(this,arguments);
    var a=''; try{ a=JSON.parse(o.body).action; }catch(e){}
    if(/^k_(submit|wait|company)$/.test(a)){ alert('Preview only: nothing was sent.'); location.reload(); return new Promise(function(){}); }
    return Promise.resolve(new Response('{"ok":true}',{headers:{'Content-Type':'application/json'}}));
  };
  document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('a[href^="https://taybmeals.com/"]'); if(a){ e.preventDefault(); location.href=a.href.replace('https://taybmeals.com',''); } });
  document.addEventListener('DOMContentLoaded',function(){ var b=document.createElement('div'); b.textContent='Preview, not live'; b.style.cssText='position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:9999;background:#2D2D2D;color:#fff;font:600 12px sans-serif;padding:4px 12px;border-radius:0 0 10px 10px;pointer-events:none'; document.body.appendChild(b); });
})();
