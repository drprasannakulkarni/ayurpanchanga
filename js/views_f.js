/* AyurPanchanga | local food examples tied to the guna being advised (Pathya and Apathya), chosen by food region. */
(function(){
'use strict';
var AC=window.AC, S=AC.S, V=AC.V, H=V.h, FG=AC.FOODG, esc=H.esc, sa=H.sa;
/* food region from state, then district exceptions (for example South, North and Coastal Karnataka) */
H.foodZone=function(){
  if(!FG) return null;
  var code=FG.state[S.state], dm=FG.dist[S.state];
  if(dm){ Object.keys(dm).forEach(function(z){ if(dm[z].indexOf(S.district)>=0) code=z; }); }
  return code?{code:code,name:FG.zones[code]}:null;
};
function inZone(it,code){ return it[2]==='all'||it[2].split(',').indexOf(code)>=0; }
function groups(r,kind,zone,cap){
  var need=FG.need[r][kind], avoid=FG.need[r][kind==='p'?'a':'p'], pool=[];
  FG.items.forEach(function(it,i){
    if(!inZone(it,zone.code)) return;
    var tags=it[1].split(' ');
    if(kind==='p'&&it[3]==='a') return; /* heavy, fried, over-spiced or stale items are only ever shown under limit */
    if(kind==='p'&&tags.some(function(t){ return FG.need[r].a.indexOf(t)>=0; })) return; /* never favour what the same Ritu says to limit */
    var hit=tags.filter(function(t){ return need.indexOf(t)>=0; });
    if(!hit.length) return;
    pool.push({n:it[0],tags:tags,hit:hit,loc:it[2]==='all'?0:1,i:i});
  });
  var used={}, res={};
  var order=need.slice().sort(function(a,b){ /* fill the scarcest guna first so every group gets examples */
    var ca=pool.filter(function(p){ return p.hit.indexOf(a)>=0; }).length, cb=pool.filter(function(p){ return p.hit.indexOf(b)>=0; }).length; return ca-cb; });
  order.forEach(function(g){
    var c=pool.filter(function(p){ return p.hit.indexOf(g)>=0&&!used[p.i]; }).sort(function(a,b){ return (b.loc-a.loc)||(b.hit.length-a.hit.length)||(a.i-b.i); }).slice(0,cap);
    c.forEach(function(p){ used[p.i]=1; }); res[g]=c.map(function(p){ return p.n; });
  });
  need.forEach(function(g){ /* a guna left empty because its examples were used above may reuse them */
    if(res[g]&&res[g].length) return;
    res[g]=pool.filter(function(p){ return p.hit.indexOf(g)>=0; }).sort(function(a,b){ return (b.loc-a.loc)||(a.i-b.i); }).slice(0,Math.min(cap,2)).map(function(p){ return p.n; });
  });
  return need.map(function(g){ return {g:g,items:res[g]||[]}; }).filter(function(x){ return x.items.length; });
}
H.localData=function(r,cp,ca){
  var z=H.foodZone(); if(!z||!FG.need[r]) return null;
  return {zone:z,fav:groups(r,'p',z,cp||4),lim:groups(r,'a',z,ca||3)};
};
function glabel(g,plain){
  var L=FG.label[g]; if(!L[0]) return L[1].charAt(0).toUpperCase()+L[1].slice(1);
  return (plain?L[0]:sa(L[0]))+' ('+L[1]+')';
}
function rows(gs,cls){
  return gs.map(function(x){ return '<div class="lrow"><b>'+glabel(x.g)+'</b><div class="'+cls+'">'+x.items.map(function(n){ return '<span>'+esc(n)+'</span>'; }).join('')+'</div></div>'; }).join('');
}
H.glabel=glabel;
H.local=function(r){
  var d=H.localData(r); if(!d) return '';
  return '<div class="loc"><div class="lh">🍲 Local examples for '+esc(d.zone.name)+H.draft()+'</div>'+
    (d.fav.length?'<div class="lt">To favour</div>'+rows(d.fav,'ok'):'')+(d.lim.length?'<div class="lt">To limit</div>'+rows(d.lim,'no'):'')+
    '<div class="small muted" style="margin-top:4px">Examples are matched to the guna advised for this Ritu and to the food habits of the selected place. Adjust to the patient\'s diet, Agni and illness.</div></div>';
};
H.localText=function(r){
  var d=H.localData(r); if(!d) return '';
  var f=function(gs){ return gs.map(function(x){ return glabel(x.g,true)+': '+x.items.join(', '); }).join('. '); };
  return 'Local examples ('+d.zone.name+'). Favour: '+f(d.fav)+(d.lim.length?'. Limit: '+f(d.lim):'')+'.';
};
})();
