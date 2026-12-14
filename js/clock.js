/* AyurPanchanga | Live Ayurveda Clock: floating 12-hour analog clock with the Dosha of the moment.
   Self-contained: it only reads the app state, and any failure here cannot stop the rest of the app. */
(function(){
'use strict';
var AC=window.AC; if(!AC||!AC.U) return;
var CLK=AC.CLK={}, KEY='ayurpanchanga.clock', MKEY='ayurpanchanga.clock.mini';
var DC={Vata:'#5B6FD6',Pitta:'#D9482B',Kapha:'#2E9B6A'}, ORDER=['Kapha','Pitta','Vata'];
var RAD=Math.PI/180;

/* sunrise and sunset in IST hours for a place (NOAA general solar formula, about 1 to 2 minutes accuracy) */
CLK.solar=function(y,m,d,lat,lon){
  var N=Math.round((Date.UTC(y,m-1,d)-Date.UTC(y,0,0))/864e5), g=2*Math.PI/365*(N-1+0.0);
  var eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
  var de=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
  var c=Math.cos(90.833*RAD)/(Math.cos(lat*RAD)*Math.cos(de))-Math.tan(lat*RAD)*Math.tan(de);
  if(!(c>=-1&&c<=1)) return null;
  var ha=Math.acos(c)/RAD, rise=720-4*(lon+ha)-eq, set=720-4*(lon-ha)-eq;
  return { rise:(rise+330)/60, set:(set+330)/60 };
};
/* the six Dosha periods around a date: day and night are each divided into three equal parts, Kapha then Pitta then Vata */
CLK.periods=function(y,m,d,lat,lon){
  function at(off){ var t=new Date(Date.UTC(y,m-1,d+off)); return CLK.solar(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate(),lat,lon); }
  var p=at(-1), t0=at(0), n=at(1), fixed=!(p&&t0&&n);
  var prevSet=fixed?-6:p.set-24, rise=fixed?6:t0.rise, set=fixed?18:t0.set, nextRise=fixed?30:n.rise+24;
  var out=[];
  function third(a,b,kind){ var w=(b-a)/3; ORDER.forEach(function(k,i){ out.push({d:k,a:a+w*i,b:a+w*(i+1),night:kind}); }); }
  third(prevSet,rise,true); third(rise,set,false); third(set,nextRise,true);
  return { list:out, rise:rise, set:set, fixed:fixed };
};
CLK.ist=function(ms){ var t=new Date((ms==null?Date.now():ms)+330*60000); return { y:t.getUTCFullYear(), m:t.getUTCMonth()+1, d:t.getUTCDate(), h:t.getUTCHours()+t.getUTCMinutes()/60+t.getUTCSeconds()/3600, hh:t.getUTCHours(), mm:t.getUTCMinutes(), ss:t.getUTCSeconds() }; };
CLK.coords=function(){ var c=null; try{ c=AC.D&&AC.D.current&&AC.D.current(); }catch(e){} return (c&&c.lat!=null)?{lat:+c.lat,lon:+c.lon}:{lat:12.97,lon:77.59}; };
CLK.state=function(ms){
  var n=CLK.ist(ms), c=CLK.coords(), P=CLK.periods(n.y,n.m,n.d,c.lat,c.lon), cur=null;
  P.list.forEach(function(s){ if(n.h>=s.a&&n.h<s.b) cur=s; });
  return { now:n, P:P, cur:cur };
};
function pad(x){ return (x<10?'0':'')+x; }
function hm(h){ var t=((h%24)+24)%24, H=Math.floor(t), M=Math.round((t-H)*60); if(M===60){ H=(H+1)%24; M=0; } return pad(H)+':'+pad(M); }
CLK.hm=hm;

/* ---- drawing ---- */
function pt(r,deg){ return (r*Math.sin(deg*RAD)).toFixed(2)+' '+(-r*Math.cos(deg*RAD)).toFixed(2); }
function arc(a,b,R,r){ var big=(b-a)>180?1:0; return 'M'+pt(R,a)+' A'+R+' '+R+' 0 '+big+' 1 '+pt(R,b)+' L'+pt(r,b)+' A'+r+' '+r+' 0 '+big+' 0 '+pt(r,a)+' Z'; }
function letter(k){ var s=AC.dv?AC.dv(k):k; return Array.from(s)[0]||k[0]; }
function svgFace(st){
  var h0=st.now.h<12?0:12, s='';
  st.P.list.forEach(function(p){
    var a=Math.max(p.a,h0), b=Math.min(p.b,h0+12); if(b<=a) return;
    var da=(a-h0)*30, db=(b-h0)*30, on=(p===st.cur);
    s+='<path d="'+arc(da,db,90,66)+'" fill="'+DC[p.d]+'" fill-opacity="'+(on?1:.5)+'"'+(on?' stroke="#fff" stroke-width="2"':'')+'/>';
    if(db-da>=26){ var mid=(da+db)/2, x=(78*Math.sin(mid*RAD)).toFixed(1), y=(-78*Math.cos(mid*RAD)+5).toFixed(1); s+='<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">'+letter(p.d)+'</text>'; }
  });
  for(var i=0;i<12;i++){ var a2=i*30; s+='<line x1="'+pt(i%3?62:58,a2).split(' ')[0]+'" y1="'+pt(i%3?62:58,a2).split(' ')[1]+'" x2="'+pt(66,a2).split(' ')[0]+'" y2="'+pt(66,a2).split(' ')[1]+'" stroke="currentColor" stroke-width="'+(i%3?1:2.2)+'"/>'; }
  [[12,0],[3,90],[6,180],[9,270]].forEach(function(n){ var xy=pt(48,n[1]).split(' '); s+='<text x="'+xy[0]+'" y="'+(+xy[1]+5)+'" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">'+n[0]+'</text>'; });
  return s;
}
var el=null, last={}, timer=null;
function build(){
  el=document.createElement('div'); el.id='alclock'; el.className='alclock noprint'; el.setAttribute('role','timer'); el.setAttribute('aria-label','Live Ayurveda Clock');
  el.innerHTML='<button type="button" class="alx" aria-label="Hide the clock" title="Hide">✕</button><div class="alttl">Live Ayurveda Clock</div>'+
    '<svg class="alsvg" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="96" class="alfc"/><g id="alarcs"></g>'+
    '<line id="alh" x1="0" y1="0" x2="0" y2="-40" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'+
    '<line id="alm" x1="0" y1="0" x2="0" y2="-58" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'+
    '<line id="als" x1="0" y1="8" x2="0" y2="-62" stroke="#C2410C" stroke-width="1.4" stroke-linecap="round"/><circle r="4.5" fill="#C2410C"/></svg>'+
    '<div class="altime"><b id="alt">--:--</b> <span id="alap"></span></div><div class="aldo" id="aldo"></div><div class="alsub" id="alsub"></div><div class="alss" id="alss"></div><div class="aldet" id="aldet"></div>';
  var sc=document.createElement('div'); sc.id='alscrim'; sc.className='noprint'; sc.addEventListener('click',function(){ CLK.size('mini'); }); document.body.appendChild(sc);
  document.body.appendChild(el);
  el.querySelector('.alx').addEventListener('click',function(ev){ ev.stopPropagation(); CLK.set(false); });
  el.querySelector('.alsvg').addEventListener('click',function(){ var ph=(window.matchMedia&&matchMedia('(max-width:860px)').matches)||document.body.classList.contains('dm'); CLK.size(ph?(CLK.cur==='large'?'mini':'large'):CLK.next[CLK.cur]); });
  document.addEventListener('keydown',function(ev){ if(ev.key==='Escape'&&CLK.cur==='large') CLK.size('mini'); });
}
function put(id,html){ if(last[id]!==html){ last[id]=html; var e=document.getElementById(id); if(e) e.innerHTML=html; } }
function season(){
  try{
    var U=AC.U, E=AC.E, H=AC.V&&AC.V.h, ST=AC.RUTU_TEXT.structured, t=U.today(); if(!E.inRange(t)) t=E.range.start;
    var r=AC.S.pRutu||E.effectiveRutu(t).eff||E.rutuOn(t).rutu, d=ST.dosha[r], none='-', sa=AC.sa, k=null;
    if(d.prakopa&&d.prakopa!==none) k=[d.prakopa,'Prakopa']; else if(d.sanchaya&&d.sanchaya!==none) k=[d.sanchaya,'Sanchaya']; else if(d.prashamana&&d.prashamana!==none) k=[d.prashamana,'Prashamana'];
    return (H?H.EM[r]:'')+' '+sa(r)+(k?' | '+sa(k[0])+' '+sa(k[1]):'');
  }catch(e){ return ''; }
}
CLK.update=function(ms){
  if(!el) return; var st=CLK.state(ms), n=st.now, cur=st.cur, sa=AC.sa;
  var key=n.hh<12?'a':'p'; var sig=key+'|'+(cur?cur.a.toFixed(3):'')+'|'+st.P.rise.toFixed(3)+'|'+(AC.S.lipi||'');
  if(last.sig!==sig){ last.sig=sig; document.getElementById('alarcs').innerHTML=svgFace(st); }
  var hr=(n.hh%12+n.mm/60+n.ss/3600)*30, mn=(n.mm+n.ss/60)*6, sc=n.ss*6;
  document.getElementById('alh').setAttribute('transform','rotate('+hr.toFixed(1)+')');
  document.getElementById('alm').setAttribute('transform','rotate('+mn.toFixed(1)+')');
  document.getElementById('als').setAttribute('transform','rotate('+sc+')');
  var h12=n.hh%12||12; put('alt',h12+':'+pad(n.mm)); put('alap',n.hh<12?'AM':'PM');
  if(cur){
    put('aldo','<span style="color:'+DC[cur.d]+'">'+sa(cur.d)+' time</span>');
    put('alsub','till '+hm(cur.b)+' IST | '+(cur.night?'night':'day')+(st.P.fixed?' (6 to 6)':''));
  }
  put('alss',season());
  if(CLK.cur==='large'){ var sg=n.y+'-'+n.m+'-'+n.d+'|'+(cur?cur.a.toFixed(2):'')+'|'+AC.S.lipi+'|'+AC.S.mode+'|'+AC.S.scheme+'|'+AC.S.district+'|'+(AC.S.pRutu||'');  if(last.det!==sg){ last.det=sg; put('aldet',details(st)); } }
  el.setAttribute('aria-label','Live Ayurveda Clock, '+h12+':'+pad(n.mm)+(n.hh<12?' AM':' PM')+(cur?', '+cur.d+' time':''));
};

/* ---- large size: sun, panchang, what suits this period, and the season ---- */
var SLOT={
  'Kapha|day':{act:'Rise early, clear the bowels, bathe, and take exercise to about half your capacity.',food:'Light, warm breakfast or none until truly hungry; avoid heavy, sweet, cold or curd-based food.'},
  'Pitta|day':{act:'Best hours for demanding work and study.',food:'Take the main meal now, freshly cooked and warm, when hungry; avoid excess sour, pungent and fried food.'},
  'Vata|day':{act:'Reading, creative work, light tasks, and a gentle walk.',food:'A warm, light snack and warm fluids if hungry; avoid dry, cold snacks and long gaps.'},
  'Kapha|night':{act:'Wind down, spend quiet time with family, and take a short walk after dinner.',food:'Early, light, warm dinner in a small portion; avoid curd, heavy sweets and cold food at night.'},
  'Pitta|night':{act:'Be asleep; late screens and work at this hour disturb sleep.',food:'No meals. A late meal is hard to digest and disturbs sleep.'},
  'Vata|night':{act:'Light sleep. Wake in the Brahma Muhurta window and attend to natural urges.',food:'Warm water on rising; keep the first meal for later.'}
};
var WHY={Kapha:'Kapha is heavy, slow and cool, so lightness and warmth balance it.',Pitta:'Pitta is hot and sharp, and digestion is strongest in this period.',Vata:'Vata is light, dry and mobile, so warmth, regularity and calm balance it.'};
function dur(h){ var m=Math.round(h*60); return Math.floor(m/60)+' h '+pad(m%60)+' m'; }
function details(st){
  var U=AC.U, E=AC.E, H=AC.V&&AC.V.h, S=AC.S, sa=AC.sa, n=st.now, cur=st.cur, iso=n.y+'-'+pad(n.m)+'-'+pad(n.d), out='';
  var rise=st.P.rise, set=st.P.set, bm=rise-1.6, be=rise-0.8;
  out+='<div class="alsec"><h5>Sun</h5><div class="algrid"><span>Sunrise</span><b>'+hm(rise)+'</b><span>Sunset</span><b>'+hm(set)+'</b><span>Day length</span><b>'+dur(set-rise)+'</b><span>Brahma Muhurta</span><b>'+hm(bm)+' to '+hm(be)+'</b></div>'+(st.P.fixed?'<div class="alnote">Sunrise could not be calculated here; 6 AM and 6 PM are used.</div>':'')+'</div>';
  try{
    var d=E.inRange(iso)?E.day(iso):null;
    if(d) out+='<div class="alsec"><h5>Panchang</h5><div>'+U.DOWL[U.dow(iso)]+' | '+d.paksha+' '+d.tithiName+' | '+sa(d.nak)+' '+sa('Nakshatra')+'</div><div class="alnote">Tithi and nakshatra at sunrise, Bengaluru reference.</div></div>';
  }catch(e){}
  if(cur){
    var sl=SLOT[cur.d+'|'+(cur.night?'night':'day')];
    out+='<div class="alsec"><h5>Suits this period</h5><div><b>Activity:</b> '+sl.act+'</div><div style="margin-top:3px"><b>Food:</b> '+sl.food+'</div>';
    if(S.mode==='academic') out+='<div class="alnote acad">'+WHY[cur.d]+' Basis: Ashtanga Hridaya Sutrasthana 1/8 (Dosha through the ages of life, the day and night, and the course of digestion) and ch. 2 (Dinacharya); day and night are each divided into three from sunrise and sunset.</div>';
    out+='</div>';
  }
  try{
    var ST=AC.RUTU_TEXT.structured, t=U.today(); if(!E.inRange(t)) t=E.range.start;
    var r=S.pRutu||E.effectiveRutu(t).eff||E.rutuOn(t).rutu, dd=E.inRange(t)?E.day(t):null;
    out+='<div class="alsec"><h5>Season</h5><div class="algrid"><span>'+sa('Ritu')+'</span><b>'+(H?H.EM[r]:'')+' '+sa(r)+'</b>'+(dd?'<span>'+sa('Masa')+'</span><b>'+(AC.stc?AC.stc(dd.masa):dd.masa)+'</b>':'')+'<span>'+(H?H.abLabel():'Agni Bala')+'</span><b>'+(H?sa(H.agniBala(r)):'')+'</b></div><div class="alpills">'+(H?H.dosha(r):'')+'</div></div>';
  }catch(e){}
  return out;
}

function tick(){ try{ CLK.update(); }catch(e){} }
function run(on){ if(timer){ clearInterval(timer); timer=null; } if(on){ tick(); timer=setInterval(tick,1000); } }
CLK.set=function(on){
  try{ localStorage.setItem(KEY,on?'1':'0'); }catch(e){}
  if(on&&!el) build(); if(el) el.style.display=on?'':'none';
  var cb=document.getElementById('clockTog'); if(cb) cb.checked=!!on;
  document.body.classList.toggle('clockon',!!on); run(!!on);
};
/* three sizes: small, normal, large. A tap on the dial goes small, normal, large, small. */
CLK.cur='normal'; CLK.next={mini:'normal',normal:'large',large:'mini'};
CLK.size=function(z){
  if(!CLK.next[z]) z='normal'; CLK.cur=z; if(!el) return;
  el.classList.toggle('mini',z==='mini'); el.classList.toggle('large',z==='large');
  document.body.classList.toggle('clockmini',z==='mini'); document.body.classList.toggle('clocklarge',z==='large');
  try{ localStorage.setItem(MKEY,z); }catch(e){}
  last.det=null; if(z==='large') tick();
};
CLK.mini=function(m){ CLK.size(m?'mini':'normal'); };
document.addEventListener('visibilitychange',function(){ if(el&&el.style.display!=='none') run(!document.hidden); });
function init(){
  var on=false, z='normal'; try{ on=localStorage.getItem(KEY)==='1'; z=localStorage.getItem(MKEY)||'normal'; }catch(e){} if(z==='1') z='mini'; if(z==='0') z='normal';
  var cb=document.getElementById('clockTog'); if(cb) cb.addEventListener('change',function(){ CLK.set(cb.checked); });
  if(on){ CLK.set(true); CLK.size(z); } else if(cb) cb.checked=false;
}
try{ init(); }catch(e){ if(window.console) console.warn('Live Ayurveda Clock not started',e); }
})();
