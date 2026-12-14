/* AyurPanchanga | formulation cards for a Ritu and the justification modal. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, ST=AC.RUTU_TEXT.structured, V=AC.V, H=V.h;
var esc=H.esc, sa=H.sa, st=H.st, chip=H.chip, kv=H.kv, PM=H.PM;
var ICON={'Kwath':'🍵','Arishta/Asava':'🍶','Ghritham':'🧈','Choornam':'🥣','Vati/Gulika':'💊','Lehyam':'🍯','External oil':'💧','Guggulu':'🟤'};
H.pIcon=function(p){ return ICON[p.type]||'🌿'; };
/* comparator on two product ids */
H.byName=function(a,b){ var x=(PM[a]&&PM[a].name||'').toLowerCase(), y=(PM[b]&&PM[b].name||'').toLowerCase(); return x<y?-1:(x>y?1:0); };
H.short=function(l){ return l.split(':')[0]; };

/* pick up to n formulations spread across the clusters of a Ritu */
H.pick=function(r,n){
  var cl=AC.FORM.rutu[r]||[], out=[], seen={}, i=0, more=true;
  while(out.length<n && more){
    more=false;
    cl.forEach(function(c){ var id=c.items[i]; if(id!=null){ more=true; if(!seen[id] && out.length<n && PM[id]){ seen[id]=1; out.push({id:id,cid:c.id,label:c.label}); } } });
    i++;
  }
  /* alphabetical by product name, case-insensitive */
  out.sort(function(a,b){ return H.byName(a.id,b.id); });
  return out;
};
V.formSection=function(r,title,n){
  var picks=H.pick(r,n);
  var s='<h2>🌿 '+esc(title)+' '+chip(r)+'</h2><div class="small muted" style="margin:-2px 0 6px">Tap a card to see why it is suggested. Formulation names only, no doses. </div><div class="fscroll">';
  s+=picks.map(function(x){ var p=PM[x.id]; return '<div class="fcard" data-act="prodWhy" data-v="'+x.id+'|'+r+'|'+x.cid+'"><div class="ic2">'+H.pIcon(p)+'</div><b>'+esc(p.name)+'</b><div class="small muted">'+esc(p.type||'Formulation')+'</div><span class="tg">'+st(H.short(x.label))+'</span></div>'; }).join('');
  return s+'</div><div class="row noprint"><button class="btn alt sm" data-act="goForm" data-v="'+r+'">All formulations for '+esc(AC.dv(r))+'</button></div>';
};
V.prodModal=function(id,r,cid){
  var p=PM[id]; if(!p) return '';
  var c=(AC.FORM.rutu[r]||[]).filter(function(x){ return x.id===cid; })[0];
  var s='<div class="row" style="justify-content:space-between;align-items:flex-start"><div><div style="font-size:2rem">'+H.pIcon(p)+'</div><h2 style="margin:0">'+esc(p.name)+'</h2><div class="small muted">'+esc(p.type||'Formulation')+(p.forms&&p.forms.length?' | '+esc(p.forms.join(', ')):'')+' | '+esc(p.cat.join(', '))+'</div></div><button class="btn alt sm" data-act="closeModal">Close</button></div>';
  if(c){
    var a=ST.agni[r], hits=(c.hits&&c.hits[String(id)])||[];
    s+='<div class="whybox"><b>Why it is suggested in '+chip(r)+'</b><p style="margin:6px 0 4px"><b>'+st(c.label)+'</b></p><p class="small" style="margin:0 0 6px">'+st(c.why)+'</p>'+
       kv([['Season picture',H.abLabel()+': '+sa(H.abOf(a.bala))+' | '+H.dosha(r)],['Matching indications',hits.length? esc(hits.join(', ')) : esc(p.conds.slice(0,5).join(', '))]])+H.src(c.basis)+'</div>';
  }
  s+=kv([['All concerns',esc(p.conds.join(', '))],['Key ingredients',esc(p.hero.join(', '))||'-']]);
  s+='<div class="acad">';
  var rt=(AC.RAT&&AC.RAT[id])||null;
  if(rt&&(rt.h||rt.l.length)){
    s+='<h4 style="margin-top:10px">Rationale</h4>'+(rt.h?'<p class="small" style="margin:0 0 4px">'+esc(rt.h)+'</p>':'')+
       (rt.l.length? '<ul class="small ratl">'+rt.l.map(function(x){ return '<li>'+esc(x[1])+'</li>'; }).join('')+'</ul>'
                   : '<p class="small">Key herbs: '+esc(p.hero.slice(0,4).join(', '))+'.</p>');
  }
  if(p.sci&&Object.keys(p.sci).length) s+='<h4>Condition notes</h4>'+Object.keys(p.sci).map(function(k){ return '<p class="small"><b>'+esc(k)+':</b> '+esc(p.sci[k])+'</p>'; }).join('');
  if(p.ing&&p.ing.length) s+='<h4>Ingredients</h4><p class="small">'+esc(p.ing.join(', '))+'</p>';
  if(p.refs&&p.refs.length) s+='<h4>References</h4><ol class="small">'+p.refs.map(function(x){ return '<li>'+esc((x.a||'')+' ('+(x.y||'')+'). '+(x.t||'')+'. '+(x.j||''))+(x.u?' <a href="'+esc(x.u)+'" target="_blank" rel="noopener">link</a>':'')+'</li>'; }).join('')+'</ol>';
  s+='</div>';
  return s;
};
/* formulations for the Ritu(s) active in a month */
V.monthForm=function(ym){
  var y=+ym.slice(0,4), m=+ym.slice(5,7), days=new Date(y,m,0).getDate(), cnt={}, order=[];
  for(var d=1;d<=days;d++){ var iso=ym+'-'+U.pad(d), r=E.inRange(iso)&&E.rutuOn(iso); if(r){ if(!cnt[r.rutu]){ cnt[r.rutu]=0; order.push(r.rutu); } cnt[r.rutu]++; } }
  return order.map(function(r){ return '<div class="fsec">'+V.formSection(r,U.MON[m-1]+': '+cnt[r]+' days of',order.length>1?6:8)+'</div>'; }).join('');
};
})();
