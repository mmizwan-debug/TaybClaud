/* Eid Al Etihad theme: shows only until before Monday 7 Dec 2026 (Dubai time). */
(function(){
  try{
    var d=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Dubai'}));
    if(d>=new Date(2026,11,7)) return;
    var s=document.currentScript, base=s&&s.src?s.src.replace(/js\/festive\.js.*$/,''):'';
    var l=document.createElement('link');l.rel='stylesheet';l.href=base+'css/festive.css';document.head.appendChild(l);
    function go(){
      var b=document.body;if(!b||document.getElementById('eidBar'))return;
      var bar=document.createElement('div');bar.id='eidBar';
      bar.innerHTML='Eid Al Etihad Mubarak! Happy 55th UAE National Day. We deliver as usual on 2 &amp; 3 December.<button type="button" aria-label="Close">&times;</button>';
      bar.querySelector('button').onclick=function(){bar.style.display='none'};
      var f=document.createElement('div');f.className='eid-flag';
      b.insertBefore(f,b.firstChild);b.insertBefore(bar,b.firstChild);
      var g=document.querySelector('.hero-greeting');
      if(g&&g.parentNode){var c=document.createElement('div');c.className='eid-hero-chip';c.textContent='Eid Al Etihad Mubarak';g.parentNode.insertBefore(c,g);}
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
  }catch(e){}
})();
