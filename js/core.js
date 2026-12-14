/* AyurPanchanga | core: utilities, glossary rendering, storage, panchang engine, event aggregation. */
(function(){
'use strict';
var AC = window.AC = window.AC || {};
var U = AC.U = {};

/* ---------- dates (ISO yyyy-mm-dd strings, local calendar) ---------- */
U.pad = function(n){ return String(n).padStart(2,'0'); };
U.iso = function(d){ return d.getFullYear()+'-'+U.pad(d.getMonth()+1)+'-'+U.pad(d.getDate()); };
U.parse = function(s){ var p=s.slice(0,10).split('-').map(Number); return new Date(p[0],p[1]-1,p[2]); };
U.today = function(){ return U.iso(new Date()); };
U.addDays = function(s,n){ var d=U.parse(s); d.setDate(d.getDate()+n); return U.iso(d); };
U.diff = function(a,b){ var x=U.parse(a), y=U.parse(b); return Math.round((Date.UTC(y.getFullYear(),y.getMonth(),y.getDate())-Date.UTC(x.getFullYear(),x.getMonth(),x.getDate()))/864e5); };
U.fmt = function(s){ return s ? s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4) : ''; };
U.fmtShort = function(s){ return s.slice(8,10)+'/'+s.slice(5,7); };
U.fmtDT = function(s){ return U.fmt(s)+' '+s.slice(11,16); };
U.DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
U.DOWL = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
U.MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
U.dow = function(s){ return U.parse(s).getDay(); };
U.esc = function(t){ var q=String(t==null?'':t); if(AC.S&&AC.S.lipi==='lat'&&AC.latinize) q=AC.latinize(q); return q.replace(/\s*[\[(]\s*Swasthavritta[^\])]*[\])]/g,'').replace(/\s*\u2014\s*/g,', ').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); };
U.uid = function(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); };
U.clamp = function(x,a,b){ return Math.max(a,Math.min(b,x)); };

/* ---------- Devanagari glossary ----------
   Practitioner mode: Sanskrit terms appear in Devanagari only.
   Both modes: Devanagari only, no bracketed transliteration (English mode shows Latin terms). */
var LOW = {}; Object.keys(AC.GLOSS).forEach(function(k){ LOW[k.toLowerCase()] = k; });
var keys = Object.keys(AC.GLOSS).sort(function(a,b){ return b.length-a.length; });
var rx = new RegExp('\\b('+keys.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}).join('|')+')\\b','gi');
function dev(m){ var k = AC.GLOSS[m] ? m : LOW[m.toLowerCase()]; return k ? AC.GLOSS[k] : null; }
AC.sa = function(term){
  var d = dev(term); if(!d||AC.S.lipi==='lat') return '<span class="sa">'+U.esc(term)+'</span>';
  return '<span class="sa">'+d+'</span>';
};
/* plain text version (buttons, tabs, attributes) */
AC.dv = function(term){ var d = dev(term); if(!d||AC.S.lipi==='lat') return term; return d; };
AC.st = function(text, devOnly){
  var seen = {};
  if(AC.S.lipi==='lat') return U.esc(text);
  return U.esc(text).replace(rx, function(m){
    var d = dev(m); if(!d) return m;
    return d;
  });
};
/* name pair (Devanagari, Latin) for masa and nakshatra: follows the script toggle */
AC.dn = function(d, l, devOnly){
  if(AC.S.lipi==='lat') return U.esc(l);
  return d;
};
/* compact: Devanagari only in every mode (calendar chips) */
AC.stc = function(text){ return AC.st(text, true); };

/* ---------- state + storage ---------- */
var KEY='ayurpanchanga2027.v1', mem=null;
var S = AC.S = { state:'Karnataka', district:'', mode:'practitioner', lipi:'dev', theme:'auto', device:'auto', scheme:'A', override:null, view:'calendar', startView:'calendar', calStart:'month', calMonth:null, selDate:null, notif:false };
AC.DB = { notes:[], tasks:[], reminders:[], checks:{}, fired:{} };
AC.save = function(){
  var o = { S:{state:S.state,district:S.district,mode:S.mode,lipi:S.lipi,theme:S.theme,device:S.device,scheme:S.scheme,override:S.override,notif:S.notif,clinic:S.clinic,practice:S.practice,fs:S.fs,calStart:S.calStart,startView:S.startView,prakriti:S.prakriti,calOff:S.calOff,icsAlarm:S.icsAlarm}, DB:AC.DB };
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch(e){ mem = JSON.stringify(o); }
};
AC.load = function(){
  var raw=null; try { raw = localStorage.getItem(KEY); } catch(e){}
  if(!raw) raw = mem; if(!raw) return;
  try { var o=JSON.parse(raw); Object.assign(S,o.S||{}); Object.assign(AC.DB,o.DB||{}); } catch(e){}
};
AC.exportJSON = function(){ return JSON.stringify({app:'AyurPanchanga',version:1,saved:new Date().toISOString(),settings:{state:S.state,district:S.district,mode:S.mode,lipi:S.lipi,theme:S.theme,device:S.device,scheme:S.scheme,override:S.override,clinic:S.clinic,practice:S.practice,fs:S.fs},data:AC.DB},null,2); };
AC.importJSON = function(txt){
  var o = JSON.parse(txt);
  if(!o || !o.data) throw new Error('Not an AyurPanchanga backup');
  ['notes','tasks','reminders'].forEach(function(k){ AC.DB[k] = Array.isArray(o.data[k]) ? o.data[k] : []; });
  AC.DB.checks = o.data.checks||{}; AC.DB.fired = o.data.fired||{};
  if(o.settings) Object.assign(S,o.settings);
  AC.save();
};

/* ---------- districts ---------- */
var D = AC.D = {};
D.states = function(){ return AC.DIST.states.map(function(s){return s.n;}); };
D.districts = function(state){ var s=AC.DIST.states.filter(function(x){return x.n===state;})[0]; return s? s.d : []; };
D.current = function(){
  var list = D.districts(S.state);
  var d = list.filter(function(x){return x[0]===S.district;})[0] || list[0];
  return d ? { name:d[0], lat:d[1], lon:d[2], zone:d[3], state:S.state } : null;
};
D.zone = function(){ var c=D.current(); return c ? AC.DIST.zones[c.zone] : null; };
D.profile = function(rutu){ var z=D.zone(); return z && z.profile[rutu] || null; };

/* ---------- panchang engine ---------- */
var P = AC.PANCHANG, E = AC.E = {};
var TITHI = ['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi'];
E.range = { start:P.meta.start, end:P.meta.end };
E.inRange = function(s){ return s>=P.meta.start && s<=P.meta.end; };
E.tithiName = function(t){ if(t===15) return 'Purnima'; if(t===30) return 'Amavasya'; return TITHI[(t-1)%15]; };
E.day = function(s){
  var i = U.diff(P.meta.start, s); var r = P.days[i]; if(!r) return null;
  var mi = S.scheme==='A' ? r[2] : r[3];
  return { i:i, tithi:r[0], tithiName:E.tithiName(r[0]), paksha:r[0]<=15?'Shukla':'Krishna', nak:P.meta.nak[r[1]], nakIdx:r[1],
    masa:P.meta.masa[mi], masaIdx:mi, sunrise:r[4], sunset:r[5], tithiSunset:r[6] };
};
E.bounds = function(){ return P.bounds[S.scheme]; };
E.rutuOn = function(s){
  var b = E.bounds(); for(var i=0;i<b.length;i++){ if(s>=b[i].start && s<=b[i].end) return { rutu:b[i].rutu, start:b[i].start, end:b[i].end, idx:i }; }
  return null;
};
E.rutuYear = function(rutu, year){
  /* the 2027 segment for a rutu */
  return E.bounds().filter(function(b){ return b.rutu===rutu && b.end>=year+'-01-01' && b.start<=year+'-12-31'; });
};
E.sandhiOn = function(s){
  var r = E.rutuOn(s); if(!r) return null; var b = E.bounds();
  if (r.idx < b.length-1 && U.diff(s, r.end) <= 6){
    var nx=b[r.idx+1]; return { out:r.rutu, inn:nx.rutu, phase:'outgoing', day: 7-U.diff(s,r.end), from:U.addDays(r.end,-6), to:U.addDays(r.end,7), mid:nx.start };
  }
  if (r.idx > 0 && U.diff(r.start, s) <= 6){
    var pv=b[r.idx-1]; return { out:pv.rutu, inn:r.rutu, phase:'incoming', day: 8+U.diff(r.start,s), from:U.addDays(r.start,-7), to:U.addDays(r.start,6), mid:r.start };
  }
  return null;
};
E.sandhiWindows = function(){
  var b = E.bounds(), out=[];
  for(var i=0;i<b.length-1;i++) out.push({ out:b[i].rutu, inn:b[i+1].rutu, from:U.addDays(b[i].end,-6), to:U.addDays(b[i+1].start,6), mid:b[i+1].start });
  return out;
};
/* masa segments (runs of equal masa index in the selected scheme) */
E.masaSegments = function(){
  var segs=[], cur=null;
  for(var i=0;i<P.days.length;i++){
    var mi = S.scheme==='A'? P.days[i][2] : P.days[i][3]; var d=U.addDays(P.meta.start,i);
    if(!cur || cur.mi!==mi){ cur={mi:mi,name:P.meta.masa[mi],start:d,end:d}; segs.push(cur);} else cur.end=d;
  }
  return segs;
};
E.rutuOfMasa = function(name){ for(var r in AC.RC.masa){ if(AC.RC.masa[r].indexOf(name)>=0) return r; } return null; };
E.yamadamshtra = function(){
  var segs = E.masaSegments(), out=[];
  for(var i=0;i<segs.length-1;i++){
    if(segs[i].name==='Kartika' && segs[i+1].name==='Margashirsha'){
      out.push({ from:U.addDays(segs[i].end,-7), to:U.addDays(segs[i+1].start,7), mid:segs[i+1].start });
    }
  }
  return out;
};
E.yamaOn = function(s){ var l=E.yamadamshtra(); for(var i=0;i<l.length;i++) if(s>=l[i].from && s<=l[i].to) return l[i]; return null; };

/* ---------- health days ---------- */
E.healthDays = function(year){
  var out=[];
  AC.HD.forEach(function(h){
    var date=null, to=null;
    if(h.nth){ var n=h.nth[0], wd=h.nth[1], m=h.nth[2]; var d=new Date(year,m-1,1); var cnt=0;
      while(d.getMonth()===m-1){ if(d.getDay()===wd){ cnt++; if(cnt===n){ date=U.iso(d); break; } } d.setDate(d.getDate()+1); } }
    else if(h.last){ var wd2=h.last[0], m2=h.last[1]; var d2=new Date(year,m2,0); while(d2.getDay()!==wd2) d2.setDate(d2.getDate()-1); date=U.iso(d2); }
    else { date=year+'-'+U.pad(h.m)+'-'+U.pad(h.d); if(h.to) to=year+'-'+U.pad(h.m)+'-'+U.pad(h.to); }
    if(date) out.push({ n:h.n, date:date, to:to, c:h.c, s:h.s, who:!!h.who, u:h.u });
  });
  out.sort(function(a,b){ return a.date<b.date?-1:a.date>b.date?1:0; });
  return out;
};

/* ---------- aggregated events ---------- */
var evMap=null, evList=null;
function add(date, ev){ if(!date) return; (evMap[date]=evMap[date]||[]).push(ev); evList.push(Object.assign({date:date},ev)); }
E.build = function(){
  evMap={}; evList=[];
  /* tithi based */
  for(var i=0;i<P.days.length;i++){
    var d=U.addDays(P.meta.start,i), t=P.days[i][0];
    if(t===11||t===26) add(d,{type:'ekadashi',label:'Ekadashi',sub:(t===11?'Shukla':'Krishna')+' Ekadashi (tithi at sunrise; verify with local panchang)',cls:'ekadashi',url:AC.LINKS.ekadashi});
    if(t===15) add(d,{type:'purnima',label:'Purnima',sub:'Full moon day',cls:'purnima',url:AC.LINKS.purnima});
    if(t===30) add(d,{type:'amavasya',label:'Amavasya',sub:'New moon day',cls:'amavasya',url:AC.LINKS.amavasya});
  }
  /* pushya */
  P.pushya.forEach(function(w){
    if(w.yoga && w.yoga.length){
      w.yoga.forEach(function(y){
        add(y.date,{type:'pushya',kind:y.type,label:y.type+' Pushya',sub:'Pushya '+y.from.slice(11,16)+' to '+y.to.slice(11,16)+(y.daytime?' (daytime)':' (night only, no daytime overlap)'),cls:y.type==='Guru'?'guru':'ravi',daytime:y.daytime,win:w,url:AC.LINKS.pushya});
      });
    } else {
      add(w.start.slice(0,10),{type:'pushya',kind:'Plain',label:'Pushya',sub:'Pushya from '+w.start.slice(11,16)+' to '+U.fmtShort(w.end.slice(0,10))+' '+w.end.slice(11,16),cls:'pushya',win:w,url:AC.LINKS.pushya});
    }
  });
  /* sankranti + eclipses + observances */
  P.sankranti.forEach(function(s){ add(s.at.slice(0,10),{type:'sankranti',label:s.name+' Sankranti',sub:'Sun enters '+s.name+' at '+s.at.slice(11,16)+' IST',cls:'obs',url:AC.LINKS.sankranti}); });
  P.eclipses.forEach(function(e){ add(e.at.slice(0,10),{type:'eclipse',label:e.kind+' eclipse',sub:e.kind+' eclipse, maximum about '+e.at.slice(11,16)+' IST; '+(e.india?'visible from India':'not visible from India (check locally)'),cls:'eclipse',url:e.kind==='Solar'?AC.LINKS.eclipseSolar:AC.LINKS.eclipseLunar}); });
  P.observances.forEach(function(o){
    var nm = o.name; if(o.key==='dhanteras') nm = 'Dhanvantari Jayanti / Dhanteras (Ministry of Ayush observes National Ayurveda Day on Dhanteras; confirm the notified date)';
    add(o.date,{type:'obs',url:AC.LINKS[o.key],label:o.key==='dhanteras'?'Dhanvantari Jayanti':o.name.split(' (')[0],sub:nm,cls:'obs'});
  });
  /* health days for each year in range */
  [2026,2027,2028].forEach(function(y){
    E.healthDays(y).forEach(function(h){
      if(!E.inRange(h.date)) return;
      add(h.date,{type:'health',url:h.u,label:h.n,sub:h.n+(h.to?' ('+U.fmtShort(h.date)+' to '+U.fmtShort(h.to)+')':'')+' | '+h.s,cls:'health',who:h.who,cat:h.c});
    });
  });
  /* national (central government) holidays */
  (AC.HOLIDAYS||[]).forEach(function(h){
    if(!E.inRange(h.d)) return;
    add(h.d,{type:'holiday',url:AC.HOLIDAY_SRC,label:h.n,short:h.s,sub:h.n+(h.m?' (date follows moon sighting and may change by a day)':'')+' | Central Government holiday (DoPT)',cls:'holiday'});
  });
  /* rutu starts + sandhi + yamadamshtra */
  E.bounds().forEach(function(b,i){ if(i>0) add(b.start,{type:'rutu',label:b.rutu+' begins',sub:b.rutu+' Ritu begins ('+(S.scheme==='A'?'Amanta':'Purnimanta')+' masa scheme)',cls:'sandhi',rutu:b.rutu}); });
  E.sandhiWindows().forEach(function(w){ add(w.from,{type:'sandhi',label:'Ritu Sandhi starts',sub:w.out+' to '+w.inn+', 14 days from '+U.fmt(w.from)+' to '+U.fmt(w.to),cls:'sandhi'}); });
  E.yamadamshtra().forEach(function(y){ add(y.from,{type:'yama',label:'Yamadamshtra starts',sub:'16-day caution window to '+U.fmt(y.to),cls:'yama'}); });
};
E.eventsOn = function(s){ if(!evMap) E.build(); return evMap[s]||[]; };
E.allEvents = function(){ if(!evMap) E.build(); return evList; };
E.invalidate = function(){ evMap=null; evList=null; };

/* pushya list for a year */
E.pushyaList = function(year){
  return P.pushya.filter(function(w){ return w.start.slice(0,4)==year || w.end.slice(0,4)==year; });
};

/* effective rutu: manual local override beats calendar */
E.effectiveRutu = function(s){
  var r=E.rutuOn(s); var cal = r? r.rutu : null;
  return { cal:cal, eff: S.override || cal, overridden: !!S.override };
};
})();
