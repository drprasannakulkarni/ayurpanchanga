/* AyurPanchanga v1.6 | classical reference layer: 786 cleaned classical formulations (ingredients and conditions), searchable in Products and Formulary. */
(function(){
'use strict';
var AC=window.AC, V=AC.V, H=V.h, esc=H.esc, P=AC.PX, A=AC.A, X=AC.HX=AC.HX||{};
if(!P||!AC.CREF||!AC.CREF.items) return;
var R=AC.CREF.items, byId={};
R.forEach(function(p){ byId[p.id]=p; });
P.ref=byId;
/* rank: curated classical, classical reference, proprietary; each group A to Z */
var RANK={c:0,r:1,k:2};
P.cmp=function(a,b){ if(a.t!==b.t) return RANK[a.t]-RANK[b.t]; var x=P.low(P.nm(a)),y=P.low(P.nm(b)); return x<y?-1:(x>y?1:0); };
P.all=function(){
  if(P._all) return P._all;
  var l=[];
  AC.FORM.products.forEach(function(p){ l.push({t:'c',id:p.id,name:p.name,type:p.type,conds:p.conds,ing:p.ing,hero:p.hero,cat:p.cat,sub:p.sub,forms:p.forms}); });
  R.forEach(function(p){ l.push(p); });
  P.items.forEach(function(p){ l.push(p); });
  P._ls=null;
  return (P._all=l.sort(P.cmp));
};
P._all=null; P._ls=null;
/* "Classical" in the Products filter covers both classical groups */
var search0=P.search;
P.search=function(q){
  if(q.src==='c'){ var q2={}; for(var k in q) q2[k]=q[k]; q2.src='all'; return search0(q2).filter(function(p){ return p.t!=='k'; }); }
  return search0(q);
};
var card0=P.card;
P.card=function(p,r,cid){
  if(p.t!=='r') return card0(p,r,cid);
  return '<div class="card prod pcard" data-act="refOpen" data-v="'+esc(p.id)+'"><div class="pimg noimg"><span class="pfb">'+(H.pIcon?H.pIcon(p):'🌿')+'</span></div>'+
    '<div class="pbody"><span class="kbadge cl">Classical reference</span><b>'+esc(p.name)+'</b><div class="small muted">'+esc(p.type)+(p.ref?' | '+esc(p.ref):'')+'</div>'+
    '<div class="small">'+esc(p.conds.slice(0,3).join(', '))+'</div></div></div>';
};
function chips(list,act){ return list.map(function(x){ return '<button type="button" class="ichip" data-act="'+act+'" data-v="'+esc(x)+'">'+esc(x)+'</button>'; }).join(''); }
V.refModal=function(id){
  var p=byId[id]; if(!p) return '';
  var s='<div class="row mtop" style="justify-content:space-between;align-items:flex-start"><div class="grow"><span class="kbadge cl" style="margin:0">Classical reference</span><h2 style="margin:6px 0 0">'+esc(p.name)+'</h2>'+
    '<div class="small muted">'+esc(p.type)+(p.rt?' | '+esc(p.rt):'')+(p.ref?' | '+esc(p.ref):'')+'</div></div><button class="btn alt sm" data-act="closeModal">Close</button></div>';
  if(p.conds.length) s+='<h4>Indicated conditions</h4><div>'+chips(p.conds,'pxCond')+'</div>';
  if(p.src) s+='<h4>Indications as written in the source</h4><p class="small">'+esc(p.src)+'</p>';
  if(p.ing.length) s+='<h4>Ingredients ('+p.ing.length+')</h4><div>'+chips(p.ing,'pxIng')+'</div>';
  s+='<div class="small muted" style="margin-top:10px">Reference data compiled from classical sources (record '+esc(p.id)+'). Dose and anupana are not shown here; consult the source text and a qualified Ayurvedic physician before use.</div>';
  return s;
};
X.refOpen=function(v){ A.openModal(V.refModal(v)); };
})();
