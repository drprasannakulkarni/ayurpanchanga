/* AyurPanchanga v1 | navigation, merged views, How to Use, install support, phone bottom bar.
   Loads after the view files and before app.js. Earlier view functions are kept and re-used, so no feature of the
   earlier screens is dropped; they are grouped under one tab with a sub-switch. */
(function(){
'use strict';
var AC=window.AC, A=AC.A, S=AC.S, V=AC.V, H=V.h, U=AC.U, E=AC.E, RC=AC.RC, ST=AC.RUTU_TEXT.structured;
var $=A.$, esc=H.esc, sa=H.sa, st=H.st, chip=H.chip, kv=H.kv, src=H.src, HX=AC.HX=AC.HX||{};

/* phone class: narrow screens and the forced Phone layout share one set of rules (css/v9.css) */
var applyDisplay0=A.applyDisplay;
A.applyDisplay=function(){
  var r=applyDisplay0.apply(this,arguments), small=window.matchMedia&&matchMedia('(max-width:860px)').matches;
  document.body.classList.toggle('ph',!!small||S.device==='mobile');
  return r;
};
var rzT; window.addEventListener('resize',function(){ clearTimeout(rzT); rzT=setTimeout(function(){ A.applyDisplay(); },120); });

/* ---------- navigation ---------- */
A.NAV=[
  ['today','Today','●'],
  ['calendar','Calendar','▦'],
  ['rutu','Ritu, Masa and Sandhi','❀'],
  ['dosha','Dosha and Agni','◎'],
  ['desha','Desha and Disease Patterns','⛰'],
  ['health','Health Days and Pushya','★'],
  ['formulary','Formulations','❦'],
  ['patient','Patient Handout','✉'],
  ['mine','Mine','✎'],
  ['settings','Settings','⚙'],
  ['guide','How to Use','?']
];
A.NAV_FOOT=['about','About and Data Basis','ⓘ'];
/* older names still work (search results, links, saved settings) and land on the right sub-tab */
var ALIAS={
  doshas:['dosha',{dxMode:'dosha'}], agni:['dosha',{dxMode:'agni'}],
  sandhi:['rutu',{rutuMode:'sandhi'}],
  prevalence:['desha',{dpMode:'prev'}],
  pushya:['health',{hpMode:'pushya'}],
  products:['formulary',{fmMode:'search'}]
};
var go0=A.go;
A.go=function(view){
  var al=ALIAS[view]; if(al){ Object.keys(al[1]).forEach(function(k){ S[k]=al[1][k]; }); view=al[0]; }
  return go0.call(A,view);
};
/* sub-switch inside a merged tab */
HX.subm=function(v){ var i=String(v).indexOf('|'); S[v.slice(0,i)]=v.slice(i+1); A.keep(); };
function seg(key,cur,items){
  return '<div class="subseg noprint" role="tablist">'+items.map(function(i){
    return '<button type="button" role="tab" aria-selected="'+(cur===i[0])+'" data-act="subm" data-v="'+key+'|'+i[0]+'" class="'+(cur===i[0]?'on':'')+'">'+i[1]+'</button>';
  }).join('')+'</div>';
}
/* take an earlier view apart: its header buttons, its body, without banner, title or footer */
var inert=document.implementation.createHTMLDocument('');
function split(html){
  var d=inert.createElement('div'); d.innerHTML=html;
  var b=d.querySelector('.mode-banner'); if(b) b.parentNode.removeChild(b);
  var h=d.querySelector('.hdr'), extra='';
  if(h){ var r=h.querySelector('.row'); extra=r?r.innerHTML:''; h.parentNode.removeChild(h); }
  var f=d.querySelectorAll('.footer'); if(f.length) f[f.length-1].parentNode.removeChild(f[f.length-1]);
  return {extra:extra,body:d.innerHTML};
}
function today(){ var t=U.today(); if(!E.inRange(t)) t=E.range.start; return t; }
function curRitu(){ return E.effectiveRutu(today()).eff||'Varsha'; }
function scheme(){ return S.scheme==='A'?'Amanta':'Purnimanta'; }

/* ---------- Ritu, Masa and Sandhi ---------- */
var rutu0=V.rutu;
function sandhiStrip(){
  var t=today(), nx=E.sandhiWindows().filter(function(w){ return w.to>=t; })[0]; if(!nx) return '';
  var when=t>=nx.from?'in progress, ends '+U.fmtShort(nx.to):'starts in '+U.diff(t,nx.from)+' days ('+U.fmtShort(nx.from)+')';
  return '<div class="card sandstrip noprint"><div><b>Next Ritu Sandhi:</b> '+esc(nx.out)+' to '+esc(nx.inn)+', '+when+'.</div><button type="button" class="btn alt sm" data-act="subm" data-v="rutuMode|sandhi">Open Sandhi</button></div>';
}
V.rutu=function(){
  var m=S.rutuMode==='sandhi'?'sandhi':'ritu', sw=seg('rutuMode',m,[['ritu','Ritu and Masa'],['sandhi','Sandhi and cautions']]);
  var title='Ritu, Masa and Sandhi';
  if(m==='sandhi') return H.hdr(title,'Seasonal transition windows | '+scheme()+' masa scheme',H.icoBtn('print','print','Print'))+sw+V.sandhiCards()+V.foot();
  var p=split(rutu0());
  return H.hdr(title,'Ritucharya at a glance | '+scheme()+' masa scheme',p.extra)+sw+sandhiStrip()+p.body+V.foot();
};

/* ---------- Dosha and Agni ---------- */
var doshas0=V.doshas;
function stripDx(r){
  var a=ST.agni[r]||{};
  return '<div class="card dxstrip"><div class="dx-r">'+chip(r)+'<span class="small muted">'+esc(H.QUAL[r]||'')+'</span></div><div class="dx-row">'+
    '<div><span class="dx-k">Dosha stage</span>'+H.dosha(r)+'</div>'+
    '<div><span class="dx-k">'+H.abLabel()+'</span><span class="pill g">'+sa(H.agniBala(r))+'</span></div>'+
    '<div><span class="dx-k">'+sa('Agni')+' state</span><span>'+esc(a.agni||'')+'</span></div></div></div>';
}
function agniBody(r){
  var a=ST.agni[r]||{}, s='';
  s+='<div class="card"><h3>'+sa('Agni')+' in '+chip(r)+'</h3>'+kv([
    [H.abLabel(),sa(H.agniBala(r))],['Agni state',esc(a.agni||'')],['Dosha stage',H.dosha(r)],['How it applies',esc(a.apply||'')]
  ])+'<div class="small muted" style="margin-top:6px">Tap another Ritu above to compare. The Dosha view for the same Ritu is one tap away.</div>'+src('CS Sutrasthana 6/6-8 (Bala trend)')+'</div>';
  s+='<div class="card"><h3>'+H.abLabel()+' across the six Ritus</h3><div class="tbl-wrap"><table><thead><tr><th>Ritu</th><th>'+H.abLabel()+'</th><th>Agni state</th><th>How it applies</th></tr></thead><tbody>'+
    RC.order.map(function(x){ var y=ST.agni[x]||{}; return '<tr data-act="dsRutu" data-v="'+x+'" style="cursor:pointer'+(x===r?';background:var(--g-light)':'')+'"><td>'+chip(x)+'</td><td>'+sa(H.agniBala(x))+'</td><td>'+esc(y.agni||'')+'</td><td class="small">'+esc(y.apply||'')+'</td></tr>'; }).join('')+
    '</tbody></table></div></div>';
  return s+V.agniBalaCards();
}
V.dosha=function(){
  var r=S.dsRutu||curRitu(), m=S.dxMode==='agni'?'agni':'dosha';
  var s=H.hdr('Dosha and Agni','Seasonal Dosha stages and Agni Bala through the six Ritus',H.icoBtn('print','print','Print'));
  s+=H.tabs(RC.order.map(function(x){ return [x,x]; }),r,'dsRutu');
  s+=stripDx(r);
  s+=seg('dxMode',m,[['dosha','Dosha stages'],['agni','Agni']]);
  s+=(m==='agni'?agniBody(r):split(doshas0()).body);
  return s+V.foot();
};

/* ---------- Desha and Disease Patterns ---------- */
var desha0=V.desha, prev0=V.prevalence;
V.desha=function(){
  var m=S.dpMode==='prev'?'prev':'desha', p=split(m==='prev'?prev0():desha0());
  var c=AC.D.current(), where=c?'<b>'+esc(c.name)+'</b> district, <b>'+esc(c.state)+'</b>':'the place chosen in the sidebar';
  var note=m==='prev'
    ? '<div class="card placecard"><span class="pc-i">&#9679;</span><div><b>Scope: India as a whole.</b> The disease patterns below come from national or regional sources and are not a forecast for one place. Your chosen place is '+where+', and it sets the Desha (habitat) tab.</div></div>'
    : '<div class="card placecard"><span class="pc-i">&#9679;</span><div><b>Showing:</b> '+where+'. Change State or District in the sidebar and this page follows.</div></div>';
  return H.hdr('Desha and Disease Patterns','Habitat of the chosen district and seasonal disease patterns',p.extra)+
    seg('dpMode',m,[['desha','Desha (habitat)'],['prev','Disease patterns']])+note+p.body+V.foot();
};

/* ---------- Health Days and Pushya ---------- */
var health0=V.health, pushya0=V.pushya;
V.health=function(){
  var m=S.hpMode==='pushya'?'pushya':'days', p=split(m==='pushya'?pushya0():health0());
  return H.hdr('Health Days and Pushya',m==='pushya'?'Pushya nakshatra and Swarna Prashana, computed for Bengaluru (IST), 2027':'Observances relevant to clinical practice and community health, 2027',p.extra)+
    seg('hpMode',m,[['days','Health days'],['pushya','Pushya and Swarna Prashana']])+p.body+V.foot();
};

/* ---------- Formulations (Formulary + Products) ---------- */
var form0=V.formulary, prod0=V.products;
V.formulary=function(){
  var m=S.fmMode==='search'?'search':'ritu', p=split(m==='search'?prod0():form0());
  return H.hdr('Formulations','Classical and proprietary formulations, by Ritu and concern, or by ingredient and condition',p.extra)+
    seg('fmMode',m,[['ritu','By Ritu and concern'],['search','Search products']])+p.body+V.foot();
};
V.products=V.formulary;

/* ---------- Settings: appearance and install ---------- */
var settings0=V.settings;
V.settings=function(){
  var h=settings0.apply(this,arguments), th=S.theme||'auto', dv=S.device||'auto', k='<div class="card"><h3>Masa scheme</h3>', i=h.indexOf(k);
  var ap='<div class="card" id="appearCard"><h3>Appearance</h3>'+
    '<div class="field inl"><label>Theme</label><div class="seg" id="themeSeg">'+[['auto','Auto'],['light','Light'],['dark','Dark']].map(function(x){ return '<button type="button" data-act="setTheme" data-v="'+x[0]+'" data-t="'+x[0]+'" class="'+(th===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div></div>'+
    '<div class="field inl"><label>Screen layout</label><div class="seg" id="devSeg">'+[['auto','Auto'],['mobile','Phone'],['desktop','Desktop']].map(function(x){ return '<button type="button" data-act="setDevice" data-v="'+x[0]+'" data-d="'+x[0]+'" class="'+(dv===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div></div>'+
    '<p class="small muted" style="margin:6px 0 0">Auto follows your screen and your phone or computer theme. Phone shows the narrow single-column layout on any screen. Reading depth (Clinic or Scholar) is switched in the sidebar, beside the text size buttons.</p></div>';
  var ins=INST.card();
  return i<0?h+ap+ins:h.slice(0,i)+ap+ins+h.slice(i);
};
HX.setTheme=function(v){ S.theme=v; AC.save(); A.applyDisplay(); A.keep(); };
HX.setDevice=function(v){ S.device=v; AC.save(); A.applyDisplay(); A.toast(v==='mobile'?'Phone layout':v==='desktop'?'Desktop layout':'Layout follows your screen'); A.keep(); };

/* ---------- install on phone or computer ---------- */
var INST={deferred:null};
var UA=navigator.userAgent||'';
INST.ios=/iphone|ipad|ipod/i.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
INST.android=/android/i.test(UA);
INST.standalone=function(){ return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true; };
INST.phone=function(){ return (window.matchMedia&&matchMedia('(max-width:860px)').matches)||INST.ios||INST.android; };
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
INST.canShow=function(){ return !INST.standalone()&&lsGet('ayurpanchanga.installed')!=='1'; };
INST.guide=function(){
  var step=function(n,t){ return '<li><b>'+n+'.</b> '+t+'</li>'; };
  return '<h2 style="margin:0 0 6px">Install AyurPanchanga</h2><p class="small muted" style="margin:0 0 8px">It then opens like any app, full screen, with its own icon, and works without internet for everything except live weather and product photos.</p>'+
    '<h4 style="margin:10px 0 4px">Android (Chrome)</h4><ol class="small instl">'+step(1,'Tap the three dots at the top right of Chrome.')+step(2,'Tap <b>Install app</b> or <b>Add to Home screen</b>.')+step(3,'Tap <b>Install</b>. The icon appears on your home screen.')+'</ol>'+
    '<h4 style="margin:10px 0 4px">iPhone and iPad (Safari)</h4><ol class="small instl">'+step(1,'Open this page in <b>Safari</b>. Other iPhone browsers cannot add apps to the home screen from older iOS versions.')+step(2,'Tap the <b>Share</b> button (a square with an arrow pointing up).')+step(3,'Scroll down and tap <b>Add to Home Screen</b>.')+step(4,'Tap <b>Add</b>.')+'</ol>'+
    '<h4 style="margin:10px 0 4px">Computer (Chrome or Edge)</h4><ol class="small instl">'+step(1,'Click the install icon at the right end of the address bar, or open the browser menu.')+step(2,'Choose <b>Install AyurPanchanga</b>.')+'</ol>'+
    '<div class="row" style="margin-top:10px"><button type="button" class="btn" data-act="closeModal">Done</button></div>';
};
INST.card=function(){
  if(INST.standalone()) return '<div class="card"><h3>Install</h3><p class="small" style="margin:0">AyurPanchanga is running as an installed app on this device.</p></div>';
  var can=!!INST.deferred;
  return '<div class="card" id="instCard"><h3>Install on your phone or computer</h3><p class="small muted" style="margin:0 0 8px">'+
    (can?'Your browser can install AyurPanchanga now.':INST.ios?'On iPhone and iPad, installing is done from Safari with Share, then Add to Home Screen.':'If your browser does not show an install button, the steps below explain how to add it.')+
    '</p><div class="row">'+(can?'<button type="button" class="btn" data-act="installNow">Install now</button>':'')+'<button type="button" class="btn alt" data-act="installGuide">Show the steps</button></div></div>';
};
HX.installGuide=function(){ A.openModal(INST.guide()); };
HX.installNow=function(){
  if(INST.deferred){
    var d=INST.deferred; INST.deferred=null; d.prompt();
    if(d.userChoice&&d.userChoice.then) d.userChoice.then(function(c){ if(c&&c.outcome==='accepted'){ lsSet('ayurpanchanga.installed','1'); } INST.paint(); });
  } else A.openModal(INST.guide());
  INST.paint();
};
HX.installLater=function(){ lsSet('ayurpanchanga.instDismissed',String(Date.now())); INST.paint(); };
INST.dismissed=function(){ var t=+lsGet('ayurpanchanga.instDismissed')||0; return t&&(Date.now()-t)<7*864e5; };
INST.paint=function(){
  var bar=$('instBar'), btn=$('instBtn'), show=INST.canShow();
  if(btn){ btn.hidden=!(show&&(INST.deferred||INST.phone())); }
  if(!bar) return;
  var want=show&&INST.phone()&&!INST.dismissed()&&(INST.deferred||INST.ios||INST.android)&&INST._ready;
  if(!want){ bar.hidden=true; return; }
  bar.innerHTML='<img src="icons/icon-192.png" alt="" width="40" height="40"><div class="ib-t"><b>Install AyurPanchanga</b><span>'+(INST.deferred?'Add it to your home screen. Opens full screen and works offline.':INST.ios?'Tap Share, then Add to Home Screen.':'Add it to your home screen from the browser menu.')+'</span></div>'+
    '<div class="ib-b">'+(INST.deferred?'<button type="button" class="btn sm" data-act="installNow">Install</button>':'<button type="button" class="btn sm" data-act="installGuide">How</button>')+'<button type="button" class="btn alt sm" data-act="installLater" aria-label="Not now">Later</button></div>';
  bar.hidden=false;
};
window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); INST.deferred=e; INST.paint(); });
window.addEventListener('appinstalled',function(){ INST.deferred=null; lsSet('ayurpanchanga.installed','1'); INST.paint(); A.toast('AyurPanchanga installed'); });
setTimeout(function(){ INST._ready=true; INST.paint(); },3500);
var render1=A.render;
A.render=function(){ var r=render1.apply(this,arguments); INST.paint(); return r; };
AC.INST=INST;

/* ---------- phone bottom bar: Today, Calendar, Ritu, Formulations, More ---------- */
var PR=AC.PR;
if(PR){
  var BB=[['today','Today','●'],['calendar','Calendar','▦'],['rutu','Ritu','❀'],['formulary','Formulations','❦'],['more','More','☰']];
  PR.bar=function(){
    var b=$('bbar'); if(!b){ b=document.createElement('nav'); b.id='bbar'; b.className='noprint'; b.setAttribute('aria-label','Quick navigation'); document.body.appendChild(b); }
    var main=BB.slice(0,4).map(function(x){ return x[0]; });
    b.innerHTML=BB.map(function(x){
      var on=x[0]==='more'?main.indexOf(S.view)<0:S.view===x[0];
      return '<button type="button" data-act="bb_'+x[0]+'" class="'+(on?'on':'')+'" aria-label="'+x[1]+'"'+(on?' aria-current="page"':'')+'><span class="bi">'+x[2]+'</span><span class="bl">'+x[1]+'</span></button>';
    }).join('');
  };
  ['today','calendar','rutu','formulary'].forEach(function(v){ HX['bb_'+v]=function(){ if(v==='calendar'){ S.calMonth=null; S.selDate=null; } A.go(v); }; });
  HX.bb_more=function(){ A.setSide?A.setSide(true):0; };
  PR.bar();
}

/* ---------- How to Use ---------- */
var FLOW=[
  ['Set your place','Open the menu and choose your State and District. Ritu dates, weather and Desha all follow this choice.'],
  ['Start with Today or Calendar','Today gives the day’s Panchanga, Ritu and the next seven days. Calendar shows the month, the year or an agenda.'],
  ['Go deeper by topic','Ritu, Masa and Sandhi for the season. Dosha and Agni for the stages. Desha and Disease Patterns for place and season together.'],
  ['Choose what to advise','Formulations for classical and proprietary products. Patient Handout for a printable Pathya and Apathya sheet.'],
  ['Keep and share','Save notes, tasks and reminders in Mine. Print, save a PDF, share, or add dates to your phone calendar.']
];
var GUIDE=[
 {id:'today',ic:'●',t:'Today',go:'today',
  what:'The day at a glance: date, Ritu, Masa, Paksha, Tithi and Nakshatra, a live weather check for your district, any Pushya, health day or observance, and the next seven days. Products are kept in the Formulations tab only.',
  how:['Read the top card for the Ritu and Desha of your district.','Tap <b>Get weather</b> to see the Ritu the weather is actually behaving like. If it differs from the calendar, tap <b>Use this as local Ritu</b>; every screen then follows it. <b>Reset to calendar</b> undoes it.','Use <b>Print</b> or <b>Share</b> on the top card to send the day’s summary.'],
  tip:'Tap the name or wheel at the top left at any time to return here.'},
 {id:'calendar',ic:'▦',t:'Calendar',go:'calendar',
  what:'Month, Year and Agenda views for 2027 with Pushya, Ekadashi, Purnima, Amavasya, health days, eclipses and Sandhi windows marked by icons, and the tithi number in Roman numerals under each date.',
  how:['Opening Calendar always shows the current month. Use the arrows, <b>Today</b>, the Year and Month boxes or <b>Go to date</b> to move, and switch between <b>Month</b>, <b>Year</b> and <b>Agenda</b>.','Each month has its own colour in the banner. Central Government holidays are marked with a flag. The banner shows the Ritu and Masa that hold most of the month, with a note when the month crosses into the next one (April 2027 is Vasanta, with Shishira only until 6 April).','Dates carry only small icons. The <b>Key</b> under the last row explains every icon, and each item in the Key is also a switch: tap it to hide or show that marker. The same switches are in <b>Settings, Calendar markers</b>.','A small Roman numeral under the date is the tithi (plain for Shukla, italic for Krishna, I to XIV). Purnima and Amavasya show the full or new moon instead. Pushya days are rare, so they get a larger icon and a gold tint.','Tap a date to open its card with the full Panchanga and buttons to add a <b>Note</b>, <b>Reminder</b> or <b>Task</b>. The picture icon shares the selected day as an image. The speech icon shares the month&rsquo;s Ekadashi, Pushya and health days as a message for patients, with the app link so they can install it.'],
  tip:'Calendar dates are computed for Bengaluru with Lahiri ayanamsa. Confirm festival dates with your local Panchanga.'},
 {id:'rutu',ic:'❀',t:'Ritu, Masa and Sandhi',go:'rutu',
  what:'Ritucharya for each of the six Ritus, with the Masa pairing, 2027 dates, Dosha movement, Pathya, Shodhana consideration, conditions to watch and the seasonal Haritaki adjunct. The second tab holds the Sandhi windows.',
  how:['On <b>Ritu and Masa</b>, pick a Ritu from the tabs or from the table. The banner shows its picture, Dosha and Masa.','<b>Compare all six Ritus</b> opens a side by side table.','<b>See formulations for this Ritu</b> jumps to Formulations with that Ritu already chosen.','Switch to <b>Sandhi and cautions</b> for the 14 day transition windows with a countdown, Yamadamshtra, the Ritu Viparyaya table and the Haritaki adjunct by season.','A strip above the Ritu tabs tells you when the next Sandhi starts.'],
  tip:'Scholar view adds the classical text of each Ritu, Ayana and Kala, and modern references.'},
 {id:'dosha',ic:'◎',t:'Dosha and Agni',go:'dosha',
  what:'One Ritu selector drives two views: the Dosha stages (Sanchaya, Prakopa, Prashamana of Vata, Pitta and Kapha) and the Agni view (Bala, Agni state and the month by month table).',
  how:['Choose a Ritu from the tabs. The strip below it always shows that Ritu’s Dosha stage, Agni Bala and Agni state.','On <b>Dosha stages</b>, filter All, Vata, Pitta or Kapha, tap a Ritu on the wheel, read the journey and the Coming up cards, try the Prakriti check and the practice quiz.','On <b>Agni</b>, read how Agni and Bala apply in that Ritu, compare all six, and see the Masa by month table for 2027.'],
  tip:'The quiz is a quick revision aid for students. It does not store your answers.'},
 {id:'desha',ic:'⛰',t:'Desha and Disease Patterns',go:'desha',
  what:'The habitat class of your district (Jangala, Anupa or Sadharana) from its climate, together with classical Ritu tendencies set beside Indian seasonal disease patterns.',
  how:['On <b>Desha</b>, read the class, the climate basis and the classical descriptors for your district. A line at the top names the district and state being shown. Change State or District in the sidebar to compare places.','On <b>Disease patterns</b>, view by month, by season or by Ritu, and compare what the classics expect with what is commonly seen. These patterns are for India as a whole, not for one district, and the page says so.'],
  tip:'Disease patterns are a planning aid for clinics and camps. They are not a diagnosis.'},
 {id:'health',ic:'★',t:'Health Days and Pushya',go:'health',
  what:'WHO and other health observances for 2027, and the Pushya nakshatra windows with Guru Pushya and Ravi Pushya marked for Swarna Prashana planning.',
  how:['On <b>Health days</b>, filter by category and add any day to your reminders.','On <b>Pushya and Swarna Prashana</b>, filter All, Guru Pushya or Ravi Pushya and read the exact window of each.','Both tabs have <b>Add to calendar (.ics)</b> to put the dates into Google Calendar, Outlook or your phone.'],
  tip:'Confirm dates with the issuing body before a public programme.'},
 {id:'formulary',ic:'❦',t:'Formulations',go:'formulary',
  what:'Classical formulations and proprietary products in one place. Classical items come first, then proprietary items in alphabetical order, each with its photo where available.',
  how:['<b>By Ritu and concern</b>: choose a Ritu, then a concern, and read the classical formulations with the reason each was chosen.','<b>Search products</b>: type an ingredient, a clinical condition, or both. Narrow with <b>Show</b> (Classical, Proprietary, Both), Category and Form.','Tap any card for the detail: the general description, all concerns, key ingredients and, for proprietary items, a link to the product page. The ingredient and concern chips in the detail run a new search.'],
  tip:'Proprietary items carry a label so they are never mistaken for classical formulations.'},
 {id:'patient',ic:'✉',t:'Patient Handout',go:'patient',
  what:'A two page A4 sheet of Pathya and Apathya for the current Ritu, with the dates it applies to, regional food examples, a seasonal disease note and your clinic heading.',
  how:['Type the patient’s name and, if needed, a short note from you.','Use the icons at the top right: print, share, PDF and copy as text.','Add your clinic name, qualification, registration number, address and logo once in Settings, under Practice details. They appear in every printout.'],
  tip:'Nothing you type about a patient leaves your device.'},
 {id:'mine',ic:'✎',t:'Mine',go:'mine',
  what:'Your own notes, tasks and reminders, kept on this device.',
  how:['Open a tab for Notes, Tasks or Reminders.','Add an item, or add it from a date in the Calendar.','Turn on notifications in Settings to be reminded while the app is open.'],
  tip:'Use Backup in Settings before changing phone or browser.'},
 {id:'settings',ic:'⚙',t:'Settings',go:'settings',
  what:'Appearance (theme and screen layout), install, Masa scheme (Amanta or Purnimanta), opening screen, local Ritu override, calendar export, backup and restore, practice details and text size.',
  how:['<b>Theme</b>: Auto, Light or Dark.','<b>Screen layout</b>: Auto follows your device. Phone forces the single column layout, Desktop forces the wide layout.','<b>Calendar markers</b>: switch any marker on or off. Everything is shown by default.','<b>Calendar export</b>: tick what you want and download one .ics file. You can add an alarm for every Ekadashi and Pushya, the evening before or the morning of the day.','<b>Backup</b>: download a JSON file, and restore it on another device.'],
  tip:'A- and A+ in the menu change the text size at any time. Settings has the same control.'}
];
var TOOLS=[
 ['Clinic and Scholar view','The Clinic and Scholar switch in the sidebar, beside the text size buttons, changes the depth. Clinic gives clinical essentials with short references. Scholar gives full detail with ślokas, rationale and references. The choice is remembered.'],
 ['Sanskrit script','The menu has a switch between Devanagari and English (Latin) for Sanskrit terms. Ślokas follow the same choice.'],
 ['Search','Tap <b>Search</b> in the menu, or press Ctrl K on a computer, to jump to any screen, date, health day, formulation or note.'],
 ['Live Ayurveda Clock','Switch it on in the menu. On a phone it sits as a small dial at the top right. Tap the dial for the full clock with the Dosha of this hour; tap it again to shrink it. The ✕ on the full clock hides it.'],
 ['Print, Share and PDF','The round icons at the top right of a page print it, share it, or save it as a PDF. Printouts carry your practice details if you have saved them.'],
 ['Offline use','After the first visit the app opens without internet. Live weather and product photos need a connection.'],
 ['Privacy','Notes, tasks, practice details and settings stay in this browser. Only the weather check contacts an outside service, and it sends the coordinates of the district you chose.']
];
var ROUTINES=[
 ['Before clinic in the morning','Today, then Dosha and Agni for the Ritu, then Patient Handout if you want to give the patient a sheet.'],
 ['Planning a health camp','Health Days and Pushya for the date, Desha and Disease Patterns for what to expect, then add a reminder from the Calendar.'],
 ['Finding a product for a patient','Formulations, Search products, type the condition, narrow with Show, tap a card for ingredients, then tap an ingredient chip to see other products with it.'],
 ['Teaching a class','Switch to Scholar view, open Dosha and Agni, walk the wheel, then use the quiz. Ritu, Masa and Sandhi has the classical text for each season.']
];
V.guide=function(){
  var s=H.hdr('How to Use','A short tour of every screen, with the flow from place to patient');
  s+='<div class="card gd-hero"><h3 style="margin-top:0">The flow in five steps</h3><ol class="flow">'+FLOW.map(function(f,i){ return '<li><span class="fn">'+(i+1)+'</span><div><b>'+esc(f[0])+'</b><span>'+esc(f[1])+'</span></div></li>'; }).join('')+'</ol></div>';
  s+='<div class="card"><h3 style="margin-top:0">Put it on your phone</h3><p class="small" style="margin:0 0 8px">AyurPanchanga installs like an app, with its own icon, and opens full screen.</p><div class="row"><button type="button" class="btn" data-act="'+(AC.INST.deferred?'installNow':'installGuide')+'">'+(AC.INST.deferred?'Install now':'Show the install steps')+'</button></div></div>';
  s+='<h2 style="margin:16px 0 6px">Screen by screen</h2>';
  s+=GUIDE.map(function(g,i){
    return '<details class="card gd"'+(i===0?' open':'')+'><summary><span class="gd-i">'+g.ic+'</span><b>'+esc(g.t)+'</b></summary><p class="small">'+g.what+'</p><ol class="gd-how">'+g.how.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ol>'+(g.tip?'<div class="small muted"><b>Good to know:</b> '+g.tip+'</div>':'')+'<div class="row noprint" style="margin-top:8px"><button type="button" class="btn alt sm" data-act="nav" data-v="'+g.go+'">Open '+esc(g.t)+'</button></div></details>';
  }).join('');
  s+='<h2 style="margin:16px 0 6px">Tools that work everywhere</h2><div class="card"><dl class="gd-dl">'+TOOLS.map(function(t){ return '<dt>'+esc(t[0])+'</dt><dd>'+t[1]+'</dd>'; }).join('')+'</dl></div>';
  s+='<h2 style="margin:16px 0 6px">Four common routines</h2><div class="grid g2">'+ROUTINES.map(function(r){ return '<div class="card"><h3 style="margin-top:0">'+esc(r[0])+'</h3><p class="small" style="margin:0">'+esc(r[1])+'</p></div>'; }).join('')+'</div>';
  s+='<div class="card warn small"><b>Clinical note.</b> AyurPanchanga supports seasonal planning and teaching. It does not replace examination, diagnosis or your clinical judgement. Classical references are named wherever a classification is given; the About screen lists the data basis.</div>';
  return s+V.foot();
};

/* old startView names saved on a device */
['doshas','agni','prevalence','pushya','products'].forEach(function(k){ if(S&&S.startView===k) S.startView=ALIAS[k][0]; });
})();
