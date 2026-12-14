/* AyurPanchanga | view helpers shared by all views. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, T=AC.RUTU_TEXT, ST=T.structured, V=AC.V={};
var esc=U.esc, sa=AC.sa, st=AC.st;
var H=V.h={ esc:esc, sa:sa, st:st };
H.PM={}; AC.FORM.products.forEach(function(p){ H.PM[p.id]=p; });
/* Agni Bala: one seasonal strength scale, Prabala / Madhyama / Avara (drawn from the stored Bala of each Ritu) */
H.AB={Uttama:'Prabala',Pravara:'Prabala',Prabala:'Prabala',Madhyama:'Madhyama',Avara:'Avara'};
H.abOf=function(b){ return H.AB[b]||b; };
H.agniBala=function(r){ var a=ST.agni[r]; return a?H.abOf(a.bala):''; };
H.abLabel=function(){ return sa('Agni')+' '+sa('Bala'); };
H.SEC_IDX={Hemanta:'4.2.7',Shishira:'4.2.8',Vasanta:'4.2.9',Grishma:'4.2.10',Varsha:'4.2.11',Sharad:'4.2.12'};
H.EM={Shishira:'❄️',Vasanta:'🌸',Grishma:'☀️',Varsha:'🌧️',Sharad:'🍂',Hemanta:'🧣'};
H.GRAD={Shishira:['#5B7FA6','#9DB9D6'],Vasanta:['#5E9A33','#B6D98C'],Grishma:['#D97706','#F5C46B'],Varsha:['#1F7A89','#7CC4CF'],Sharad:['#B5603F','#E8B08F'],Hemanta:['#6E5A99','#B9AAD6']};
/* keep classical references; drop textbook section pointers */
H.cref=function(t){
  if(!t) return '';
  return String(t).replace(/\s*\(as cited in[^)]*\)/g,'').split(';').map(function(x){ return x.trim(); }).filter(function(x){ return x && !/Swasthavritta|^Table|Ayana table|Dosha logic|section 4\./i.test(x); }).join('; ');
};
H.src=function(t){ var c=H.cref(t); return c? '<div class="ref">'+esc(c)+'</div>' : ''; };
H.section=function(r){ return T.sections.filter(function(x){ return x.title.indexOf(H.SEC_IDX[r]+' ')===0; })[0]; };
H.classic=function(r){
  var sec=H.section(r); if(!sec) return [];
  return sec.blocks.filter(function(b){ return b.t==='src'; }).map(function(b){ return b.x.replace(/\.$/,''); });
};
H.classicBlock=function(r){
  var sec=H.section(r); if(!sec) return '';
  var sk=sec.blocks.filter(function(b){ return b.t==='sk'; })[0], mean=sec.blocks.filter(function(b){ return b.t==='mean'; })[0];
  return (sk?H.skHtml(sk.x):'')+(mean?'<p class="small" style="margin:4px 0"><b>Meaning:</b> '+st(mean.x)+'</p>':'')+H.classic(r).map(function(x){ return '<div class="ref">'+esc(x)+'</div>'; }).join('');
};
H.chip=function(r){ var g=H.GRAD[r]; return '<span class="rut-chip" style="background:linear-gradient(90deg,'+g[0]+','+g[1]+')">'+H.EM[r]+' '+sa(r)+'</span>'; };
H.kv=function(rows){ return '<div class="kv">'+rows.filter(Boolean).map(function(r){ return '<b>'+esc(r[0])+'</b><div>'+r[1]+'</div>'; }).join('')+'</div>'; };
/* Ritu picture (cut from the six-season artwork). Hidden quietly if the file is missing. */
H.rituImg=function(r,cls){ return '<img class="rimg '+(cls||'')+'" src="img/ritu_'+String(r).toLowerCase()+'.webp" alt="'+esc(r)+' Ritu" loading="lazy" onerror="this.style.display=\'none\'">'; };
H.QUAL={Vasanta:'Fresh, mild, pleasant',Grishma:'Hot, dry, strong',Varsha:'Wet, cold, cloudy',Sharad:'Clear, mild, cool',Hemanta:'Cool, dry, crisp',Shishira:'Cold, dry, heavy'};
H.draft=function(){ return ''; };   /* review markers are kept in the data and listed in the review workbook, not shown to users */
H.banner=function(){
  var ac=S.mode==='academic';
  return '<div class="mode-banner noprint"><span><b>'+(ac?'Scholar view':'Clinic view')+':</b> <span class="mb-d">'+(ac?'full detail with ślokas, rationale and references.':'clinical essentials with short classical references.')+'</span></span><button class="btn alt sm" data-act="mode" data-v="'+(ac?'practitioner':'academic')+'">Switch to '+(ac?'Clinic':'Scholar')+'</button></div>';
};
H.hdr=function(title,sub,extra){ return H.banner()+'<div class="hdr"><div><h1>'+title+'</h1>'+(sub?'<div class="sub">'+sub+'</div>':'')+'</div><div class="row noprint">'+(extra||'')+'</div></div>'; };
/* round icon buttons with a hover label (Print, Share, PDF) */
var SV='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
H.ICO={
  print:SV+'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
  share:SV+'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>',
  pdf:SV+'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6m0 0l-2.5-2.5M12 17l2.5-2.5"/></svg>'
};
H.icoBtn=function(kind,act,label,cls){ return '<button type="button" class="icob noprint '+(cls||'')+'" data-act="'+act+'" data-tip="'+esc(label)+'" aria-label="'+esc(label)+'">'+H.ICO[kind]+'</button>'; };
H.place=function(){ var c=AC.D.current(); return c? esc(c.name+', '+c.state) : ''; };
H.tabs=function(items,cur,act){ return '<div class="tabs">'+items.map(function(i){ return '<button data-act="'+act+'" data-v="'+esc(i[0])+'" class="'+(i[0]===cur?'on':'')+'">'+esc(AC.dv(i[1]))+'</button>'; }).join('')+'</div>'; };
H.dosha=function(r){
  var d=ST.dosha[r], out=[], none='-';
  if(d.sanchaya&&d.sanchaya!==none) out.push('<span class="pill s">'+sa(d.sanchaya)+' '+sa('Sanchaya')+'</span>');
  if(d.prakopa&&d.prakopa!==none) out.push('<span class="pill r">'+sa(d.prakopa)+' '+sa('Prakopa')+'</span>');
  if(d.prashamana&&d.prashamana!==none) out.push('<span class="pill g">'+sa(d.prashamana)+' '+sa('Prashamana')+'</span>');
  return out.join('');
};
H.tbl=function(rows){ return '<table><thead><tr>'+rows[0].map(function(c){ return '<th>'+st(c)+'</th>'; }).join('')+'</tr></thead><tbody>'+rows.slice(1).map(function(r){ return '<tr>'+r.map(function(c){ return '<td>'+st(c)+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table>'; };
/* a śloka is always shown in Devanagari, even when the Sanskrit toggle is set to English letters; only the escape is applied */
H.skHtml=function(x){ var q=Array.isArray(x)?x.join('\n'):String(x==null?'':x); return '<div class="sk" lang="sa">'+q.replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; })+'</div>'; };
H.blocks=function(bl){
  return bl.map(function(b){
    if(b.t==='sk') return H.skHtml(b.x);
    if(b.t==='src') return '<div class="ref">'+esc(b.x.replace(/\.$/,''))+'</div>';
    if(b.t==='mean') return '<p style="margin:4px 0"><b>Meaning:</b> '+st(b.x)+'</p>';
    if(b.t==='tbl') return '<div class="tbl-wrap" style="margin:8px 0">'+H.tbl(b.x)+'</div>';
    if(b.t==='h') return '<h4>'+st(b.x)+'</h4>';
    return '<p style="margin:4px 0">'+st(b.x)+'</p>';
  }).join('');
};
H.link=function(u,t){ return u? '<a class="lk" href="'+esc(u)+'" target="_blank" rel="noopener">'+t+' <span class="ext">↗</span></a>' : t; };
H.evIcon=function(e){
  if(e.type==='pushya') return e.kind==='Guru'?'🌟':e.kind==='Ravi'?'☀️':'✨';
  return {ekadashi:'🪬',purnima:'🌕',amavasya:'🌑',health:'🩺',eclipse:'🌘',obs:'🎉',sandhi:'🔄',yama:'⚠️',rutu:'🌿',sankranti:'☀️'}[e.type]||'📌';
};
H.moon=function(t){
  if(t===15) return '🌕'; if(t===30) return '🌑';
  if(t<=4) return '🌒'; if(t<=9) return '🌓'; if(t<=14) return '🌔';
  if(t<=19) return '🌖'; if(t<=24) return '🌗'; return '🌘';
};

/* seasonal particles for hero banners */
H.fx=function(r){
  var ch={Shishira:'❄',Vasanta:'🌸',Grishma:'✦',Varsha:'💧',Sharad:'🍂',Hemanta:'❅'}[r]||'✦', tw=(r==='Grishma'), o='', i;
  for(i=0;i<12;i++) o+='<i style="left:'+(3+i*8.2)+'%;animation-delay:'+((i*0.9)%7).toFixed(1)+'s;animation-duration:'+(6+(i%4)*1.6).toFixed(1)+'s'+(tw?';top:'+(8+(i*37)%78)+'%':'')+'">'+ch+'</i>';
  return '<div class="fx'+(tw?' tw':'')+'" aria-hidden="true">'+o+'</div>';
};
H.gradStyle=function(r){ var g=H.GRAD[r]; return '--rc1:'+g[0]+';--rc2:'+g[1]+';'; };
V.evRow=function(e,showDate){
  return '<div class="evrow">'+(showDate?'<div style="min-width:64px"><b>'+U.fmtShort(e.date)+'</b><div class="small muted">'+U.DOW[U.dow(e.date)]+'</div></div>':'')+'<div class="ei">'+H.evIcon(e)+'</div><div style="flex:1"><b>'+H.link(e.url,AC.stc(e.label))+'</b><div class="small muted">'+esc(e.sub)+'</div></div></div>';
};
V.foot=function(){ return '<div class="footer"><b>AyurPanchanga</b> | Live in Rhythm with Ayurveda<br>An AI Initiative by Prof. (Dr.) Prasanna Kulkarni</div>'; };
})();
