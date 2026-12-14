/* AyurPanchanga v8 | part C: product detail modal (proprietary), image on classical modal. */
(function(){
'use strict';
var AC=window.AC, V=AC.V, H=V.h, esc=H.esc, st=H.st, chip=H.chip, kv=H.kv, P=AC.PX;
if(!P) return;


function chips(list,act){
  return list.map(function(x){ return '<button type="button" class="ichip" data-act="'+act+'" data-v="'+esc(x)+'">'+esc(x)+'</button>'; }).join('');
}
function lis(a){ return '<ul class="small ratl">'+a.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'; }
function refsHtml(rs){
  if(!rs||!rs.length) return '';
  return '<ol class="small prefs">'+rs.map(function(r){ /* [number, authors, year, title, journal, volume, link] */
    var t=esc((r[1]||'')+' ('+(r[2]||'n.d.')+'). '+(r[3]||'')+'. '+(r[4]||'')+(r[5]?' '+r[5]:'')+'.');
    return '<li value="'+(r[0]||'')+'">'+t+(r[6]?' <a href="'+esc(r[6])+'" target="_blank" rel="noopener">link</a>':'')+'</li>'; }).join('')+'</ol>';
}
/* One layout for both sources: badge and name, photo beside a general description, then ONLY All concerns and Key ingredients.
   Scholar mode adds the deeper notes below. Concern and ingredient chips search the other products. */
var ST=AC.RUTU_TEXT&&AC.RUTU_TEXT.structured;
function pv(x){ x=String(x).trim(); var m=x.match(/^(.*?)\s*\([^)]*\)$/); return (m&&m[1].trim())||x; }
function cchips(list){ return list.map(function(x){ return '<button type="button" class="ichip" data-act="pxCond" data-v="'+esc(pv(x))+'">'+esc(x)+'</button>'; }).join(''); }
function ichips(list){ return list.map(function(x){ return '<button type="button" class="ichip" data-act="pxIng" data-v="'+esc(x)+'">'+esc(x)+'</button>'; }).join(''); }
function head(o){
  return '<div class="row mtop" style="justify-content:space-between;align-items:flex-start"><div class="grow"><span class="kbadge'+(o.cls||'')+'" style="margin:0">'+o.badge+'</span><h2 style="margin:6px 0 0">'+esc(o.name)+'</h2>'+
    '<div class="small muted">'+esc(o.meta)+'</div></div><button class="btn alt sm" data-act="closeModal">Close</button></div>'+
    '<div class="mhead">'+o.pic+'<div class="mtxt">'+(o.sub?'<div class="small"><b>'+esc(o.sub)+'</b></div>':'')+(o.desc?'<p class="small">'+esc(o.desc)+'</p>':'')+
    (o.link?'<div class="small"><a href="'+esc(o.link)+'" target="_blank" rel="noopener">View on keralaayurveda.com <span class="ext">↗</span></a></div>':'')+'</div></div>';
}
function body(concerns,ings){
  return kv([['All concerns',concerns.length?cchips(concerns):'-'],['Key ingredients',ings.length?ichips(ings):'-']]);
}
V.prdModal=function(k,r,cid){
  var p=P.byK[k]; if(!p) return '';
  var s=head({badge:'Proprietary',name:p.n,meta:(p.f||'')+(p.c?' | '+p.c:''),pic:P.pic(p.img,p.n,P.icon(p),520,'side',p.i2),sub:p.st,desc:p.ov,link:p.u});
  var ev=(r&&cid)?P.evidence(p,r,cid):null;
  if(ev&&ev.c){
    var c=ev.c;
    s+='<div class="whybox"><b>Why it is suggested in '+chip(r)+'</b><p style="margin:6px 0 4px"><b>'+st(c.label)+'</b></p><p class="small" style="margin:0 0 6px">'+st(c.why)+'</p>'+
      kv([['Matching indications',ev.ev.length? esc(ev.ev.join(', ')) : esc(P.concerns(p,5).join(', '))]])+H.src(c.basis)+'</div>';
  }
  var names=(p.ing||[]).map(function(i){ return i[0]; });
  var keyi=(p.hero&&p.hero.length)? p.hero : names.slice(0,8);
  s+=body((p.cd&&p.cd.length)?p.cd:P.concerns(p,6),keyi);
  /* Scholar depth */
  if(names.length||(p.al&&p.fn&&p.fn.length)){
    s+='<div class="acad">';
    if(names.length) s+='<h4 style="margin-top:10px">All ingredients</h4><div>'+ichips(names)+'</div>';
    if(p.al&&p.fn&&p.fn.length){
      s+='<h3 style="margin-top:12px">Scholar notes</h3>';
      p.nd.forEach(function(n,i){
        var f=p.fn[n.fn]; if(!f) return;
        if(i>0&&p.nd[i-1].fn===n.fn&&p.nd[i-1].n===n.n) return;
        s+='<div class="card" style="margin:6px 0"><b>'+esc(n.n||'Concern')+'</b><div class="small muted">'+esc(n.cs.join(', '))+'</div>';
        if(f.a) s+='<h4>Ayurveda function of the ingredients</h4><p class="small">'+st(f.a)+'</p>'+refsHtml(f.ar);
        if(f.m) s+='<h4>Modern science</h4><p class="small">'+esc(f.m)+'</p>'+refsHtml(f.mr);
        var ks=Object.keys(n.ay||{});
        if(ks.length) s+='<h4>Concern notes</h4>'+ks.map(function(c){ return '<p class="small"><b>'+esc(c)+'.</b> '+st(n.ay[c])+(n.md&&n.md[c]?' <i>Modern view:</i> '+esc(n.md[c]):'')+'</p>'; }).join('');
        s+='</div>';
      });
      s+='<div class="small muted">Condition and function notes were matched to this product by its ingredient list. Source: Kerala Ayurveda product data (KAL_PRD), catalogue 12/11/2026.</div>';
    }
    s+='</div>';
  }
  return s;
};
V.prodModal=function(id,r,cid){
  var p=H.PM[id]; if(!p) return '';
  var ci=P.cl(id)||{};
  var s=head({badge:'Classical',cls:' cl',name:p.name,meta:(p.type||'Formulation')+(p.forms&&p.forms.length?' | '+p.forms.join(', '):'')+' | '+p.cat.join(', '),
    pic:P.pic(ci.img,p.name,H.pIcon(p),520,'side',ci.i2),sub:ci.tg,desc:ci.ov,link:ci.u});
  var c=(r&&cid&&AC.FORM.rutu[r]||[]).filter(function(x){ return x.id===cid; })[0];
  if(c&&ST){
    var a=ST.agni[r], hits=(c.hits&&c.hits[String(id)])||[];
    s+='<div class="whybox"><b>Why it is suggested in '+chip(r)+'</b><p style="margin:6px 0 4px"><b>'+st(c.label)+'</b></p><p class="small" style="margin:0 0 6px">'+st(c.why)+'</p>'+
       kv([['Season picture',H.abLabel()+': '+H.sa(H.abOf(a.bala))+' | '+H.dosha(r)],['Matching indications',hits.length? esc(hits.join(', ')) : esc(p.conds.slice(0,5).join(', '))]])+H.src(c.basis)+'</div>';
  }
  s+=body(p.conds||[],p.hero||[]);
  var rt=(AC.RAT&&AC.RAT[id])||null, sci=p.sci&&Object.keys(p.sci).length;
  s+='<div class="acad">';
  if(rt&&(rt.h||rt.l.length)){
    s+='<h4 style="margin-top:10px">Rationale</h4>'+(rt.h?'<p class="small" style="margin:0 0 4px">'+esc(rt.h)+'</p>':'')+
       (rt.l.length? '<ul class="small ratl">'+rt.l.map(function(x){ return '<li>'+esc(x[1])+'</li>'; }).join('')+'</ul>':'');
  }
  if(sci) s+='<h4>Condition notes</h4>'+Object.keys(p.sci).map(function(k){ return '<p class="small"><b>'+esc(k)+':</b> '+esc(p.sci[k])+'</p>'; }).join('');
  if(p.ing&&p.ing.length) s+='<h4>All ingredients</h4><div>'+ichips(p.ing)+'</div>';
  if(p.refs&&p.refs.length) s+='<h4>References</h4><ol class="small">'+p.refs.map(function(x){ return '<li>'+esc((x.a||'')+' ('+(x.y||'')+'). '+(x.t||'')+'. '+(x.j||''))+(x.u?' <a href="'+esc(x.u)+'" target="_blank" rel="noopener">link</a>':'')+'</li>'; }).join('')+'</ol>';
  s+='</div>';
  return s;
};
})();
