/* AyurPanchanga | event wiring and start-up. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, D=AC.D, V=AC.V, A=AC.A, $=A.$, toast=A.toast, val=A.val;

var H={
  nav:function(v){ if(v==='calendar'){ S.calMonth=null; S.selDate=null; } A.go(v); },
  print:function(){ if(AC.PR) AC.PR.askPrint(); else window.print(); },
  share:function(){
    var t=U.today(), d=E.day(t)||{}, er=E.effectiveRutu(t);
    var txt='AyurPanchanga | '+U.fmt(t)+': '+er.cal+' Ritu, '+(d.masa||'')+' masa, '+(d.paksha||'')+' '+(d.tithiName||'')+', '+(d.nak||'')+' nakshatra.';
    if(navigator.share) navigator.share({title:'AyurPanchanga',text:txt}).catch(function(){});
    else if(navigator.clipboard) navigator.clipboard.writeText(txt).then(function(){ toast('Copied to clipboard'); });
  },
  wx:function(){ A.runWx(false); },
  setOverride:function(v){ S.override=v||null; AC.save(); toast(v?'Local Ritu set to '+v:'Following the calendar'); A.render(); },
  calNav:function(v){ var st=E.range.start.slice(0,7), en=E.range.end.slice(0,7); if(v<st) v=st; if(v>en) v=en; S.calMonth=v; S.selDate=null; A.keep(); },
  selDay:function(v){ S.selDate=v; document.querySelectorAll('.cal2 .c2').forEach(function(c){ c.classList.toggle('sel',c.dataset.v===v); }); var dp=$('dayPanel'); if(dp){ dp.innerHTML=V.dayPanel(v); dp.scrollIntoView({behavior:'smooth',block:'nearest'}); } },
  mode:function(v){ S.mode=v; AC.save(); A.render(); },
  srGo:function(v){
    var i=v.indexOf('|'), a=v.slice(0,i), x=v.slice(i+1); A.closeModal();
    if(a==='nav') A.go(x); else if(a==='day') H.calDay(x), A.go('calendar'); else if(a==='prod') A.openModal(V.prodModal(+x)); else if(a==='prd') A.openModal(V.prdModal(x,'',''));
  },
  calYear:function(v){
    var cur=S.calMonth||'2027-01', m=cur.slice(5), ym=v+'-'+m, st=E.range.start.slice(0,7), en=E.range.end.slice(0,7);
    if(ym<st) ym=st; if(ym>en) ym=en; S.calMonth=ym; S.selDate=null; A.keep();
  },
  search:function(){ A.openModal(V.search()); var q=$('sq'); if(q) setTimeout(function(){ q.focus(); },40); },
  calView:function(v){ S.calView=v; A.keep(); },
  calFilter:function(v){ S.calOff=S.calOff||{}; S.calOff[v]=!S.calOff[v]; AC.save(); A.keep(); },
  calGo:function(v){ S.calView='month'; S.calMonth=v; S.selDate=null; A.keep(); },
  calDay:function(v){ S.calView='month'; S.calMonth=v.slice(0,7); S.selDate=v; A.keep(); },
  prodWhy:function(v){ var p=v.split('|'); A.openModal(V.prodModal(+p[0],p[1],p[2])); },
  compare:function(){ A.openModal(V.compare()); },
  pRutu:function(v){ S.pRutu=v; A.keep(); },
  clinicSave:function(){ S.clinic={name:val('cl_name'),doc:val('cl_doc'),addr:val('cl_addr')}; S.ptName=val('pt_name'); AC.save(); toast('Heading saved on this device'); A.keep(); },
  patientShare:function(){ if(AC.PR&&AC.PR.sharePdf) AC.PR.sharePdf(); },
  patientCopy:function(){ var t=V.patientText(); if(navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ toast('Copied. Paste into WhatsApp or e-mail.'); }); else toast('Copy is not available in this browser'); },
  campPlan:function(v){
    var p=v.split('|'), name=p.slice(1).join('|'), steps=V.campPlan(p[0],name), now=new Date().toISOString();
    steps.forEach(function(x){ AC.DB.tasks.push({id:U.uid(),title:x.title,due:x.due,done:false,created:now}); });
    AC.DB.reminders.push({id:U.uid(),title:name+': camp day tomorrow',date:U.addDays(p[0],-1),time:'18:00'});
    AC.save(); toast(steps.length+' tasks and a reminder added for '+name);
  },
  rutuTab:function(v){ S.rutuTab=v; A.keep(); },
  pvMode:function(v){ S.pvMode=v; A.keep(); },
  pvMonth:function(v){ S.pvMonth=v; A.keep(); },
  pvRutu:function(v){ S.pvRutu=v; A.keep(); },
  goForm:function(v){ S.fRutu=v; S.fCluster=null; S.fQuery=''; S.fmMode='ritu'; A.go('formulary'); },
  fRutu:function(v){ S.fRutu=v; S.fCluster=null; S.fQuery=''; A.keep(); },
  fCluster:function(v){ S.fCluster=v; A.keep(); },
  prod:function(v){ A.openModal(V.prodModal(+v)); },
  closeModal:function(){ A.closeModal(); },
  pyFilter:function(v){ S.pyFilter=v; A.keep(); },
  hdCat:function(v){ S.hdCat=v; A.keep(); },
  tkTab:function(v){ S.tkTab=v; A.keep(); },
  mineTab:function(v){ S.mineTab=v; A.keep(); },
  dsSel:function(v){ S.dsSel=v; A.keep(); },
  dsRutu:function(v){ S.dsRutu=v; A.keep(); },
  prakriti:function(v){ S.prakriti=v||null; AC.save(); A.keep(); },
  dsAns:function(v){ if(S.dsQ){ S.dsQ.a=v; } A.keep(); },
  dsNext:function(){ S.dsQ=null; A.keep(); },
  startView:function(v){ S.startView=v; AC.save(); toast('Opening screen saved'); A.keep(); },
  calStart:function(v){ S.calStart=v; AC.save(); toast('Calendar will open in '+v+' view'); A.keep(); },
  scheme:function(v){ S.scheme=v; AC.save(); E.invalidate(); toast(v==='A'?'Amanta masa scheme':'Purnimanta masa scheme'); A.render(); },
  quick:function(v){
    var p=v.split('|'), kind=p[0], date=p[1], f;
    if(kind==='note') f='<h3>New note for '+U.fmt(date)+'</h3><input class="f-in" id="q_title" placeholder="Title"><textarea class="f-in" id="q_body" rows="4" placeholder="Note" style="margin-top:8px"></textarea>';
    else if(kind==='task') f='<h3>New task for '+U.fmt(date)+'</h3><input class="f-in" id="q_title" placeholder="Task">';
    else f='<h3>New reminder for '+U.fmt(date)+'</h3><input class="f-in" id="q_title" placeholder="Reminder"><input type="time" class="f-in" id="q_time" value="08:00" style="margin-top:8px;max-width:140px">';
    A.openModal(f+'<div class="row" style="margin-top:10px"><button class="btn" data-act="quickSave" data-v="'+v+'">Save</button><button class="btn alt" data-act="closeModal">Cancel</button></div>');
    setTimeout(function(){ var e=$('q_title'); if(e) e.focus(); },50);
  },
  quickSave:function(v){
    var p=v.split('|'), kind=p[0], date=p[1], title=val('q_title'); if(!title) return toast('Please enter a title');
    var now=new Date().toISOString();
    if(kind==='note') AC.DB.notes.push({id:U.uid(),title:title,body:val('q_body'),date:date,created:now});
    if(kind==='task') AC.DB.tasks.push({id:U.uid(),title:title,due:date,done:false,created:now});
    if(kind==='reminder') AC.DB.reminders.push({id:U.uid(),title:title,date:date,time:val('q_time')||'08:00'});
    AC.save(); A.closeModal(); toast('Saved'); S.selDate=date; A.keep();
  },
  remind:function(v){ var p=v.split('|'); AC.DB.reminders.push({id:U.uid(),title:p.slice(1).join('|'),date:p[0],time:'06:00'}); AC.save(); toast('Reminder added for '+U.fmt(p[0])+' at 06:00'); },
  noteAdd:function(){ var t=val('n_title'), b=val('n_body'); if(!t&&!b) return toast('Write something first'); AC.DB.notes.push({id:U.uid(),title:t,body:b,date:val('n_date')||null,created:new Date().toISOString()}); AC.save(); A.keep(); },
  noteDel:function(v){ if(confirm('Delete this note?')){ AC.DB.notes=AC.DB.notes.filter(function(x){ return x.id!==v; }); AC.save(); A.keep(); } },
  taskAdd:function(){ var t=val('t_title'); if(!t) return toast('Enter a task'); AC.DB.tasks.push({id:U.uid(),title:t,due:val('t_due')||null,done:false,created:new Date().toISOString()}); AC.save(); A.keep(); },
  taskTog:function(v){ AC.DB.tasks.forEach(function(x){ if(x.id===v) x.done=!x.done; }); AC.save(); A.keep(); },
  taskDel:function(v){ if(confirm('Delete this task?')){ AC.DB.tasks=AC.DB.tasks.filter(function(x){ return x.id!==v; }); AC.save(); A.keep(); } },
  remAdd:function(){ var t=val('r_title'); if(!t) return toast('Enter a reminder'); AC.DB.reminders.push({id:U.uid(),title:t,date:val('r_date')||U.today(),time:val('r_time')||'08:00'}); AC.save(); A.keep(); },
  remDel:function(v){ if(confirm('Delete this reminder?')){ AC.DB.reminders=AC.DB.reminders.filter(function(x){ return x.id!==v; }); AC.save(); A.keep(); } },
  notifOn:function(){
    if(!('Notification' in window)) return toast('Notifications are not supported here. Use the .ics export.');
    Notification.requestPermission().then(function(p){ S.notif=(p==='granted'); AC.save(); toast(S.notif?'Notifications on while the app is open':'Permission not granted'); A.keep(); });
  },
  icsAll:function(){ var o={}; document.querySelectorAll('.icsopt').forEach(function(c){ o[c.value]=c.checked; }); A.download('AyurPanchanga-2027.ics',A.buildICS(o),'text/calendar'); toast('Calendar file downloaded'); },
  icsPushya:function(){ A.download('AyurPanchanga-2027-Pushya.ics',A.buildICS({pushya:1}),'text/calendar'); },
  icsHealth:function(){ A.download('AyurPanchanga-2027-HealthDays.ics',A.buildICS({health:1}),'text/calendar'); },
  icsMine:function(){ A.download('AyurPanchanga-2027-MyReminders.ics',A.buildICS({mine:1}),'text/calendar'); },
  exportJson:function(){ A.download('AyurPanchanga-2027-backup.json',AC.exportJSON(),'application/json'); }
};
AC.H=H;
document.addEventListener('click',function(ev){
  var el=ev.target.closest('[data-act]'); if(!el) return;
  if(el.tagName==='INPUT'||el.tagName==='SELECT'||el.tagName==='OPTION') return; /* handled on change */
  var h=H[el.dataset.act]||(AC.HX&&AC.HX[el.dataset.act]); if(h){ ev.preventDefault(); h(el.dataset.v); }
});
document.addEventListener('change',function(ev){
  var el=ev.target;
  if(el.matches('input[data-act="taskTog"]')){ H.taskTog(el.dataset.v); return; }
  if(el.matches('select[data-act="calNav"]')){ H.calNav(el.value); return; }
  if(el.id==='calYearSel'){ H.calYear(el.value); return; }
  if(el.id==='calMonthSel'){ H.calNav(el.value); return; }
  if(el.id==='pvMonthSel'){ H.pvMonth(el.value); return; }
  if(el.id==='ovSel'){ S.override=el.value||null; AC.save(); A.render(); return; }
  if(el.id==='impFile'){
    var f=el.files[0]; if(!f) return; var r=new FileReader();
    r.onload=function(){ try{ AC.importJSON(r.result); A.fillStates(); E.invalidate(); toast('Backup restored'); A.render(); }catch(e){ toast('Could not read that file'); } };
    r.readAsText(f);
  }
});
document.addEventListener('input',function(ev){
  if(ev.target.id==='pt_name'){ S.ptName=ev.target.value; var pn=$('ptn'); if(pn) pn.innerHTML=ev.target.value?U.esc(ev.target.value):'<span class="ln"></span>'; return; }
  if(ev.target.id==='pt_notes'){ S.ptNotes=ev.target.value; var nb=$('ptnb'); if(nb) nb.innerHTML=V.ptNotesHtml(); var nc=$('ptnCount'); if(nc) nc.textContent=ev.target.value.length+' of 360 characters'; return; }
  if(ev.target.id==='sq'){ var rs=$('sres'); if(rs) rs.innerHTML=V.searchResults(ev.target.value); return; }
  if(ev.target.id!=='fq') return;
  S.fQuery=ev.target.value; clearTimeout(A._fq);
  A._fq=setTimeout(function(){ var y=window.scrollY; $('view').innerHTML=V.formulary(); var q=$('fq'); q.focus(); q.setSelectionRange(q.value.length,q.value.length); window.scrollTo(0,y); },250);
});
$('selState').addEventListener('change',function(){ S.state=this.value; S.district=''; A.fillDistricts(); AC.wx=null; AC.save(); A.render(); });
$('selDist').addEventListener('change',function(){ S.district=this.value; AC.wx=null; AC.save(); A.render(); });
$('lipiSeg').addEventListener('click',function(ev){ var b=ev.target.closest('button'); if(!b) return; S.lipi=b.dataset.l; AC.save(); A.render(); });
if(window.matchMedia){ var mqd=matchMedia('(prefers-color-scheme: dark)'); var chg=function(){ if((S.theme||'auto')==='auto') A.applyDisplay(); }; if(mqd.addEventListener) mqd.addEventListener('change',chg); else if(mqd.addListener) mqd.addListener(chg); }
document.addEventListener('keydown',function(ev){ if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ ev.preventDefault(); H.search(); } });
/* mobile menu: open/close with a scrim, a Close button, Escape, and a tap on the logo to return to Today */
A.setSide=function(open){ $('side').classList.toggle('open',open); document.body.classList.toggle('sideopen',open); };
$('menuBtn').addEventListener('click',function(){ A.setSide(!$('side').classList.contains('open')); });
$('sideClose').addEventListener('click',function(){ A.setSide(false); });
$('scrim').addEventListener('click',function(){ A.setSide(false); });
$('homeBrand').addEventListener('click',function(){ A.setSide(false); A.go('today'); });
document.addEventListener('keydown',function(ev){ if(ev.key==='Escape') A.setSide(false); });
$('modalBg').addEventListener('click',function(ev){ if(ev.target.id==='modalBg') A.closeModal(); });
document.addEventListener('keydown',function(ev){ if(ev.key==='Escape') A.closeModal(); if(ev.key==='Enter'&&ev.target.id==='sq'){ var f=document.querySelector('#sres .it'); if(f) f.click(); } });

AC.load();
if(['practitioner','academic'].indexOf(S.mode)<0) S.mode='practitioner';
if(['dev','lat'].indexOf(S.lipi)<0) S.lipi='dev';
if(['auto','light','dark'].indexOf(S.theme)<0) S.theme='auto';
if(['auto','desktop','mobile'].indexOf(S.device)<0) S.device='auto';
/* opening screen: the month calendar by default; the preference can be changed in Settings */
if(['calendar','today','rutu','dosha','desha','patient','health','formulary'].indexOf(S.startView)<0) S.startView='calendar';
if(['month','year','agenda'].indexOf(S.calStart)<0) S.calStart='month';
S.view=S.startView; S.calView=S.calStart; S.calMonth=null; S.selDate=null;
try{ var gq=new URLSearchParams(location.search).get('go'); if(gq&&(A.NAV.some(function(n){ return n[0]===gq; })||A.NAV_FOOT[0]===gq)) S.view=gq; }catch(e){}
A.applyDisplay();
if(S.state&&D.states().indexOf(S.state)<0) S.state='Karnataka';
A.fillStates();
A.render();
setInterval(A.checkReminders,30000); setTimeout(A.checkReminders,1500);
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0) navigator.serviceWorker.register('sw.js').catch(function(){});
})();
