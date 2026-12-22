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
  function spark(x,y,r){ return '<path class="ta-spark" d="M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'Z" fill="#FFC83D"/>'; }
  function leaf(x,y,rot,c){ return '<ellipse cx="0" cy="0" rx="6" ry="2.8" transform="translate('+x+' '+y+') rotate('+rot+')" fill="'+(c||GREEN)+'"/>'; }
  function lemon(x,y){ return '<path d="M'+(x-8)+' '+y+'A8 8 0 0 0 '+(x+8)+' '+y+'Z" fill="#FFD43B"'+S2+'/><path d="M'+x+' '+y+'v6M'+x+' '+y+'l-5 4M'+x+' '+y+'l5 4" stroke="#F0A800" stroke-width="1.5" stroke-linecap="round"/>'; }
  function onion(x,y){ return '<ellipse cx="'+x+'" cy="'+y+'" rx="6" ry="3.2" fill="none" stroke="#C2477A" stroke-width="2"/><ellipse cx="'+x+'" cy="'+y+'" rx="3" ry="1.5" fill="none" stroke="#C2477A" stroke-width="1.5"/>'; }
  function dots(arr,c,r){ return arr.map(function(p){ return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(r||1.6)+'" fill="'+c+'"/>'; }).join(''); }
  function drum(x,y,rot,sc,col){
    return '<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+sc+')">'+
      '<rect x="12" y="-3.5" width="15" height="7" rx="3" fill="#FFF8EC"'+S2+'/><circle cx="28" cy="-4" r="4" fill="#FFF8EC"'+S2+'/><circle cx="28" cy="4" r="4" fill="#FFF8EC"'+S2+'/><rect x="20" y="-3" width="7" height="6" fill="#FFF8EC"/>'+
      '<path d="M-20 0C-20 -17 4 -18 14 -6L14 6C4 18 -20 17 -20 0Z" fill="'+(col||FRY)+'"'+S+'/>'+
      dots([[-12,-5],[-6,4],[0,-8],[4,3],[-14,6],[6,-2]],FRY2,1.6)+'<path d="M-14 -8q6 -5 13 -3" fill="none" stroke="#FFC48A" stroke-width="2.5" stroke-linecap="round"/></g>';
  }
  function chilli(x,y,rot){ return '<g transform="translate('+x+' '+y+') rotate('+rot+')"><path d="M-9 0q8 -5 16 -1q-6 6 -16 1z" fill="'+RED+'"'+S2+'/><path d="M7 -1l4 -2" stroke="'+GREEN+'" stroke-width="2.5" stroke-linecap="round"/></g>'; }
  function food(inner){ return '<g class="ta-food">'+inner+'</g>'; }

  /* ---------- the icons (viewBox 0 0 120 120) ---------- */
  var A={};
  A.fishfry=function(){ return bg(PINK)+steam([44,60,76],38)+food(plate(84,48,15)+
    '<path d="M86 66L104 52Q99 66 104 80Z" fill="'+FRY+'"'+S+'/>'+
    '<path d="M22 68Q48 42 88 66Q48 92 22 68Z" fill="'+FRY+'"'+S+'/>'+
    '<path d="M52 56q5 10 0 22M63 57q5 9 0 19M74 60q4 6 0 13" fill="none" stroke="'+FRY2+'" stroke-width="2.5" stroke-linecap="round"/>'+
    dots([[44,64],[48,72],[58,68],[69,65],[80,67],[40,70]],'#B8461F',1.5)+
    '<path d="M30 60q10 -8 22 -7" fill="none" stroke="#FFC48A" stroke-width="2.5" stroke-linecap="round"/>'+
    '<circle cx="33" cy="65" r="4.5" fill="#fff"'+S2+'/><circle cx="34" cy="65" r="2" fill="'+D+'"/>'+
    lemon(84,86)+onion(36,88)+leaf(52,90,-20)+leaf(60,92,15))+spark(98,36,6)+spark(22,46,4.5); };
  A.fishcurry=function(){ return bg(PEACH)+steam([46,60,74],36)+food(bowl(60,64,36,'#fff','#D9481C',
    '<path d="M28 74q32 10 64 0" fill="none" stroke="'+RED+'" stroke-width="3"/>')+
    '<rect x="40" y="56" width="16" height="11" rx="4" fill="#F7C99A"'+S2+'/><rect x="62" y="57" width="17" height="10" rx="4" fill="#F7C99A"'+S2+'/>'+
    '<path d="M44 60h8M66 61h9" stroke="#E39A5E" stroke-width="2" stroke-linecap="round"/>'+leaf(56,70,-15)+leaf(84,66,20)+dots([[34,66],[48,70],[76,70],[88,63]],'#9E2A0E',1.4)); };
  A.chickenfry=function(){ return bg(PINK)+steam([46,62,78],36)+food(plate(86,48,14)+
    drum(52,74,-18,1.05,FRY)+drum(66,66,-38,.95,'#D4501C')+onion(30,88)+onion(40,92)+lemon(88,86)+leaf(76,92,10))+spark(98,40,6)+spark(24,52,4.5); };
  A.chickencurry=function(){ return bg(CREAM)+steam([46,60,74],34)+food(bowl(60,66,36,RED,'#E8792B',
    '<circle cx="40" cy="80" r="2.5" fill="#fff"/><circle cx="60" cy="86" r="2.5" fill="#fff"/><circle cx="80" cy="80" r="2.5" fill="#fff"/>')+
    '<g transform="translate(52 62) rotate(-25) scale(.62)"><rect x="12" y="-3.5" width="15" height="7" rx="3" fill="#FFF8EC"'+S2+'/><circle cx="28" cy="-4" r="4" fill="#FFF8EC"'+S2+'/><circle cx="28" cy="4" r="4" fill="#FFF8EC"'+S2+'/><path d="M-20 0C-20 -14 4 -15 14 -6L14 6C4 15 -20 14 -20 0Z" fill="#C0561E"'+S+'/></g>'+
    leaf(40,66,-10)+leaf(78,68,25)+dots([[36,62],[70,70],[86,64]],'#A3400F',1.5)); };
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
    return bg(MINT)+steam([40,54,68],36)+food(plate(86,48,14)+one(42,80)+one(64,82)+one(53,68)+face(53,60,.6)+face(42,72,.6)+face(64,74,.6)+
    bowl(88,70,11,'#fff','#E8792B')+'<path d="M80 86q6 -5 12 0q-6 4 -12 0Z" fill="#DDEFD0"'+S2+'/>'); };
  A.dosa=function(){ return bg(PEACH)+steam([46,62],28)+food(plate(86,50,14)+
    '<path d="M14 70L98 44Q108 56 100 72Z" fill="'+GOLD+'"'+S+'/>'+
    '<path d="M30 66l14 -5M50 60l16 -5M70 54l14 -4M36 70l20 -2M62 68l18 -2" stroke="#D98C1A" stroke-width="2" stroke-linecap="round"/>'+
    '<ellipse cx="101" cy="58" rx="5" ry="12.5" fill="#FBE3A8"'+S2+'/>'+
    bowl(42,80,11,'#fff','#E8792B')+'<path d="M62 86q10 -9 22 -2q-8 8 -22 2Z" fill="#DDEFD0"'+S2+'/>'+leaf(76,84,10)); };
  A.appam=function(){ return bg(CREAM)+steam([50,64],34)+food(plate(86,48,14)+
    '<ellipse cx="54" cy="76" rx="32" ry="15" fill="#FBF0D6"'+S+'/>'+
    '<ellipse cx="54" cy="76" rx="27" ry="12" fill="none" stroke="#D9A55B" stroke-width="1.6" stroke-dasharray="2 3"/>'+
    '<ellipse cx="54" cy="75" rx="15" ry="8" fill="#fff"'+S2+'/>'+face(54,74,.6)+
    bowl(92,76,10,'#fff','#FFF3E0','')+dots([[89,76],[95,75]],'#F28C28',1.8)); };
  A.puttu=function(){ return bg(PEACH)+steam([42,56],26)+food(plate(88,48,13)+
    '<path d="M32 40h26v42a13 4 0 0 1 -26 0Z" fill="#F7EEDC"'+S+'/>'+
    '<path d="M32 52h26M32 66h26" stroke="#fff" stroke-width="5"/><path d="M33 52h24M33 66h24" stroke="#E3D3B2" stroke-width="1.5" stroke-dasharray="2 2"/>'+
    '<ellipse cx="45" cy="40" rx="13" ry="4" fill="#fff"'+S+'/>'+face(45,74,.7)+
    bowl(80,78,14,'#fff','#7A3B1A')+dots([[74,77],[80,79],[86,77],[78,75]],'#D9A066',2.2)); };
  A.idiyappam=function(){ var nest=function(x,y,r){ return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#FFFDF6"'+S+'/><path d="M'+(x-r+4)+' '+y+'q4 -5 8 0t8 0t8 0M'+(x-r+5)+' '+(y-5)+'q4 -4 8 0t8 0M'+(x-r+5)+' '+(y+5)+'q4 4 8 0t8 0" fill="none" stroke="#E5D3AE" stroke-width="1.6"/>'; };
    return bg(PINK)+steam([44,60],36)+food(plate(86,48,14)+nest(40,78,14)+nest(64,80,14)+nest(52,66,13)+face(52,64,.6)+
    bowl(90,76,10,'#fff','#FFF3E0')+dots([[87,76],[93,75]],'#5DBB5A',1.8)); };
  A.upma=function(){ return bg(CREAM)+steam([42,56],34)+food(plate(86,48,14)+
    '<path d="M22 84Q26 56 48 54Q70 56 74 84Q48 90 22 84Z" fill="#F6E2A0"'+S+'/>'+
    dots([[34,74],[46,64],[58,72],[40,82],[62,80]],'#5DBB5A',2.4)+dots([[42,72],[54,64],[50,80]],'#F28C28',1.8)+dots([[38,68],[52,74],[60,64],[46,78]],D,1)+face(48,72,.6)+
    '<path d="M72 68Q88 92 104 70" fill="none" stroke="#2D2D2D" stroke-width="13" stroke-linecap="round"/><path d="M72 68Q88 92 104 70" fill="none" stroke="#FFD43B" stroke-width="8" stroke-linecap="round"/><path d="M78 74Q88 84 98 74" fill="none" stroke="#F0B800" stroke-width="2" stroke-linecap="round"/><path d="M104 70l3 -4" stroke="#7A5A2A" stroke-width="3" stroke-linecap="round"/>'); };
  A.roti=function(){ var r=function(y){ return '<ellipse cx="44" cy="'+y+'" rx="26" ry="9" fill="#EAC685"'+S+'/>'; };
    return bg(PEACH)+steam([42,58],30)+food(plate(86,50,14)+r(82)+r(76)+r(70)+dots([[34,68],[46,72],[54,67],[40,70]],'#B87A35',1.8)+
    '<path d="M30 68q14 -4 28 0" fill="none" stroke="#F6DDAA" stroke-width="2"/>'+
    bowl(86,74,13,'#fff','#C9431C')+leaf(84,72,10)); };
  A.kappa=function(){ return bg(MINT)+steam([42,56,82],34)+food(plate(86,48,14)+
    '<path d="M20 84Q22 58 46 56Q70 58 72 84Q46 90 20 84Z" fill="#F7D654"'+S+'/>'+
    dots([[32,74],[44,66],[56,72],[40,80],[60,80]],'#E5B82C',2.6)+leaf(38,62,-20)+leaf(52,60,20)+face(46,72,.6)+
    bowl(86,74,13,'#fff','#D9481C')+'<rect x="80" y="70" width="10" height="6" rx="2" fill="#F7C99A"'+S2+'/>'); };
  A.paneer=function(){ var cube=function(x,y){ return '<rect x="'+(x-6)+'" y="'+(y-5)+'" width="12" height="10" rx="2.5" fill="#FFFBF0"'+S2+'/>'; };
    return bg(PINK)+steam([46,60,74],34)+food(bowl(60,64,36,'#2D2D2D','#E06A26','<path d="M30 76q30 10 60 0" fill="none" stroke="#F6B6C1" stroke-width="3"/>')+
    cube(44,62)+cube(60,60)+cube(74,64)+cube(52,68)+'<path d="M36 64q3 -4 6 0M80 60q3 -4 6 0" stroke="#3E9B4F" stroke-width="3" fill="none" stroke-linecap="round"/>'+leaf(66,68,15)); };
  A.dal=function(){ return bg(CREAM)+steam([46,60,74],34)+food(bowl(60,64,36,'#fff','#F2B632','<path d="M28 74q32 10 64 0" fill="none" stroke="#E11936" stroke-width="3"/><path d="M32 82q28 8 56 0" fill="none" stroke="#F6B6C1" stroke-width="3"/>')+
    dots([[46,62],[58,66],[70,62],[52,60],[78,65]],'#8A4A1C',1.6)+chilli(62,62,-15)+leaf(42,66,-15,'#4CB860')+leaf(80,62,20,'#4CB860')); };
  A.poha=function(){ return bg(MINT)+steam([46,62],34)+food(plate(86,48,14)+
    '<path d="M24 84Q28 56 54 54Q80 56 84 84Q54 90 24 84Z" fill="#F7DE6A"'+S+'/>'+
    '<path d="M34 74l5 -1M48 64l5 0M62 66l5 1M44 80l5 0M66 78l5 -1" stroke="#E5B82C" stroke-width="2.5" stroke-linecap="round"/>'+
    dots([[38,68],[58,72],[70,72],[50,76]],'#B5651D',2.6)+leaf(46,60,-20)+leaf(64,60,25)+face(54,70,.6)+lemon(92,86)); };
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
  function svg(key,size){
    var f=A[key]||A.bowl; size=size||52;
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
    '@keyframes ta-rise{0%{opacity:0;transform:translateY(10px)}25%{opacity:.9}70%{opacity:.45}100%{opacity:0;transform:translateY(-14px)}}'+
    '.ta-art .ta-food{transform-box:fill-box;transform-origin:50% 100%}'+
    '.ta-art.ta-in .ta-food{animation:ta-pop .75s cubic-bezier(.3,1.6,.5,1) both,ta-bob 3.4s ease-in-out .75s infinite}'+
    '@keyframes ta-pop{0%{transform:scale(.55) rotate(-8deg)}60%{transform:scale(1.07) rotate(3deg)}100%{transform:none}}'+
    '@keyframes ta-bob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-3px) rotate(-1.5deg)}}'+
    '.ta-art .ta-spark{opacity:0;transform-box:fill-box;transform-origin:center}.ta-art.ta-in .ta-spark{animation:ta-twinkle 1.9s ease-in-out infinite}.ta-art.ta-in .ta-spark+.ta-spark{animation-delay:.9s}'+
    '@keyframes ta-twinkle{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1)}}'+
    '.ta-pills{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}.ta-pill{font-size:11.5px;font-weight:600;line-height:1;padding:5px 8px;border-radius:999px;background:#FFF1DA;color:#7a5a2a;white-space:nowrap}'+
    '.ta-pill.hot{background:#E11936;color:#fff;box-shadow:0 2px 6px rgba(225,25,54,.25)}'+
    '@media (prefers-reduced-motion:reduce){.ta-art.ta-in .ta-food,.ta-art.ta-in .ta-steam path,.ta-art.ta-in .ta-spark{animation:none}.ta-art .ta-steam path{opacity:.6}.ta-art .ta-spark{opacity:.9}}';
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
