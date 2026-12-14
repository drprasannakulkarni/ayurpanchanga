/* AyurPanchanga | Desha (habitat) view from the Rutu-Desha knowledge base. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, V=AC.V, H=V.h, DS=AC.DESHA;
var esc=H.esc, sa=H.sa, st=H.st, chip=H.chip, kv=H.kv, hdr=H.hdr, place=H.place;
var CLC=['#B8863B','#A99A55','#5E9A63','#3F93A0','#2F7F9A'];
var CLD=['जांगल','जांगल-साधारण','साधारण','आनूप-साधारण','आनूप'];
var TEND={'Vata-Pitta':'Vata-Pitta','Vata-Kapha':'Vata-Kapha','Kapha':'Kapha','Tridosha':'Tridosha (balanced)'};
var BLURB=['Low rainfall, strong dry wind, dry sandy soil. Vata-Pitta predominant habitat.',
  'Transitional, leaning Jangala. Moderate rainfall with a Vata-Pitta tendency.',
  'Mixed habitat with balanced climate parameters. Tridosha tendency.',
  'Transitional, leaning Anupa. Moist climate with a Kapha tendency.',
  'High rainfall, humid air, dense vegetation. Vata-Kapha predominant habitat.'];
function name(i){ return AC.S.lipi==='lat'? DS.classes[i] : '<span class="sa">'+CLD[i]+'</span>'; }
function plain(i){ return AC.S.lipi==='lat'? DS.classes[i] : CLD[i]; }
V.deshaInfo=function(){
  var c=AC.D.current(); if(!c||!DS) return null;
  var k=c.state+'|'+c.name, r=DS.d[k]; if(!r) return null;
  return {c:c,key:k,cls:r[0],score:r[1],rain:r[2],rh:r[3],soil:r[4],et0:r[5],vpd:r[6],temp:r[7],tend:r[8],cons:r[9],conf:r[10],how:r[11],prof:DS.p[k]||null};
};
V.deshaChip=function(){
  var d=V.deshaInfo(); if(!d) return '';
  return '<span class="dbadge" style="background:'+CLC[d.cls]+';font-size:.85rem;padding:3px 12px;cursor:pointer" data-act="nav" data-v="desha" title="Desha of this district">🏞️ '+name(d.cls)+' | '+st(d.tend.replace('Tridosha','Tridosha'))+'</span>';
};
function matchNote(d){
  if(d.how==='n') return '<div class="dnote">No exact district match in the knowledge base. Values are from the nearest district in the same state, so treat them as indicative.</div>';
  if(d.how==='f') return '<div class="dnote">District name matched approximately with the knowledge base entry.</div>';
  return '';
}
V.deshaCard=function(compact){
  var d=V.deshaInfo(); if(!d) return '';
  var s='<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Desha of '+esc(d.c.name)+'</h3><button class="btn alt sm noprint" data-act="nav" data-v="desha">Full Desha page</button></div>';
  s+='<div style="margin:8px 0"><span class="dbadge" style="background:'+CLC[d.cls]+'">'+name(d.cls)+'</span></div><p class="small" style="margin:4px 0">'+esc(BLURB[d.cls])+'</p>'+
    kv([['Dosha tendency',st(d.tend)],['Constitution of people',st(d.cons)],['Annual rainfall',d.rain+' mm'],['Composite score',(d.score>0?'+':'')+d.score]])+matchNote(d)+'</div>';
  return s;
};
function gauge(score){
  var p=Math.max(0,Math.min(100,(score+8)/16*100));
  return '<div class="dgauge"><div class="pin" style="left:'+p.toFixed(1)+'%"></div><span class="tk" style="left:0">-8</span><span class="tk" style="left:37.5%">-2</span><span class="tk" style="left:62.5%">+2</span><span class="tk" style="left:100%">+8</span></div>';
}
function basisRows(cls){
  var want=cls===0?['Jangala']:cls===4?['Anupa']:cls===2?['Sadharana']:cls===1?['Sadharana','Jangala']:['Sadharana','Anupa'];
  return DS.basis.filter(function(b){ return want.indexOf(b[0])>=0; });
}
function basisTable(cls){
  var rows=basisRows(cls), ac=S.mode==='academic';
  return '<div class="tbl-wrap"><table class="dtable"><thead><tr><th>Type</th><th>Classical descriptor</th><th>Meaning</th><th>Modern equivalent</th></tr></thead><tbody>'+rows.map(function(b){
    var t=S.lipi==='lat'? esc(b[2]) : '<span class="sa">'+b[1]+'</span>'+(ac?'<div class="small muted">'+esc(b[2])+'</div>':'');
    return '<tr><td>'+sa(b[0])+'</td><td>'+t+'</td><td>'+esc(b[3])+'</td><td>'+esc(b[4])+'</td></tr>';
  }).join('')+'</tbody></table></div>';
}
function profTable(d){
  if(!d.prof) return '';
  var cal=E.effectiveRutu(U.today()>=E.range.start?(E.inRange(U.today())?U.today():E.range.start):E.range.start).cal;
  var RN=['Shishira','Vasanta','Grishma','Varsha','Sharad','Hemanta'];
  return '<div class="card dprof"><h3>Ritu profile of this district '+H.draft()+'</h3><div class="tbl-wrap"><table><thead><tr><th>Ritu</th><th>Temp &deg;C</th><th>Humidity</th><th>Rain mm</th><th>'+sa('Sanchaya')+'</th><th>'+sa('Prakopa')+'</th><th>'+H.abLabel()+'</th><th>Fit</th></tr></thead><tbody>'+
    RN.map(function(r,i){
      var x=d.prof[i]; if(!x) return '';
      var fit=x[8]==null?'-':x[8]+'%', col=x[8]>=90?'#2E7D32':x[8]>=70?'#D97706':'#B3261E';
      return '<tr'+(r===cal?' style="background:var(--g-light)"':'')+'><td>'+chip(r)+'</td><td>'+(x[0]!=null?x[0]+' to '+x[1]:'-')+'</td><td>'+(x[3]!=null?x[3]+'%':'-')+'</td><td>'+(x[2]!=null?x[2]:'-')+'</td><td>'+(x[4]?st(x[4]):'-')+'</td><td>'+(x[5]?st(x[5]):'-')+'</td><td>'+(x[7]?sa(H.abOf(x[7])):'-')+'</td><td><span class="fit" style="color:'+col+'">'+fit+'</span></td></tr>';
    }).join('')+'</tbody></table></div><div class="small muted" style="margin-top:6px">From the Rutu-Desha knowledge base (2025 climate data for this district). "Fit" is the share of classical Ritu climate thresholds the district met that season. Dates in this table follow the knowledge base; the calendar uses the computed Ritu.</div></div>';
}
function stateMix(d){
  var list=AC.D.districts(d.c.state), cnt=[0,0,0,0,0], n=0;
  list.forEach(function(x){ var r=DS.d[d.c.state+'|'+x[0]]; if(r){ cnt[r[0]]++; n++; } });
  if(!n) return '';
  return '<div class="card"><h3>Desha mix across '+esc(d.c.state)+'</h3><div class="mbar" style="height:30px">'+cnt.map(function(c,i){ return c? '<div class="ms" style="width:'+(c/n*100).toFixed(1)+'%;background:'+CLC[i]+'" title="'+DS.classes[i]+': '+c+'">'+(c/n>0.08?c:'')+'</div>' : ''; }).join('')+'</div><div class="mlab" style="justify-content:flex-start;gap:14px">'+cnt.map(function(c,i){ return c? '<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:'+CLC[i]+'"></i> '+plain(i)+' '+c+'</span>' : ''; }).join('')+'</div></div>';
}
V.desha=function(){
  var d=V.deshaInfo();
  var s=hdr('Desha: habitat of the district',place()+' | classical land type from local climate',''+H.icoBtn('print','print','Print')+'');
  if(!d) return s+'<div class="card">Desha data is not available for this district.</div>'+V.foot();
  s+='<div class="card" style="border-top:5px solid '+CLC[d.cls]+'"><div class="row" style="justify-content:space-between;align-items:center"><div><span class="dbadge" style="background:'+CLC[d.cls]+'">'+name(d.cls)+'</span> <span class="pill">Confidence: '+esc(d.conf||'-')+'</span></div><div class="big">'+(d.score>0?'+':'')+d.score+'<span class="small muted"> composite score</span></div></div>'+
    gauge(d.score)+'<p style="margin:4px 0 8px">'+esc(BLURB[d.cls])+'</p>'+kv([['Dosha tendency',st(d.tend)],['Constitution of people',st(d.cons)]])+matchNote(d)+'</div>';
  var amI=((d.rh/100)/(d.vpd+0.1)).toFixed(2), deI=(d.et0/d.rain).toFixed(2);
  function crow(a,b,c){ return '<tr><td>'+a+'</td><td class="num">'+b+'</td><td class="unit">'+(c||'')+'</td></tr>'; }
  s+='<div class="card"><h3>Climate basis for this district</h3><div class="tbl-wrap"><table class="cbt"><thead><tr><th>Parameter</th><th class="num">Value</th><th class="unit">Unit</th></tr></thead><tbody>'+
    crow('Annual rainfall',d.rain,'mm')+crow('Mean relative humidity (RH)',d.rh,'%')+crow('Soil moisture (0 to 7 cm)',d.soil,'')+
    crow('Annual reference evapotranspiration (ET&#8320;)',d.et0,'mm')+crow('Mean vapour pressure deficit (VPD)',d.vpd,'kPa')+crow('Mean temperature',d.temp,'&deg;C')+
    '</tbody></table></div>'+
    '<div class="acad"><h4 style="margin-top:12px">Derived indices</h4><div class="tbl-wrap"><table class="cbt"><thead><tr><th>Index</th><th class="num">Value</th><th class="unit">How to read</th></tr></thead><tbody>'+
    crow('Atmospheric Moisture Index',amI,'above 5 Anupa; 2 to 5 Sadharana; below 2 Jangala')+
    crow('Desiccation Index',deI,'above 2.5 strong Jangala; 1 to 2.5 Sadharana; below 1 Anupa')+
    '</tbody></table></div></div></div>';
  s+='<div class="card"><h3>Classical descriptors for '+name(d.cls)+'</h3>'+basisTable(d.cls)+
    '<div class="ref">Brihat Trayi (Charaka, Sushruta, Ashtanga Hridaya), as compiled in the Rutu-Desha knowledge base v1.0</div><div class="small muted" style="margin-top:4px">Chapter and verse numbers are not given in the source workbook, so none are shown here; to be added after verification.</div></div>';
  s+=profTable(d)+stateMix(d);
  s+='<div class="acad"><div class="card"><h3>How the Desha score is built</h3><div class="tbl-wrap"><table><thead><tr><th>Parameter</th><th>Range</th><th>Score</th><th>Reading</th></tr></thead><tbody>'+DS.scoring.map(function(r){ return '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+r[2]+'</td><td>'+esc(r[3])+'</td></tr>'; }).join('')+'</tbody></table></div><p class="small">Composite = sum of the five parameter scores plus the water-ecology and vegetation modifiers. At or below -2: Jangala. -2 to +2: Sadharana. At or above +2: Anupa.</p>'+
    '<h4>Benchmarks across 763 districts</h4><div class="tbl-wrap"><table><thead><tr><th>Desha</th><th>Districts</th><th>Rain mm</th><th title="Relative humidity">RH %</th><th title="Vapour pressure deficit">VPD kPa</th><th>Soil</th><th title="Reference evapotranspiration">ET&#8320; mm</th></tr></thead><tbody>'+DS.bench.map(function(r){ return '<tr><td>'+esc(r[0])+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td>'+r[4]+'</td><td>'+r[5]+'</td><td>'+r[6]+'</td></tr>'; }).join('')+'</tbody></table></div><div class="small muted" style="margin-top:6px">Source: '+esc(DS.src)+'.</div></div></div>';
  return s+V.foot();
};
})();
