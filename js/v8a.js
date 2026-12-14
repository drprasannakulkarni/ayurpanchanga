/* AyurPanchanga v8 | proprietary product layer, part A: data indexes, images and cards. */
(function(){
'use strict';
var AC=window.AC, V=AC.V, H=V.h, esc=H.esc, PD=AC.PRD;
if(!PD||!PD.items) return;
var P=AC.PX={items:PD.items, byK:{}, cimg:PD.cimg||{}};
P.items.forEach(function(p){ p.t='k'; P.byK[p.k]=p; });

/* image URL at a given pixel width (Shopify CDN style parameter) */
P.img=function(u,w){ return u? u+(u.indexOf('?')>=0?'&':'?')+'width='+w : ''; };
/* classical product record with its catalogue image, if one was matched by name */
P.cl=function(id){ var c=P.cimg[id]; return c||null; };
P.low=function(s){ return String(s==null?'':s).toLowerCase(); };
P.nm=function(p){ return p.t==='k'? p.n : p.name; };

/* picture block: the photo, with an emoji fallback when it is missing or fails to load (offline) */
P.pic=function(url,alt,fb,w,cls,url2){
  return '<div class="pimg '+(cls||'')+(url?'':' noimg')+'">'+(url?'<img class="prdimg" loading="lazy" decoding="async" alt="'+esc(alt)+'" src="'+esc(P.img(url,w))+'"'+(url2?' data-alt="'+esc(P.img(url2,w))+'"':'')+'>':'')+'<span class="pfb">'+fb+'</span></div>';
};
/* a picture that fails to load falls back to the emoji; error events do not bubble, so listen in the capture phase */
document.addEventListener('error',function(ev){ var t=ev.target; if(t&&t.classList&&t.classList.contains('prdimg')){ if(t.dataset.alt&&!t.dataset.tried){ t.dataset.tried='1'; t.src=t.dataset.alt; return; } var b=t.parentNode; if(b) b.classList.add('noimg'); } },true);

var KICON={'Tablet / Gulika / Capsule':'💊','Syrup / Tonic':'🧴','Herbal Oil / Keram':'💧','Lehyam / Rasayanam':'🍯','Ghritham / Medicated Ghee':'🧈','Topical / External Care':'🧴','Classical Herbal Formulation':'🌿'};
P.icon=function(p){ return KICON[p.f]||'🌿'; };

/* concerns shown on a card: what the product is indicated for, from the aligned condition data or the label */
P.concerns=function(p,n){
  var c=p.cd&&p.cd.length? p.cd.slice() : [];
  if(!c.length&&p.bn&&p.bn.length) c=[p.bn[0].replace(/:.*$/,'').replace(/^Helps? (to )?/i,'Helps ')];
  return c.slice(0,n||4);
};
/* card for either source. kind: 'k' Kerala Ayurveda proprietary, 'c' classical formulation */
P.card=function(p,r,cid){
  if(p.t==='k'){
    var dv=p.k+'|'+(r||'')+'|'+(cid||'');
    return '<div class="card prod pcard" data-act="prdOpen" data-v="'+dv+'">'+P.pic(p.img,p.n,P.icon(p),480,'',p.i2)+
      '<div class="pbody"><span class="kbadge">Proprietary</span><b>'+esc(p.n)+'</b><div class="small muted">'+esc(p.f)+(p.pk?' | '+esc(p.pk):'')+'</div>'+
      '<div class="small">'+esc(P.concerns(p,3).join(', '))+'</div></div></div>';
  }
  var ci=P.cl(p.id), dv2=(r&&cid)?p.id+'|'+r+'|'+cid:p.id;
  return '<div class="card prod pcard" data-act="'+((r&&cid)?'prodWhy':'prod')+'" data-v="'+dv2+'">'+P.pic(ci&&ci.img,p.name,H.pIcon(p),480,'',ci&&ci.i2)+
    '<div class="pbody"><span class="kbadge cl">Classical</span><b>'+esc(p.name)+'</b><div class="small muted">'+esc(p.type||'Formulation')+(ci&&ci.pk?' | '+esc(ci.pk):'')+'</div>'+
    '<div class="small">'+esc(p.conds.slice(0,3).join(', '))+'</div></div></div>';
};

/* unified list: classical first, then proprietary, each alphabetical */
P.all=function(){
  if(P._all) return P._all;
  var l=[];
  AC.FORM.products.forEach(function(p){ l.push({t:'c',id:p.id,name:p.name,type:p.type,conds:p.conds,ing:p.ing,hero:p.hero,cat:p.cat,sub:p.sub,forms:p.forms}); });
  P.items.forEach(function(p){ l.push(p); });
  P._all=l.sort(P.cmp);
  return P._all;
};
/* classical first, then proprietary; each group A to Z */
P.cmp=function(a,b){ if(a.t!==b.t) return a.t==='c'?-1:1; var x=P.low(P.nm(a)),y=P.low(P.nm(b)); return x<y?-1:(x>y?1:0); };
})();
