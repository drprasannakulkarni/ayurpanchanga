/* AyurPanchanga | Pushya, Health days, Formulary, Notes, Tasks, Reminders, Settings. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, V=AC.V, H=V.h;
var esc=H.esc, sa=H.sa, st=H.st, chip=H.chip, kv=H.kv, src=H.src, hdr=H.hdr, tabs=H.tabs, PM=H.PM;

V.pushya=function(){
  var yr=2027, f=S.pyFilter||'all';
  var list=E.pushyaList(yr).filter(function(w){ return f==='all'||(w.yoga||[]).some(function(y){ return y.type===f; }); });
  var s=hdr('Pushya Nakshatra and Swarna Prashana','Computed for Bengaluru (IST), '+yr,'<button class="btn alt sm" data-act="icsPushya">Add to calendar (.ics)</button>'+H.icoBtn('print','print','Print')+'');
  s+=tabs([['all','All'],['Guru','Guru Pushya'],['Ravi','Ravi Pushya']],f,'pyFilter');
  s+='<div class="card warn small"><b>How to read this:</b> '+sa('Swarna')+' '+sa('Prashana')+' is planned on Pushya days. Guru Pushya (Pushya on a Thursday) and Ravi Pushya (on a Sunday) are marked where Pushya overlaps that weekday, sunrise to sunrise. "Daytime overlap" means the overlap falls between sunrise and sunset. Times shift by a few minutes with place, so confirm with your local panchang before fixing a clinic date.'+'</div>';
  s+='<div class="tbl-wrap"><table><thead><tr><th>Pushya window</th><th>Yoga</th><th>Date and time</th><th class="noprint"></th></tr></thead><tbody>'+
   list.map(function(w){
     var ys=w.yoga||[], win=U.fmtDT(w.start)+' to '+U.fmtDT(w.end);
     if(!ys.length) return '<tr><td>'+win+'</td><td><span class="pill">Pushya</span></td><td class="muted small">'+U.DOW[U.dow(w.start.slice(0,10))]+'</td><td class="noprint"><button class="btn alt sm" data-act="remind" data-v="'+w.start.slice(0,10)+'|Pushya nakshatra (Swarna Prashana)">Remind</button></td></tr>';
     return ys.map(function(y,i){ return '<tr><td>'+(i===0?win:'')+'</td><td><span class="pill '+(y.type==='Guru'?'s':'r')+'">'+y.type+' Pushya</span></td><td>'+U.DOW[U.dow(y.date)]+' '+U.fmt(y.date)+', '+y.from.slice(11,16)+' to '+(y.to.slice(0,10)===y.from.slice(0,10)?'':U.fmtShort(y.to.slice(0,10))+' ')+y.to.slice(11,16)+'<div class="small" '+(y.daytime?'':'style="color:var(--red)"')+'>'+(y.daytime?'Daytime overlap':'Night only, no daytime overlap')+'</div></td><td class="noprint"><button class="btn alt sm" data-act="remind" data-v="'+y.date+'|'+y.type+' Pushya (Swarna Prashana)">Remind</button></td></tr>'; }).join('');
   }).join('')+'</tbody></table></div>';
  return s+V.foot();
};

V.health=function(){
  var cat=S.hdCat||'all', list=E.healthDays(2027);
  var cats=['all'].concat(Array.from(new Set(list.map(function(h){ return h.c; }))));
  if(cat!=='all') list=list.filter(function(h){ return h.c===cat; });
  var s=hdr('Health Days 2027','Observances relevant to clinical practice and community health','<button class="btn alt sm" data-act="icsHealth">Add to calendar (.ics)</button>'+H.icoBtn('print','print','Print')+'');
  s+=tabs(cats.map(function(c){ return [c,c==='all'?'All':c]; }),cat,'hdCat');
  var byM={}; list.forEach(function(h){ var m=h.date.slice(5,7); (byM[m]=byM[m]||[]).push(h); });
  Object.keys(byM).sort().forEach(function(m){
    s+='<div class="card"><h3>'+U.MON[+m-1]+'</h3><div class="list">'+byM[m].map(function(h){
      return '<div class="item"><div style="min-width:96px"><b>'+U.fmtShort(h.date)+(h.to?' to '+U.fmtShort(h.to):'')+'</b><div class="small muted">'+U.DOW[U.dow(h.date)]+'</div></div><div class="grow"><div class="t">'+H.link(h.u,esc(h.n))+(h.who?' <span class="pill g">WHO campaign</span>':'')+'</div><div class="small muted">'+esc(h.c)+' | '+esc(h.s)+'</div></div><div class="row noprint"><button class="btn alt sm" data-act="remind" data-v="'+h.date+'|'+esc(h.n)+'">Remind</button><button class="btn alt sm" data-act="campPlan" data-v="'+h.date+'|'+esc(h.n)+'">Plan a camp</button></div></div>';
    }).join('')+'</div></div>';
  });
  s+='<div class="small muted">WHO campaign status follows <a href="'+AC.HD_SRC+'" target="_blank" rel="noopener">who.int/campaigns</a>. Other days are widely observed but are not WHO campaigns. Confirm dates with the issuing body before a public programme.</div>';
  return s+V.foot();
};

function prodCard(p,r,cid){
  return '<div class="card prod" data-act="'+(cid?'prodWhy':'prod')+'" data-v="'+(cid?p.id+'|'+r+'|'+cid:p.id)+'"><div style="float:right;font-size:1.4rem">'+H.pIcon(p)+'</div><b>'+esc(p.name)+'</b><div class="small muted">'+esc(p.type||'Formulation')+' | '+esc(p.cat.join(', '))+'</div><div class="small">'+esc(p.conds.slice(0,5).join(', '))+'</div></div>';
}
V.formulary=function(){
  var t=U.today(); if(!E.inRange(t)) t=E.range.start;
  var r=S.fRutu||E.effectiveRutu(t).eff||'Varsha', q=(S.fQuery||'').trim().toLowerCase();
  var s=hdr('Formulary','Classical formulations to consider, by Ritu and concern');
  s+='<div class="card warn small"><b>Formulation names only, no doses.</b> Drawn from the classical product list. Groupings follow the classical Ritu picture and the product indications; they are not a classical prescription list. Tap a card to see why it is suggested.</div>';
  s+='<div class="field"><input type="search" class="f-in" id="fq" placeholder="Search any formulation, ingredient or condition" value="'+esc(S.fQuery||'')+'"></div>';
  if(q){
    var res=AC.FORM.products.filter(function(p){ return (p.name+' '+p.conds.join(' ')+' '+p.ing.join(' ')+' '+p.cat.join(' ')+' '+(p.type||'')).toLowerCase().indexOf(q)>=0; }).slice(0,60).sort(function(a,b){ return H.byName(a.id,b.id); });
    return s+'<h3>'+res.length+(res.length===60?'+':'')+' results</h3><div class="grid g3">'+res.map(prodCard).join('')+'</div>'+V.foot();
  }
  s+=tabs(RC.order.map(function(x){ return [x,x]; }),r,'fRutu');
  var cl=AC.FORM.rutu[r]||[], cid=(S.fCluster&&cl.some(function(c){ return c.id===S.fCluster; }))?S.fCluster:(cl[0]&&cl[0].id);
  s+='<div class="tabs">'+cl.map(function(c){ return '<button data-act="fCluster" data-v="'+c.id+'" class="'+(c.id===cid?'on':'')+'">'+esc(c.label.split(':')[0])+'</button>'; }).join('')+'</div>';
  var c=cl.filter(function(x){ return x.id===cid; })[0];
  if(c){
    s+='<div class="card tint"><b>'+esc(c.label)+'</b>'+H.draft()+'<div class="small" style="margin-top:4px">'+st(c.why)+'</div>'+src(c.basis)+'</div>';
    s+='<div class="grid g3">'+c.items.slice().sort(H.byName).map(function(id){ return PM[id]?prodCard(PM[id],r,c.id):''; }).join('')+'</div>';
  }
  return s+V.foot();
};
var inMine=false; /* true while Mine renders a sub-tab: its own header and footer are skipped */
V.notes=function(){
  var s=inMine?'':hdr('Notes','Stored on this device only');
  s+='<div class="card noprint"><div class="field"><input class="f-in" id="n_title" placeholder="Title"></div><div class="field"><textarea class="f-in" id="n_body" rows="4" placeholder="Write a note"></textarea></div><div class="row"><input type="date" class="f-in" id="n_date" style="max-width:160px"><button class="btn" data-act="noteAdd">Save note</button></div></div>';
  var l=AC.DB.notes.slice().sort(function(a,b){ return a.created<b.created?1:-1; });
  s+=l.length?'<div class="list">'+l.map(function(n){ return '<div class="item"><div class="grow"><div class="t">'+esc(n.title||'Untitled')+'</div><div class="small muted">'+(n.date?U.fmt(n.date)+' | ':'')+'saved '+U.fmt(n.created.slice(0,10))+'</div><div style="white-space:pre-wrap">'+esc(n.body||'')+'</div></div><button class="btn link" data-act="noteDel" data-v="'+n.id+'">delete</button></div>'; }).join('')+'</div>':'<div class="empty">No notes yet.</div>';
  return s+(inMine?'':V.foot());
};
V.tasks=function(){
  var f=S.tkTab||'open', s=inMine?'':hdr('Tasks','To complete and completed');
  s+='<div class="card noprint"><div class="row"><input class="f-in" id="t_title" placeholder="New task" style="flex:1;min-width:200px"><input type="date" class="f-in" id="t_due" style="max-width:160px"><button class="btn" data-act="taskAdd">Add</button></div></div>';
  var open=AC.DB.tasks.filter(function(x){ return !x.done; }).length, done=AC.DB.tasks.length-open;
  s+=tabs([['open','To complete ('+open+')'],['done','Completed ('+done+')']],f,'tkTab');
  var l=AC.DB.tasks.filter(function(x){ return f==='done'?x.done:!x.done; }).sort(function(a,b){ return (a.due||'9999')<(b.due||'9999')?-1:1; });
  s+=l.length?'<div class="list">'+l.map(function(x){ var od=!x.done&&x.due&&x.due<U.today(); return '<div class="item'+(x.done?' done':'')+'"><input type="checkbox" data-act="taskTog" data-v="'+x.id+'" '+(x.done?'checked':'')+'><div class="grow"><div class="t">'+esc(x.title)+'</div><div class="small '+(od?'':'muted')+'" '+(od?'style="color:var(--red)"':'')+'>'+(x.due?(od?'Overdue, ':'Due ')+U.fmt(x.due):'No due date')+'</div></div><button class="btn link" data-act="taskDel" data-v="'+x.id+'">delete</button></div>'; }).join('')+'</div>':'<div class="empty">Nothing here.</div>';
  return s+(inMine?'':V.foot());
};
V.reminders=function(){
  var s=inMine?'':hdr('Reminders','Alerts appear while the app is open; export to .ics for your phone or calendar');
  s+='<div class="card noprint"><div class="row"><input class="f-in" id="r_title" placeholder="Reminder" style="flex:1;min-width:200px"><input type="date" class="f-in" id="r_date" style="max-width:160px" value="'+U.today()+'"><input type="time" class="f-in" id="r_time" style="max-width:120px" value="08:00"><button class="btn" data-act="remAdd">Add</button></div><div class="row" style="margin-top:8px"><button class="btn alt sm" data-act="notifOn">'+(S.notif?'Notifications on':'Allow notifications')+'</button><button class="btn alt sm" data-act="icsMine">Export my reminders (.ics)</button></div></div>';
  var l=AC.DB.reminders.slice().sort(function(a,b){ return (a.date+(a.time||''))<(b.date+(b.time||''))?-1:1; });
  s+=l.length?'<div class="list">'+l.map(function(x){ return '<div class="item"><div style="min-width:96px"><b>'+U.fmt(x.date).slice(0,5)+'</b><div class="small muted">'+esc(x.time||'')+'</div></div><div class="grow"><div class="t">'+esc(x.title)+'</div></div><button class="btn link" data-act="remDel" data-v="'+x.id+'">delete</button></div>'; }).join('')+'</div>':'<div class="empty">No reminders yet.</div>';
  return s+(inMine?'':V.foot());
};

/* Mine: Notes, Tasks and Reminders under one sidebar item */
V.mine=function(){
  var t=S.mineTab||'notes'; if(['notes','tasks','reminders'].indexOf(t)<0) t='notes';
  var nt=AC.DB.notes.length, tk=AC.DB.tasks.filter(function(x){ return !x.done; }).length, rm=AC.DB.reminders.length;
  var s=hdr('Mine','Your notes, tasks and reminders. Stored on this device only');
  s+=tabs([['notes','Notes ('+nt+')'],['tasks','Tasks ('+tk+')'],['reminders','Reminders ('+rm+')']],t,'mineTab');
  inMine=true; try{ s+=V[t](); } finally{ inMine=false; }
  return s+V.foot();
};

V.settings=function(){
  var s=hdr('Settings','Appearance, install, calendar export, backup and practice details');
  s+='<div class="card"><h3>Masa scheme</h3><div class="seg" style="max-width:360px"><button data-act="scheme" data-v="A" class="'+(S.scheme==='A'?'on':'')+'">Amanta (South, West)</button><button data-act="scheme" data-v="P" class="'+(S.scheme==='P'?'on':'')+'">Purnimanta (North)</button></div><p class="small muted">Amanta ends the month at Amavasya; Purnimanta ends it at Purnima. Ritu dates and Sandhi windows follow your choice.</p></div>';
  var SVL=[['calendar','Calendar'],['today','Today'],['rutu','Ritu, Masa and Sandhi'],['dosha','Dosha and Agni'],['desha','Desha and Disease Patterns'],['health','Health Days and Pushya'],['formulary','Formulations'],['patient','Patient Handout']], CVL=[['month','Month'],['year','Year'],['agenda','Agenda']];
  s+='<div class="card"><h3>Opening screen</h3><div class="tabs">'+SVL.map(function(x){ return '<button data-act="startView" data-v="'+x[0]+'" class="'+(S.startView===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div><h4 style="margin-top:10px">Calendar opens in</h4><div class="seg" style="max-width:300px">'+CVL.map(function(x){ return '<button data-act="calStart" data-v="'+x[0]+'" class="'+(S.calStart===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div><p class="small muted">The app opens on the Calendar in Month view. Change either choice here and it will be used from the next time the app opens.</p></div>';
  s+='<div class="card"><h3>Local Ritu override</h3><p class="small muted">If your area runs ahead of or behind the calendar, choose the Ritu you want advice for. Today, Formulary and pathya will use it.</p><select class="f-in" id="ovSel" style="max-width:220px"><option value="">Follow calendar</option>'+RC.order.map(function(r){ return '<option '+(S.override===r?'selected':'')+'>'+r+'</option>'; }).join('')+'</select></div>';
  s+='<div class="card"><h3>Calendar export (.ics)</h3><p class="small muted">Choose what to add to Google Calendar, Outlook or your phone calendar.</p>'+
   [['pushya','Pushya, Guru and Ravi Pushya',1],['ekadashi','Ekadashi',0],['moon','Purnima and Amavasya',0],['health','Health days',1],['obs','Observances, Sankranti and eclipses',1],['sandhi','Ritu starts, Sandhi and Yamadamshtra',1],['mine','My reminders and tasks',1]].map(function(o){ return '<label style="display:block"><input type="checkbox" class="icsopt" value="'+o[0]+'" '+(o[2]?'checked':'')+'> '+o[1]+'</label>'; }).join('')+
   '<div class="row" style="margin-top:8px"><button class="btn" data-act="icsAll">Download .ics</button></div></div>';
  s+='<div class="card"><h3>Backup</h3><div class="row"><button class="btn" data-act="exportJson">Download JSON backup</button><label class="btn alt" style="cursor:pointer">Restore from JSON<input type="file" accept="application/json,.json" id="impFile" style="display:none"></label></div><p class="small muted">Notes, tasks, reminders, logs and settings are kept in this browser only. Download a backup before clearing browser data or changing device.</p></div>';
  s+='<div class="card"><h3>About the data</h3><ul class="small" style="padding-left:18px;margin:0"><li>Panchang (tithi, nakshatra, masa, Ritu boundaries, Pushya, eclipses) is computed with Swiss Ephemeris (Moshier), Lahiri ayanamsa, for Bengaluru, IST. Verify festival and vrata dates with your local panchang.</li><li>Ritu content is drawn from the Ritucharya chapter supplied by the author, with the Samhita references given there.</li><li>District climate values come from the district Ritu sheet and are zone-level templates, shown as indicative. Live weather is from Open-Meteo.</li><li>The formulation mapping follows the classical Ritu picture and the product indications. No doses are given.</li></ul></div>';
  return s+V.foot();
};
})();
