/* Tayb Meals menu art (22 Dec 2026): small hand-made cartoon food icons for the menu rows.
   Flat cartoon look on purpose, never real dish photos. Steam and a little bounce play when a row scrolls into view.
   API: TaybArt.pick(text) -> icon key, TaybArt.svg(key,size), TaybArt.tags(text), TaybArt.hot(tag), TaybArt.pills(text), TaybArt.observe(rootEl) */
(function(w){
  var D='#2D2D2D', S=' stroke="#2D2D2D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"', S2=' stroke="#2D2D2D" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  var PINK='#FDE8EC', CREAM='#FFF1DA', PEACH='#FFE6D5', MINT='#E7F4E4';
  var FRY='#E0662B', FRY2='#9C3B12', GOLD='#F2B33D', GREEN='#3E9B4F', RED='#E11936';

  /* ---------- little drawing helpers ---------- */
  function bg(c){ return '<circle cx="60" cy="60" r="56" fill="'+c+'"/>'; }
  function steam(xs,y){ return '<g class="ta-steam" fill="none" stroke="#E39AAA" stroke-width="3.5" stroke-linecap="round">'+xs.map(function(x){ return '<path d="M'+x+' '+y+'c-5 -5 5 -9 0 -14c-5 -5 5 -9 0 -14"/>'; }).join('')+'</g>'; }
  function plate(cy,rx,ry){ return '<ellipse cx="60" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#fff"'+S+'/><ellipse cx="60" cy="'+(cy-1)+'" rx="'+(rx-9)+'" ry="'+Math.max(ry-4,3)+'" fill="none" stroke="#EFE6DA" stroke-width="2"/>'; }
  function bowl(cx,cy,r,body,curry,extra){
    var b=cy+r*1.02;
    return '<rect x="'+(cx-r*.35)+'" y="'+(b-4)+'" width="'+(r*.7)+'" height="7" rx="3" fill="'+body+'"'+S2+'/>'+
      '<path d="M'+(cx-r)+' '+cy+'Q'+(cx-r)+' '+b+' '+cx+' '+b+'Q'+(cx+r)+' '+b+' '+(cx+r)+' '+cy+'Z" fill="'+body+'"'+S+'/>'+
      (extra||'')+
      '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+r+'" ry="'+(r*.28)+'" fill="'+curry+'"'+S+'/>';
  }
  function face(x,y,k){ k=k||1; return '<g><circle cx="'+(x-5*k)+'" cy="'+y+'" r="'+(1.9*k)+'" fill="'+D+'"/><circle cx="'+(x+5*k)+'" cy="'+y+'" r="'+(1.9*k)+'" fill="'+D+'"/><path d="M'+(x-3*k)+' '+(y+3*k)+'q'+(3*k)+' '+(3*k)+' '+(6*k)+' 0" fill="none" stroke="'+D+'" stroke-width="'+(1.8*k)+'" stroke-linecap="round"/><ellipse cx="'+(x-9*k)+'" cy="'+(y+3*k)+'" rx="'+(2.4*k)+'" ry="'+(1.5*k)+'" fill="#F49AAB"/><ellipse cx="'+(x+9*k)+'" cy="'+(y+3*k)+'" rx="'+(2.4*k)+'" ry="'+(1.5*k)+'" fill="#F49AAB"/></g>'; }
  /* ---------- expressive faces (22 Dec 2026, samples on fishfry, chickenfry, idli) ----------
     Our own simple dot-and-round cartoon eyes on the food itself. Every svg() call shifts the
     timing a little (J) so icons in one list never blink together. data-c = centre, used by the GIF preview script. */
  var J=0;
  function dly(b){ return ' style="animation-delay:'+(b+J).toFixed(2)+'s"'; }
  /* googly eye: white ball, black pupil, tiny shine; pupil looks left/right, eye blinks */
  function googly(x,y,r,d,dx){ dx=dx||0;
    return '<g class="ta-blink" data-c="'+x+' '+y+'"'+dly(d)+'><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff"'+S2+'/>'+
      '<g class="ta-look"'+dly(d*.5)+'><circle cx="'+(x+dx)+'" cy="'+(y+r*.12)+'" r="'+(r*.5)+'" fill="'+D+'"/><circle cx="'+(x+dx-r*.18)+'" cy="'+(y-r*.12)+'" r="'+(r*.17)+'" fill="#fff"/></g></g>'; }
  function blush(x,y,rx,ry,cls){ return '<ellipse'+(cls?' class="'+cls+'"':'')+' cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#F49AAB"/>'; }
  /* fish: two googly eyes, a cheeky open grin with tongue, a sweat drop (it's hot!) */
  function fishFace(){
    return '<path d="M24 69Q31 80 41 71Q32 73.5 24 69Z" fill="#7A1E12"'+S2+'/><path d="M30 74.2q4 -2.6 7.4 -1.4q-2.6 3.6 -7.4 1.4Z" fill="#F47C8A"/>'+
      '<path d="M25.5 69.6l2.4 1.4M38.5 71.5l1.6 -.8" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>'+
      blush(46,68.5,3.2,1.9)+googly(33,62,5.6,0,-.8)+googly(45,58.5,6.2,.08,-.8)+
      '<path class="ta-sweat" data-c="58 47" opacity="0" d="M58 42q-4.4 6 -2.2 8.6q2.2 1.6 4.4 0q2.2 -2.6 -2.2 -8.6Z" fill="#8FD3F5" stroke="#2D2D2D" stroke-width="1.4" stroke-linejoin="round"/>'; }
  /* chicken: left eye open, right eye winks, bouncing eyebrows, big happy open grin */
  function chickFace(){
    var eye=function(x,cls,d){ return '<g class="'+cls+'" data-c="'+x+' -3"'+dly(d)+'><ellipse cx="'+x+'" cy="-3" rx="2.5" ry="3.3" fill="'+D+'"/><circle cx="'+(x-.8)+'" cy="-4.3" r=".95" fill="#fff"/></g>'; };
    return '<g class="ta-brow" data-c="0 -10"'+dly(.4)+'><path d="M-8.6 -9.2q2.6 -2.6 5.4 -1M3.2 -10.2q2.8 -1.6 5.4 1" fill="none" stroke="'+D+'" stroke-width="1.6" stroke-linecap="round"/></g>'+
      eye(-5,'ta-blink2',.3)+eye(5,'ta-wink',0)+
      '<path class="ta-winkarc" opacity="0" d="M2.2 -2.6q2.8 -3.6 5.6 0"'+dly(0)+' fill="none" stroke="'+D+'" stroke-width="1.7" stroke-linecap="round"/>'+
      '<path d="M-5.6 1.6Q0 2.6 5.6 1.6Q4.6 9.2 0 9.4Q-4.6 9.2 -5.6 1.6Z" fill="#7A1E12" stroke="'+D+'" stroke-width="1.5" stroke-linejoin="round"/>'+
      '<path d="M-3 6.8q3 -2.4 6 0q-3 2.6 -6 0Z" fill="#F47C8A"/><path d="M-4.4 2.3h8.8" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>'+
      blush(-9,2.4,2.3,1.4)+blush(9,2.4,2.3,1.4); }
  /* idli: shy smile, glowing blush with little marks, slow sleepy blinks */
  function shyFace(x,y,k,d){
    var e=function(ex){ return '<ellipse cx="'+ex+'" cy="'+y+'" rx="'+(1.5*k)+'" ry="'+(2.1*k)+'" fill="'+D+'"/>'; };
    return '<g class="ta-sleepy" data-c="'+x+' '+y+'"'+dly(d)+'>'+e(x-5*k)+e(x+5*k)+'</g>'+
      '<path d="M'+(x-2.6*k)+' '+(y+3.4*k)+'q'+(2.6*k)+' '+(2.4*k)+' '+(5.2*k)+' 0" fill="none" stroke="'+D+'" stroke-width="'+(1.6*k)+'" stroke-linecap="round"/>'+
      '<g class="ta-blush" data-c="'+x+' '+(y+3*k)+'"'+dly(d*.6)+'>'+blush(x-9.5*k,y+3*k,3*k,1.8*k)+blush(x+9.5*k,y+3*k,3*k,1.8*k)+
      '<path d="M'+(x-11*k)+' '+(y+3.8*k)+'l'+(1.2*k)+' '+(-1.8*k)+'M'+(x-8.4*k)+' '+(y+3.8*k)+'l'+(1.2*k)+' '+(-1.8*k)+'M'+(x+8*k)+' '+(y+3.8*k)+'l'+(1.2*k)+' '+(-1.8*k)+'M'+(x+10.6*k)+' '+(y+3.8*k)+'l'+(1.2*k)+' '+(-1.8*k)+'" stroke="#E0607A" stroke-width="'+(.9*k)+'" stroke-linecap="round"/></g>'; }
  function spark(x,y,r){ return '<path class="ta-spark" d="M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'Z" fill="#FFC83D"/>'; }
  function leaf(x,y,rot,c){ return '<ellipse cx="0" cy="0" rx="6" ry="2.8" transform="translate('+x+' '+y+') rotate('+rot+')" fill="'+(c||GREEN)+'"/>'; }
  function lemon(x,y){ return '<path d="M'+(x-8)+' '+y+'A8 8 0 0 0 '+(x+8)+' '+y+'Z" fill="#FFD43B"'+S2+'/><path d="M'+x+' '+y+'v6M'+x+' '+y+'l-5 4M'+x+' '+y+'l5 4" stroke="#F0A800" stroke-width="1.5" stroke-linecap="round"/>'; }
  function onion(x,y){ return '<ellipse cx="'+x+'" cy="'+y+'" rx="6" ry="3.2" fill="none" stroke="#C2477A" stroke-width="2"/><ellipse cx="'+x+'" cy="'+y+'" rx="3" ry="1.5" fill="none" stroke="#C2477A" stroke-width="1.5"/>'; }
  function dots(arr,c,r){ return arr.map(function(p){ return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(r||1.6)+'" fill="'+c+'"/>'; }).join(''); }
  function drum(x,y,rot,sc,col,fc){
    return '<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+sc+')">'+
      '<rect x="12" y="-3.5" width="15" height="7" rx="3" fill="#FFF8EC"'+S2+'/><circle cx="28" cy="-4" r="4" fill="#FFF8EC"'+S2+'/><circle cx="28" cy="4" r="4" fill="#FFF8EC"'+S2+'/><rect x="20" y="-3" width="7" height="6" fill="#FFF8EC"/>'+
      '<path d="M-20 0C-20 -17 4 -18 14 -6L14 6C4 18 -20 17 -20 0Z" fill="'+(col||FRY)+'"'+S+'/>'+
      (fc?dots([[-17,3],[9,1],[-15,-6]],FRY2,1.5)+'<g transform="translate(-5 1) rotate('+(-rot)+')">'+fc+'</g>':
      dots([[-12,-5],[-6,4],[0,-8],[4,3],[-14,6],[6,-2]],FRY2,1.6)+'<path d="M-14 -8q6 -5 13 -3" fill="none" stroke="#FFC48A" stroke-width="2.5" stroke-linecap="round"/>')+'</g>';
  }
  function chilli(x,y,rot){ return '<g transform="translate('+x+' '+y+') rotate('+rot+')"><path d="M-9 0q8 -5 16 -1q-6 6 -16 1z" fill="'+RED+'"'+S2+'/><path d="M7 -1l4 -2" stroke="'+GREEN+'" stroke-width="2.5" stroke-linecap="round"/></g>'; }
  function food(inner){ return '<g class="ta-food">'+inner+'</g>'; }
  /* wobbly ellipse outline: lacy hopper edges, crumbly shapes */
  function wavy(cx,cy,rx,ry,n,a,ph){ var p=[],N=72; for(var i=0;i<N;i++){ var t=i/N*Math.PI*2, k=1+a*Math.sin(n*t+(ph||0)); p.push((cx+rx*k*Math.cos(t)).toFixed(1)+' '+(cy+ry*k*Math.sin(t)).toFixed(1)); } return 'M'+p.join('L')+'Z'; }
  function pea(x,y,r){ return '<circle cx="'+x+'" cy="'+y+'" r="'+(r||2.4)+'" fill="#5DBB3A" stroke="#2D2D2D" stroke-width="1"/>'; }
  function banana(x,y,sc){ return '<g transform="translate('+x+' '+y+') scale('+(sc||1)+')">'+
    '<path d="M-16 4Q0 16 18 -8Q14 -11 11 -8Q0 6 -14 0Z" fill="#FFD83B"'+S2+'/><path d="M-10 4Q2 10 12 -3" fill="none" stroke="#E8B400" stroke-width="1.6" stroke-linecap="round"/>'+
    '<path d="M-9 1Q0 4 8 -4" fill="none" stroke="#FFF1A8" stroke-width="1.8" stroke-linecap="round"/><path d="M15 -9l4 -5" stroke="#7A5A2A" stroke-width="3" stroke-linecap="round"/><circle cx="-15" cy="2" r="1.8" fill="#5A3A1A"/></g>'; }

  /* ---------- the icons (viewBox 0 0 120 120) ---------- */
  var A={};
  A.fishfry=function(){ return bg(PINK)+steam([46,62,78],38)+food(plate(84,48,15)+
    '<g class="ta-tail" data-c="87 66"><path d="M86 66L104 52Q99 66 104 80Z" fill="'+FRY+'"'+S+'/><path d="M92 62l7 -4M92 70l7 4" stroke="'+FRY2+'" stroke-width="2" stroke-linecap="round"/></g>'+
    '<path d="M22 68Q48 42 88 66Q48 92 22 68Z" fill="'+FRY+'"'+S+'/>'+
    '<path d="M55 57q5 10 0 21M65 58q5 9 0 18M75 61q4 6 0 12" fill="none" stroke="'+FRY2+'" stroke-width="2.5" stroke-linecap="round"/>'+
    dots([[50,74],[60,68],[70,65],[80,67],[62,76]],'#B8461F',1.5)+
    '<path d="M58 58q9 -3 18 2" fill="none" stroke="#FFC48A" stroke-width="2.5" stroke-linecap="round"/>'+
    fishFace()+
    lemon(84,86)+onion(36,88)+leaf(52,90,-20)+leaf(60,92,15))+spark(98,36,6)+spark(22,46,4.5); };
  A.fishcurry=function(){ return bg(PEACH)+steam([46,60,74],36)+food(bowl(60,64,36,'#fff','#D9481C',
    '<path d="M28 74q32 10 64 0" fill="none" stroke="'+RED+'" stroke-width="3"/>')+
    '<rect x="40" y="56" width="16" height="11" rx="4" fill="#F7C99A"'+S2+'/><rect x="62" y="57" width="17" height="10" rx="4" fill="#F7C99A"'+S2+'/>'+
    '<path d="M44 60h8M66 61h9" stroke="#E39A5E" stroke-width="2" stroke-linecap="round"/>'+leaf(56,70,-15)+leaf(84,66,20)+dots([[34,66],[48,70],[76,70],[88,63]],'#9E2A0E',1.4)); };
  A.chickenfry=function(){ return bg(PINK)+steam([46,62,78],36)+food(plate(86,48,14)+
    drum(52,74,-18,1.05,FRY)+drum(66,66,-38,.95,'#D4501C',chickFace())+onion(30,88)+onion(40,92)+lemon(88,86)+leaf(76,92,10))+spark(98,40,6)+spark(24,52,4.5); };
  A.chickencurry=function(){ return bg(CREAM)+steam([46,60,74],30)+food(bowl(60,66,36,RED,'#E8792B',
    '<circle cx="40" cy="80" r="2.5" fill="#fff"/><circle cx="60" cy="86" r="2.5" fill="#fff"/><circle cx="80" cy="80" r="2.5" fill="#fff"/>')+
    drum(50,60,-22,.78,'#C0561E')+
    '<path d="M70 58Q76 52 84 57Q86 64 78 66Q70 65 70 58Z" fill="#C0561E"'+S2+'/><path d="M74 58q4 -2 7 0" fill="none" stroke="#F0A070" stroke-width="2" stroke-linecap="round"/>'+
    leaf(34,64,-10)+leaf(88,66,25)+dots([[30,67],[64,68],[90,62]],'#A3400F',1.5)); };
  A.egg=function(){ return bg(CREAM)+steam([48,62,76],34)+food(plate(86,48,14)+
    '<path d="M24 82Q30 64 60 64Q90 64 96 82Q60 94 24 82Z" fill="#B8461F"'+S+'/>'+
    '<ellipse cx="46" cy="68" rx="13" ry="16" fill="#fff"'+S+'/>'+face(46,68,.8)+
    '<ellipse cx="74" cy="74" rx="14" ry="11" fill="#fff"'+S+'/><circle cx="74" cy="74" r="6.5" fill="#FFB81C"'+S2+'/>'+
    onion(30,84)+leaf(90,80,30)+leaf(62,86,-10)); };
  A.beef=function(){ var cubes=[[34,70],[48,64],[62,62],[76,66],[42,76],[58,74],[72,76],[86,74]];
    return bg(PEACH)+steam([46,60,74],34)+food(plate(86,48,14)+
    '<path d="M24 82Q30 58 60 56Q90 58 96 82Q60 92 24 82Z" fill="#7A3418"'+S+'/>'+
    cubes.map(function(c){ return '<rect x="'+(c[0]-6)+'" y="'+(c[1]-5)+'" width="12" height="10" rx="3" fill="#5B240F"'+S2+'/>'; }).join('')+
    '<path d="M38 64l7 -3M66 70l8 -2M52 80l6 1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+
    leaf(30,64,-30)+leaf(84,62,30)+leaf(58,58,0)); };
  A.biryani=function(){ return bg(CREAM)+steam([46,60,74],30)+food(plate(86,48,14)+
    '<path d="M22 84Q26 46 60 42Q94 46 98 84Q60 92 22 84Z" fill="#FAE3A6"'+S+'/>'+
    '<path d="M34 72l4 -2M44 62l4 -1M70 60l4 1M80 70l4 2M54 76l4 -1M66 80l4 0M38 80l4 1M82 80l4 0" stroke="#E8862B" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M50 70l3 -1M62 70l4 1M74 74l3 0" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+
    drum(56,52,-28,.72,'#C0561E')+leaf(36,66,-30,'#4CB860')+leaf(84,62,25,'#4CB860')+lemon(28,90)+onion(92,88)); };
  A.meatrice=function(){ var chunks=[[70,72,-10],[83,68,12],[95,74,-6],[78,80,20],[90,82,-14],[66,82,6]];
    return bg(PEACH)+steam([36,52,84],32)+food(plate(86,50,14)+
    '<path d="M16 84Q20 52 44 50Q68 52 72 84Q44 92 16 84Z" fill="#FFFBEE"'+S+'/>'+
    '<path d="M28 74l4 -1M36 62l4 0M50 60l4 1M58 70l4 1M34 82l4 0M46 78l4 -1M60 80l4 0M24 80l4 1" stroke="#E9DDC2" stroke-width="2.8" stroke-linecap="round"/>'+
    '<path d="M38 68q3 -5 8 -3q-4 1 -5 5z" fill="#F3D9A0" stroke="#B98A45" stroke-width="1.2"/><path d="M50 74q3 -5 8 -3q-4 1 -5 5z" fill="#F3D9A0" stroke="#B98A45" stroke-width="1.2"/><path d="M30 76q3 -5 8 -3q-4 1 -5 5z" fill="#F3D9A0" stroke="#B98A45" stroke-width="1.2"/>'+
    '<ellipse cx="44" cy="60" rx="2" ry="1.5" fill="#5A2333"/><ellipse cx="56" cy="66" rx="2" ry="1.5" fill="#5A2333"/><ellipse cx="40" cy="78" rx="2" ry="1.5" fill="#5A2333"/>'+
    '<path d="M42 54q3 -3 6 0M52 58q2 -3 5 -1M30 66q3 -3 5 0" fill="none" stroke="#A2561E" stroke-width="2" stroke-linecap="round"/>'+
    '<ellipse cx="82" cy="80" rx="22" ry="9" fill="#7A3418"'+S2+'/>'+
    chunks.map(function(c){ return '<g transform="translate('+c[0]+' '+c[1]+') rotate('+c[2]+')"><path d="M-7 -5Q0 -8 7 -5Q9 0 6 5Q0 7 -6 5Q-9 0 -7 -5Z" fill="#5B240F"'+S2+'/><path d="M-3 -3l4 -1" stroke="#A85A34" stroke-width="2" stroke-linecap="round"/></g>'; }).join('')+
    '<path d="M76 64l4 -1M88 76l4 0" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>'+
    leaf(72,64,-30)+leaf(98,66,30)+onion(28,90)+leaf(58,92,15))+spark(100,38,5); };
  A.pulao=function(){ return bg(MINT)+steam([46,60,74],30)+food(plate(86,48,14)+
    '<path d="M22 84Q26 46 60 42Q94 46 98 84Q60 92 22 84Z" fill="#FBEFC8"'+S+'/>'+
    '<path d="M34 72l4 -2M46 58l4 -1M70 58l4 1M80 70l4 2M54 78l4 -1M66 66l4 0M40 80l4 1M84 80l4 0" stroke="#E8B04B" stroke-width="3" stroke-linecap="round"/>'+
    dots([[42,68],[58,60],[74,66],[64,78],[50,74],[84,76],[36,78]],'#5DBB5A',2.6)+dots([[48,64],[68,72],[56,84],[80,62]],'#F28C28',2.2)+
    leaf(60,48,-10,'#4CB860')+face(60,68,.75)); };
  A.ricemeals=function(){ return bg(PINK)+steam([40,56],40)+food(plate(84,50,16)+
    '<path d="M28 82Q32 58 50 56Q68 58 72 82Q50 88 28 82Z" fill="#fff"'+S+'/>'+face(50,70,.8)+
    '<path d="M74 66h20a10 6 0 0 1 -20 0Z" fill="#E1572A"'+S2+'/><ellipse cx="84" cy="66" rx="10" ry="3.5" fill="#E8792B"'+S2+'/>'+
    '<path d="M74 82h18a9 5 0 0 1 -18 0Z" fill="#F2C230"'+S2+'/><ellipse cx="83" cy="82" rx="9" ry="3.2" fill="#F5D255"'+S2+'/>'+
    '<circle cx="34" cy="92" r="7" fill="#F9E6BE"'+S2+'/>'+dots([[32,90],[36,94]],'#D9A55B',1.2)+leaf(62,90,20)); };
  A.leaf=function(){ return bg(CREAM)+steam([48,62],36)+food(
    '<path d="M14 82Q20 64 60 64Q104 64 108 80Q104 96 60 96Q18 96 14 82Z" fill="#4CAF50"'+S+'/><path d="M18 81Q60 78 106 80" fill="none" stroke="#2E7D32" stroke-width="2.5"/>'+
    '<path d="M38 82Q42 62 56 60Q70 62 74 82Q56 88 38 82Z" fill="#fff"'+S+'/>'+
    '<ellipse cx="86" cy="74" rx="8" ry="4.5" fill="#F2C230"'+S2+'/><ellipse cx="88" cy="86" rx="8" ry="4.5" fill="#E8792B"'+S2+'/><ellipse cx="26" cy="78" rx="6" ry="3.5" fill="'+RED+'"'+S2+'/><ellipse cx="28" cy="88" rx="7" ry="4" fill="#8BC34A"'+S2+'/>'+
    '<circle cx="64" cy="90" r="6" fill="#F9E6BE"'+S2+'/>'+face(56,72,.7)); };
  A.idli=function(){ var one=function(x,y){ return '<path d="M'+(x-13)+' '+y+'Q'+(x-13)+' '+(y-14)+' '+x+' '+(y-14)+'Q'+(x+13)+' '+(y-14)+' '+(x+13)+' '+y+'Q'+x+' '+(y+5)+' '+(x-13)+' '+y+'Z" fill="#fff"'+S+'/>'; };
    return bg(MINT)+steam([40,54,68],36)+food(plate(86,48,14)+one(42,80)+one(64,82)+shyFace(42,73,.6,1.1)+shyFace(64,75,.6,2.3)+one(53,68)+shyFace(53,61,.72,0)+
    bowl(88,70,11,'#fff','#E8792B')+'<path d="M80 86q6 -5 12 0q-6 4 -12 0Z" fill="#DDEFD0"'+S2+'/>'); };
  A.dosa=function(){ return bg(PEACH)+steam([46,62],28)+food(plate(86,50,14)+
    '<path d="M14 70L98 44Q108 56 100 72Z" fill="'+GOLD+'"'+S+'/>'+
    '<path d="M30 66l14 -5M50 60l16 -5M70 54l14 -4M36 70l20 -2M62 68l18 -2" stroke="#D98C1A" stroke-width="2" stroke-linecap="round"/>'+
    '<ellipse cx="101" cy="58" rx="5" ry="12.5" fill="#FBE3A8"'+S2+'/>'+
    bowl(42,80,11,'#fff','#E8792B')+'<path d="M62 86q10 -9 22 -2q-8 8 -22 2Z" fill="#DDEFD0"'+S2+'/>'+leaf(76,84,10)); };
  A.appam=function(){ var holes=[[30,76],[36,68],[46,64],[62,64],[72,68],[78,76],[72,84],[60,88],[46,88],[34,84],[40,72],[68,80]];
    return bg(CREAM)+steam([42,56],32)+food(plate(86,48,14)+
    '<path d="'+wavy(54,76,32,15,22,.05)+'" fill="#F1CF8A"'+S2+'/>'+
    '<path d="'+wavy(54,76,26,11.5,16,.04,1)+'" fill="#F8E4B6"/>'+dots(holes,'#D9A653',1.3)+
    '<ellipse cx="54" cy="76" rx="15" ry="8" fill="#FFFDF6"'+S2+'/><path d="M46 74q8 -4 16 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'+dots([[50,78],[58,77],[54,80]],'#EFE3CC',1)+
    bowl(94,70,11,'#fff','#FFF1DC')+'<rect x="89" y="68" width="4" height="3" rx="1" fill="#F28C28"/>'+pea(97,70,1.7))+spark(100,40,4.5); };
  A.puttu=function(){ var bands=[30,44,58], crumbs=[[24,62],[36,74],[50,62],[64,74],[40,60],[54,76],[68,62],[28,72]];
    return bg(MINT)+steam([36,52],38)+food(plate(86,48,14)+
    '<path d="M20 57Q46 53 70 57Q78 58 78 68Q78 78 70 79Q46 83 20 79Z" fill="#FFFBF1"'+S+'/>'+
    bands.map(function(x){ return '<path d="M'+x+' 56Q'+(x+3)+' 68 '+x+' 80" fill="none" stroke="#C9975A" stroke-width="6" stroke-linecap="round"/><path d="M'+x+' 59v2M'+(x+1)+' 66v2M'+(x+1)+' 73v2" stroke="#FFF6E2" stroke-width="1.6" stroke-linecap="round"/>'; }).join('')+
    dots(crumbs,'#E7D9BC',1.3)+
    '<path d="'+wavy(21,68,7,11.5,9,.07)+'" fill="#FFF4DE"'+S2+'/>'+dots([[19,63],[22,69],[19,74],[24,65],[23,73]],'#D9BE8C',1.2)+
    '<path d="M28 60Q46 57 66 60" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'+
    dots([[30,88],[56,90],[62,86]],'#F3E9D2',2)+
    bowl(94,72,15,'#fff','#5E2A12')+dots([[87,71],[94,73],[101,71],[90,69],[97,69]],'#C9874A',2.5)+leaf(84,90,15))+spark(100,40,4.5); };
  A.idiyappam=function(){ var hop=function(x,y,rx,ry){ return '<path d="'+wavy(x,y+3,rx,ry,20,.05)+'" fill="#EFE5CF"'+S2+'/>'+
      '<path d="'+wavy(x,y,rx,ry,20,.05)+'" fill="#FFFEF8"'+S2+'/>'+
      [.78,.56,.34].map(function(k,i){ return '<path d="'+wavy(x,y,rx*k,ry*k,13-i*3,.09,i*1.3)+'" fill="none" stroke="#D3C09A" stroke-width="1.1"/>'; }).join('')+
      '<path d="M'+(x-rx*.62)+' '+y+'q'+(rx*.3)+' -'+(ry*.35)+' '+(rx*.6)+' 0t'+(rx*.6)+' 0" fill="none" stroke="#D3C09A" stroke-width="1"/>'; };
    return bg(PINK)+steam([42,58],32)+food(plate(86,48,14)+hop(48,60,22,9)+hop(36,75,21,9)+hop(66,77,21,9)+
    bowl(94,62,10,'#fff','#FFF1DC')+pea(91,61,1.8)+pea(97,62,1.8)+leaf(92,82,20))+spark(100,40,4.5); };
  A.upma=function(){ var grains=[[30,78],[38,66],[50,60],[60,70],[44,82],[66,80],[34,72],[54,74],[46,68],[62,62]];
    return bg(MINT)+steam([36,52],34)+food(plate(86,48,14)+
    '<path d="M18 80Q20 66 28 60Q30 54 38 54Q44 50 50 53Q58 52 62 57Q72 62 74 80Q46 90 18 80Z" fill="#FBF1D6"'+S+'/>'+
    dots(grains,'#E8D8AE',1.2)+
    dots([[32,74],[42,62],[54,66],[48,78],[62,74],[38,82],[58,58]],D,1.3)+
    '<rect x="36" y="68" width="4" height="4" rx="1" fill="#F28C28"/><rect x="56" y="76" width="4" height="4" rx="1" fill="#F28C28"/><rect x="48" y="57" width="4" height="4" rx="1" fill="#F28C28"/>'+
    pea(44,74,2.2)+pea(60,66,2.2)+pea(30,80,2.2)+
    leaf(40,56,-30,'#2F7D3A')+leaf(52,54,25,'#2F7D3A')+
    banana(88,80,1.05))+spark(98,42,4.5); };
  A.roti=function(){ var r=function(y){ return '<ellipse cx="44" cy="'+y+'" rx="26" ry="9" fill="#EAC685"'+S+'/>'; };
    return bg(PEACH)+steam([42,58],30)+food(plate(86,50,14)+r(82)+r(76)+r(70)+dots([[34,68],[46,72],[54,67],[40,70]],'#B87A35',1.8)+
    '<path d="M30 68q14 -4 28 0" fill="none" stroke="#F6DDAA" stroke-width="2"/>'+
    bowl(86,74,13,'#fff','#C9431C')+leaf(84,72,10)); };
  A.kappa=function(){ var cubes=[[24,80,-8],[38,82,6],[52,81,-4],[30,70,10],[44,70,-6],[37,59,4],[57,70,12]];
    var cube=function(c){ return '<g transform="translate('+c[0]+' '+c[1]+') rotate('+c[2]+')"><rect x="-7" y="-6" width="14" height="12" rx="3.5" fill="#F8DC7E"'+S2+'/><path d="M-4 -2.5h8" stroke="#FFF6CF" stroke-width="2" stroke-linecap="round"/><path d="M-7 3h14" stroke="#E2B94E" stroke-width="1.4"/></g>'; };
    return bg(PINK)+steam([36,52,88],30)+food(plate(86,48,14)+cubes.map(cube).join('')+
    dots([[30,64],[46,76],[52,66],[26,76]],D,1.1)+leaf(44,56,-25,'#2F7D3A')+leaf(60,62,30,'#2F7D3A')+dots([[34,76],[48,64]],RED,1.3)+
    '<rect x="'+(88-6)+'" y="83" width="12" height="7" rx="3" fill="#fff"'+S2+'/>'+
    '<path d="M70 66Q70 86 88 86Q106 86 106 66Z" fill="#fff"'+S+'/><path d="M72 76q16 6 32 0" fill="none" stroke="'+RED+'" stroke-width="2.5"/>'+
    '<ellipse cx="88" cy="66" rx="18" ry="6" fill="#D23A16"'+S+'/>'+
    '<rect x="80" y="58" width="15" height="9" rx="3.5" fill="#F7C99A"'+S2+'/><path d="M83 61h9" stroke="#E39A5E" stroke-width="1.8" stroke-linecap="round"/><path d="M82 66q3 3 6 0" fill="#D23A16"/>'+
    chilli(98,62,-30)+dots([[76,66],[94,68]],'#8E1F08',1.3))+spark(100,38,4.5); };
  A.paneer=function(){ var cube=function(x,y){ return '<rect x="'+(x-6)+'" y="'+(y-5)+'" width="12" height="10" rx="2.5" fill="#FFFBF0"'+S2+'/>'; };
    return bg(PINK)+steam([46,60,74],34)+food(bowl(60,64,36,'#2D2D2D','#E06A26','<path d="M30 76q30 10 60 0" fill="none" stroke="#F6B6C1" stroke-width="3"/>')+
    cube(44,62)+cube(60,60)+cube(74,64)+cube(52,68)+'<path d="M36 64q3 -4 6 0M80 60q3 -4 6 0" stroke="#3E9B4F" stroke-width="3" fill="none" stroke-linecap="round"/>'+leaf(66,68,15)); };
  A.dal=function(){ return bg(CREAM)+steam([46,60,74],34)+food(bowl(60,64,36,'#fff','#F2B632','<path d="M28 74q32 10 64 0" fill="none" stroke="#E11936" stroke-width="3"/><path d="M32 82q28 8 56 0" fill="none" stroke="#F6B6C1" stroke-width="3"/>')+
    dots([[46,62],[58,66],[70,62],[52,60],[78,65]],'#8A4A1C',1.6)+chilli(62,62,-15)+leaf(42,66,-15,'#4CB860')+leaf(80,62,20,'#4CB860')); };
  A.poha=function(){ var flakes=[[30,62,-20],[40,56,15],[52,52,-10],[64,53,25],[76,57,-15],[86,62,10],[36,66,30],[48,62,-30],[60,60,5],[72,63,-25],[82,67,20],[44,70,10],[56,68,-15],[68,70,30],[28,70,0],[92,68,-20]];
    return bg(PEACH)+steam([44,60,76],30)+food(
    '<rect x="48" y="88" width="24" height="7" rx="3" fill="#3F8FD0"'+S2+'/>'+
    '<path d="M14 66Q16 92 60 92Q104 92 106 66Z" fill="#3F8FD0"'+S+'/>'+
    dots([[30,78],[46,84],[62,86],[78,84],[92,78]],'#fff',2.4)+
    '<path d="M16 66Q24 46 60 44Q96 46 104 66Q60 74 16 66Z" fill="#F7D33A"'+S+'/>'+
    flakes.map(function(f){ return '<ellipse cx="0" cy="0" rx="3.6" ry="1.8" transform="translate('+f[0]+' '+f[1]+') rotate('+f[2]+')" fill="#FFE98A" stroke="#D9A90F" stroke-width=".8"/>'; }).join('')+
    pea(34,60)+pea(58,57)+pea(80,61)+pea(50,67)+pea(70,66)+
    '<ellipse cx="44" cy="58" rx="3" ry="2" fill="#C9874A" stroke="#7A4A1C" stroke-width=".9"/><ellipse cx="66" cy="60" rx="3" ry="2" fill="#C9874A" stroke="#7A4A1C" stroke-width=".9"/><ellipse cx="88" cy="66" rx="3" ry="2" fill="#C9874A" stroke="#7A4A1C" stroke-width=".9"/><ellipse cx="26" cy="66" rx="3" ry="2" fill="#C9874A" stroke="#7A4A1C" stroke-width=".9"/>'+
    leaf(52,48,-25,'#3E9B4F')+leaf(74,52,20,'#3E9B4F')+leaf(38,64,10,'#3E9B4F')+
    '<g transform="translate(92 50) rotate(-25)"><path d="M-9 0A9 9 0 0 0 9 0Z" fill="#FFD43B"'+S2+'/><path d="M-6 1.5A6.5 6.5 0 0 0 6 1.5" fill="none" stroke="#FFF3B0" stroke-width="2"/><path d="M0 0v6M0 0l-5 4M0 0l5 4" stroke="#F0A800" stroke-width="1.4" stroke-linecap="round"/></g>')+spark(22,40,4.5); };
  A.pavbhaji=function(){ var bun=function(x){ return '<path d="M'+(x-13)+' 76Q'+(x-13)+' 58 '+x+' 58Q'+(x+13)+' 58 '+(x+13)+' 76Z" fill="#E9A23B"'+S+'/><path d="M'+(x-8)+' 64q8 -4 16 0" fill="none" stroke="#FFD27F" stroke-width="2.5" stroke-linecap="round"/>'; };
    return bg(PEACH)+steam([70,86],34)+food(plate(86,50,14)+bun(30)+bun(52)+'<rect x="36" y="54" width="10" height="6" rx="2" fill="#FFE680"'+S2+'/>'+
    '<path d="M64 84Q66 64 80 62Q96 64 98 84Q80 90 64 84Z" fill="#D9481C"'+S+'/>'+dots([[74,72],[84,70],[90,78]],'#fff',1.8)+onion(78,80)+leaf(86,66,20)+lemon(40,90)); };
  A.friedrice=function(){ var ball=function(x,y){ return '<circle cx="'+x+'" cy="'+y+'" r="7" fill="#9C2F16"'+S2+'/><circle cx="'+(x-2)+'" cy="'+(y-3)+'" r="2" fill="#E07055"/>'; };
    return bg(CREAM)+steam([44,58],32)+food(plate(86,50,14)+
    '<path d="M20 84Q24 54 50 52Q76 54 80 84Q50 90 20 84Z" fill="#F3D9A4"'+S+'/>'+
    dots([[32,74],[44,62],[56,70],[38,80],[64,78],[50,78]],'#5DBB5A',2.4)+dots([[40,70],[52,62],[60,74],[46,82]],'#F28C28',2.2)+dots([[36,66],[58,64],[68,80]],RED,1.8)+
    ball(86,74)+ball(98,80)+ball(84,86)+'<path d="M76 40l26 30M82 38l24 30" stroke="#C88A3A" stroke-width="3" stroke-linecap="round"/>'); };
  A.payasam=function(){ return bg(PINK)+steam([48,62,76],32)+food(
    '<path d="M32 52h56l-6 34a10 6 0 0 1 -10 6h-24a10 6 0 0 1 -10 -6Z" fill="#fff"'+S+'/>'+
    '<ellipse cx="60" cy="52" rx="28" ry="8" fill="#F5E2C0"'+S+'/>'+
    '<path d="M48 52q4 -4 7 0M64 54q4 -4 7 0" fill="none" stroke="#D9A066" stroke-width="3" stroke-linecap="round"/>'+dots([[58,50],[72,50],[44,54]],'#7A2E4A',2.2)+
    face(60,72,.8)+'<path d="M82 46l14 -18" stroke="#C0C0C0" stroke-width="4" stroke-linecap="round"/>'); };
  A.bowl=function(){ return bg(PINK)+steam([46,60,74],34)+food(bowl(60,64,36,RED,'#F5A04A','<circle cx="44" cy="80" r="3" fill="#fff"/><circle cx="76" cy="80" r="3" fill="#fff"/>')+face(60,82,.9)+leaf(52,64,-10)+leaf(68,64,15)); };
  A.rest=function(){ return bg('#EEEDF3')+food(plate(84,46,14)+
    '<path d="M68 34a16 16 0 1 0 12 26a13 13 0 1 1 -12 -26Z" fill="#FFD43B"'+S2+'/>'+
    '<path d="M38 44h8l-8 8h8M28 58h6l-6 6h6" fill="none" stroke="#8C87A6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>')+spark(90,40,4)+spark(30,34,3.5); };

  /* ---------- meal text -> icon ---------- */
  var NONVEG=/chicken|mutton|beef|fish|egg|meat|erachi|mandi|majboos|prawn|kebab/i;
  var RULES=[
    ['fishfry',/fish (fry|tawa)/i],
    ['chickenfry',/chicken (fry|roast)|pepper chicken(?! curry)/i],
    ['meatrice',/erachi cho|beef palli|ghee rice[\s\S]*(beef|mutton|meat)|(beef|mutton|meat)[\s\S]*ghee rice/i],
    ['biryani',/biryani|ghee rice|mandi|majboos|pula[vo]|erachi cho/i],
    ['leaf',/sadhya|pothichoru|chatt?y choru|chatti choru/i],
    ['kappa',/kappa|tapioca/i],
    ['friedrice',/fried rice|manchurian/i],
    ['pavbhaji',/pav bhaji/i],
    ['poha',/poha/i],
    ['idli',/idl[iy]/i],
    ['dosa',/dosa/i],
    ['appam',/appam/i],
    ['idiyappam',/idiyappam/i],
    ['puttu',/puttu/i],
    ['upma',/uppumavu|upma/i],
    ['fishcurry',/fish (curry|mango|masala)|fish/i],
    ['chickencurry',/chicken/i],
    ['beef',/beef|mutton/i],
    ['egg',/egg/i],
    ['paneer',/paneer/i],
    ['dal',/rajma|dal|chole|chana|kadhi/i],
    ['roti',/chap+at+h?i|chapati|porat+ha|porotta|parotta|roti|naan/i],
    ['ricemeals',/rice/i],
    ['payasam',/payasam|kheer/i]
  ];
  function pick(text){
    var t=String(text||'').trim(); if(!t) return 'rest';
    for(var i=0;i<RULES.length;i++){
      if(RULES[i][1].test(t)){
        var k=RULES[i][0];
        /* idiyappam also contains "appam": keep the longer word */
        if(k==='appam' && /idiyappam/i.test(t)) k='idiyappam';
        if(k==='biryani' && !NONVEG.test(t)) k='pulao';
        return k;
      }
    }
    return 'bowl';
  }
  var seq=0;
  function svg(key,size){
    var f=A[key]||A.bowl; size=size||52; J=(seq++*1.37)%4;
    return '<svg viewBox="0 0 120 120" width="'+size+'" height="'+size+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+f()+'</svg>';
  }
  /* highlight tags; hot ones get the red style */
  var TAGS=[
    ['Fish fry',/fish fry/i,1],['Fish tawa',/fish tawa/i,1],['Chicken fry',/chicken fry/i,1],['Pepper chicken',/pepper chicken(?! curry)/i,1],['Chicken roast',/chicken roast/i,1],
    ['Biryani',/biryani/i,0],['Ghee rice',/ghee rice/i,0],['Mandi',/mandi/i,0],['Majboos',/majboos/i,0],['Erachi choru',/erachi cho/i,0],
    ['Sadhya',/sadhya/i,0],['Pothichoru',/pothichoru/i,0],['Chatti choru',/chatt?y choru|chatti choru/i,0],
    ['Fish curry',/fish (curry|mango|masala)/i,0],['Chicken curry',/chicken (curry|masala|hyderabadi)|kadai chicken|pepper chicken curry/i,0],['Beef',/beef/i,0],['Paneer',/paneer/i,0],['Egg',/egg/i,0],['Payasam',/payasam|kheer/i,0]
  ];
  var HOT={}; TAGS.forEach(function(x){ if(x[2]) HOT[x[0]]=1; });
  function tags(text){ var t=String(text||''), out=[]; TAGS.forEach(function(x){ if(x[1].test(t)) out.push(x[0]); }); return out; }
  function hot(tag){ return !!HOT[tag]; }
  function esc(t){ return String(t).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function pills(text,max){ var a=tags(text); a.sort(function(x,y){ return hot(y)-hot(x); }); if(max) a=a.slice(0,max);
    return a.length?'<span class="ta-pills">'+a.map(function(x){ return '<span class="ta-pill'+(hot(x)?' hot':'')+'">'+(hot(x)?'🔥 ':'')+esc(x)+'</span>'; }).join('')+'</span>':''; }

  /* ---------- styles + scroll animation ---------- */
  var CSS='.ta-art{display:inline-block;flex:none;line-height:0}.ta-art svg{display:block;width:100%;height:100%;overflow:visible}'+
    '.ta-art .ta-steam path{opacity:0;transform-box:fill-box;transform-origin:50% 100%}'+
    '.ta-art.ta-in .ta-steam path{animation:ta-rise 2.6s ease-in-out infinite}.ta-art.ta-in .ta-steam path:nth-child(2){animation-delay:.85s}.ta-art.ta-in .ta-steam path:nth-child(3){animation-delay:1.7s}'+
    '@keyframes ta-rise{0%{opacity:0;transform:translateY(10px) scale(.85)}20%{opacity:1}65%{opacity:.5;transform:translateY(-6px) translateX(1.5px) scale(1)}100%{opacity:0;transform:translateY(-18px) translateX(-1px) scale(1.15)}}'+
    /* faces: blinks squash the eye group, pupils slide, wink swaps in a closed arc */
    '.ta-art .ta-blink,.ta-art .ta-blink2,.ta-art .ta-wink,.ta-art .ta-sleepy,.ta-art .ta-look,.ta-art .ta-brow,.ta-art .ta-blush,.ta-art .ta-sweat,.ta-art .ta-winkarc{transform-box:fill-box;transform-origin:center}'+
    '.ta-art .ta-tail{transform-box:fill-box;transform-origin:0% 50%}.ta-art .ta-sweat,.ta-art .ta-winkarc{opacity:0}'+
    '.ta-art.ta-in .ta-blink{animation:ta-blink 3.6s ease-in-out infinite}.ta-art.ta-in .ta-blink2{animation:ta-blink 5.2s ease-in-out infinite}'+
    '@keyframes ta-blink{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.08)}}'+
    '.ta-art.ta-in .ta-look{animation:ta-look 4s ease-in-out infinite}'+
    '@keyframes ta-look{0%,12%{transform:translateX(0)}22%,42%{transform:translateX(-1.8px)}54%,76%{transform:translateX(1.8px)}88%,100%{transform:translateX(0)}}'+
    '.ta-art.ta-in .ta-wink{animation:ta-wink 4.4s ease-in-out infinite}.ta-art.ta-in .ta-winkarc{animation:ta-winkarc 4.4s ease-in-out infinite}'+
    '@keyframes ta-wink{0%,60%,86%,100%{transform:scaleY(1);opacity:1}64%,82%{transform:scaleY(.1);opacity:0}}'+
    '@keyframes ta-winkarc{0%,60%,86%,100%{opacity:0}64%,82%{opacity:1}}'+
    '.ta-art.ta-in .ta-brow{animation:ta-brow 1.1s ease-in-out infinite}@keyframes ta-brow{0%,100%{transform:translateY(0)}40%{transform:translateY(-2.2px)}}'+
    '.ta-art.ta-in .ta-sleepy{animation:ta-sleepy 5s ease-in-out infinite}'+
    '@keyframes ta-sleepy{0%,58%,100%{transform:scaleY(1)}70%,80%{transform:scaleY(.12)}88%{transform:scaleY(.7)}}'+
    '.ta-art.ta-in .ta-blush{animation:ta-blush 2.6s ease-in-out infinite}@keyframes ta-blush{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}'+
    '.ta-art.ta-in .ta-sweat{animation:ta-sweat 3s ease-in infinite}'+
    '@keyframes ta-sweat{0%,30%{opacity:0;transform:translateY(-3px) scale(.6)}42%{opacity:1;transform:translateY(0) scale(1)}80%{opacity:.9;transform:translateY(7px)}100%{opacity:0;transform:translateY(11px)}}'+
    '.ta-art.ta-in .ta-tail{animation:ta-fan .55s ease-in-out infinite alternate}@keyframes ta-fan{0%{transform:rotate(-11deg)}100%{transform:rotate(11deg)}}'+
    '.ta-art .ta-food{transform-box:fill-box;transform-origin:50% 100%}'+
    '.ta-art.ta-in .ta-food{animation:ta-pop .75s cubic-bezier(.3,1.6,.5,1) both,ta-bob 3.4s ease-in-out .75s infinite}'+
    '@keyframes ta-pop{0%{transform:scale(.55) rotate(-8deg)}60%{transform:scale(1.07) rotate(3deg)}100%{transform:none}}'+
    '@keyframes ta-bob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-3px) rotate(-1.5deg)}}'+
    '.ta-art .ta-spark{opacity:0;transform-box:fill-box;transform-origin:center}.ta-art.ta-in .ta-spark{animation:ta-twinkle 1.9s ease-in-out infinite}.ta-art.ta-in .ta-spark+.ta-spark{animation-delay:.9s}'+
    '@keyframes ta-twinkle{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1)}}'+
    '.ta-pills{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}.ta-pill{font-size:11.5px;font-weight:600;line-height:1;padding:5px 8px;border-radius:999px;background:#FFF1DA;color:#7a5a2a;white-space:nowrap}'+
    '.ta-pill.hot{background:#E11936;color:#fff;box-shadow:0 2px 6px rgba(225,25,54,.25)}'+
    '@media (prefers-reduced-motion:reduce){.ta-art.ta-in .ta-food,.ta-art.ta-in .ta-steam path,.ta-art.ta-in .ta-spark,.ta-art.ta-in .ta-blink,.ta-art.ta-in .ta-blink2,.ta-art.ta-in .ta-look,.ta-art.ta-in .ta-wink,.ta-art.ta-in .ta-winkarc,.ta-art.ta-in .ta-brow,.ta-art.ta-in .ta-sleepy,.ta-art.ta-in .ta-blush,.ta-art.ta-in .ta-sweat,.ta-art.ta-in .ta-tail{animation:none}.ta-art .ta-steam path{opacity:.6}.ta-art .ta-spark{opacity:.9}}';
  function style(){ if(document.getElementById('ta-style')) return; var st=document.createElement('style'); st.id='ta-style'; st.textContent=CSS; document.head.appendChild(st); }
  var io=null, seen=[];
  function observe(root){
    if(typeof document==='undefined') return; style();
    root=root||document; var els=root.querySelectorAll('.ta-art:not([data-ta])');
    if(!('IntersectionObserver' in w)){ for(var i=0;i<els.length;i++){ els[i].setAttribute('data-ta','1'); els[i].classList.add('ta-in'); } return; }
    if(!io) io=new IntersectionObserver(function(en){ en.forEach(function(e){ e.target.classList.toggle('ta-in',e.isIntersecting); }); },{threshold:.35});
    seen=seen.filter(function(el){ if(el.isConnected) return true; io.unobserve(el); return false; });
    for(var j=0;j<els.length;j++){ els[j].setAttribute('data-ta','1'); io.observe(els[j]); seen.push(els[j]); }
  }
  function art(text,size){ var k=pick(text); return '<span class="ta-art" data-k="'+k+'" style="width:'+(size||52)+'px;height:'+(size||52)+'px">'+svg(k,size)+'</span>'; }
  w.TaybArt={pick:pick,svg:svg,tags:tags,hot:hot,pills:pills,observe:observe,art:art,keys:Object.keys(A)};
  if(typeof document!=='undefined'){ if(document.head) style(); else document.addEventListener('DOMContentLoaded',style); }
})(window);
