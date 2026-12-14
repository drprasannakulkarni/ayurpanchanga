/* AyurPanchanga | quick search (Ctrl+K): pages, dates and events, health days, formulations, my items. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, V=AC.V, H=V.h, esc=H.esc;
var PAGES=[['today','Today','🏠'],['calendar','Calendar','🗓️'],['rutu','Ritu, Masa and Sandhi','🌿'],['sandhi','Ritu Sandhi windows',AC.ICO('sandhi')],['dosha','Dosha and Agni','🔥'],['agni','Agni Bala by month','♨️'],['desha','Desha and Disease Patterns','🏞️'],['prevalence','Seasonal disease patterns','⚕️'],['health','Health Days and Pushya','🩺'],['pushya','Pushya nakshatra and Swarna Prashana','⭐'],['formulary','Formulations','⚕️'],['products','Search products by ingredient or condition','🛍️'],['patient','Patient Handout','✉️'],['mine','Mine (notes, tasks, reminders)','📝'],['settings','Settings','⚙️'],['guide','How to Use','❓'],['about','About and Data Basis','ℹ️']];
var cache=null;
function events(){
  if(cache) return cache;
  cache=E.allEvents().filter(function(e){ return e.date>='2027-01-01'&&e.date<='2027-12-31'&&['sandhi','yama'].indexOf(e.type)<0; }).map(function(e){ return {d:e.date,l:AC.S.lipi==='lat'?e.label:e.label,t:e.type,i:H.evIcon(e),u:e.url}; });
  return cache;
}
E.invalidateSearch=function(){ cache=null; };
function has(s,q){ return String(s).toLowerCase().indexOf(q)>=0; }
V.searchResults=function(q){
  q=(q||'').trim().toLowerCase();
  var o='', n=0;
  function grp(t,items){ if(items.length) o+='<div class="grp">'+t+'</div>'+items.join(''); n+=items.length; }
  function it(act,v,ic,t,sub){ return '<div class="it" data-act="srGo" data-v="'+esc(act+'|'+v)+'"><span class="ic">'+ic+'</span><div>'+t+(sub?'<small>'+sub+'</small>':'')+'</div></div>'; }
  if(!q){
    grp('Jump to',PAGES.map(function(p){ return it('nav',p[0],p[2],p[1]); }));
    return o;
  }
  grp('Pages',PAGES.filter(function(p){ return has(p[1],q); }).map(function(p){ return it('nav',p[0],p[2],esc(p[1])); }));
  var ev=events().filter(function(e){ return has(e.l,q)||has(U.fmt(e.d),q)||has(e.t,q); }).slice(0,10);
  grp('Dates and events',ev.map(function(e){ return it('day',e.d,e.i,esc(AC.stc(e.l)).replace(/&amp;/g,'&'),U.DOW[U.dow(e.d)]+' '+U.fmt(e.d)); }));
  var hd=E.healthDays(2027).filter(function(h){ return has(h.n,q)||has(h.c,q); }).slice(0,6);
  grp('Health days',hd.map(function(h){ return it('day',h.date,AC.ICO('health'),esc(h.n),U.fmt(h.date)+' | '+esc(h.c)); }));
  var fm=AC.FORM.products.filter(function(p){ return has(p.name,q)||p.conds.some(function(c){ return has(c,q); })||(p.ing||[]).some(function(c){ return has(c,q); }); }).slice(0,8).sort(function(a,b){ return (a.name||'').toLowerCase()<(b.name||'').toLowerCase()?-1:1; });
  var kp=AC.PX?AC.PX.items.filter(function(p){ return has(p.n,q)||p.cd.some(function(c){ return has(c,q); })||p.ing.some(function(c){ return has(c[0],q); }); }).slice(0,8):[];
  grp('Proprietary products',kp.map(function(p){ return it('prd',p.k,'🛍️',esc(p.n),esc(p.f)+' | '+esc(p.cd.slice(0,3).join(', '))); }));
  grp('Formulations',fm.map(function(p){ return it('prod',p.id,H.pIcon(p),esc(p.name),esc(p.type||'')+' | '+esc(p.conds.slice(0,3).join(', '))); }));
  var mine=[];
  AC.DB.notes.forEach(function(x){ if(has((x.title||'')+' '+(x.body||''),q)) mine.push(it('nav','notes',AC.ICO('mine'),esc(x.title||'Untitled'),'Note')); });
  AC.DB.tasks.forEach(function(x){ if(has(x.title,q)) mine.push(it('nav','tasks',x.done?'✅':'☑️',esc(x.title),'Task')); });
  AC.DB.reminders.forEach(function(x){ if(has(x.title,q)) mine.push(it('nav','reminders','⏰',esc(x.title),'Reminder')); });
  grp('Mine',mine.slice(0,6));
  if(!n) o='<div class="empty">Nothing found for "'+esc(q)+'".</div>';
  return o;
};
V.search=function(){
  return '<div class="srch"><div class="row" style="justify-content:space-between;margin-bottom:8px"><b>Search</b><button class="btn alt sm" data-act="closeModal">Close</button></div><input id="sq" type="search" placeholder="Try: Guru Pushya, World Health Day, Jeerakarishta, 14/03/2027" autocomplete="off"><div class="res" id="sres">'+V.searchResults('')+'</div></div>';
};
})();
