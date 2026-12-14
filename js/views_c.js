/* AyurPanchanga | Calendar, Ritu and Masa, Agni and Sandhi views. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, T=AC.RUTU_TEXT, ST=T.structured, V=AC.V, H=V.h;
var esc=H.esc, sa=H.sa, st=H.st, chip=H.chip, kv=H.kv, src=H.src, hdr=H.hdr, place=H.place, tabs=H.tabs;

V.rutu=function(){
  var t=U.today(); if(!E.inRange(t)) t=E.range.start;
  var cur=S.rutuTab||E.effectiveRutu(t).eff||'Varsha';
  var s=hdr('Ritu, Masa and Sandhi','Ritucharya at a glance | '+(S.scheme==='A'?'Amanta':'Purnimanta')+' masa scheme',''+H.icoBtn('print','print','Print')+'');
  s+=tabs(RC.order.map(function(r){ return [r,r]; }),cur,'rutuTab');
  s+='<div class="tbl-wrap" style="margin-bottom:6px"><table><thead><tr><th>Ritu</th><th>Masa</th><th>2027 dates</th><th>Dosha</th><th>Agni Bala</th></tr></thead><tbody>'+
    RC.order.map(function(r){
      var segs=E.rutuYear(r,2027);
      return '<tr data-act="rutuTab" data-v="'+r+'" style="cursor:pointer'+(r===cur?';background:var(--g-light)':'')+'"><td>'+chip(r)+'</td><td>'+RC.masa[r].map(sa).join(', ')+'</td><td>'+segs.map(function(g){ return U.fmt(g.start)+' to '+U.fmt(g.end); }).join('<br>')+'</td><td>'+H.dosha(r)+'</td><td>'+sa(H.agniBala(r))+'</td></tr>';
    }).join('')+'</tbody></table></div><div class="small muted" style="margin-bottom:12px">Dates are computed from the Sun\'s sidereal position and the lunar months, not from the fixed windows in the district sheet.</div>';
  s+='<div class="rbanner">'+H.rituImg(cur,'rb-img')+'<div><h2 style="margin:0">'+chip(cur)+'</h2><div class="small muted" style="margin:2px 0 6px">'+esc(H.QUAL[cur]||'')+'</div><div class="small">'+H.dosha(cur)+'</div><div class="small" style="margin-top:4px">'+RC.masa[cur].map(sa).join(', ')+'</div></div></div>';
  s+='<div class="row noprint" style="margin-bottom:8px"><button class="btn alt sm" data-act="compare">Compare all six Ritus</button></div>';
  s+='<h2>'+chip(cur)+' in detail</h2>'+V.rutuClinical(cur,false);
  var sh=RC.shodhana[cur];
  s+='<div class="card"><h3>'+sa('Shodhana')+' consideration'+(sh.draft?H.draft():'')+'</h3><p style="margin:0">'+st(sh.txt)+'</p><div class="small muted" style="margin-top:4px">'+st(RC.shodhanaRule)+'</div>'+src(sh.ref)+'</div>';
  s+='<div class="card"><h3>Conditions to watch '+H.draft()+'</h3><ul style="margin:0;padding-left:18px">'+RC.watch[cur].map(function(w){ return '<li>'+st(w.t)+(w.draft?H.draft():'')+(H.cref(w.b)?'<span class="acad inl small muted"> ['+esc(H.cref(w.b))+']</span>':'')+'</li>'; }).join('')+'</ul><div class="small muted" style="margin-top:6px">Vector-borne disease and heat illness need diagnosis and referral, not Ritu-based assumptions.</div></div>';
  var hh=ST.haritaki[cur];
  if(hh) s+='<div class="card"><h3>'+sa('Ritu')+' '+sa('Haritaki')+'</h3><p style="margin:0">Classical adjunct: <b>'+sa(hh.adjunct)+'</b>. '+esc(hh.caution)+'</p>'+src('Bhavaprakasha, Haritakyadi Varga, verse 34')+'</div>';
  s+='<div class="row noprint"><button class="btn" data-act="goForm" data-v="'+cur+'">See formulations for '+esc(cur)+'</button></div>';
  var idx=H.SEC_IDX[cur], sec=T.sections.filter(function(x){ return x.title.indexOf(idx+' ')===0; })[0];
  if(sec) s+='<div class="acad"><h2 style="margin-top:18px">Classical text: '+esc(sec.title.replace(/^[0-9.]+\s*/,''))+'</h2><div class="card">'+H.blocks(sec.blocks)+'</div></div>';
  s+='<div class="acad"><h2 style="margin-top:18px">Ayana and Kala</h2><div class="tbl-wrap">'+H.tbl(ST.ayana)+'</div></div>';
  s+='<div class="acad"><h2 style="margin-top:18px">More Ritucharya notes</h2>'+T.sections.filter(function(x){ return !/^4\.2\.(7|8|9|10|11|12) /.test(x.title); }).map(function(x){ return '<details class="card"><summary><b>'+esc(x.title)+'</b></summary>'+H.blocks(x.blocks)+'</details>'; }).join('')+'</div>';
  var refs=T.refs.filter(function(r){ return /^URL:/.test(r); });
  if(refs.length) s+='<div class="acad"><h2 style="margin-top:18px">Modern references</h2><div class="card"><ul style="margin:0;padding-left:18px">'+refs.map(function(r){ var u=(r.match(/URL:\s*(\S+)/)||[])[1], dd=(r.match(/DOI:\s*(\S+)/)||[])[1]; return '<li><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u)+'</a>'+(dd?' | DOI '+esc(dd):'')+'</li>'; }).join('')+'</ul></div></div>';
  return s+V.foot();
};

V.agniBalaCards=function(){
  var t=U.today(); if(!E.inRange(t)) t=E.range.start;
  var s='';
  var segs=E.masaSegments().filter(function(g){ return g.end>='2027-01-01'&&g.start<='2027-12-31'; });
  s+='<div class="card"><h3>'+H.abLabel()+' by month (2027)</h3><div class="tbl-wrap"><table><thead><tr><th>Masa</th><th>Dates</th><th>Ritu</th><th>Agni Bala</th><th>Dosha state</th></tr></thead><tbody>'+
    segs.map(function(g){ var r=E.rutuOfMasa(g.name), a=ST.agni[r]; return '<tr'+(t>=g.start&&t<=g.end?' style="background:var(--g-light)"':'')+'><td>'+sa(g.name)+'</td><td>'+U.fmt(g.start<'2027-01-01'?'2027-01-01':g.start)+' to '+U.fmt(g.end>'2027-12-31'?'2027-12-31':g.end)+'</td><td>'+chip(r)+'</td><td>'+sa(H.agniBala(r))+'</td><td>'+H.dosha(r)+'</td></tr>'; }).join('')+
    '</tbody></table></div><div class="small muted" style="margin-top:6px">Rows follow the '+(S.scheme==='A'?'Amanta':'Purnimanta')+' scheme and the masa-to-Ritu pairing. A Ritu boundary can fall inside a month row; use the Ritu dates for Sandhi.</div>'+src('CS Sutrasthana 6/6-8 (Bala trend)')+'</div>';
  return s;
};
V.sandhiCards=function(){
  var t=U.today(); if(!E.inRange(t)) t=E.range.start;
  var s='';
  var sw=E.sandhiWindows().filter(function(w){ return w.to>='2026-12-01'&&w.from<='2028-01-31'; });
  s+='<div class="card"><h3>'+sa('Ritu')+' '+sa('Sandhi')+'</h3><p class="small">'+st(RC.sandhi.rule)+'</p><div class="tbl-wrap"><table><thead><tr><th>Transition</th><th>Window (14 days)</th><th>Countdown</th></tr></thead><tbody>'+
    sw.map(function(w){ var cd=t<w.from?'in '+U.diff(t,w.from)+' days':t<=w.to?'<b style="color:var(--saffron)">in progress, ends '+U.fmtShort(w.to)+'</b>':'past'; return '<tr><td>'+esc(w.out)+' to '+esc(w.inn)+'</td><td>'+U.fmt(w.from)+' to '+U.fmt(w.to)+' <span class="small muted">(boundary '+U.fmtShort(w.mid)+')</span></td><td>'+cd+'</td></tr>'; }).join('')+
    '</tbody></table></div><p class="small" style="margin-bottom:0">'+st(RC.sandhi.step)+'</p>'+src(RC.sandhi.ref+'; '+RC.sandhi.stepRef)+'</div>';
  s+='<div class="card danger"><h3>'+sa('Yamadamshtra')+'</h3><p class="small">'+st(RC.yamadamshtra.rule)+'</p>'+E.yamadamshtra().map(function(y){ return '<span class="pill r">'+U.fmt(y.from)+' to '+U.fmt(y.to)+'</span>'; }).join('')+src(RC.yamadamshtra.ref)+'</div>';
  s+='<div class="card"><h3>'+sa('Ritu')+' '+sa('Viparyaya')+' reference</h3><p class="small">'+st(RC.viparyaya.rule)+'</p><div class="tbl-wrap">'+H.tbl(ST.viparyaya)+'</div>'+src(RC.viparyaya.ref)+'</div>';
  s+='<div class="card"><h3>'+sa('Ritu')+' '+sa('Haritaki')+' (adjunct by season)</h3><div class="tbl-wrap"><table><thead><tr><th>Ritu</th><th>Adjunct</th><th>Caution</th></tr></thead><tbody>'+
    RC.order.filter(function(r){ return ST.haritaki[r]; }).map(function(r){ return '<tr><td>'+chip(r)+'</td><td>'+sa(ST.haritaki[r].adjunct)+'</td><td>'+esc(ST.haritaki[r].caution)+'</td></tr>'; }).join('')+
    '</tbody></table></div><div class="small muted" style="margin-top:6px">A classical seasonal concept, not a universal over-the-counter prescription.</div>'+src('Bhavaprakasha, Haritakyadi Varga, verse 34')+'</div>';
  return s;
};
V.agni=function(){ return hdr('Agni, Sandhi and Consultation',place(),''+H.icoBtn('print','print','Print')+'')+V.agniBalaCards()+V.sandhiCards()+V.foot(); };

})();
