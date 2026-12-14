/* AyurPanchanga | Calendar page: hero, Month/Year/Agenda views, filters, day card, month formulations. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, ST=AC.RUTU_TEXT.structured, V=AC.V, H=V.h;
var esc=H.esc, sa=H.sa, chip=H.chip, hdr=H.hdr, place=H.place;
var FILTERS=[['pushya','🌟 Pushya'],['moon','🌕 Ekadashi, Purnima, Amavasya'],['health','🩺 Health days'],['eclipse','🌘 Eclipse'],['sandhi','🔄 Sandhi'],['mine','📝 Mine']];
function grp(e){
  if(/^(guru|ravi|pushya)$/.test(e.cls)) return 'pushya';
  if(/^(ekadashi|purnima|amavasya)$/.test(e.cls)) return 'moon';
  if(/^(health|obs)$/.test(e.cls)) return 'health';
  if(e.cls==='eclipse') return 'eclipse';
  return 'other';
}
function on(k){ return !(S.calOff&&S.calOff[k]); }
function userCount(iso){
  var n=0; AC.DB.notes.forEach(function(x){ if(x.date===iso) n++; }); AC.DB.tasks.forEach(function(x){ if(x.due===iso&&!x.done) n++; }); AC.DB.reminders.forEach(function(x){ if(x.date===iso) n++; }); return n;
}
function evs(iso){ return E.eventsOn(iso).filter(function(e){ return e.type!=='rutu'&&e.type!=='sandhi'&&e.type!=='yama'&&(grp(e)==='other'||on(grp(e))); }); }
function gradStyle(r){ var g=H.GRAD[r]; return '--rc1:'+g[0]+';--rc2:'+g[1]+';'; }

V.hero=function(sel,cur){
  var y=+cur.slice(0,4), m=+cur.slice(5,7), mid=E.inRange(sel)?sel:E.range.start, r=E.rutuOn(mid), d=E.day(mid);
  var prevM=m===1?(y-1)+'-12':y+'-'+U.pad(m-1), nextM=m===12?(y+1)+'-01':y+'-'+U.pad(m+1), t=U.today();
  var canPrev=prevM+'-28'>=E.range.start, canNext=nextM+'-01'<=E.range.end;
  return '<div class="hero" style="'+gradStyle(r.rutu)+'">'+H.fx(r.rutu)+H.rituImg(r.rutu,'hero-img')+'<div><div class="sub2">'+place()+' | '+(S.scheme==='A'?'Amanta':'Purnimanta')+'</div><h1>'+U.MON[m-1]+' '+y+'</h1><div class="sub2">'+sa(r.rutu)+' '+sa('Ritu')+' | '+AC.dn(AC.MASADEV[d.masaIdx],d.masa,true)+'</div></div>'+
    '<div style="text-align:right"><div class="big-em">'+H.EM[r.rutu]+'</div><div class="row noprint" style="justify-content:flex-end;margin-top:8px"><button class="pillbtn" data-act="calNav" data-v="'+prevM+'" '+(canPrev?'':'disabled')+'>&larr;</button><button class="pillbtn" data-act="calNav" data-v="'+t.slice(0,7)+'">Today</button><button class="pillbtn" data-act="calNav" data-v="'+nextM+'" '+(canNext?'':'disabled')+'>&rarr;</button></div></div></div>';
};
V.calTools=function(cur){
  var view=S.calView||'month', y=+cur.slice(0,4), mo=+cur.slice(5,7), y0=+E.range.start.slice(0,4), y1=+E.range.end.slice(0,4), i;
  var s='<div class="calsel noprint"><label>Year <select id="calYearSel" class="f-in">';
  for(i=y0;i<=y1;i++) s+='<option value="'+i+'"'+(i===y?' selected':'')+'>'+i+'</option>';
  s+='</select></label><label>Month <select id="calMonthSel" class="f-in">';
  for(i=1;i<=12;i++){ var ym=y+'-'+U.pad(i), ok=(ym+'-28'>=E.range.start)&&(ym+'-01'<=E.range.end); s+='<option value="'+ym+'"'+(i===mo?' selected':'')+(ok?'':' disabled')+'>'+U.MON[i-1]+'</option>'; }
  var pv=mo===1?(y-1)+'-12':y+'-'+U.pad(mo-1), nx=mo===12?(y+1)+'-01':y+'-'+U.pad(mo+1);
  s+='</select></label><button class="btn alt sm" data-act="calNav" data-v="'+pv+'" aria-label="Previous month">&#8249;</button><button class="btn alt sm" data-act="calNav" data-v="'+nx+'" aria-label="Next month">&#8250;</button>';
  s+='</div><div class="toolrow noprint"><div class="tabs">'+[['month','Month'],['year','Year'],['agenda','Agenda']].map(function(x){ return '<button data-act="calView" data-v="'+x[0]+'" class="'+(view===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div>';
  s+=''+H.icoBtn('print','print','Print')+'</div>';
  s+='<div class="fchips noprint">'+FILTERS.map(function(f){ return '<button data-act="calFilter" data-v="'+f[0]+'" class="'+(on(f[0])?'on':'')+'">'+f[1]+'</button>'; }).join('')+'</div>';
  return s;
};
function chipFor(e){ return '<div class="ch '+e.cls+'" title="'+esc(e.label)+'">'+H.evIcon(e)+' '+esc(AC.stc(e.label))+'</div>'; }
V.monthGrid=function(cur,sel){
  var y=+cur.slice(0,4), m=+cur.slice(5,7), startDow=new Date(y,m-1,1).getDay(), days=new Date(y,m,0).getDate();
  var s='<div class="cal2" style="margin-top:10px">'+U.DOW.map(function(d){ return '<div class="dow">'+d+'</div>'; }).join('');
  for(var i=0;i<startDow;i++) s+='<div class="c2 empty"></div>';
  for(var dd=1;dd<=days;dd++){
    var iso=cur+'-'+U.pad(dd), inr=E.inRange(iso), dy=inr?E.day(iso):null, rr=inr?E.rutuOn(iso):null;
    var list=inr?evs(iso):[], sn=inr&&on('sandhi')&&E.sandhiOn(iso), ya=inr&&on('sandhi')&&E.yamaOn(iso), un=on('mine')?userCount(iso):0;
    var chips=[]; if(sn) chips.push('<div class="ch sandhi">🔄 Sandhi</div>'); if(ya) chips.push('<div class="ch yama">⚠️ Yama</div>');
    list.forEach(function(e){ chips.push(chipFor(e)); }); if(un) chips.push('<div class="ch user">📝 '+un+'</div>');
    var dots=Math.min(chips.length,4);
    s+='<div class="c2 '+(iso===U.today()?'today ':'')+(iso===sel?'sel ':'')+(new Date(y,m-1,dd).getDay()===0?'sun':'')+'" data-act="selDay" data-v="'+iso+'" style="--rc:'+(rr?RC.colour[rr.rutu]:'#999')+'">'+
       '<div class="d"><b>'+dd+'</b><span>'+(dy?H.moon(dy.tithi):'')+'</span></div><div class="t">'+(dy?esc(dy.paksha.charAt(0)+'-'+dy.tithiName):'')+'</div>'+chips.slice(0,2).join('')+(chips.length>2?'<div class="ch" style="background:#eee">+'+(chips.length-2)+' more</div>':'')+
       (dots?'<div class="dotsrow">'+Array(dots+1).join('<i>●</i>')+'</div>':'')+'</div>';
  }
  return s+'</div>';
};
V.yearGrid=function(y){
  var s='<div class="yeargrid" style="margin-top:10px">';
  for(var m=1;m<=12;m++){
    var ym=y+'-'+U.pad(m), sd=new Date(y,m-1,1).getDay(), nd=new Date(y,m,0).getDate();
    s+='<div class="ym"><h4><a href="#" data-act="calGo" data-v="'+ym+'" style="text-decoration:none"><b>'+U.MON[m-1]+'</b></a><span class="small muted">'+(E.inRange(ym+'-15')?H.EM[E.rutuOn(ym+'-15').rutu]:'')+'</span></h4><div class="ymg">'+['S','M','T','W','T','F','S'].map(function(d){ return '<i>'+d+'</i>'; }).join('');
    for(var i=0;i<sd;i++) s+='<i></i>';
    for(var d=1;d<=nd;d++){
      var iso=ym+'-'+U.pad(d), cl='', st='';
      if(E.inRange(iso)){ var es=E.eventsOn(iso); if(es.some(function(e){ return e.type==='pushya'; })&&on('pushya')) cl+=' p'; if(es.some(function(e){ return e.type==='health'; })&&on('health')) cl+=' h'; st=' style="background:'+RC.colour[E.rutuOn(iso).rutu]+'22"'; }
      if(iso===U.today()) cl+=' tdy';
      s+='<b class="'+cl.trim()+'"'+st+' data-act="calDay" data-v="'+iso+'">'+d+'</b>';
    }
    s+='</div></div>';
  }
  return s+'</div><div class="small muted" style="margin-top:8px">Yellow ring: Pushya nakshatra. Teal dot: health day. Tap a date to open it, tap a month name to open the month.</div>';
};
V.agenda=function(cur){
  var y=+cur.slice(0,4), m=+cur.slice(5,7), nd=new Date(y,m,0).getDate(), out='';
  for(var d=1;d<=nd;d++){
    var iso=cur+'-'+U.pad(d); if(!E.inRange(iso)) continue;
    var list=evs(iso), sn=on('sandhi')&&E.sandhiOn(iso);
    if(!list.length&&!(sn&&sn.day===1)) continue;
    var rows=''; if(sn&&sn.day===1) rows+='<div class="evrow"><div style="min-width:64px"><b>'+U.fmtShort(iso)+'</b><div class="small muted">'+U.DOW[U.dow(iso)]+'</div></div><div class="ei">🔄</div><div style="flex:1"><b>Ritu Sandhi begins</b><div class="small muted">'+esc(sn.out)+' to '+esc(sn.inn)+', 14 days</div></div></div>';
    rows+=list.map(function(e){ var x={}; for(var k in e) x[k]=e[k]; x.date=iso; return V.evRow(x,true); }).join('');
    out+='<div class="card" style="padding:4px 14px;margin:8px 0">'+rows+'</div>';
  }
  return out||'<div class="card">Nothing to show for this month with the current filters.</div>';
};
V.calendar=function(){
  var t=U.today(); if(!E.inRange(t)) t=E.range.start;
  var cur=S.calMonth||(U.today()<'2027-01-01'?'2027-01':t.slice(0,7)), view=S.calView||'month';
  var sel=S.selDate&&S.selDate.slice(0,7)===cur? S.selDate : (t.slice(0,7)===cur? t : cur+'-01');
  var s=V.hero(sel,cur)+V.calTools(cur);
  if(view==='year') s+=V.yearGrid(+cur.slice(0,4));
  else if(view==='agenda') s+=V.agenda(cur);
  else s+=V.monthGrid(cur,sel)+'<div id="dayPanel">'+V.dayPanel(sel)+'</div>';
  s+=V.monthForm(cur);
  return s+V.foot();
};
V.dayPanel=function(iso){
  if(!E.inRange(iso)) return '<div class="card">Outside the computed range ('+U.fmt(E.range.start)+' to '+U.fmt(E.range.end)+').</div>';
  var d=E.day(iso), r=E.rutuOn(iso), all=E.eventsOn(iso).filter(function(e){ return e.type!=='rutu'||true; }), sn=E.sandhiOn(iso), ya=E.yamaOn(iso);
  var s='<div class="daycard" style="'+gradStyle(r.rutu)+'"><div class="dh"><h3>'+H.moon(d.tithi)+' '+U.DOWL[U.dow(iso)]+', '+U.fmt(iso)+'</h3><div style="opacity:.92;font-size:.9rem">'+sa(r.rutu)+' '+sa('Ritu')+' | '+AC.dn(AC.MASADEV[d.masaIdx],d.masa,true)+' | '+esc(d.paksha+' '+d.tithiName)+' | '+AC.dn(AC.NAKDEV[d.nakIdx],d.nak,true)+'</div></div><div class="db">';
  if(sn) s+='<span class="pill s">Ritu Sandhi, day '+sn.day+' of 14 ('+esc(sn.out)+' to '+esc(sn.inn)+')</span> ';
  if(ya) s+='<span class="pill r">Yamadamshtra window</span> ';
  if(all.length) s+='<div style="margin-top:6px">'+all.map(function(e){ return V.evRow(e,false); }).join('')+'</div>';
  s+='<div class="small muted" style="margin-top:6px">'+H.abLabel()+': '+sa(H.agniBala(r.rutu))+' | '+H.dosha(r.rutu)+' | Sunrise '+d.sunrise+', sunset '+d.sunset+'</div>';
  var mine=[];
  AC.DB.notes.filter(function(x){return x.date===iso;}).forEach(function(x){ mine.push('<div class="evrow"><div class="ei">📝</div><div style="flex:1"><b>'+esc(x.title||'Untitled')+'</b><div class="small">'+esc(x.body||'').replace(/\n/g,'<br>')+'</div></div></div>'); });
  AC.DB.tasks.filter(function(x){return x.due===iso;}).forEach(function(x){ mine.push('<div class="evrow"><div class="ei">'+(x.done?'✅':'☑️')+'</div><div style="flex:1"><b>'+esc(x.title)+'</b></div></div>'); });
  AC.DB.reminders.filter(function(x){return x.date===iso;}).forEach(function(x){ mine.push('<div class="evrow"><div class="ei">⏰</div><div style="flex:1"><b>'+esc(x.title)+'</b><div class="small muted">'+esc(x.time||'')+'</div></div></div>'); });
  if(mine.length) s+='<h4 style="margin-top:10px">Mine</h4>'+mine.join('');
  s+='<div class="row noprint" style="margin-top:10px"><button class="btn alt sm" data-act="quick" data-v="note|'+iso+'">+ Note</button><button class="btn alt sm" data-act="quick" data-v="task|'+iso+'">+ Task</button><button class="btn alt sm" data-act="quick" data-v="reminder|'+iso+'">+ Reminder</button></div></div></div>';
  return s;
};
})();
