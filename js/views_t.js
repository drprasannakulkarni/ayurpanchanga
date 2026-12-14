/* AyurPanchanga | Today view and live weather report. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, ST=AC.RUTU_TEXT.structured, V=AC.V, H=V.h;
var esc=H.esc, sa=H.sa, st=H.st, chip=H.chip, kv=H.kv, src=H.src, hdr=H.hdr, place=H.place;

V.rutuClinical=function(r){
  var a=ST.agni[r], p=ST.pathya[r], d=ST.dosha[r];
  var s='<div class="card"><h3>'+chip(r)+'</h3>'+kv([
    ['Dosha',H.dosha(r)],
    ['Agni Bala',sa(H.abOf(a.bala))],
    ['Rasa',sa(RC.rasa[r])+' <span class="muted small">(season-wide emphasis)</span>'],
    ['Pathya','<b>'+sa('Ahara')+':</b> '+st(p.ahara)+'<br><b>'+sa('Vihara')+':</b> '+st(p.vihara)],
    ['Apathya',st(p.apathya)],['In practice',st(a.apply)]
  ])+(H.local?H.local(r):'');
  s+='<div class="acad"><div class="small" style="margin-top:6px"><b>Dosha logic:</b> '+st(d.why)+'</div></div>';
  return s+H.classic(r).map(function(x){ return '<div class="ref">'+esc(x)+'</div>'; }).join('')+'</div>';
};
V.classicCard=function(r){ return '<div class="card acad"><h3>Classical basis for '+chip(r)+'</h3>'+H.classicBlock(r)+'</div>'; };
V.zoneCard=function(r){
  var c=AC.D.current(), pr=AC.D.profile(r); if(!c||!pr) return '';
  var z=AC.D.zone();
  return '<div class="card"><h3>District climate profile for '+chip(r)+' <span class="pill s">zone-level, indicative</span></h3>'+kv([
    ['District',esc(c.name+', '+c.state)+' | '+esc(z.name)],['Temperature',pr.tmin+' to '+pr.tmax+' &deg;C'],['Rainfall',pr.rain+' mm/month, '+pr.rdays+' rain days'],['Humidity',pr.rh[0]+' to '+pr.rh[1]+' %'],['Wind',st(pr.wind)]
  ])+'<div class="acad"><div class="small" style="margin-top:6px"><b>Classical indicators (district sheet):</b> '+esc(pr.lak)+'</div></div><div class="small muted" style="margin-top:6px">From the district Ritu sheet (zone-level template, not station data). Live conditions are in the weather report above.</div></div>';
};
function nextSandhiText(t){
  var w=E.sandhiWindows().filter(function(x){ return x.to>=t; })[0]; if(!w) return '-';
  if(t>=w.from) return 'In progress, ends '+U.fmt(w.to);
  return U.fmt(w.from)+' ('+U.diff(t,w.from)+' days): '+st(w.out)+' to '+st(w.inn);
}
/* ---------- weather ---------- */
function tile(x,lbl){ var w=AC.CL.WMO(x.code); return '<div><div class="small muted">'+lbl+'</div><div class="e">'+w[0]+'</div><b>'+Math.round(x.tmin)+' to '+Math.round(x.tmax)+'&deg;C</b><div class="small muted">'+w[1]+(x.pop!=null?' | '+x.pop+'% rain':'')+'</div></div>'; }
V.wxReport=function(){
  var w=AC.wx, c=AC.D.current(), head='<h3 style="margin-bottom:8px">Today\'s weather report</h3>';
  if(!c) return '';
  if(AC.wxBusy&&!w) return '<div class="wxr">'+head+'<p class="muted">Fetching live conditions for '+place()+'...</p></div>';
  if(!w) return '<div class="wxr">'+head+'<button class="btn" data-act="wx">Get weather for '+place()+'</button></div>';
  if(w.err) return '<div class="wxr">'+head+'<p class="small" style="color:var(--red)">Could not reach the weather service ('+esc(w.err)+'). Check your connection.</p><button class="btn" data-act="wx">Retry</button></div>';
  var r=w.rep, n=r.now, td=r.today, wm=AC.CL.WMO(n.code!=null?n.code:td.code);
  var s='<div class="wxr">'+head+'<div class="top"><div class="em">'+wm[0]+'</div><div><div class="tmp">'+Math.round(n.t)+'&deg;C</div><div class="cond">'+wm[1]+' | feels like '+Math.round(n.feels)+'&deg;C | '+place()+'</div></div></div>';
  s+='<div class="chips"><span>💧 Humidity '+Math.round(n.rh)+'%</span><span>🌡️ Today '+Math.round(td.tmin)+' to '+Math.round(td.tmax)+'&deg;C</span><span>☂️ Rain today '+(td.rain||0).toFixed(1)+' mm'+(td.pop!=null?' ('+td.pop+'%)':'')+'</span><span>☁️ Cloud '+Math.round(n.cloud)+'%</span><span>💨 Wind '+Math.round(n.wind)+' km/h</span>'+(td.uv!=null?'<span>🔆 UV '+Math.round(td.uv)+'</span>':'')+'</div>';
  s+='<div class="out3">'+r.next.slice(0,3).map(function(x){ return tile(x,U.DOW[U.dow(x.date)]+' '+U.fmtShort(x.date)); }).join('')+'</div>';
  return s+V.felt()+'</div>';
};
V.felt=function(){
  var w=AC.wx, t=U.today(); if(!E.inRange(t)) t=E.range.start;
  var cal=E.effectiveRutu(t).cal, f=w.f, fe=w.felt, felt=fe.rutu, rel=AC.CL.relation(cal,felt);
  var s='<div class="felt '+(rel==='agree'?'':'diff')+'"><b>'+st(AC.CL.statement(cal,felt||cal,rel))+'</b><div class="small" style="margin-top:3px">'+st(AC.CL.advice(cal,felt,rel))+'</div>';
  if(felt){
    var p=ST.pathya[felt];
    s+='<div style="margin-top:8px"><div class="row" style="margin-bottom:6px"><span class="small">Felt:</span>'+chip(felt)+'<span class="small">Calendar:</span>'+chip(cal)+'</div>'+kv([['Pathya','<b>'+sa('Ahara')+':</b> '+st(p.ahara)+'<br><b>'+sa('Vihara')+':</b> '+st(p.vihara)],['Apathya',st(p.apathya)],['Agni Bala',sa(H.agniBala(felt))]])+H.local(felt)+'</div>';
    if(rel!=='agree'){ var pc=ST.pathya[cal]; s+='<details style="margin-top:6px"><summary class="small">Calendar pathya for comparison</summary>'+kv([['Ahara',st(pc.ahara)],['Vihara',st(pc.vihara)],['Apathya',st(pc.apathya)]])+'</details>'; }
    s+='<div class="row noprint" style="margin-top:8px">'+(felt!==S.override?'<button class="btn sm" data-act="setOverride" data-v="'+felt+'">Use '+esc(AC.dv(felt))+' as local Ritu</button>':'')+(S.override?'<button class="btn alt sm" data-act="setOverride" data-v="">Reset to calendar</button>':'')+'<button class="btn alt sm" data-act="wx">Refresh</button></div>';
  } else s+='<div class="small" style="margin-top:6px">No single Ritu stands out. <button class="btn alt sm noprint" data-act="wx">Refresh</button></div>';
  s+='<div class="acad"><div class="small" style="margin-top:8px"><b>Scores:</b> '+fe.ranked.map(function(a){ return esc(AC.dv(a[0]))+' '+a[1].toFixed(2); }).join(' | ')+'</div><div class="small muted">Temperature context: '+(f.ctx==='archive'?'percentile of the 7-day mean against the previous 12 months here ('+Math.round(f.tPct*100)+'th)':f.ctx==='sheet'?'zone sheet spread (archive unavailable)':'absolute scale (archive unavailable)')+'. Rain judged against local annual rainfall'+(f.annualRain?' (about '+f.annualRain+' mm/year)':'')+'.</div></div>';
  var at=w.at; s+='<div class="small muted" style="margin-top:6px">Indicative. Confirm the working Ritu with Lakshana before changing a regimen. Source: Open-Meteo, '+U.fmtDT(U.iso(at)+'T'+U.pad(at.getHours())+':'+U.pad(at.getMinutes()))+'.</div></div>';
  return s;
};
V.wxMini=function(){
  var w=AC.wx; if(!w||w.err||!w.rep) return '';
  var n=w.rep.now, wm=AC.CL.WMO(n.code), fl=w.felt.rutu;
  return '<div>'+wm[0]+' <b>'+Math.round(n.t)+'&deg;C</b> '+wm[1]+'</div><div class="muted">💧 '+Math.round(n.rh)+'% | ☂️ '+(w.rep.today.rain||0).toFixed(1)+' mm today</div>'+(fl?'<div>Feels like '+sa(fl)+'</div>':'');
};
})();
