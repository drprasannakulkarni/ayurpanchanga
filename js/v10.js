/* AyurPanchanga v1.1 | calendar markers in Settings, Go to date, share as image, patient message,
   Ekadashi and Pushya reminder alarms in the .ics export, text size shortcut, update notice.
   Loads after v9.js and before app.js. */
(function(){
'use strict';
var AC=window.AC, A=AC.A, S=AC.S, V=AC.V, H=V.h, U=AC.U, E=AC.E, RC=AC.RC;
var $=A.$, esc=H.esc, HX=AC.HX=AC.HX||{};
var APP='https://ayurpanchanga.vercel.app/';
var CREDIT='An AI Initiative by Prof. (Dr.) Prasanna Kulkarni';

/* ---------- Settings: Calendar markers ---------- */
var MARKS=[['pushya','Pushya','Pushya nakshatra days, with Guru and Ravi Pushya'],['ekadashi','Ekadashi','11th tithi of both pakshas'],['purnima','Purnima','Full moon day'],['amavasya','Amavasya','New moon day'],['health','Health days and observances','Health days, Sankranti and other observances'],['holiday','Government holidays','Republic Day, Independence Day, Gandhi Jayanti and other central holidays'],['eclipse','Eclipse','Solar and lunar eclipses'],['sandhi','Sandhi and Yamadamshtra','Ritu Sandhi windows and the caution window'],['mine','Mine','Your notes, tasks and reminders'],['num','Tithi numerals','Small Roman numeral under each date']];
function isOn(k){ return !(S.calOff&&S.calOff[k]); }
function markCard(){
  return '<div class="card" id="markCard"><h3>Calendar markers</h3><p class="small muted" style="margin:0 0 8px">Everything is shown by default. Switch off any marker you do not need and the calendar, its key and the day cards will hide it.</p><div class="mkgrid">'+
    MARKS.map(function(m){
      var on=isOn(m[0]);
      return '<button type="button" class="mkt'+(on?' on':'')+'" role="switch" aria-checked="'+(on?'true':'false')+'" data-act="calFilter" data-v="'+m[0]+'"><span class="mki">'+(m[0]==='num'?'<i class="rn">VII</i>':AC.ICO(m[0]))+'</span><span class="mkn"><b>'+m[1]+'</b><small>'+m[2]+'</small></span><span class="sw" aria-hidden="true"></span></button>';
    }).join('')+'</div><div class="row" style="margin-top:8px"><button type="button" class="btn alt sm" data-act="calMarkAll">Show everything again</button></div></div>';
}
var settings1=V.settings;
V.settings=function(){
  var h=settings1.apply(this,arguments), k='<div class="card" id="instCard">', i=h.indexOf(k);
  if(i<0){ k='<div class="card"><h3>Masa scheme</h3>'; i=h.indexOf(k); }
  return i<0?h+markCard():h.slice(0,i)+markCard()+h.slice(i);
};
HX.calMarkAll=function(){ S.calOff={}; AC.save(); A.toast('All calendar markers are shown'); A.keep(); };
HX.goSettings=function(){ A.go('settings'); setTimeout(function(){ var c=$('markCard'); if(c&&c.scrollIntoView) c.scrollIntoView({block:'start'}); },60); };

/* ---------- Go to date ---------- */
document.addEventListener('change',function(ev){
  var el=ev.target; if(!el||el.id!=='calGoDate'||!el.value) return;
  var v=el.value; if(v<E.range.start) v=E.range.start; if(v>E.range.end) v=E.range.end;
  AC.H.calDay(v);
  setTimeout(function(){ var p=$('dayPanel'); if(p&&p.scrollIntoView) p.scrollIntoView({behavior:'smooth',block:'start'}); },80);
});

/* ---------- helpers for sharing ---------- */
function dlabel(iso){ return (+iso.slice(8,10))+' '+U.MON[+iso.slice(5,7)-1].slice(0,3)+' ('+U.DOW[U.dow(iso)]+')'; }
function dateLong(iso){ return U.DOWL[U.dow(iso)]+', '+(+iso.slice(8,10))+' '+U.MON[+iso.slice(5,7)-1]+' '+iso.slice(0,4); }
function shareFile(blob,name,text){
  var file=null; try{ file=new File([blob],name,{type:blob.type}); }catch(e){}
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
    return navigator.share({files:[file],title:'AyurPanchanga',text:text}).catch(function(){});
  }
  var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },600);
  A.toast('Image saved. Attach it to your message.');
}
function shareText(text){
  if(navigator.share){ navigator.share({text:text}).catch(function(){}); return; }
  var url='https://wa.me/?text='+encodeURIComponent(text);
  var w=window.open(url,'_blank','noopener'); if(!w){ try{ navigator.clipboard.writeText(text); A.toast('Message copied. Paste it into WhatsApp.'); }catch(e){} }
}

/* ---------- Patient message for the month (WhatsApp) ---------- */
V.monthMessage=function(ym){
  var y=+ym.slice(0,4), m=+ym.slice(5,7), nd=new Date(y,m,0).getDate(), eka=[], pur=[], ama=[], pu=[], hd=[], ec=[], d;
  for(d=1;d<=nd;d++){
    var iso=ym+'-'+U.pad(d); if(!E.inRange(iso)) continue;
    E.eventsOn(iso).forEach(function(e){
      var t=dlabel(iso);
      if(e.type==='ekadashi') eka.push(t);
      else if(e.type==='purnima') pur.push(t);
      else if(e.type==='amavasya') ama.push(t);
      else if(e.type==='pushya') pu.push(t+(e.kind==='Guru'||e.kind==='Ravi'?' '+e.kind+' Pushya':'')+(e.daytime===false?' (night only)':''));
      else if(e.type==='health') hd.push(t+' '+e.label);
      else if(e.type==='eclipse') ec.push(t+' '+e.label);
    });
  }
  var mid=E.inRange(ym+'-15')?ym+'-15':E.range.start, r=E.rutuOn(mid), l=[];
  l.push('*AyurPanchanga | '+U.MON[m-1]+' '+y+'*'); if(r) l.push(r.rutu+' Ritu');
  l.push('');
  l.push('Ekadashi: '+(eka.join(', ')||'none'));
  l.push('Pushya: '+(pu.join(', ')||'none'));
  l.push('Purnima: '+(pur.join(', ')||'none')+' | Amavasya: '+(ama.join(', ')||'none'));
  l.push('Health days: '+(hd.join('; ')||'none'));
  if(ec.length) l.push('Eclipse: '+ec.join('; '));
  l.push('');
  l.push('Dates follow Bengaluru sunrise. Please check your local panchang for festivals.');
  l.push('Open or install the app from your phone browser: '+APP);
  l.push(CREDIT);
  return l.join('\n');
};
HX.shareMonthMsg=function(){
  var cur=S.calMonth||(U.today()<'2027-01-01'?'2027-01':U.today().slice(0,7));
  shareText(V.monthMessage(cur));
};

/* ---------- Share one day as an image ---------- */
function moonPath(t){
  if(t===15||t===30||t<1) return null;
  var waning=t>15, a=waning?Math.PI-((t-15)/15)*Math.PI:(t/15)*Math.PI, k=Math.abs(Math.cos(a))*8, sweep=Math.cos(a)>=0?0:1;
  return {d:'M12 4A8 8 0 0 1 12 20A'+k.toFixed(2)+' 8 0 0 '+sweep+' 12 4z',waning:waning};
}
function drawMoon(c,t,cx,cy,R){
  c.save(); c.translate(cx-R,cy-R); c.scale(R/12,R/12);
  c.lineWidth=1.4; c.strokeStyle='#fff'; c.fillStyle='rgba(255,255,255,.9)';
  c.beginPath(); c.arc(12,12,8,0,Math.PI*2); c.stroke();
  if(t===15){ c.fill(); }
  else { var mp=moonPath(t); if(mp){ if(mp.waning){ c.translate(24,0); c.scale(-1,1); } c.fill(new Path2D(mp.d)); } }
  c.restore();
}
function wrapLines(c,text,x,y,maxW,lh,draw){
  var words=String(text).split(' '), line='', n=0;
  words.forEach(function(w){ var t=line?line+' '+w:w; if(c.measureText(t).width>maxW&&line){ if(draw) c.fillText(line,x,y+n*lh); line=w; n++; } else line=t; });
  if(line){ if(draw) c.fillText(line,x,y+n*lh); n++; }
  return n;
}
V.dayImage=function(iso,cb){
  var d=E.day(iso), r=E.rutuOn(iso), g=H.GRAD[r.rutu]||['#2F5D3A','#6FA06F'];
  var W=1080, FONT='"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif', ink='#23311f', mu='#5b6b57', cx=60, cw=W-120, top=372;
  var COL={pushya:'#2E7D32',guru:'#B8860B',ravi:'#D2691E',ekadashi:'#5E35B1',purnima:'#B79600',amavasya:'#455A64',health:'#00838F',eclipse:'#C62828',obs:'#AD1457',sandhi:'#B45F06'};
  var rn=AC.tithiRoman(d.tithi);
  var rows=[['Tithi',d.paksha+' '+d.tithiName+(rn?' ('+rn+')':'')],['Nakshatra',d.nak],['Sunrise and sunset',d.sunrise+' and '+d.sunset+' (Bengaluru)']];
  var evs=E.eventsOn(iso).filter(function(e){ return ['rutu','sandhi','yama'].indexOf(e.type)<0; });
  var sn=E.sandhiOn(iso); if(sn) evs.unshift({label:'Ritu Sandhi, day '+sn.day+' of 14',cls:'sandhi'});
  evs=evs.slice(0,5);
  /* body: run once on a scratch canvas to get its height, then draw for real on a canvas of that height */
  function body(c,draw){
    var x=cx+44, y=top+84;
    rows.forEach(function(rw){
      if(draw){ c.fillStyle=mu; c.font='600 26px '+FONT; c.fillText(rw[0].toUpperCase(),x,y); c.fillStyle=ink; c.font='600 40px '+FONT; }
      else { c.font='600 40px '+FONT; }
      var n=wrapLines(c,rw[1],x,y+50,cw-88,48,draw); y+=50+n*48+26;
    });
    if(evs.length){
      if(draw){ c.fillStyle=mu; c.font='600 26px '+FONT; c.fillText('TODAY',x,y); }
      y+=16;
      evs.forEach(function(e){ y+=54; if(draw){ c.fillStyle=COL[e.cls]||'#2F5D3A'; c.beginPath(); c.arc(x+10,y-14,10,0,Math.PI*2); c.fill(); c.fillStyle=ink; c.font='600 36px '+FONT; c.fillText(e.label.slice(0,38),x+36,y); } });
      y+=18;
    }
    return y;
  }
  var scratch=document.createElement('canvas').getContext('2d'), endY=body(scratch,false);
  var cardH=Math.max(endY-top+20,420), Ht=top+cardH+210;
  var cv=document.createElement('canvas'); cv.width=W; cv.height=Ht; var c=cv.getContext('2d');
  var gr=c.createLinearGradient(0,0,W,Ht); gr.addColorStop(0,g[0]); gr.addColorStop(1,g[1]); c.fillStyle=gr; c.fillRect(0,0,W,Ht);
  c.fillStyle='rgba(255,255,255,.95)'; c.beginPath(); if(c.roundRect) c.roundRect(cx,top,cw,cardH,36); else c.rect(cx,top,cw,cardH); c.fill();
  function finish(logo){
    if(logo) c.drawImage(logo,60,56,110,110);
    c.textBaseline='alphabetic'; c.fillStyle='#fff'; c.font='700 52px '+FONT; c.fillText('AyurPanchanga',196,112);
    c.font='400 28px '+FONT; c.fillText('Live in Rhythm with Ayurveda',196,156);
    drawMoon(c,d.tithi,W-110,110,42);
    c.font='700 68px '+FONT; c.fillText((+iso.slice(8,10))+' '+U.MON[+iso.slice(5,7)-1]+' '+iso.slice(0,4),60,262);
    c.font='400 34px '+FONT; c.fillStyle='rgba(255,255,255,.94)'; c.fillText(U.DOWL[U.dow(iso)]+' | '+r.rutu+' Ritu | '+d.masa+' Masa',60,320);
    body(c,true);
    c.fillStyle='#fff'; c.font='700 34px '+FONT; c.fillText('Open or install free: ayurpanchanga.vercel.app',60,Ht-110);
    c.font='400 26px '+FONT; c.fillStyle='rgba(255,255,255,.92)'; c.fillText(CREDIT,60,Ht-64);
    cv.toBlob(function(b){ cb(b); },'image/png');
  }
  var im=new Image(); im.onload=function(){ finish(im); }; im.onerror=function(){ finish(null); }; im.src='img/brand-wheel.png';
};
HX.shareDayImg=function(){
  var t=U.today(), iso=S.selDate||(S.calMonth?S.calMonth+'-01':(E.inRange(t)?t:E.range.start));
  if(!E.inRange(iso)) iso=E.range.start;
  V.dayImage(iso,function(b){ shareFile(b,'AyurPanchanga-'+iso+'.png','AyurPanchanga, '+dateLong(iso)+'. Open or install: '+APP); });
};

/* ---------- Ekadashi and Pushya reminders in the .ics export ---------- */
HX.icsAlarm=function(v){ S.icsAlarm=v; AC.save(); A.keep(); };
var buildICS0=A.buildICS;
A.buildICS=function(o){
  var txt=buildICS0.apply(this,arguments), al=S.icsAlarm;
  if(al!=='eve'&&al!=='morn') return txt;
  var trig=al==='eve'?'-PT6H':'PT7H';
  var parts=txt.split('BEGIN:VEVENT'), out=[parts[0]];
  for(var i=1;i<parts.length;i++){
    var p=parts[i];
    if(/SUMMARY:[^\r\n]*(Ekadashi|Pushya)/.test(p)&&p.indexOf('BEGIN:VALARM')<0){
      p=p.replace('END:VEVENT','BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:'+(/Ekadashi/.test(p)?'Ekadashi':'Pushya')+(al==='eve'?' tomorrow':' today')+'\r\nTRIGGER:'+trig+'\r\nEND:VALARM\r\nEND:VEVENT');
    }
    out.push(p);
  }
  return out.join('BEGIN:VEVENT');
};
var exportKey='<div class="card"><h3>Calendar export (.ics)</h3>';
var settings2=V.settings;
V.settings=function(){
  var h=settings2.apply(this,arguments), i=h.indexOf(exportKey); if(i<0) return h;
  var j=h.indexOf('<div class="row" style="margin-top:8px"><button class="btn" data-act="icsAll">',i); if(j<0) return h;
  var al=S.icsAlarm||'';
  var sel='<div class="field" style="margin-top:10px"><label for="icsAlarmSel">Reminder alarm for Ekadashi and Pushya</label><select class="f-in" id="icsAlarmSel" style="max-width:300px">'+[['','No alarm'],['eve','Evening before, 6 pm'],['morn','Morning of the day, 7 am']].map(function(x){ return '<option value="'+x[0]+'"'+(al===x[0]?' selected':'')+'>'+x[1]+'</option>'; }).join('')+'</select><div class="small muted">Added to every .ics file you download, including the Pushya page. Your calendar app rings the alarm.</div></div>';
  return h.slice(0,j)+sel+h.slice(j);
};
document.addEventListener('change',function(ev){ if(ev.target&&ev.target.id==='icsAlarmSel') HX.icsAlarm(ev.target.value); });

/* ---------- update notice when a new version has been installed ---------- */
AC.UPD={
  show:function(){
    if($('updBar')) return;
    var b=document.createElement('div'); b.id='updBar'; b.className='updbar noprint'; b.setAttribute('role','status');
    b.innerHTML='<span>A new version of AyurPanchanga is ready.</span><button type="button" class="btn sm" id="updGo">Refresh</button><button type="button" class="updx" id="updNo" aria-label="Dismiss">&times;</button>';
    document.body.appendChild(b);
    $('updGo').onclick=function(){ location.reload(); };
    $('updNo').onclick=function(){ b.remove(); };
  }
};
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){
  var had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',function(){ if(had) AC.UPD.show(); had=true; });
  window.addEventListener('load',function(){ setInterval(function(){ navigator.serviceWorker.getRegistration().then(function(r){ if(r) r.update(); }); },3600000); });
}

/* ---------- Clinic / Scholar switch in the sidebar follows the saved mode ---------- */
function syncMode(){
  var ac=S.mode==='academic';
  document.querySelectorAll('.modeseg button').forEach(function(b){ var on=(b.getAttribute('data-v')==='academic')===ac; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false'); });
}
var render2=A.render;
A.render=function(){ var r=render2.apply(this,arguments); syncMode(); return r; };
syncMode();
})();
