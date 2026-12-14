/* AyurPanchanga v8 | part B: Ritu matching by rationale, merged Formulary, Ritu photo cards. */
(function(){
'use strict';
var AC=window.AC, V=AC.V, H=V.h, S=AC.S, RC=AC.RC, E=AC.E, esc=H.esc, st=H.st, chip=H.chip, PM=H.PM, P=AC.PX;
if(!P) return;
var oldSection=V.formSection, oldFormulary=V.formulary;

/* Each Ritu cluster is a group of concerns with its classical reason. A proprietary product joins a cluster when its
   indicated concerns fall in the matching concern family (built in the data from the product's own condition data). */
var CF={agni:['digest'],kapaagni:['digest'],weakagni:['digest'],vata:['joint'],coldvata:['joint'],skin:['skin'],dryskin:['skin'],rakta:['skin'],
  fever:['fever'],coldresp:['resp'],kapharesp:['resp'],nourish:['nourish'],fatigue:['nourish'],heat:['heat'],pitta:['heat'],liver:['liver']};
/* concerns come from the aligned condition data; the label benefits are used only when a product has none */
P.famOf=function(p){ if(p.al) return p.fam; var o={}; Object.keys(p.fw||{}).forEach(function(k){ if(k!=='heat') o[k]=p.fw[k]; }); return o; };
/* reproductive, lactation and prostate products are not seasonal suggestions; they stay in Products and search */
var SPEC=/lactation|postnatal|menopaus|menstru|dysmenorrh|pcos|oligomenorrh|erectile|ejaculation|libido|infertil|oligosperm|\bbph\b|prostat|sexual|vigour/i;
P.special=function(p){ return SPEC.test(p.cd.join(' ')+' '+p.c+' '+(p.tg||'')+' '+(p.st||'')); };
P.clusterFams=function(c){
  var f=(CF[c.id]||[]).slice(), kw=(c.kw||[]).join(' ');
  if(c.id==='fever'&&/cough|cold/.test(kw)&&f.indexOf('resp')<0) f.push('resp');
  return f;
};
/* products of a cluster, with the concerns that matched (the evidence shown in the justification) */
P.forCluster=function(c){
  var fams=P.clusterFams(c), out=[];
  P.items.forEach(function(p){
    if(P.special(p)) return;
    var fm=P.famOf(p), ev=[];
    fams.forEach(function(f){ (fm[f]||[]).forEach(function(e){ if(ev.indexOf(e)<0) ev.push(e); }); });
    if(ev.length) out.push({p:p,ev:ev});
  });
  return out;
};
P.evidence=function(p,r,cid){
  var c=(AC.FORM.rutu[r]||[]).filter(function(x){ return x.id===cid; })[0]; if(!c) return null;
  var m=P.forCluster(c).filter(function(x){ return x.p===p; })[0];
  return {c:c,ev:m?m.ev:[]};
};
/* round-robin over the clusters of a Ritu, as the classical picker does, but over proprietary products */
P.pick=function(r,n){
  var cl=AC.FORM.rutu[r]||[], lists=cl.map(function(c){ return P.forCluster(c).sort(function(a,b){ return P.cmp(a.p,b.p); }).map(function(x){ return {p:x.p,cid:c.id,label:c.label}; }); });
  var out=[], seen={}, i=0, more=true;
  while(out.length<n&&more){
    more=false;
    lists.forEach(function(l){ var x=l[i]; if(x){ more=true; if(!seen[x.p.k]&&out.length<n){ seen[x.p.k]=1; out.push(x); } } });
    i++;
  }
  return out.sort(function(a,b){ return P.cmp(a.p,b.p); });
};
/* a short text line of classical formulations for the Ritu, alphabetical */
P.classicLine=function(r,n){
  var names=H.pick(r,n).map(function(x){ return PM[x.id].name; }).sort(function(a,b){ return a.toLowerCase()<b.toLowerCase()?-1:1; });
  return names.length? '<div class="small clsline"><b>Classical formulations for this Ritu:</b> '+esc(names.join(', '))+'.</div>' : '';
};

/* Ritu section (Today, month view): classical formulations first, then proprietary products, each A to Z, all with photos */
function ccard(x,r){
  var p=PM[x.id], ci=P.cl(x.id)||{};
  return '<div class="fcard pfcard" data-act="prodWhy" data-v="'+x.id+'|'+r+'|'+x.cid+'">'+P.pic(ci.img,p.name,H.pIcon(p),420,'',ci.i2)+'<b>'+esc(p.name)+'</b><div class="small muted">'+esc(p.type||'Formulation')+(ci.pk?' | '+esc(ci.pk):'')+'</div><span class="tg">'+st(H.short(x.label))+'</span></div>';
}
function kcard(x,r){
  var p=x.p;
  return '<div class="fcard pfcard" data-act="prdOpen" data-v="'+p.k+'|'+r+'|'+x.cid+'">'+P.pic(p.img,p.n,P.icon(p),420,'',p.i2)+'<b>'+esc(p.n)+'</b><div class="small muted">'+esc(p.f)+(p.pk?' | '+esc(p.pk):'')+'</div><span class="tg">'+st(H.short(x.label))+'</span></div>';
}
V.formSection=function(r,title,n){
  var cp=H.pick(r,n), kp=P.pick(r,n);
  if(!cp.length&&!kp.length) return oldSection(r,title,n);
  var s='<h2>🌿 '+esc(title)+' '+chip(r)+'</h2><div class="small muted" style="margin:-2px 0 6px">Tap a card to see why it is suggested.</div>';
  if(cp.length) s+='<h3 class="fsub">Classical</h3><div class="fscroll">'+cp.map(function(x){ return ccard(x,r); }).join('')+'</div>';
  if(kp.length) s+='<h3 class="fsub">Proprietary</h3><div class="fscroll">'+kp.map(function(x){ return kcard(x,r); }).join('')+'</div>';
  return s+'<div class="row noprint"><button class="btn alt sm" data-act="goForm" data-v="'+r+'">All products for '+esc(AC.dv(r))+'</button></div>';
};

/* Formulary: classical and proprietary products together, A to Z */
V.formulary=function(){
  var t=AC.U.today(); if(!E.inRange(t)) t=E.range.start;
  var r=S.fRutu||E.effectiveRutu(t).eff||'Varsha', q=(S.fQuery||'').trim().toLowerCase();
  var s=H.hdr('Formulary','Classical and proprietary products, by Ritu and concern');
  s+='<div class="field"><input type="search" class="f-in" id="fq" placeholder="Search any product, ingredient or condition" value="'+esc(S.fQuery||'')+'"></div>';
  if(q){
    var res=P.all().filter(function(p){ return P.text(p).indexOf(q)>=0; });
    return s+'<h3>'+res.length+' results</h3><div class="grid g3">'+res.slice(0,90).map(function(p){ return P.card(p); }).join('')+'</div>'+(res.length>90?'<div class="small muted">Showing the first 90, refine the search to narrow it.</div>':'')+V.foot();
  }
  s+=H.tabs(RC.order.map(function(x){ return [x,x]; }),r,'fRutu');
  var cl=AC.FORM.rutu[r]||[], cid=(S.fCluster&&cl.some(function(c){ return c.id===S.fCluster; }))?S.fCluster:(cl[0]&&cl[0].id);
  s+='<div class="tabs">'+cl.map(function(c){ return '<button data-act="fCluster" data-v="'+c.id+'" class="'+(c.id===cid?'on':'')+'">'+esc(c.label.split(':')[0])+'</button>'; }).join('')+'</div>';
  var c=cl.filter(function(x){ return x.id===cid; })[0];
  if(c){
    s+='<div class="card tint"><b>'+esc(c.label)+'</b><div class="small" style="margin-top:4px">'+st(c.why)+'</div>'+H.src(c.basis)+'</div>';
    var items=c.items.filter(function(id){ return PM[id]; }).map(function(id){ return {t:'c',id:id,name:PM[id].name,type:PM[id].type,conds:PM[id].conds}; })
      .concat(P.forCluster(c).map(function(x){ return x.p; })).sort(P.cmp);
    s+='<div class="grid g3">'+items.map(function(p){ return P.card(p,r,c.id); }).join('')+'</div>';
  }
  return s+V.foot();
};
/* searchable text of a product, either source */
P.text=function(p){
  if(p.t==='k') return P.low([p.n,p.st,p.f,p.c,p.c2,p.tg,p.cd.join(' '),p.ing.map(function(i){ return i[0]; }).join(' '),p.hero.join(' '),p.bn.join(' '),p.nd.map(function(n){ return n.n; }).join(' ')].join(' '));
  return P.low([p.name,p.type,(p.conds||[]).join(' '),(p.ing||[]).join(' '),(p.cat||[]).join(' '),(p.sub||[]).join(' ')].join(' '));
};
})();
