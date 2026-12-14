/* AyurPanchanga | Patient handout: two printable A4 pages of Pathya and Apathya for one Ritu, with the physician's heading,
   the dates the advice applies, local food examples and the app credit in the footer. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, ST=AC.RUTU_TEXT.structured, V=AC.V, H=V.h, HD=AC.HAND;
var esc=H.esc, sa=H.sa, st=H.st, hdr=H.hdr;
var SITE='AyurPanchanga | An AI Initiative by Prof. (Dr.) Prasanna Kulkarni';
/* the stretch of the calendar the advice covers: the running season, else the next one */
V.ritSpan=function(r){
  var t=U.today(), segs=E.bounds().filter(function(b){ return b.rutu===r; }), i, seg=null;
  for(i=0;i<segs.length;i++){ if(t>=segs[i].start&&t<=segs[i].end){ seg=segs[i]; break; } }
  if(!seg) for(i=0;i<segs.length;i++){ if(segs[i].start>t){ seg=segs[i]; break; } }
  if(!seg) seg=segs[segs.length-1]; if(!seg) return null;
  return {start:seg.start,end:seg.end,clipStart:seg.start===E.range.start,clipEnd:seg.end===E.range.end};
};
function validText(sp){
  if(!sp) return '';
  if(sp.clipStart) return 'Applies until '+U.fmt(sp.end);
  if(sp.clipEnd) return 'Applies from '+U.fmt(sp.start)+' onwards';
  return 'Applies from <b>'+U.fmt(sp.start)+'</b> to <b>'+U.fmt(sp.end)+'</b>';
}
function validPlain(sp){ return validText(sp).replace(/<[^>]*>/g,''); }
function nextChange(r,sp){
  if(!sp) return '';
  var w=E.sandhiWindows().filter(function(x){ return x.out===r&&x.mid>sp.end; })[0]||E.sandhiWindows().filter(function(x){ return x.out===r; })[0];
  if(!w) return 'This is the last season in the calendar range. Plan the change to the next season gradually.';
  return 'The season changes to <b>'+sa(w.inn)+'</b> around '+U.fmt(w.mid)+'. From '+U.fmt(w.from)+' to '+U.fmt(w.to)+', drop the old routine and take up the new one gradually, a little each day, not in a single step.';
}
function list(a){ return '<ul>'+a.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'; }
function head(c,compact){ return AC.PR.headHtml('sh-ph'+(compact?' sm':'')); }
function foot(r,sp,n){
  return '<div class="sh-foot"><span>'+esc(r)+' Ritu: '+validPlain(sp)+'</span><span class="sh-site">'+SITE+'</span><span>Printed '+U.fmt(U.today())+' | Page '+n+' of 2</span></div>';
}
function localBlock(r){
  var d=H.localData(r,6,4); if(!d) return '';
  var row=function(x){ return '<tr><th>'+H.glabel(x.g)+'</th><td>'+x.items.map(esc).join(', ')+'</td></tr>'; };
  return '<h4>Local food examples for '+esc(d.zone.name)+'</h4><p class="sh-note">Chosen to match the quality each food carries (guna) and the food habits of your region.</p>'+
    (d.fav.length?'<table class="sh-tab ok"><caption>To favour</caption><tbody>'+d.fav.map(row).join('')+'</tbody></table>':'')+
    (d.lim.length?'<table class="sh-tab no"><caption>To limit</caption><tbody>'+d.lim.map(row).join('')+'</tbody></table>':'');
}
/* Disease Prevalence for the months this Ritu covers: conditions that run Raised or Peak (from AC.PREV) */
var SHORT={dengue:'Dengue',malaria:'Malaria',chik:'Chikungunya',scrub:'Scrub typhus',je:'Japanese encephalitis',lepto:'Leptospirosis',wf:'Water-borne infections (diarrhoea, typhoid, hepatitis A and E)',flu:'Seasonal influenza',vpd:'Chickenpox, measles',resp:'Asthma, chest infection',pollen:'Allergic rhinitis',heat:'Heatstroke',cv:'Blood pressure, heart events',skin:'Fungal skin infection'};
V.prevForRitu=function(sp){
  var P=AC.PREV; if(!P||!sp) return null;
  var a=+sp.start.slice(5,7), b=+sp.end.slice(5,7), y1=+sp.start.slice(0,4), y2=+sp.end.slice(0,4), ms=[], i, m, y;
  m=a; y=y1; for(i=0;i<14;i++){ ms.push(m-1); if(y===y2&&m===b) break; m++; if(m>12){ m=1; y++; } }
  var peak=[], raised=[];
  P.conds.forEach(function(c){
    var mx=0; ms.forEach(function(k){ if(c.m[k]>mx) mx=c.m[k]; });
    if(mx===3) peak.push(SHORT[c.id]||c.n); else if(mx===2) raised.push(SHORT[c.id]||c.n);
  });
  return {peak:peak,raised:raised};
};
function prevBlock(sp){
  var d=V.prevForRitu(sp); if(!d||(!d.peak.length&&!d.raised.length)) return '';
  return '<h4>Illnesses that are commoner in this season</h4>'+
    '<table class="sh-tab sm"><tbody>'+(d.peak.length?'<tr><th>Peak</th><td>'+d.peak.map(esc).join(', ')+'</td></tr>':'')+(d.raised.length?'<tr><th>Raised</th><td>'+d.raised.map(esc).join(', ')+'</td></tr>':'')+'</tbody></table>'+
    '<p class="sh-note">Seasonal pattern from Indian public health reports, not local case counts. Seek early care for fever or breathlessness.</p>';
}
/* Physician notes: typed in the app, printed only when something is written */
V.ptNotesHtml=function(){
  var t=String(S.ptNotes||'').trim(); if(!t) return '';
  return '<h4>Notes from your physician</h4><div class="sh-notes">'+esc(t)+'</div>';
};
V.patientData2=function(){
  var d=V.patientData(), r=d.r; d.sp=V.ritSpan(r); d.h=HD[r]; d.months=(RC.masa[r]||[]).join(' and '); return d;
};
V.patient=function(){
  var d=V.patientData2(), r=d.r, c=S.clinic||{}, sp=d.sp, h=d.h, pn=S.ptName||'';
  var s='<div class="noprint">'+hdr('Patient Handout','Two A4 pages of seasonal Pathya and Apathya, ready to print and hand over',
    ''+H.icoBtn('print','print','Print (2 pages)')+H.icoBtn('share','patientShare','Share')+H.icoBtn('pdf','patientPdf','Save as PDF')+'<button class="btn alt sm" data-act="patientCopy">Copy as text</button>')+'</div>';
  s+='<div class="hdbar noprint"><button class="btn" data-act="print">\uD83D\uDDA8 Print or save as PDF</button><button class="btn alt" data-act="patientShare">\u2197 Share</button><button class="btn alt" data-act="patientPdf">\u2B07 PDF</button><button class="btn alt" data-act="patientCopy">Copy text</button></div>';
  s+='<div class="small muted noprint hdhint">On a phone, choose Print, then Save as PDF in the print screen to keep or send the two pages.</div>';
  s+=H.tabs(RC.order.map(function(x){ return [x,x]; }),r,'pRutu');
  s+='<div class="toolrow noprint"><input class="f-in" id="pt_name" placeholder="Patient name (optional, not saved)" value="'+esc(pn)+'" style="max-width:240px" data-act="ptName"><button class="btn alt sm" data-act="prSettings">'+(AC.PR.empty()?'Add practice details':'Edit practice details')+'</button></div>';
  s+='<div class="ptnbox noprint"><div class="small"><b>Notes from your physician</b> <span class="muted">(shown on the handout only if you write something here; not saved)</span></div><textarea class="f-in" id="pt_notes" maxlength="360" placeholder="Advice for this patient, for example medicines to continue, tests to repeat, date of review">'+esc(S.ptNotes||'')+'</textarea><div class="small muted" id="ptnCount">'+String(S.ptNotes||'').length+' of 360 characters</div></div>';
  s+='<div class="small muted noprint" style="margin:4px 0 8px">The header comes from Practice details in Settings and is stored on this device only. Dates follow the '+(S.scheme==='A'?'Amanta':'Purnimanta')+' calendar set in Settings. The browser print dialog should be set to A4, margins Default, and background graphics on.</div>';
  s+='<div class="sheetwrap">';
  /* page 1 */
  s+='<div class="sheet" id="sheet1">'+head(c)+
    '<div class="sh-top"><div class="sh-topl"><div class="sh-title"><span class="em">'+H.EM[r]+'</span> <b>'+sa(r)+' '+sa('Ritu')+'</b>: Pathya and Apathya<div class="sh-sub">Seasonal food and routine guide for '+esc(d.months)+' months</div></div>'+
    '<div class="sh-meta"><div><b>Name:</b> <span id="ptn">'+(pn?esc(pn):'<span class="ln"></span>')+'</span></div><div><b>Date:</b> '+U.fmt(U.today())+'</div></div>'+
    '<div class="sh-valid">'+validText(sp)+'</div></div><img class="sh-img" src="img/ritu_'+r.toLowerCase()+'.webp" alt="'+esc(r)+' Ritu" onerror="this.style.display=\'none\'"></div>'+
    '<p class="sh-lead">'+esc(h.lead)+'</p>'+
    '<div class="sh-two"><div><h4>Why this season matters</h4><p>In this season '+H.dosha(r)+' Agni Bala is '+sa(H.abOf(d.a.bala)).toLowerCase()+', so eat and rest to suit it.</p></div>'+
    '<div><h4>In short</h4><p><b>Favour:</b> '+st(d.p.ahara)+'.<br><b>Avoid:</b> '+st(d.p.apathya)+'</p></div></div>'+
    '<h4 class="ok">Foods and drinks to favour (Pathya)</h4>'+list(h.eat)+
    '<h4 class="no">Foods and habits to limit or avoid (Apathya)</h4>'+list(h.limit)+prevBlock(sp)+
    foot(r,sp,1)+'</div>';
  /* page 2 */
  s+='<div class="sheet" id="sheet2">'+head(c,true)+
    localBlock(r)+
    '<h4 class="ok">Daily routine (Vihara)</h4>'+list(h.routine)+
    '<h4>Change of season</h4><p>'+nextChange(r,sp)+'</p>'+
    '<div id="ptnb">'+V.ptNotesHtml()+'</div>'+
    '<p class="sh-basis">'+esc(HD.basis)+'</p>'+
    foot(r,sp,2)+'</div>';
  return s+'</div><div class="noprint">'+V.foot()+'</div>';
};
V.patientText=function(){
  var d=V.patientData2(), c=S.clinic||{}, h=d.h, r=d.r, strip=function(x){ return x.replace(/<[^>]*>/g,''); };
  var pr=AC.PR.get(), l=[]; var hl=[pr.clinic,pr.doctor,pr.qual,pr.reg?'Reg. No. '+pr.reg:'',pr.addr,pr.phone,pr.email].filter(Boolean); if(hl.length) l.push(hl.join(' | '));
  l.push(r+' Ritu: Pathya and Apathya ('+d.months+'). '+validPlain(d.sp)+'.');
  l.push(h.lead); l.push('Favour: '+h.eat.join(' ')); l.push('Limit or avoid: '+h.limit.join(' ')); l.push('Routine: '+h.routine.join(' '));
  var lt=H.localText(r); if(lt) l.push(lt);
  if(String(S.ptNotes||'').trim()) l.push('Notes from your physician: '+String(S.ptNotes).trim());
  var pv=V.prevForRitu(d.sp); if(pv&&(pv.peak.length||pv.raised.length)) l.push('Commoner in this season. Peak: '+pv.peak.join(', ')+(pv.raised.length?'. Raised: '+pv.raised.join(', '):'')+'.');
  l.push(strip(nextChange(r,d.sp))); l.push(SITE);
  return l.join('\n');
};
})();
