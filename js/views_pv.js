/* AyurPanchanga | Disease Prevalence: classical Ritu tendencies beside Indian seasonal disease patterns, by month and by season. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, V=AC.V, H=V.h, PV=AC.PREV, st=AC.st;
var esc=H.esc, hdr=H.hdr, MON=U.MON, LV=PV.levels, LC=['','g','s','r'], SK=Object.keys(PV.src);
var FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
var RITUS=['Shishira','Vasanta','Grishma','Varsha','Sharad','Hemanta'];

function monthList(){
  var out=[], a=E.range.start.slice(0,7), b=E.range.end.slice(0,7), y=+a.slice(0,4), m=+a.slice(5,7);
  for(;;){ var k=y+'-'+U.pad(m); out.push(k); if(k>=b) break; m++; if(m>12){ m=1; y++; } }
  return out;
}
function curMonth(){
  var L=monthList(), m=S.pvMonth, tm=U.today().slice(0,7);
  if(m && L.indexOf(m)>=0) return m;
  return L.indexOf(tm)>=0 ? tm : '2027-01';
}
function monthEnd(k){ var y=+k.slice(0,4), m=+k.slice(5,7); return U.addDays(m===12?(y+1)+'-01-01':y+'-'+U.pad(m+1)+'-01',-1); }
function segsIn(a,b){ return E.bounds().filter(function(x){ return x.start<=b && x.end>=a; }); }
function cite(c,used){
  return '<div class="ref">Sources: '+c.src.map(function(id){ used[id]=1; var n=SK.indexOf(id)+1; return '<a href="'+esc(PV.src[id][1])+'" target="_blank" rel="noopener">['+n+']</a>'; }).join(' ')+'</div>';
}
function condRow(c,lv,used,extra){
  return '<div class="pvrow"><div class="pvh"><b>'+esc(c.n)+'</b> <span class="pill '+LC[lv]+'">'+LV[lv]+'</span>'+(extra||'')+'</div><div class="small">'+esc(c.note)+'</div>'+cite(c,used)+'</div>';
}
function classical(segs,a,b){
  var ac=S.mode==='academic', s='';
  segs.forEach(function(x,i){
    var r=x.rutu, from=x.start>a?x.start:a, to=x.end<b?x.end:b, w=RC.watch[r]||[];
    s+='<div class="pvcl"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">'+H.chip(r)+'<span class="small muted">'+U.fmt(from)+' to '+U.fmt(to)+'</span> '+H.dosha(r)+'</div>';
    s+='<ul class="small" style="margin:6px 0 0;padding-left:18px">'+w.map(function(it){
      var ref=ac&&H.cref(it.b)?'<span class="inl small muted"> ['+esc(H.cref(it.b))+']</span>':'';
      return '<li>'+st(it.t)+(it.draft?H.draft():'')+ref+'</li>'; }).join('')+'</ul></div>';
  });
  return s;
}
function heatTable(cur,used){
  var y=+cur.slice(0,4), mi=+cur.slice(5,7)-1, i, s='<div class="tbl-wrap"><table class="pvt"><thead><tr><th>Condition</th>';
  for(i=0;i<12;i++){ var k=y+'-'+U.pad(i+1), ok=monthList().indexOf(k)>=0;
    s+='<th class="'+(i===mi?'sel':'')+'">'+(ok?'<button class="pvm noprint" data-act="pvMonth" data-v="'+k+'">'+MON[i]+'</button><span class="onlyprint">'+MON[i]+'</span>':MON[i])+'</th>'; }
  s+='</tr></thead><tbody>';
  PV.groups.forEach(function(g,gi){
    var cs=PV.conds.filter(function(c){ return c.g===gi; }); if(!cs.length) return;
    s+='<tr class="pvg"><td colspan="13">'+esc(g)+'</td></tr>';
    cs.forEach(function(c){
      s+='<tr><td>'+esc(c.n)+'</td>'+c.m.map(function(v,j){ return '<td class="l'+v+(j===mi?' sel':'')+'" title="'+esc(c.n+', '+FULL[j]+': '+(LV[v]||'no seasonal rise noted'))+'">'+(v?new Array(v+1).join('&bull;'):'')+'</td>'; }).join('')+'</tr>';
    });
  });
  return s+'</tbody></table></div><div class="small muted" style="margin-top:6px">&bull; present &nbsp; &bull;&bull; raised &nbsp; &bull;&bull;&bull; peak. Blank means no seasonal rise noted in the sources, not that the condition cannot occur.</div>';
}
function sourcesCard(used){
  var ids=SK.filter(function(k){ return used[k]; });
  return '<div class="card"><h3>Sources</h3><ol class="small" style="margin:0;padding-left:20px" start="1">'+SK.map(function(k,i){ return used[k]?'<li value="'+(i+1)+'"><a href="'+esc(PV.src[k][1])+'" target="_blank" rel="noopener">'+esc(PV.src[k][0])+'</a></li>':''; }).join('')+'</ol>'+(ids.length?'':'<div class="small muted">No sources cited on this view.</div>')+'</div>';
}
function guide(){
  return '<div class="card"><div class="small muted" style="margin:0"><b>How to read this page.</b> The classical column comes from the Ritu layer of the app: the Dosha movement of the season and the conditions to watch, each with its Samhita reference in Scholar view. The biomedical column shows when Indian studies and surveillance reports find a condition more common. These are tendencies across regions and years, not a forecast for a place. Check current IDSP, NCVBDC and state alerts, and diagnose the patient in front of you.</div></div>';
}
function controls(cur,mode){
  var L=monthList(), i=L.indexOf(cur), s='<div class="calsel noprint"><div class="tabs">'+[['month','Month'],['season','Season']].map(function(x){ return '<button data-act="pvMode" data-v="'+x[0]+'" class="'+(mode===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div>';
  s+='<label>Month <select id="pvMonthSel" class="f-in">'+L.map(function(k){ return '<option value="'+k+'"'+(k===cur?' selected':'')+'>'+FULL[+k.slice(5,7)-1]+' '+k.slice(0,4)+'</option>'; }).join('')+'</select></label>';
  s+='<button class="btn alt sm" data-act="pvMonth" data-v="'+(i>0?L[i-1]:cur)+'" '+(i>0?'':'disabled')+' aria-label="Previous month">&#8249;</button><button class="btn alt sm" data-act="pvMonth" data-v="'+(i<L.length-1?L[i+1]:cur)+'" '+(i<L.length-1?'':'disabled')+' aria-label="Next month">&#8250;</button></div>';
  return s;
}
function monthView(cur,used){
  var a=cur+'-01', b=monthEnd(cur), mi=+cur.slice(5,7)-1, segs=segsIn(a,b), s='';
  var rows=PV.conds.map(function(c){ return {c:c,l:c.m[mi]}; }).filter(function(x){ return x.l>0; }).sort(function(p,q){ return q.l-p.l; });
  var hi=rows.filter(function(x){ return x.l>=2; }), lo=rows.filter(function(x){ return x.l===1; });
  s+='<div class="grid">';
  s+='<div class="card"><h3>'+FULL[mi]+' '+cur.slice(0,4)+': classical view</h3>'+(segs.length?classical(segs,a,b):'<div class="small muted">No Ritu data for this month.</div>')+'<div class="ref">'+(segs.length>1?'The month spans a Ritu change, so both seasons are shown. ':'')+'Ritu dates follow the '+(S.scheme==='A'?'Amanta':'Purnimanta')+' masa scheme chosen in Settings.</div></div>';
  s+='<div class="card"><h3>'+FULL[mi]+': biomedical view</h3>'+(hi.length?hi.map(function(x){ return condRow(x.c,x.l,used); }).join(''):'<div class="small muted">No condition reaches a raised level this month in the sources used.</div>')+
     (lo.length?'<div class="small" style="margin-top:8px"><b>Also present at a lower level:</b> '+lo.map(function(x){ return esc(x.c.n); }).join(', ')+'.</div>':'')+'</div>';
  s+='</div>';
  s+='<div class="card"><h3>All twelve months</h3>'+heatTable(cur,used)+'</div>';
  return s;
}
function seasonView(cur,used){
  var r=RITUS.indexOf(S.pvRutu)>=0?S.pvRutu:(E.effectiveRutu(cur+'-15').cal||'Varsha'), a=cur+'-01', best=null, bd=1e9;
  E.bounds().forEach(function(x){ if(x.rutu!==r) return; var d=Math.abs(U.diff(a,x.start)); if(d<bd){ bd=d; best=x; } });
  var s='<div class="tabs noprint" style="margin:0 0 10px">'+RITUS.map(function(x){ return '<button data-act="pvRutu" data-v="'+x+'" class="'+(x===r?'on':'')+'">'+esc(AC.dv(x))+'</button>'; }).join('')+'</div>';
  if(!best) return s+'<div class="card"><div class="small muted">This Ritu is outside the supported date range.</div></div>';
  var ms=[], k=best.start.slice(0,7), end=best.end.slice(0,7);
  for(;;){ ms.push(k); if(k>=end) break; var yy=+k.slice(0,4), mm=+k.slice(5,7)+1; if(mm>12){ mm=1; yy++; } k=yy+'-'+U.pad(mm); }
  var idx=ms.map(function(x){ return +x.slice(5,7)-1; });
  var rows=PV.conds.map(function(c){
    var mx=0, at=[]; idx.forEach(function(j){ if(c.m[j]>mx){ mx=c.m[j]; at=[j]; } else if(c.m[j]===mx && mx>0) at.push(j); });
    return {c:c,l:mx,at:at};
  }).filter(function(x){ return x.l>0; }).sort(function(p,q){ return q.l-p.l; });
  var hi=rows.filter(function(x){ return x.l>=2; }), lo=rows.filter(function(x){ return x.l===1; });
  s+='<div class="grid"><div class="card"><h3>'+H.chip(r)+' classical view</h3><div class="small muted" style="margin-bottom:6px">'+U.fmt(best.start)+' to '+U.fmt(best.end)+' ('+ms.map(function(j){ return MON[+j.slice(5,7)-1]; }).join(', ')+')</div>'+classical([best],best.start,best.end)+'</div>';
  s+='<div class="card"><h3>Biomedical view for the season</h3>'+(hi.length?hi.map(function(x){ return condRow(x.c,x.l,used,' <span class="small muted">'+x.at.map(function(j){ return MON[j]; }).join(', ')+'</span>'); }).join(''):'<div class="small muted">No condition reaches a raised level in this season in the sources used.</div>')+(lo.length?'<div class="small" style="margin-top:8px"><b>Also present at a lower level:</b> '+lo.map(function(x){ return esc(x.c.n); }).join(', ')+'.</div>':'')+'</div></div>';
  return s;
}
V.prevalence=function(){
  var cur=curMonth(), mode=S.pvMode||'month', used={}, s=hdr('Disease Prevalence','Classical Ritu tendencies and Indian seasonal disease patterns, by month and season',''+H.icoBtn('print','print','Print')+'');
  s+=controls(cur,mode)+(mode==='season'?seasonView(cur,used):monthView(cur,used))+guide()+sourcesCard(used);
  return s+V.foot();
};
})();
