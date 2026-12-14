/* AyurPanchanga v8 | part D: Products tab (search by ingredient and clinical condition), handlers, navigation. */
(function(){
'use strict';
var AC=window.AC, A=AC.A, S=AC.S, V=AC.V, H=V.h, esc=H.esc, P=AC.PX;
if(!P) return;
S.px=S.px||{ing:'',cond:'',src:'all',cat:'',form:'',lim:60};

/* loose key: no diacritics, sh/th and ee/oo/w spelling variants collapsed, so Ashwagandha finds Aswagandha */
function key(s){
  return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/sh/g,'s').replace(/th/g,'t').replace(/ee/g,'i').replace(/oo/g,'u').replace(/w/g,'v').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
}
var SYN=[['piles','hemorrhoids','haemorrhoids','arsha'],['joint pain','arthritis','sandhivata','amavata','joint'],['cold','rhinitis','coryza','pratishyaya','urti'],['diabetes','madhumeha','glucose','blood sugar','prameha'],
 ['acidity','hyperacidity','amlapitta','heartburn','gastric'],['constipation','vibandha'],['cough','kasa','bronchitis'],['fever','jvara','jwara'],['indigestion','ajirna','agnimandya','dyspepsia','loss of appetite'],
 ['skin','kushtha','psoriasis','eczema'],['asthma','shwasa','dyspnoea','breathlessness'],['cholesterol','lipid','hyperlipidemia'],['hair','hairfall','alopecia'],['memory','smriti','cognitive'],['stress','anxiety'],
 ['kidney','renal','urinary'],['liver','hepatitis','jaundice','kamala'],['sinusitis','sinus','nasal'],['bp','hypertension','blood pressure'],['thyroid','hypothyroidism'],['bone','osteoporosis'],
 ['menopause','perimenopause','peri menopausal'],['lactation','breast milk','galactagogue','postnatal'],['immunity','immune','vyadhikshamatva'],['back pain','lumbar','sciatica','spondylosis']];
function expand(q){
  q=key(q); if(!q) return [];
  var out=[q];
  SYN.forEach(function(g){ var gk=g.map(key); if(gk.some(function(t){ return t===q||(q.length>=4&&(t.indexOf(q)>=0||q.indexOf(t)>=0&&t.length>=4)); })) gk.forEach(function(t){ if(out.indexOf(t)<0) out.push(t); }); });
  return out;
}
function ingText(p){
  if(p.t==='k') return key(p.ing.map(function(i){ return i[0]; }).join(' | ')+' | '+p.hero.join(' | ')+' | '+p.ki.join(' | '));
  return key((p.ing||[]).join(' | ')+' | '+(p.hero||[]).join(' | '));
}
function condText(p){
  if(p.t==='k') return key([p.cd.join(' | '),p.nd.map(function(n){ return n.n; }).join(' | '),p.c,p.c2,p.tg,p.bn.join(' | '),p.st].join(' | '));
  return key([(p.conds||[]).join(' | '),(p.sub||[]).join(' | '),(p.cat||[]).join(' | ')].join(' | '));
}
P.catOf=function(p){ return p.t==='k'? [p.c] : (p.cat||[]); };
P.formOf=function(p){ return p.t==='k'? p.f : (p.type||''); };
P.search=function(q){
  var qi=(q.ing||'').trim(), qc=(q.cond||'').trim(), xi=expand(qi), xc=expand(qc);
  return P.all().filter(function(p){
    if(q.src==='k'&&p.t!=='k') return false; if(q.src==='c'&&p.t!=='c') return false;
    if(q.cat&&P.catOf(p).indexOf(q.cat)<0) return false;
    if(q.form&&P.formOf(p)!==q.form) return false;
    if(xi.length){ var it=ingText(p); if(!xi.some(function(t){ return it.indexOf(t)>=0; })) return false; }
    if(xc.length){ var ct=condText(p); if(!xc.some(function(t){ return ct.indexOf(t)>=0; })) return false; }
    return true;
  });
};
function uniq(a){ var s={},o=[]; a.forEach(function(x){ x=String(x||'').trim(); if(x&&!s[x.toLowerCase()]){ s[x.toLowerCase()]=1; o.push(x); } }); return o.sort(function(a,b){ return a.toLowerCase()<b.toLowerCase()?-1:1; }); }
function lists(){
  if(P._ls) return P._ls;
  var ing=[],cond=[],cat=[],form=[];
  P.all().forEach(function(p){
    if(p.t==='k'){ p.ing.forEach(function(i){ ing.push(i[0]); }); p.cd.forEach(function(c){ cond.push(c); }); }
    else { (p.ing||[]).forEach(function(i){ ing.push(i); }); (p.conds||[]).forEach(function(c){ cond.push(c); }); }
    P.catOf(p).forEach(function(c){ cat.push(c); }); form.push(P.formOf(p));
  });
  return (P._ls={ing:uniq(ing),cond:uniq(cond),cat:uniq(cat),form:uniq(form)});
}
function opts(a,cur,all){ return '<option value="">'+all+'</option>'+a.map(function(x){ return '<option'+(x===cur?' selected':'')+'>'+esc(x)+'</option>'; }).join(''); }
V.pxResults=function(){
  var q=S.px, res=P.search(q), lim=q.lim||60, shown=res.slice(0,lim);
  var kc=res.filter(function(p){ return p.t==='k'; }).length;
  var s='<div class="pxcount"><b>'+res.length+'</b> product'+(res.length===1?'':'s')+' <span class="muted small">('+kc+' proprietary, '+(res.length-kc)+' classical)</span>'+
    ((q.ing&&q.cond)?' <span class="small muted">| ingredient and condition both match</span>':'')+'</div>';
  if(!res.length) return s+'<div class="empty">No product matches. Try a shorter word, a Sanskrit or English name, or clear a filter.</div>';
  s+='<div class="grid g3">'+shown.map(function(p){ return P.card(p); }).join('')+'</div>';
  if(res.length>lim) s+='<div class="row noprint" style="margin-top:8px"><button class="btn alt" data-act="pxMore">Show '+Math.min(60,res.length-lim)+' more ('+(res.length-lim)+' not shown)</button></div>';
  return s;
};
V.products=function(){
  var q=S.px, L=lists();
  var s=H.hdr('Products','Search classical and proprietary products by ingredient and clinical condition');
  s+='<div class="card noprint pxform"><div class="pxrow"><div class="field"><label for="px_ing">Ingredient</label><input class="f-in" id="px_ing" list="px_ings" autocomplete="off" placeholder="for example Guggulu, Ashwagandha, Haritaki" value="'+esc(q.ing)+'"></div>'+
    '<div class="field"><label for="px_cond">Clinical condition</label><input class="f-in" id="px_cond" list="px_conds" autocomplete="off" placeholder="for example arthritis, cough, constipation" value="'+esc(q.cond)+'"></div></div>'+
    '<div class="pxrow"><div class="field inl"><label>Show</label><div class="seg" id="pxSrc"><button data-act="pxSrc" data-v="c" class="'+(q.src==='c'?'on':'')+'">Classical</button><button data-act="pxSrc" data-v="k" class="'+(q.src==='k'?'on':'')+'">Proprietary</button><button data-act="pxSrc" data-v="all" class="'+(q.src==='all'?'on':'')+'">Both</button></div></div>'+
    '<div class="field"><label for="px_cat">Category</label><select id="px_cat">'+opts(L.cat,q.cat,'All categories')+'</select></div>'+
    '<div class="field"><label for="px_form">Form</label><select id="px_form">'+opts(L.form,q.form,'All forms')+'</select></div>'+
    '<div class="field" style="align-self:end"><button class="btn alt" data-act="pxClear">Clear</button></div></div>'+
    '<datalist id="px_ings">'+L.ing.map(function(x){ return '<option value="'+esc(x)+'">'; }).join('')+'</datalist><datalist id="px_conds">'+L.cond.map(function(x){ return '<option value="'+esc(x)+'">'; }).join('')+'</datalist>'+
    '<div class="small muted">Type in either box, or both. With both filled, a product must contain the ingredient and be indicated for the condition.</div></div>';
  s+='<div id="pxres">'+V.pxResults()+'</div>';
  return s+V.foot();
};
function refresh(){ var r=document.getElementById('pxres'); if(r) r.innerHTML=V.pxResults(); }
document.addEventListener('input',function(ev){
  var id=ev.target.id; if(id!=='px_ing'&&id!=='px_cond') return;
  S.px[id==='px_ing'?'ing':'cond']=ev.target.value; S.px.lim=60; clearTimeout(P._t); P._t=setTimeout(refresh,160);
});
document.addEventListener('change',function(ev){
  var id=ev.target.id; if(id!=='px_cat'&&id!=='px_form') return;
  S.px[id==='px_cat'?'cat':'form']=ev.target.value; S.px.lim=60; refresh();
});
var X=AC.HX=AC.HX||{};
X.prdOpen=function(v){ var p=v.split('|'); A.openModal(V.prdModal(p[0],p[1]||'',p[2]||'')); };
X.pxSrc=function(v){ S.px.src=v; S.px.lim=60; A.keep(); };
X.pxMore=function(){ S.px.lim=(S.px.lim||60)+60; refresh(); };
X.pxClear=function(){ S.px={ing:'',cond:'',src:'all',cat:'',form:'',lim:60}; A.keep(); };
X.pxIng=function(v){ S.px.ing=v; S.px.lim=60; A.closeModal(); A.go('products'); };
X.pxCond=function(v){ S.px.cond=v; S.px.lim=60; A.closeModal(); A.go('products'); };
X.goProducts=function(){ A.go('products'); };

/* navigation: a Products tab on the left, beside the Formulary */
var nav=A.NAV, i=nav.map(function(n){ return n[0]; }).indexOf('formulary');
if(!nav.some(function(n){ return n[0]==='products'; })) nav.splice(i<0?nav.length:i,0,['products','Products','❦']);
})();
