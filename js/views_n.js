/* AyurPanchanga | Today page: hero, Ritu bar with masa changes, next 7 days. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, ST=AC.RUTU_TEXT.structured, V=AC.V, H=V.h;
var esc=H.esc, sa=H.sa, st=H.st, chip=H.chip, kv=H.kv, src=H.src, place=H.place;

/* Ritu bar: masa segments, the date each masa changes, and today's position */
V.mbar=function(rr,t,cal){
  var segs=E.masaSegments().filter(function(g){ return g.end>=rr.start&&g.start<=rr.end; });
  var total=U.diff(rr.start,rr.end)+1, g=H.GRAD[cal], s='<div class="mbar">', marks='', notes=[];
  segs.forEach(function(sg,i){
    var a=sg.start<rr.start?rr.start:sg.start, b=sg.end>rr.end?rr.end:sg.end, w=(U.diff(a,b)+1)/total*100;
    s+='<div class="ms" style="width:'+w.toFixed(2)+'%;background:'+(i%2?'color-mix(in srgb,'+g[0]+' 68%,#000)':g[0])+'">'+AC.stc(sg.name)+'</div>';
    if(i>0){
      var pos=U.diff(rr.start,a)/total*100;
      marks+='<div class="mk" style="left:'+pos.toFixed(2)+'%"><em>'+U.fmtShort(a)+'</em></div>';
      notes.push(AC.stc(sg.name)+' masa begins on <b>'+U.DOW[U.dow(a)]+' '+U.fmt(a)+'</b> (day '+(U.diff(rr.start,a)+1)+' of this Ritu)');
    }
  });
  var done=(U.diff(rr.start,t)+1)/total*100, now=(U.diff(rr.start,t)+0.5)/total*100;
  s+=marks+'<div class="past" style="width:'+done.toFixed(2)+'%"></div><div class="now" style="left:calc('+now.toFixed(2)+'% - 2px)" title="Today"></div></div>';
  var first=segs[0]?segs[0].name:'';
  s+='<div class="mlab"><span>'+U.fmtShort(rr.start)+'</span><span>'+(notes.length?notes.join('<br>'):'The whole Ritu falls in '+AC.stc(first)+' masa')+'</span><span>'+U.fmtShort(rr.end)+'</span></div>';
  return s;
};

V.todayHero=function(t,d,cal){
  var ds=V.deshaChip?V.deshaChip():'';
  return '<div class="hero" style="'+H.gradStyle(cal)+'">'+H.fx(cal)+H.rituImg(cal,'hero-img')+'<div><div class="sub2">'+U.DOWL[U.dow(t)]+' | '+place()+'</div><h1>Today, '+U.fmt(t)+'</h1><div class="sub2">'+sa(cal)+' '+sa('Ritu')+' | '+AC.dn(AC.MASADEV[d.masaIdx],d.masa,true)+' | '+esc(d.paksha+' '+d.tithiName)+' | '+AC.dn(AC.NAKDEV[d.nakIdx],d.nak,true)+'</div>'+(ds?'<div style="margin-top:8px">'+ds+'</div>':'')+'</div>'+
    '<div style="text-align:right"><div class="big-em">'+H.EM[cal]+'</div><div class="row noprint" style="justify-content:flex-end;margin-top:8px">'+H.icoBtn('print','print','Print','onhero')+H.icoBtn('share','share','Share','onhero')+'</div></div></div>';
};

/* ---- next 7 days ---- */
function tagsFor(iso,prev){
  var tg=[], d=E.day(iso), pd=E.day(prev);
  E.eventsOn(iso).forEach(function(e){
    var l=AC.stc(e.label);
    if(e.type==='pushya') tg.push('<span class="tag p">'+H.evIcon(e)+' '+l+(e.daytime===false?' (night)':'')+'</span>');
    else if(e.type==='ekadashi'||e.type==='purnima'||e.type==='amavasya') tg.push('<span class="tag m">'+H.evIcon(e)+' '+l+'</span>');
    else if(e.type==='health'||e.type==='obs') tg.push('<span class="tag h">'+H.evIcon(e)+' '+H.link(e.url,l)+'</span>');
    else if(e.type==='eclipse') tg.push('<span class="tag e">'+H.evIcon(e)+' '+l+'</span>');
    else if(e.type==='rutu') tg.push('<span class="tag s">🌿 '+l+'</span>');
    else if(e.type==='sankranti') tg.push('<span class="tag s">☀️ '+l+'</span>');
  });
  var sn=E.sandhiOn(iso), ya=E.yamaOn(iso);
  if(sn&&sn.day===1) tg.push('<span class="tag s">🔄 Ritu Sandhi begins</span>');
  else if(sn) tg.push('<span class="tag s">🔄 Sandhi day '+sn.day+'/14</span>');
  if(ya&&ya.from===iso) tg.push('<span class="tag e">⚠️ '+AC.stc('Yamadamshtra')+' begins</span>');
  if(d&&pd&&d.masaIdx!==pd.masaIdx) tg.push('<span class="tag s">📅 '+AC.stc(d.masa)+' masa begins</span>');
  var mine=0; AC.DB.notes.forEach(function(x){ if(x.date===iso) mine++; }); AC.DB.tasks.forEach(function(x){ if(x.due===iso&&!x.done) mine++; }); AC.DB.reminders.forEach(function(x){ if(x.date===iso) mine++; });
  if(mine) tg.push('<span class="tag">📝 '+mine+' of mine</span>');
  return tg;
}
function climateNote(x,cal){
  if(!x) return '';
  var n=[];
  if(x.rain>=10||(x.pop!=null&&x.pop>=70&&x.rain>=3)) n.push('Rain likely: warm, freshly cooked food; avoid damp exposure and raw salads.');
  if(x.tmax>=36) n.push('Hot day: more fluids, cooling drinks, avoid the noon sun.');
  else if(x.tmax>=32&&x.rain<3) n.push('Warm and dry: sip water through the day, light meals.');
  if(x.tmin<=14) n.push('Cool morning: warm clothing, keep ears and chest covered, avoid cold drinks.');
  return n.join(' ');
}
V.next7Inner=function(){
  var t=U.today(); if(!E.inRange(t)) t=t<E.range.start?E.range.start:E.range.end;
  var wx=AC.wx&&AC.wx.rep, fm={}; if(wx){ fm[wx.today.date]=wx.today; wx.next.forEach(function(x){ fm[x.date]=x; }); }
  var days=[], i; for(i=1;i<=7;i++){ var iso=U.addDays(t,i); if(E.inRange(iso)) days.push(iso); }
  var cal=E.effectiveRutu(t).cal;
  var s='<h3>Next 7 days</h3>';
  /* week summary */
  var fx=days.map(function(d){ return fm[d]; }).filter(Boolean);
  if(fx.length){
    var lo=Math.min.apply(null,fx.map(function(x){ return x.tmin; })), hi=Math.max.apply(null,fx.map(function(x){ return x.tmax; })), wet=fx.filter(function(x){ return x.rain>=2; }).length, tot=fx.reduce(function(a,x){ return a+(x.rain||0); },0);
    s+='<div class="whybox small">🌦️ <b>Climate outlook:</b> '+Math.round(lo)+' to '+Math.round(hi)+' &deg;C, rain on '+wet+' of '+fx.length+' days ('+tot.toFixed(0)+' mm in all).'+(AC.wx.felt&&AC.wx.felt.rutu&&AC.wx.felt.rutu!==cal?' It currently feels like '+sa(AC.wx.felt.rutu)+' while the calendar says '+sa(cal)+'.':'')+'</div>';
  } else if(AC.wxBusy){ s+='<div class="skel" style="height:44px;margin:6px 0"></div>'; }
  else if(AC.wx&&AC.wx.err){ s+='<div class="small muted">Forecast not available right now. Dates below are from the calendar.</div>'; }
  /* tile strip */
  s+='<div class="strip">'+days.map(function(d){
    var x=fm[d], tg=tagsFor(d,U.addDays(d,-1)), w=x?AC.CL.WMO(x.code):null;
    return '<div class="tile'+(tg.length?' has':'')+'" data-act="calDay" data-v="'+d+'"><span class="muted">'+U.DOW[U.dow(d)]+'</span><b>'+d.slice(8)+'</b><div class="e">'+(w?w[0]:(tg.length?'📌':'·'))+'</div>'+(x?'<div>'+Math.round(x.tmin)+'/'+Math.round(x.tmax)+'&deg;</div>':'')+'</div>';
  }).join('')+'</div>';
  /* day rows */
  s+=days.map(function(d){
    var x=fm[d], tg=tagsFor(d,U.addDays(d,-1)), note=climateNote(x,cal), w=x?AC.CL.WMO(x.code):null;
    var rr7=E.rutuOn(d);
    return '<div class="row7"><div class="dd" style="--rc:'+(rr7?RC.colour[rr7.rutu]:'#2F5D3A')+'"><span class="small muted">'+U.DOW[U.dow(d)]+'</span><b>'+d.slice(8)+'</b><span class="small muted">'+U.MON[+d.slice(5,7)-1]+'</span></div><div>'+
      (x?'<div class="wxl">'+w[0]+' '+w[1]+' | '+Math.round(x.tmin)+' to '+Math.round(x.tmax)+'&deg;C | rain '+(x.pop!=null?x.pop+'%':(x.rain||0).toFixed(1)+' mm')+'</div>':'')+
      (tg.length?'<div class="tags">'+tg.join('')+'</div>':'<div class="small muted">No marked events.</div>')+
      (note?'<div class="small" style="margin-top:4px">'+esc(note)+'</div>':'')+'</div></div>';
  }).join('');
  s+='<div class="small muted" style="margin-top:8px">Forecast from Open-Meteo for '+place()+'. Weather advice is general; Ritu and festival dates follow the computed panchang (verify locally).</div>';
  return s;
};
V.next7=function(){ return '<div class="card n7" id="n7card">'+V.next7Inner()+'</div>'; };

V.today=function(){
  var t=U.today(); if(!E.inRange(t)) t=t<E.range.start?E.range.start:E.range.end;
  var d=E.day(t), er=E.effectiveRutu(t), cal=er.cal, eff=er.eff, rr=E.rutuOn(t);
  var s=H.banner()+V.todayHero(t,d,cal);
  s+='<div id="wxCard">'+V.wxReport()+'</div>';
  var sn=E.sandhiOn(t), ya=E.yamaOn(t);
  if(sn) s+='<div class="card alert"><b>🔄 '+sa('Ritu')+' '+sa('Sandhi')+':</b> '+st(sn.out)+' to '+st(sn.inn)+', day '+sn.day+' of 14 ('+U.fmt(sn.from)+' to '+U.fmt(sn.to)+'). Change diet, exercise and clothing in steps, not in one go.'+src(RC.sandhi.ref)+'</div>';
  if(ya) s+='<div class="card danger"><b>⚠️ '+sa('Yamadamshtra')+' window:</b> '+U.fmt(ya.from)+' to '+U.fmt(ya.to)+'. Match food quantity to '+H.abLabel()+' and activity; this is moderation, not fasting.'+src(RC.yamadamshtra.ref)+'</div>';
  E.eventsOn(t).forEach(function(e){ if(['pushya','eclipse','health','obs'].indexOf(e.type)>=0) s+='<div class="card alert">'+V.evRow(e,false)+'</div>'; });
  s+='<div class="grid g2"><div class="card"><h3>Panchang</h3>'+kv([
    ['Tithi',st(d.paksha)+' '+st(d.tithiName)+' <span class="muted small">('+d.tithi+')</span>'],
    ['Nakshatra',AC.dn(AC.NAKDEV[d.nakIdx],d.nak)],
    ['Masa',AC.dn(AC.MASADEV[d.masaIdx],d.masa)+' <span class="muted small">'+(S.scheme==='A'?'Amanta':'Purnimanta')+'</span>'],
    ['Sunrise / sunset',d.sunrise+' / '+d.sunset+' <span class="muted small">(Bengaluru reference)</span>']
  ])+'<div class="small muted acad" style="margin-top:6px">Swiss Ephemeris, Lahiri ayanamsa, Bengaluru sunrise. Verify festival dates with your local panchang.</div></div>';
  s+='<div class="card tint"><h3>Ritu today</h3><div style="margin-bottom:10px">'+chip(cal)+(er.overridden?' <span class="pill s">local Ritu: '+st(eff)+'</span>':'')+(rr?' <span class="small muted">Day '+(U.diff(rr.start,t)+1)+' of '+(U.diff(rr.start,rr.end)+1)+'</span>':'')+'</div>'+(rr?V.mbar(rr,t,cal):'')+'<div style="margin-top:10px">'+kv([
    ['Masa',RC.masa[cal].map(sa).join(' + ')],['Kala',sa(RC.ayana[cal])+', '+sa(RC.kala[cal])],['Next Sandhi',nextSandhiText(t)]
  ])+'</div></div></div>';
  s+=V.next7();
  s+=V.rutuClinical(eff)+V.classicCard(eff);
  s+='<div class="fsec">'+V.formSection(eff,'Formulations to consider now',8)+'</div>';
  s+=(V.deshaCard?V.deshaCard(true):'')+V.zoneCard(eff);
  return s+V.foot();
};
function nextSandhiText(t){
  var w=E.sandhiWindows().filter(function(x){ return x.to>=t; })[0]; if(!w) return '-';
  if(t>=w.from) return 'In progress, ends '+U.fmt(w.to);
  return U.fmt(w.from)+' ('+U.diff(t,w.from)+' days): '+st(w.out)+' to '+st(w.inn);
}
})();
