/* AyurPanchanga | Dosha stages: Sanchaya, Prakopa and Prashamana of Vata, Pitta and Kapha through the six Ritus.
   An interactive wheel (three rings, one per Dosha), a detail panel for any Ritu, a countdown to the next
   Prakopa of each Dosha, a Prakriti highlight and a short self-test. Stage data: AC.RUTU_TEXT.structured.dosha. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, ST=AC.RUTU_TEXT.structured, V=AC.V, H=V.h;
var esc=H.esc, sa=H.sa, st=H.st, hdr=H.hdr;
var DOS=['Vata','Pitta','Kapha'], DK={V:'Vata',P:'Pitta',K:'Kapha'};
var STG={S:{n:'Sanchaya',c:'#E0A030',t:'Accumulation'},P:{n:'Prakopa',c:'#C8463A',t:'Aggravation'},R:{n:'Prashamana',c:'#4C9A5B',t:'Pacification'},N:{n:'',c:'#D6D1C7',t:'No change'}};
var IC={S:'\uD83C\uDF31',P:'\uD83D\uDD25',R:'\uD83C\uDF3F',N:'\u2022'}, DC={Vata:'#5B6FD6',Pitta:'#D9482B',Kapha:'#2E9B6A'};
var DO={ Vata:'Favour warm, unctuous, sweet, sour and salty food; keep a regular routine and avoid dryness, fasting and cold exposure.',
         Pitta:'Favour cool, sweet, bitter and astringent food; avoid excess heat, sun, chilli, sour and fermented items.',
         Kapha:'Favour light, warm, dry, pungent and bitter food in moderate amounts; keep active and avoid heavy, cold, sweet and oily excess.' };
var MEAN={S:'Quiet build-up. Begin to oppose it early with opposite qualities in food and routine, so that it does not reach Prakopa in the next Ritu.',
          P:'Aggravated. Complaints of this Dosha are most likely now. Follow the Pathya of the Ritu closely and seek assessment if symptoms persist.',
          R:'Settling. The Dosha subsides of its own accord, so do not force it down further. Follow the usual regimen of the Ritu.',
          N:'No stage change for this Dosha in this Ritu.'};
V.dsData={STG:STG,MEAN:MEAN,DO:DO,IC:IC,DC:DC};
function stage(d,r){ var x=ST.dosha[r]; if(!x) return 'N'; return x.sanchaya===d?'S':x.prakopa===d?'P':x.prashamana===d?'R':'N'; }
function curRitu(){ var t=U.today(); if(!E.inRange(t)) t=E.range.start; return E.effectiveRutu(t).eff||'Varsha'; }
function pol(cx,cy,r,a){ var x=cx+r*Math.cos(a*Math.PI/180), y=cy+r*Math.sin(a*Math.PI/180); return x.toFixed(1)+' '+y.toFixed(1); }
function arc(cx,cy,r0,r1,a0,a1){ return 'M'+pol(cx,cy,r1,a0)+' A'+r1+' '+r1+' 0 0 1 '+pol(cx,cy,r1,a1)+' L'+pol(cx,cy,r0,a1)+' A'+r0+' '+r0+' 0 0 0 '+pol(cx,cy,r0,a0)+' Z'; }
function wheel(sel,r){
  var cx=220, cy=220, rings=[['Vata',156,190],['Pitta',116,152],['Kapha',76,112]], out='', i, k, now=curRitu(), sels=sel==='A'?null:DK[sel];
  var sv='<svg viewBox="0 0 440 440" class="dswheel" role="img" aria-label="Dosha stages through the six Ritus">';
  RC.order.forEach(function(rt,i){
    var a0=-90+i*60+1.2, a1=-90+(i+1)*60-1.2, mid=-90+i*60+30;
    rings.forEach(function(rg){
      var s=stage(rg[0],rt), dim=sels&&sels!==rg[0];
      sv+='<path d="'+arc(cx,cy,rg[1],rg[2],a0,a1)+'" fill="'+STG[s].c+'" opacity="'+(dim?0.22:1)+'" stroke="'+(rt===r?'var(--ink)':'var(--card)')+'" stroke-width="'+(rt===r?2.2:1)+'" data-act="dsRutu" data-v="'+rt+'" style="cursor:pointer"><title>'+rt+' | '+rg[0]+': '+(s==='N'?'no stage change':STG[s].n)+'</title></path>';
      if(!dim&&s!=='N'){ var m=(rg[1]+rg[2])/2, p=pol(cx,cy,m,mid).split(' '); sv+='<text x="'+p[0]+'" y="'+(+p[1]+4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" pointer-events="none">'+s+'</text>'; }
    });
    var lp=pol(cx,cy,206,mid).split(' ');
    sv+='<text x="'+lp[0]+'" y="'+(+lp[1]+4)+'" text-anchor="middle" font-size="12" font-weight="'+(rt===r?800:600)+'" fill="var(--ink)" data-act="dsRutu" data-v="'+rt+'" style="cursor:pointer">'+esc(AC.dv(rt))+(rt===now?' ●':'')+'</text>';
  });
  sv+='<text x="'+cx+'" y="'+(cy-30)+'" text-anchor="middle" font-size="20" fill="var(--ink)">'+H.EM[r]+'</text>';
  sv+='<text x="'+cx+'" y="'+(cy-8)+'" text-anchor="middle" font-size="15" font-weight="800" fill="var(--g-dark)">'+esc(AC.dv(r))+'</text>';
  sv+='<text x="'+cx+'" y="'+(cy+10)+'" text-anchor="middle" font-size="10" fill="var(--muted)">'+esc(RC.masa[r].join(' and '))+'</text>';
  sv+='<text x="'+cx+'" y="'+(cy+28)+'" text-anchor="middle" font-size="9.5" fill="var(--muted)">outer Vata | middle Pitta | inner Kapha</text>';
  return sv+'</svg>';
}
function legend(){
  return '<div class="dslg">'+['S','P','R','N'].map(function(k){ return '<span><i style="background:'+STG[k].c+'"></i>'+(k==='N'?'No change':'<b>'+k+'</b> '+sa(STG[k].n)+' ('+STG[k].t+')')+'</span>'; }).join('')+'</div>';
}
function journey(sel){
  var ds=sel==='A'?DOS:[DK[sel]];
  return '<div class="card"><h3>The three stages of each Dosha</h3><div class="small muted" style="margin:0 0 8px">Tap any step to open that Ritu.</div>'+ds.map(function(d){
    var steps=['S','P','R'].map(function(k){ var r=RC.order.filter(function(x){ return stage(d,x)===k; })[0];
      return r? '<button class="dsstep s'+k+'" data-act="dsRutu" data-v="'+r+'" style="--sc:'+STG[k].c+'"><i>'+IC[k]+'</i><b>'+sa(STG[k].n)+'</b><span>'+sa(r)+'</span><em>'+esc(RC.masa[r].join(' and '))+'</em></button>' : ''; }).join('<span class="dsarrow">\u203A</span>');
    return '<div class="dsjr" style="--dc:'+DC[d]+'"><div class="dsjn">'+sa(d)+'</div><div class="dssteps">'+steps+'</div></div>'; }).join('')+'</div>';
}
function dates(r){ return E.rutuYear(r,2027).map(function(g){ return U.fmt(g.start)+' to '+U.fmt(g.end); }).join('; '); }
function detail(r,sel){
  var x=ST.dosha[r], pa=ST.pathya[r], ag=ST.agni[r], ds=sel==='A'?DOS:[DK[sel]];
  var s='<div class="rbanner">'+H.rituImg(r,'rb-img')+'<div><h2 style="margin:0">'+H.chip(r)+'</h2><div class="small muted" style="margin:2px 0 4px">'+esc(H.QUAL[r]||'')+'</div><div class="small">'+esc(dates(r))+'</div><div class="small" style="margin-top:4px">'+H.dosha(r)+'</div></div></div>';
  s+='<div class="dscards">'+ds.map(function(d){ var k=stage(d,r);
    return '<div class="dscard st'+k+'" style="--dc:'+DC[d]+';--sc:'+STG[k].c+'"><div class="dsc-h"><span class="dsc-dn">'+sa(d)+'</span>'+
      (k==='N'?'<span class="dsc-pill none">No stage change</span>':'<span class="dsc-pill"><i>'+IC[k]+'</i>'+sa(STG[k].n)+'</span>')+'</div>'+
      '<div class="dsc-m">'+esc(MEAN[k])+'</div>'+(k==='N'?'':'<div class="dsc-w"><b>What to do</b> '+esc(DO[d])+'</div>')+'</div>'; }).join('')+'</div>';
  s+='<p class="small" style="margin:8px 0">'+st(x.why)+'</p>';
  s+=H.kv([['Agni Bala',sa(H.abOf(ag.bala))],['Favour',st(pa.ahara)],['Routine',st(pa.vihara)],['Avoid',st(pa.apathya)]]);
  var w=RC.watch[r]||[]; if(w.length) s+='<h4>Conditions to watch</h4><ul class="small" style="margin:0;padding-left:18px">'+w.map(function(it){ return '<li>'+st(it.t)+'</li>'; }).join('')+'</ul>';
  return s;
}
/* next Prakopa of each Dosha from today, on the computed Ritu boundaries */
function upcoming(){
  var t=U.today(), bs=E.bounds().filter(function(b){ return b.end>=t; }), rows=[];
  DOS.forEach(function(d){
    var b=bs.filter(function(x){ return stage(d,x.rutu)==='P'; })[0];
    if(!b){ rows.push([d,null]); return; }
    var run=t>=b.start&&t<=b.end;
    rows.push([d,{r:b.rutu,from:b.start,to:b.end,run:run,days:run?0:U.diff(t,b.start)}]);
  });
  return rows;
}
function prakriti(){
  var p=S.prakriti, s='<div class="card"><h3>Your Prakriti</h3><div class="seg" style="max-width:380px"><button data-act="prakriti" data-v="" class="'+(!p?'on':'')+'">Not set</button>'+DOS.map(function(d){ return '<button data-act="prakriti" data-v="'+d+'" class="'+(p===d?'on':'')+'">'+esc(AC.dv(d))+'</button>'; }).join('')+'</div>';
  if(p){
    var st_=['S','P','R'].map(function(k){ var rs=RC.order.filter(function(r){ return stage(p,r)===k; }); return '<li><b>'+sa(STG[k].n)+':</b> '+(rs.length?rs.map(function(r){ return sa(r); }).join(', '):'-')+'</li>'; }).join('');
    s+='<ul class="small" style="margin:8px 0 4px;padding-left:18px">'+st_+'</ul><p class="small" style="margin:0">Like qualities increase like. The Ritus in which your own Dosha gathers and aggravates are the ones that need the most care. '+esc(DO[p])+'</p>';
  } else s+='<p class="small muted" style="margin:6px 0 0">Choose the Dosha that dominates your constitution to see its own seasons.</p>';
  return s+'</div>';
}
function quiz(){
  var q=S.dsQ; if(!q){ q=S.dsQ={d:DOS[Math.floor(Math.random()*3)],r:RC.order[Math.floor(Math.random()*6)],a:null}; }
  var k=stage(q.d,q.r), opts=[['S','Sanchaya'],['P','Prakopa'],['R','Prashamana'],['N','No stage']];
  var s='<div class="card"><h3>Test yourself</h3><p style="margin:0 0 8px">In <b>'+sa(q.r)+' '+sa('Ritu')+'</b>, what is the stage of <b>'+sa(q.d)+'</b>?</p><div class="tabs">'+opts.map(function(o){ return '<button data-act="dsAns" data-v="'+o[0]+'" class="'+(q.a===o[0]?'on':'')+'">'+(o[0]==='N'?o[1]:sa(o[1]))+'</button>'; }).join('')+'</div>';
  if(q.a){
    var ok=q.a===k; s+='<p class="small" style="margin:8px 0 0"><b>'+(ok?'Correct.':'Not quite.')+'</b> '+esc(DK[q.d[0]]||q.d)+' is '+(k==='N'?'not at a stage':'at '+STG[k].n)+' in '+esc(q.r)+'. '+st(ST.dosha[q.r].why)+'</p>';
  }
  return s+'<div class="row noprint" style="margin-top:8px"><button class="btn alt sm" data-act="dsNext">Next question</button></div></div>';
}
V.doshas=function(){
  var sel=S.dsSel||'A', r=S.dsRutu||curRitu();
  var s=hdr('Dosha Stages','Sanchaya, Prakopa and Prashamana of '+sa('Vata')+', '+sa('Pitta')+' and '+sa('Kapha')+' through the six Ritus');
  s+='<div class="tabs">'+[['A','All three'],['V','Vata'],['P','Pitta'],['K','Kapha']].map(function(x){ return '<button data-act="dsSel" data-v="'+x[0]+'" class="'+(sel===x[0]?'on':'')+'">'+(x[0]==='A'?x[1]:esc(AC.dv(x[1])))+'</button>'; }).join('')+'</div>';
  s+='<div class="dsgrid"><div class="card dswrap">'+wheel(sel,r)+legend()+'<div class="small muted" style="margin-top:6px">Tap a Ritu on the wheel. The dot marks the Ritu running today.</div></div>';
  s+='<div class="card">'+detail(r,sel)+'</div></div>';
  s+=journey(sel);
  s+='<div class="card"><h3>Coming up</h3><div class="dsup">'+upcoming().map(function(u){ var d=u[0],o=u[1];
    return o? '<div class="dsu" style="--dc:'+DC[d]+'"><div class="dsu-n">'+(o.run?'<span class="dsu-now">Now</span>':'<b>'+o.days+'</b><small>days</small>')+'</div><div class="dsu-t"><div class="dsu-d">'+sa(d)+'</div><div class="dsu-s">Next '+sa('Prakopa')+' in '+sa(o.r)+' '+sa('Ritu')+'</div><div class="dsu-r">'+U.fmt(o.from)+' to '+U.fmt(o.to)+'</div></div></div>'
      : '<div class="dsu" style="--dc:'+DC[d]+'"><div class="dsu-n"><b>-</b></div><div class="dsu-t"><div class="dsu-d">'+sa(d)+'</div><div class="dsu-s muted">No further Prakopa in the calendar range</div></div></div>'; }).join('')+'</div><p class="small muted" style="margin:8px 0 0">Dates follow the computed Ritu boundaries for the masa scheme chosen in Settings.</p></div>';
  s+=prakriti()+quiz();
  s+='<div class="card acad"><h3>Where these stages sit</h3><p class="small" style="margin:0">Sanchaya, Prakopa and Prashamana are the seasonal stages of a Dosha. In the wider sequence of six stages (Kriyakala) they come first: Sanchaya, Prakopa, Prasara, Sthanasamshraya, Vyakti and Bheda. Acting at Sanchaya is the stage at which the Dosha is easiest to turn back.</p></div>';
  return s+V.foot();
};
})();
