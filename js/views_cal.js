/* AyurPanchanga | Calendar page: month banner, Month/Year/Agenda views, icon cells, key (with show/hide), day card. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, ST=AC.RUTU_TEXT.structured, V=AC.V, H=V.h;
var esc=H.esc, sa=H.sa, chip=H.chip, hdr=H.hdr, place=H.place;
var FILTERS=[['pushya','Pushya'],['ekadashi','Ekadashi'],['purnima','Purnima'],['amavasya','Amavasya'],['health','Health days'],['holiday','Govt holidays'],['eclipse','Eclipse'],['sandhi','Sandhi'],['mine','Mine']];
/* what each marker means, shown in the key under the calendar (the key items are also the show/hide switches) */
var LEGEND={pushya:'Pushya nakshatra day. Once or twice a month. Guru Pushya in gold, Ravi Pushya in orange.',ekadashi:'Ekadashi, the 11th tithi of each fortnight.',purnima:'Purnima, the full moon day.',amavasya:'Amavasya, the new moon day.',holiday:'Central Government holiday: Republic Day, Independence Day, Gandhi Jayanti and the festival holidays notified by DoPT. State holidays are not included.',health:'Health day or observance.',eclipse:'Solar or lunar eclipse.',sandhi:'Ritu Sandhi window (arrows) and the Yamadamshtra caution window (triangle).',mine:'Your notes, tasks and reminders.'};
var KEYNAME={pushya:'Pushya',ekadashi:'Ekadashi',purnima:'Purnima',amavasya:'Amavasya',health:'Health days',holiday:'Govt holidays',eclipse:'Eclipse',sandhi:'Sandhi and Yama',mine:'Mine'};
/* one colour pair for every month, each tied to what the month looks like in the Indian seasons (Amanta masa and Ritu as computed for 2027) */
var MCOL=[
 ['#4B3F8C','#9E92D4','Indigo violet','cold clear nights of Hemanta'],
 ['#1F6F8F','#8FCDE3','Frost blue','the coldest weeks of Shishira, mist and frost'],
 ['#A2406F','#E79AC0','Holi rose','Phalguna, the festival of colours as the cold ends'],
 ['#3F8F2F','#A9DB7F','Fresh leaf green','new foliage of Vasanta'],
 ['#7F8F10','#D6E36F','Mango lime','raw mango and ripening fruit in late Vasanta'],
 ['#C8451F','#F4A06A','Ember orange','the peak heat of Grishma'],
 ['#8E4A2B','#D99A78','Parched clay','dry earth waiting for the rain'],
 ['#17707F','#79C6D0','Monsoon teal','the rains of Varsha'],
 ['#26805A','#86D1AB','Rain-fed emerald','paddy fields and forests at full green'],
 ['#4F6478','#B3C4D3','Moonlit silver','clear Sharad skies and Sharad Purnima moonlight'],
 ['#B2760B','#F1CB6E','Lamp amber','Karthika Deepam lamps and golden harvest light'],
 ['#2F4B7C','#8CA5D6','Winter night navy','long cool nights as Hemanta sets in']
];
V.monthColour=function(ym){ var c=MCOL[(+ym.slice(5,7))-1]; return {c1:c[0],c2:c[1],name:c[2],why:c[3]}; };
function mcStyle(ym){ var c=V.monthColour(ym); return '--rc1:'+c.c1+';--rc2:'+c.c2+';'; }
function longDate(iso){ return (+iso.slice(8,10))+' '+U.MON[+iso.slice(5,7)-1]; }
/* the Ritu and Masa of a whole month, not just of its first day: majority Ritu, and a note when the month crosses a boundary */
V.monthInfo=function(cur){
  var y=+cur.slice(0,4), m=+cur.slice(5,7), nd=new Date(y,m,0).getDate(), segR=[], segM=[], cnt={}, d, iso, r, dy, last;
  for(d=1;d<=nd;d++){
    iso=cur+'-'+U.pad(d); if(!E.inRange(iso)) continue;
    r=E.rutuOn(iso); dy=E.day(iso); if(!r||!dy) continue;
    cnt[r.rutu]=(cnt[r.rutu]||0)+1;
    last=segR[segR.length-1]; if(!last||last.k!==r.rutu) segR.push({k:r.rutu,from:iso,to:iso}); else last.to=iso;
    last=segM[segM.length-1]; if(!last||last.k!==dy.masa) segM.push({k:dy.masa,idx:dy.masaIdx,from:iso,to:iso}); else last.to=iso;
  }
  var main=segR.length?segR.slice().sort(function(a,b){ return cnt[b.k]-cnt[a.k]; })[0].k:E.rutuOn(E.range.start).rutu;
  return {main:main,segR:segR,segM:segM};
};
/* "World Leprosy Day" becomes "Leprosy", "Anti-Leprosy Day (India)" becomes "Anti-Leprosy": short enough for a date box, full name on tap */
function shortHD(n){
  var t=String(n).replace(/\s*\([^)]*\)\s*/g,' ').replace(/^(World|International|National|Global)\s+/i,'').replace(/\s+(Awareness\s+)?(Day|Week|Month)$/i,'').trim();
  return t||String(n);
}
function grp(e){
  if(/^(guru|ravi|pushya)$/.test(e.cls)) return 'pushya';
  if(/^(ekadashi|purnima|amavasya)$/.test(e.cls)) return e.cls;
  if(/^(health|obs)$/.test(e.cls)) return 'health';
  if(e.cls==='holiday') return 'holiday';
  if(e.cls==='eclipse') return 'eclipse';
  return 'other';
}
function on(k){ return !(S.calOff&&S.calOff[k]); }
function userCount(iso){
  var n=0; AC.DB.notes.forEach(function(x){ if(x.date===iso) n++; }); AC.DB.tasks.forEach(function(x){ if(x.due===iso&&!x.done) n++; }); AC.DB.reminders.forEach(function(x){ if(x.date===iso) n++; }); return n;
}
function evs(iso){ return E.eventsOn(iso).filter(function(e){ return e.type!=='rutu'&&e.type!=='sandhi'&&e.type!=='yama'&&(grp(e)==='other'||on(grp(e))); }); }
function gradStyle(r){ var g=H.GRAD[r]; return '--rc1:'+g[0]+';--rc2:'+g[1]+';'; }

/* "Vasanta Ritu, Shishira until 6 April": the Ritu or Masa that holds most of the month, then the part that belongs to its neighbour */
function segText(segs,main,render){
  if(segs.length<2) return render(segs[0]);
  var mi=0; segs.forEach(function(g,i){ if(g.k===main) mi=i; });
  var out=render(segs[mi]), notes=[];
  segs.forEach(function(g,i){ if(i<mi) notes.push(render(g)+' until '+longDate(g.to)); else if(i>mi) notes.push(render(g)+' from '+longDate(g.from)); });
  return out+' <span class="hnote">('+notes.join(', ')+')</span>';
}
V.hero=function(sel,cur){
  var y=+cur.slice(0,4), m=+cur.slice(5,7), mi=V.monthInfo(cur), mc=V.monthColour(cur);
  var ritu=segText(mi.segR,mi.main,function(g){ return sa(g.k); })+' '+sa('Ritu');
  var cnt={}; mi.segM.forEach(function(g){ cnt[g.k]=(cnt[g.k]||0)+(+g.to.slice(8,10)-+g.from.slice(8,10)+1); });
  var mmain=mi.segM.slice().sort(function(a,b){ return cnt[b.k]-cnt[a.k]; })[0].k;
  var masa=segText(mi.segM,mmain,function(g){ return AC.dn(AC.MASADEV[g.idx],g.k,true); });
  return '<div class="hero calhero" style="'+mcStyle(cur)+'" title="Month colour: '+esc(mc.name)+', '+esc(mc.why)+'">'+H.fx(mi.main)+H.rituImg(mi.main,'hero-img')+'<div><div class="sub2">'+place()+' | '+(S.scheme==='A'?'Amanta':'Purnimanta')+'</div><h1>'+U.MON[m-1]+' '+y+'</h1><div class="sub2">'+ritu+' | '+masa+'</div></div></div>';
};
V.calTools=function(cur){
  var view=S.calView||'month', y=+cur.slice(0,4), mo=+cur.slice(5,7), y0=+E.range.start.slice(0,4), y1=+E.range.end.slice(0,4), i;
  var s='<div class="calsel noprint"><label>Year <select id="calYearSel" class="f-in">';
  for(i=y0;i<=y1;i++) s+='<option value="'+i+'"'+(i===y?' selected':'')+'>'+i+'</option>';
  s+='</select></label><label>Month <select id="calMonthSel" class="f-in">';
  for(i=1;i<=12;i++){ var ym=y+'-'+U.pad(i), ok=(ym+'-28'>=E.range.start)&&(ym+'-01'<=E.range.end); s+='<option value="'+ym+'"'+(i===mo?' selected':'')+(ok?'':' disabled')+'>'+U.MON[i-1]+'</option>'; }
  var pv=mo===1?(y-1)+'-12':y+'-'+U.pad(mo-1), nx=mo===12?(y+1)+'-01':y+'-'+U.pad(mo+1);
  s+='</select></label><span class="calnav"><button class="btn alt sm" data-act="calNav" data-v="'+pv+'" aria-label="Previous month">&#8249;</button><button class="btn alt sm" data-act="calNav" data-v="'+U.today().slice(0,7)+'" aria-label="Go to the current month">Today</button><button class="btn alt sm" data-act="calNav" data-v="'+nx+'" aria-label="Next month">&#8250;</button></span><label class="gotod">Go to date <input type="date" id="calGoDate" class="f-in" min="'+E.range.start+'" max="'+E.range.end+'" value="'+(S.selDate||'')+'" aria-label="Go to a date"></label>';
  s+='</div><div class="toolrow noprint"><div class="tabs">'+[['month','Month'],['year','Year'],['agenda','Agenda']].map(function(x){ return '<button data-act="calView" data-v="'+x[0]+'" class="'+(view===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div>';
  s+='<div class="tico">'+H.icoBtn('image','shareDayImg','Share the selected day as an image')+H.icoBtn('chat','shareMonthMsg','Share this month as a message for patients')+H.icoBtn('print','print','Print')+'</div></div>';
  return s;
};
var CHIPKEY={guru:'pushya',ravi:'pushya',pushya:'pushya',ekadashi:'ekadashi',purnima:'purnima',amavasya:'amavasya',health:'health',obs:'obs',holiday:'holiday',eclipse:'eclipse'};
V.monthGrid=function(cur,sel){
  var y=+cur.slice(0,4), m=+cur.slice(5,7), startDow=new Date(y,m-1,1).getDay(), days=new Date(y,m,0).getDate(), mc=V.monthColour(cur);
  var s='<div class="cal2" style="margin-top:10px;background:linear-gradient(180deg,'+mc.c1+'24,'+mc.c2+'14)">'+U.DOW.map(function(d){ return '<div class="dow">'+d+'</div>'; }).join('');
  for(var i=0;i<startDow;i++) s+='<div class="c2 empty"></div>';
  for(var dd=1;dd<=days;dd++){
    var iso=cur+'-'+U.pad(dd), inr=E.inRange(iso), dy=inr?E.day(iso):null, rr=inr?E.rutuOn(iso):null;
    var list=inr?evs(iso):[], sn=inr&&on('sandhi')&&E.sandhiOn(iso), ya=inr&&on('sandhi')&&E.yamaOn(iso), un=on('mine')?userCount(iso):0;
    var keys=[], big=false, labs=[], seen={};
    list.forEach(function(e){ var k=CHIPKEY[e.cls]||'obs'; if(k==='pushya') big=true;
      if(e.cls==='health'||e.cls==='obs'||e.cls==='holiday'){
        labs.push({cls:e.cls,tip:e.label,t:e.short||shortHD(e.label),hol:e.cls==='holiday'});
        if(!seen[k]){ seen[k]=1; keys.push({ic:k,cls:e.cls,tip:e.label}); } else keys.forEach(function(x){ if(x.ic===k) x.tip+=', '+e.label; });
      } else keys.push({ic:k,cls:e.cls,tip:e.label,first:k==='pushya'}); });
    labs.sort(function(a,b){ return (b.hol?1:0)-(a.hol?1:0); });
    keys.sort(function(a,b){ return (b.first?1:0)-(a.first?1:0); });
    if(sn) keys.push({ic:'sandhi',cls:'sandhi',tip:'Ritu Sandhi'});
    if(ya) keys.push({ic:'yama',cls:'yama',tip:'Yamadamshtra caution window'});
    if(un) keys.push({ic:'mine',cls:'user',tip:un+' of your notes, tasks or reminders',n:un});
    /* words go at the bottom of the box, plain coloured text with no background; the icons stay at the top */
    var hl=labs.length?'<div class="hlwrap">'+labs.slice(0,2).map(function(l){ return '<div class="hl k-'+l.cls+'" title="'+esc(l.tip)+'"><span>'+esc(l.t)+'</span></div>'; }).join('')+(labs.length>2?'<div class="hl more" title="'+esc(labs.slice(2).map(function(l){ return l.tip; }).join(', '))+'">+'+(labs.length-2)+' more</div>':'')+'</div>':'';
    var icons=keys.slice(0,3).map(function(k){ return '<i class="k-'+k.cls+(k.first?' pk':'')+'" title="'+esc(k.tip)+'">'+AC.ICO(k.ic)+(k.n?'<u>'+k.n+'</u>':'')+'</i>'; }).join('')+(keys.length>3?'<i class="more" title="'+(keys.length-3)+' more">+'+(keys.length-3)+'</i>':'');
    var rn=(dy&&on('num'))?AC.tithiRoman(dy.tithi):'', kr=dy&&AC.tithiKrishna(dy.tithi);
    var pk=dy?(AC.tithiKrishna(dy.tithi)||dy.tithi===30?'kri ':'shu '):'';
    s+='<div class="c2 '+pk+(big?'hasp ':'')+(iso===U.today()?'today ':'')+(iso===sel?'sel ':'')+(new Date(y,m-1,dd).getDay()===0?'sun':'')+'" data-act="selDay" data-v="'+iso+'" style="--rc:'+(rr?RC.colour[rr.rutu]:'#999')+'">'+
       (dy?'<span class="wm" aria-hidden="true">'+H.moon(dy.tithi)+'</span>':'')+'<div class="d"><b>'+dd+'</b>'+(rn?'<span class="rn'+(kr?' kr':'')+'" title="'+esc((kr?'Krishna ':'Shukla ')+dy.tithiName)+'">'+rn+'</span>':'')+'</div>'+
       (icons?'<div class="dotsrow">'+icons+'</div>':'')+hl+'</div>';
  }
  return s+'</div>';
};
/* the key under the calendar. Each item is also the switch that shows or hides that marker, so nothing is repeated above the grid. */
V.calKey=function(){
  var it=FILTERS.map(function(f){
    var k=f[0], o=on(k), ic='<i class="k-'+k+'">'+AC.ICO(k)+'</i>'+(k==='sandhi'?'<i class="k-yama">'+AC.ICO('yama')+'</i>':'');
    return '<button type="button" class="kitem'+(o?' on':'')+'" data-act="calFilter" data-v="'+k+'" aria-pressed="'+(o?'true':'false')+'" title="'+(o?'Tap to hide':'Tap to show')+'"><span class="ki">'+ic+'</span><span class="kn"><b>'+KEYNAME[k]+'</b><small>'+LEGEND[k]+'</small></span></button>';
  });
  var no=on('num');
  it.push('<button type="button" class="kitem'+(no?' on':'')+'" data-act="calFilter" data-v="num" aria-pressed="'+(no?'true':'false')+'" title="'+(no?'Tap to hide':'Tap to show')+'"><span class="ki"><i class="rn">VII</i><i class="rn kr">VII</i></span><span class="kn"><b>Tithi numbers</b><small>Roman numeral beside the date: plain for Shukla, italic for Krishna. Cream boxes are the bright half, grey-blue boxes the dark half, with a faint moon phase in the corner.</small></span></button>');
  return '<div class="callegend" aria-label="Key to calendar icons"><div class="kh"><b>Key</b><span class="small muted">Tap an item to show or hide it. The same switches are in <button type="button" class="linkbtn" data-act="goSettings">Settings</button>.</span></div><div class="kgrid">'+it.join('')+'</div></div>';
};
V.calLegend=V.calKey;
V.yearGrid=function(y){
  var s='<div class="yeargrid" style="margin-top:10px">';
  for(var m=1;m<=12;m++){
    var ym=y+'-'+U.pad(m), sd=new Date(y,m-1,1).getDay(), nd=new Date(y,m,0).getDate();
    s+='<div class="ym" style="border-top:4px solid '+V.monthColour(ym).c1+'"><h4><a href="#" data-act="calGo" data-v="'+ym+'" style="text-decoration:none"><b>'+U.MON[m-1]+'</b></a><span class="small muted">'+(E.inRange(ym+'-15')?H.EM[E.rutuOn(ym+'-15').rutu]:'')+'</span></h4><div class="ymg">'+['S','M','T','W','T','F','S'].map(function(d){ return '<i>'+d+'</i>'; }).join('');
    for(var i=0;i<sd;i++) s+='<i></i>';
    for(var d=1;d<=nd;d++){
      var iso=ym+'-'+U.pad(d), cl='', st='';
      if(E.inRange(iso)){ var es=E.eventsOn(iso); if(es.some(function(e){ return e.type==='pushya'; })&&on('pushya')) cl+=' p'; if(es.some(function(e){ return e.type==='health'; })&&on('health')) cl+=' h'; st=' style="background:'+RC.colour[E.rutuOn(iso).rutu]+'22"'; }
      if(iso===U.today()) cl+=' tdy';
      s+='<b class="'+cl.trim()+'"'+st+' data-act="calDay" data-v="'+iso+'">'+d+'</b>';
    }
    s+='</div></div>';
  }
  return s+'</div><div class="small muted" style="margin-top:8px">In this view a yellow ring marks Pushya and a teal dot marks a health day. Tap a date to open it, or a month name to open the month.</div>'+V.calKey();
};
V.agenda=function(cur){
  var y=+cur.slice(0,4), m=+cur.slice(5,7), nd=new Date(y,m,0).getDate(), out='';
  for(var d=1;d<=nd;d++){
    var iso=cur+'-'+U.pad(d); if(!E.inRange(iso)) continue;
    var list=evs(iso), sn=on('sandhi')&&E.sandhiOn(iso);
    if(!list.length&&!(sn&&sn.day===1)) continue;
    var rows=''; if(sn&&sn.day===1) rows+='<div class="evrow"><div style="min-width:64px"><b>'+U.fmtShort(iso)+'</b><div class="small muted">'+U.DOW[U.dow(iso)]+'</div></div><div class="ei">'+AC.ICO('sandhi')+'</div><div style="flex:1"><b>Ritu Sandhi begins</b><div class="small muted">'+esc(sn.out)+' to '+esc(sn.inn)+', 14 days</div></div></div>';
    rows+=list.map(function(e){ var x={}; for(var k in e) x[k]=e[k]; x.date=iso; return V.evRow(x,true); }).join('');
    out+='<div class="card" style="padding:4px 14px;margin:8px 0">'+rows+'</div>';
  }
  return (out||'<div class="card">Nothing to show for this month with the current filters.</div>')+V.calKey();
};
V.calendar=function(){
  var t=U.today(); if(!E.inRange(t)) t=E.range.start;
  var cur=S.calMonth||(U.today()<'2027-01-01'?'2027-01':t.slice(0,7)), view=S.calView||'month';
  var sel=S.selDate&&S.selDate.slice(0,7)===cur? S.selDate : (t.slice(0,7)===cur? t : cur+'-01');
  var s=V.hero(sel,cur)+V.calTools(cur);
  if(view==='year') s+=V.yearGrid(+cur.slice(0,4));
  else if(view==='agenda') s+=V.agenda(cur);
  else s+=V.monthGrid(cur,sel)+V.calKey()+'<div id="dayPanel">'+V.dayPanel(sel)+'</div>';
  return s+V.foot();
};
V.dayPanel=function(iso){
  if(!E.inRange(iso)) return '<div class="card">Outside the computed range ('+U.fmt(E.range.start)+' to '+U.fmt(E.range.end)+').</div>';
  var d=E.day(iso), r=E.rutuOn(iso), all=E.eventsOn(iso).filter(function(e){ return e.type!=='rutu'||true; }), sn=E.sandhiOn(iso), ya=E.yamaOn(iso);
  var s='<div class="daycard" style="'+mcStyle(iso.slice(0,7))+'"><div class="dh"><h3>'+H.moon(d.tithi)+' '+U.DOWL[U.dow(iso)]+', '+U.fmt(iso)+'</h3><div style="opacity:.92;font-size:.9rem">'+sa(r.rutu)+' '+sa('Ritu')+' | '+AC.dn(AC.MASADEV[d.masaIdx],d.masa,true)+' | '+esc(d.paksha+' '+d.tithiName)+' | '+AC.dn(AC.NAKDEV[d.nakIdx],d.nak,true)+'</div></div><div class="db">';
  if(sn) s+='<span class="pill s">Ritu Sandhi, day '+sn.day+' of 14 ('+esc(sn.out)+' to '+esc(sn.inn)+')</span> ';
  if(ya) s+='<span class="pill r">Yamadamshtra window</span> ';
  if(all.length) s+='<div style="margin-top:6px">'+all.map(function(e){ return V.evRow(e,false); }).join('')+'</div>';
  s+='<div class="small muted" style="margin-top:6px">'+H.abLabel()+': '+sa(H.agniBala(r.rutu))+' | '+H.dosha(r.rutu)+' | Sunrise '+d.sunrise+', sunset '+d.sunset+'</div>';
  var mine=[];
  AC.DB.notes.filter(function(x){return x.date===iso;}).forEach(function(x){ mine.push('<div class="evrow"><div class="ei">'+AC.ICO('mine')+'</div><div style="flex:1"><b>'+esc(x.title||'Untitled')+'</b><div class="small">'+esc(x.body||'').replace(/\n/g,'<br>')+'</div></div></div>'); });
  AC.DB.tasks.filter(function(x){return x.due===iso;}).forEach(function(x){ mine.push('<div class="evrow"><div class="ei">'+(x.done?'✅':'☑️')+'</div><div style="flex:1"><b>'+esc(x.title)+'</b></div></div>'); });
  AC.DB.reminders.filter(function(x){return x.date===iso;}).forEach(function(x){ mine.push('<div class="evrow"><div class="ei">⏰</div><div style="flex:1"><b>'+esc(x.title)+'</b><div class="small muted">'+esc(x.time||'')+'</div></div></div>'); });
  if(mine.length) s+='<h4 style="margin-top:10px">Mine</h4>'+mine.join('');
  s+='<div class="row noprint" style="margin-top:10px"><button class="btn alt sm" data-act="quick" data-v="note|'+iso+'">+ Note</button><button class="btn alt sm" data-act="quick" data-v="task|'+iso+'">+ Task</button><button class="btn alt sm" data-act="quick" data-v="reminder|'+iso+'">+ Reminder</button></div></div></div>';
  return s;
};
})();
