/* AyurPanchanga | app helpers: rendering, weather runner, ICS builder, reminder checks. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, D=AC.D, V=AC.V, A=AC.A={};
var $=A.$=function(id){ return document.getElementById(id); };
A.NAV=[['today','Today','\u25CF'],['calendar','Calendar','\u25A6'],['rutu','Ritu and Masa','\u2740'],['doshas','Dosha Stages','\u25CE'],['agni','Agni and Sandhi','\u2668'],['desha','Desha','\u26F0'],['prevalence','Disease Prevalence','\u2695'],['patient','Patient Handout','\u2709'],['pushya','Pushya','\u2605'],['health','Health Days','\u271A'],['formulary','Formulary','\u2695'],['mine','Mine','\u270E'],['settings','Settings and Export','\u2699']];
A.NAV_FOOT=['about','About and Data Basis','\u24D8'];

A.applyDisplay=function(){
  var th=S.theme||'auto', mq=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)');
  var dark=th==='dark'||(th==='auto'&&mq&&mq.matches);
  document.documentElement.setAttribute('data-theme',dark?'dark':'light');
  var mt=$('metaTheme'); if(mt) mt.setAttribute('content',dark?'#141813':'#2F5D3A');
  document.body.classList.toggle('dm',S.device==='mobile');
  document.body.classList.toggle('academic',S.mode==='academic');
  var vp=$('metaVp'); if(vp) vp.setAttribute('content',S.device==='desktop'?'width=1100':'width=device-width,initial-scale=1');
  [['modeSeg','m',S.mode],['lipiSeg','l',S.lipi||'dev'],['themeSeg','t',th],['devSeg','d',S.device||'auto']].forEach(function(x){
    document.querySelectorAll('#'+x[0]+' button').forEach(function(b){ b.classList.toggle('on',b.dataset[x[1]]===x[2]); });
  });
};
/* small celebration: emoji burst from a point */
A.burst=function(x,y,chars){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  chars=chars||['✨','🌿','🌸','⭐'];
  for(var i=0;i<10;i++){
    var e=document.createElement('span'); e.className='cf'; e.textContent=chars[i%chars.length];
    var a=Math.PI*2*i/10, r=50+Math.random()*50;
    e.style.left=x+'px'; e.style.top=y+'px'; e.style.setProperty('--dx',Math.cos(a)*r+'px'); e.style.setProperty('--dy',Math.sin(a)*r-20+'px'); e.style.setProperty('--rot',(Math.random()*240-120)+'deg');
    document.body.appendChild(e); setTimeout((function(n){ return function(){ n.remove(); }; })(e),950);
  }
};
A.toast=function(m){ var t=$('toast'); t.textContent=m; t.style.display='block'; clearTimeout(A._th); A._th=setTimeout(function(){ t.style.display='none'; },2600); };

/* shrink the A4 handout preview to the screen width on phones; printing is unaffected (see fx.css) */
A.fitSheets=function(){
  var w=document.querySelector('.sheetwrap'); if(!w) return;
  var avail=Math.min(w.parentNode.clientWidth||window.innerWidth,window.innerWidth)-4, full=718, z=Math.min(1,avail/full);
  w.style.setProperty('--sz',z.toFixed(3)); w.classList.toggle('fit',z<0.999);
};
window.addEventListener('resize',function(){ if(AC.A&&AC.A.fitSheets) AC.A.fitSheets(); });
A.render=function(){
  A.applyDisplay();
  $('nav').innerHTML=A.NAV.map(function(n){ return '<button data-act="nav" data-v="'+n[0]+'" class="'+(S.view===n[0]?'on':'')+'"><span class="ic" aria-hidden="true">'+n[2]+'</span><span class="nl">'+n[1]+'</span></button>'; }).join('');
  var nf=A.NAV_FOOT, fb=$('navFoot'); if(fb) fb.innerHTML='<button data-act="nav" data-v="'+nf[0]+'" class="'+(S.view===nf[0]?'on':'')+'"><span class="ic" aria-hidden="true">'+nf[2]+'</span><span class="nl">'+nf[1]+'</span></button>';
  $('view').innerHTML=(V[S.view]||V.today)();
  A.fitSheets();
  var z=D.zone(), c=D.current();
  var di=V.deshaInfo?V.deshaInfo():null;
  $('zoneNote').innerHTML=(c&&S.override)?'Local Ritu: <b>'+S.override+'</b>':'';
  var key=S.state+'|'+S.district;
  if(AC.wx&&AC.wx.key&&AC.wx.key!==key) AC.wx=null;
  A.paintWx();
  if(!AC.wx&&!AC.wxBusy&&c) A.runWx(true);
  window.scrollTo(0,0);
};
A.go=function(view){ if(view==='notes'||view==='tasks'||view==='reminders'){ S.mineTab=view; view='mine'; } S.view=view; A.setSide(false); A.render(); };
A.keep=function(){ var y=window.scrollY; $('view').innerHTML=(V[S.view]||V.today)(); window.scrollTo(0,y); };

A.fillStates=function(){
  $('selState').innerHTML=D.states().map(function(n){ return '<option'+(n===S.state?' selected':'')+'>'+U.esc(n)+'</option>'; }).join('');
  A.fillDistricts();
};
A.fillDistricts=function(){
  var list=D.districts(S.state);
  if(!list.some(function(d){ return d[0]===S.district; })){
    var pref=list.filter(function(d){ return /Bengaluru Urban|Bangalore Urban/i.test(d[0]); })[0];
    S.district=(pref||list[0])[0];
  }
  $('selDist').innerHTML=list.map(function(d){ return '<option'+(d[0]===S.district?' selected':'')+'>'+U.esc(d[0])+'</option>'; }).join('');
};

A.paintWx=function(){
  var c=$('wxCard'); if(c) c.innerHTML=V.wxReport();
  var n7=$('n7card'); if(n7) n7.innerHTML=V.next7Inner();
  var m=$('wxMini'); if(m) m.innerHTML=V.wxMini();
};
A.runWx=function(auto){
  if(!D.current()) return;
  var key=S.state+'|'+S.district;
  AC.wxBusy=true; A.paintWx();
  AC.CL.run(function(err,res){
    AC.wxBusy=false;
    if(err) AC.wx={err:err.message||'network error',key:key};
    else AC.wx=res;
    if(AC.wx.key!==(S.state+'|'+S.district)){ AC.wx=null; return A.runWx(true); }
    A.paintWx();
  });
};

/* ---------- ICS ---------- */
function ie(t){ return String(t).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n'); }
function dd(s){ return s.replace(/-/g,''); }
function allDay(date,title,desc,uid,endDate){
  var end=U.addDays(endDate||date,1);
  return ['BEGIN:VEVENT','UID:'+uid+'@ayurpanchanga2027','DTSTAMP:20261101T000000Z','DTSTART;VALUE=DATE:'+dd(date),'DTEND;VALUE=DATE:'+dd(end),'SUMMARY:'+ie(title),desc?'DESCRIPTION:'+ie(desc):'','END:VEVENT'].filter(Boolean).join('\r\n');
}
A.buildICS=function(o){
  var out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AyurPanchanga//EN','CALSCALE:GREGORIAN','X-WR-CALNAME:AyurPanchanga 2027'], n=0;
  E.allEvents().forEach(function(e){
    var ok=(e.type==='pushya'&&o.pushya)||(e.type==='ekadashi'&&o.ekadashi)||((e.type==='purnima'||e.type==='amavasya')&&o.moon)||(e.type==='health'&&o.health)||((e.type==='obs'||e.type==='eclipse'||e.type==='sankranti')&&o.obs)||((e.type==='rutu'||e.type==='sandhi'||e.type==='yama')&&o.sandhi);
    if(!ok||e.date<'2027-01-01'||e.date>'2027-12-31') return;
    if(e.type==='sandhi'||e.type==='yama'){
      var w=e.type==='sandhi'?E.sandhiWindows().filter(function(x){ return x.from===e.date; })[0]:E.yamadamshtra().filter(function(x){ return x.from===e.date; })[0];
      if(w){ out.push(allDay(w.from,e.type==='yama'?'Yamadamshtra (caution window)':'Ritu Sandhi: '+w.out+' to '+w.inn,e.sub,'w'+(++n),w.to)); return; }
    }
    out.push(allDay(e.date,e.label,e.sub,'e'+(++n)));
  });
  if(o.mine){
    AC.DB.reminders.forEach(function(r){
      out.push(['BEGIN:VEVENT','UID:'+r.id+'@ayurpanchanga2027','DTSTAMP:20261101T000000Z','DTSTART:'+dd(r.date)+'T'+(r.time||'08:00').replace(':','')+'00','DURATION:PT30M','SUMMARY:'+ie(r.title),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+ie(r.title),'TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n'));
    });
    AC.DB.tasks.filter(function(t){ return t.due&&!t.done; }).forEach(function(t){ out.push(allDay(t.due,'Task: '+t.title,'',t.id)); });
  }
  out.push('END:VCALENDAR'); return out.join('\r\n');
};
A.download=function(name,text,type){
  var b=new Blob([text],{type:type||'text/plain'}), a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500);
};

A.checkReminders=function(){
  if(!S.notif||!('Notification' in window)||Notification.permission!=='granted') return;
  var now=new Date(), d=U.iso(now), hm=U.pad(now.getHours())+':'+U.pad(now.getMinutes());
  AC.DB.reminders.forEach(function(r){
    if(r.date===d&&(r.time||'00:00')<=hm&&!AC.DB.fired[r.id]){
      AC.DB.fired[r.id]=1; AC.save();
      try{ new Notification('AyurPanchanga reminder',{body:r.title}); }catch(e){}
      A.toast('Reminder: '+r.title);
    }
  });
};
A.openModal=function(html){ $('modal').innerHTML=html; $('modalBg').classList.add('on'); };
A.closeModal=function(){ $('modalBg').classList.remove('on'); };
A.val=function(id){ var e=$(id); return e?e.value.trim():''; };
})();
