/* AyurPanchanga v7 | practice details, standard print frame, text size, handout PDF.
   Added as a separate file; it hooks into the existing views and does not change their data. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, S=AC.S, A=AC.A, V=AC.V, H=V.h, esc=U.esc, $=A.$, val=A.val;
var PR=AC.PR={}, HX=AC.HX={};
var APP_LINE='AyurPanchanga | Live in Rhythm with Ayurveda', SITE='AyurPanchanga';
var F=[['clinic','Clinic or hospital name'],['doctor','Physician name'],['qual','Qualification'],['reg','Registration number'],['addr','Address'],['phone','Phone'],['email','Email']];

/* ---- practice details (all optional, kept on this device) ---- */
PR.get=function(){
  if(!S.practice||typeof S.practice!=='object'){
    S.practice={}; var c=S.clinic;
    if(c){ if(c.name) S.practice.clinic=c.name; if(c.doc) S.practice.doctor=c.doc; if(c.addr) S.practice.addr=c.addr; }
  }
  return S.practice;
};
PR.empty=function(){ var p=PR.get(); return !(p.logo||F.some(function(f){ return String(p[f[0]]||'').trim(); })); };
PR.lines=function(){
  var p=PR.get(), l1=[], l2=[];
  if(p.doctor) l1.push(esc(p.doctor)); if(p.qual) l1.push(esc(p.qual)); if(p.reg) l1.push('Reg. No. '+esc(p.reg));
  if(p.addr) l2.push(esc(p.addr)); if(p.phone) l2.push(esc(p.phone)); if(p.email) l2.push(esc(p.email));
  return { name:p.clinic?esc(p.clinic):'', l1:l1.join(', '), l2:l2.join(' | '), logo:p.logo||'' };
};
/* standard header block, used by every printout and the handout */
PR.headHtml=function(cls){
  var L=PR.lines(), has=!PR.empty();
  var s='<div class="pf-app">'+esc(APP_LINE)+'</div>';
  if(has) s+='<div class="pf-prac">'+(L.logo?'<img class="pf-logo" alt="" src="'+L.logo+'">':'')+'<div class="pf-txt">'+(L.name?'<div class="pf-name">'+L.name+'</div>':'')+(L.l1?'<div class="pf-l1">'+L.l1+'</div>':'')+(L.l2?'<div class="pf-l2">'+L.l2+'</div>':'')+'</div></div>';
  return '<div class="pf-head '+(cls||'')+(has?'':' pf-bare')+'">'+s+'</div>';
};
PR.title=function(){
  var v=S.view, nav=(A.NAV||[]).filter(function(n){ return n[0]===v; })[0], t=nav?nav[1]:'AyurPanchanga';
  if(v==='calendar'&&S.calMonth){ var y=+S.calMonth.slice(0,4), m=+S.calMonth.slice(5,7); if(U.MON&&U.MON[m-1]) t='Calendar, '+U.MON[m-1]+' '+y; }
  if(v==='mine') t='Mine: '+({notes:'Notes',tasks:'Tasks',reminders:'Reminders'}[S.mineTab||'notes']);
  return t;
};
PR.footHtml=function(){
  var c=AC.D&&AC.D.current&&AC.D.current(), place=c?esc(c.name+', '+c.state):'';
  return '<div class="pf-foot"><span>'+esc(PR.title())+(place?' | '+place:'')+'</span><span>'+SITE+'</span><span>Printed '+U.fmt(U.today())+'</span><div class="pf-credit">An AI Initiative by Prof. (Dr.) Prasanna Kulkarni</div></div>';
};
PR.fill=function(){ var h=$('pfh'), f=$('pff'); if(h) h.innerHTML=PR.headHtml(); if(f) f.innerHTML=PR.footHtml(); };
/* ask before printing when no practice details are saved */
PR.sessionOk=false;
PR.askPrint=function(){
  if(PR.empty()&&!PR.sessionOk){
    A.openModal('<h2 style="margin:0 0 6px">No practice details saved</h2><p class="small">Printouts carry a header with your clinic or hospital name, physician details and logo. None have been saved yet, so this printout will show only the AyurPanchanga line.</p><div class="row" style="margin-top:10px"><button class="btn" data-act="prSettings">Open Settings</button><button class="btn alt" data-act="prAnyway">Print anyway</button></div>');
    return;
  }
  PR.fill(); window.print();
};
window.addEventListener('beforeprint',PR.fill);
HX.prSettings=function(){ A.closeModal(); A.go('settings'); setTimeout(function(){ var c=$('prCard'); if(c&&c.scrollIntoView) c.scrollIntoView({block:'start'}); },60); };
HX.prAnyway=function(){ PR.sessionOk=true; A.closeModal(); setTimeout(function(){ PR.fill(); window.print(); },80); };

/* ---- settings: Practice details card + Text size card ---- */
var FS=[0.9,1,1.12,1.25,1.4];
PR.fsIdx=function(){ var i=FS.indexOf(S.fs); return i<0?1:i; };
PR.applyFs=function(){ document.documentElement.style.setProperty('--fs',String(FS[PR.fsIdx()])); };
function readFields(){
  var p=PR.get();
  F.forEach(function(f){ var e=$('pr_'+f[0]); if(e) p[f[0]]=e.value.trim(); });
  return p;
}
PR.card=function(){
  var p=PR.get();
  var fields=F.map(function(f){
    var big=(f[0]==='addr');
    return '<label class="small muted" style="display:block;margin-top:8px">'+f[1]+' (optional)</label>'+(big?'<textarea class="f-in" id="pr_'+f[0]+'" rows="2">'+esc(p[f[0]]||'')+'</textarea>':'<input class="f-in" id="pr_'+f[0]+'" value="'+esc(p[f[0]]||'')+'">');
  }).join('');
  fields='<div class="prgrid">'+fields+'</div>';
  var logo=p.logo?'<img alt="Clinic logo" src="'+p.logo+'" style="max-height:56px;max-width:200px;display:block;margin:8px 0;border:1px solid var(--line,#ddd);border-radius:6px;padding:4px;background:#fff">':'<p class="small muted">No logo added.</p>';
  return '<div class="card" id="prCard"><h3>Practice details</h3><p class="small muted">All fields are optional. They appear in the header of every printout and of the Patient Handout, under the AyurPanchanga line. Everything stays on this device.</p>'+fields+
    '<label class="small muted" style="display:block;margin-top:8px">Clinic logo (optional)</label>'+logo+
    '<div class="row" style="margin-top:6px"><label class="btn alt" style="cursor:pointer">'+(p.logo?'Change logo':'Add logo')+'<input type="file" id="pr_logo" accept="image/*" style="display:none"></label>'+(p.logo?'<button class="btn alt" data-act="practiceLogoDel">Remove logo</button>':'')+'</div>'+
    '<div class="row" style="margin-top:12px"><button class="btn" data-act="practiceSave">Save practice details</button><button class="btn alt" data-act="practiceClear">Clear all</button></div>'+
    '<h4 style="margin-top:14px">How the header will look</h4><div class="pf-preview">'+PR.headHtml()+'</div></div>';
};
PR.fsCard=function(){
  var i=PR.fsIdx();
  return '<div class="card"><h3>Text size</h3><div class="row"><button class="btn alt" data-act="fsDown" '+(i===0?'disabled':'')+' aria-label="Smaller text">A-</button><button class="btn alt" data-act="fsReset">Reset</button><button class="btn alt" data-act="fsUp" '+(i===FS.length-1?'disabled':'')+' aria-label="Larger text">A+</button><span class="small muted">Size '+(i+1)+' of '+FS.length+'</span></div><p class="small muted">Makes text larger or smaller across the app. Printouts are not affected.</p></div>';
};
var settings0=V.settings;
V.settings=function(){
  var h=settings0.apply(this,arguments), k='<div class="card"><h3>Opening screen</h3>', i=h.indexOf(k);
  return i<0?h+PR.card()+PR.fsCard():h.slice(0,i)+PR.card()+PR.fsCard()+h.slice(i);
};
HX.practiceSave=function(){ readFields(); AC.save(); A.toast('Practice details saved on this device'); A.keep(); };
HX.practiceClear=function(){ S.practice={}; AC.save(); A.toast('Practice details cleared'); A.keep(); };
HX.practiceLogoDel=function(){ readFields(); delete PR.get().logo; AC.save(); A.toast('Logo removed'); A.keep(); };
HX.fsUp=function(){ var i=PR.fsIdx(); if(i<FS.length-1){ S.fs=FS[i+1]; PR.applyFs(); AC.save(); A.keep(); } };
HX.fsDown=function(){ var i=PR.fsIdx(); if(i>0){ S.fs=FS[i-1]; PR.applyFs(); AC.save(); A.keep(); } };
HX.fsReset=function(){ S.fs=1; PR.applyFs(); AC.save(); A.keep(); };

/* logo upload: downscale on a canvas so storage stays small */
document.addEventListener('change',function(ev){
  var el=ev.target; if(!el||el.id!=='pr_logo'||!el.files||!el.files[0]) return;
  var file=el.files[0]; readFields();
  var rd=new FileReader();
  rd.onload=function(){
    var im=new Image();
    im.onload=function(){
      var mw=320, mh=120, r=Math.min(mw/im.width,mh/im.height,1), w=Math.max(1,Math.round(im.width*r)), h=Math.max(1,Math.round(im.height*r));
      var c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(im,0,0,w,h);
      PR.get().logo=c.toDataURL('image/png'); AC.save(); A.toast('Logo added'); A.keep();
    };
    im.onerror=function(){ A.toast('Could not read that image'); };
    im.src=rd.result;
  };
  rd.readAsDataURL(file);
});

/* ---- hook into render: text size, view flag for print CSS, header/footer content ---- */
var render0=A.render;
A.render=function(){
  PR.get(); PR.applyFs();
  var r=render0.apply(this,arguments);
  document.body.setAttribute('data-view',S.view||'');
  PR.fill();
  return r;
};
var keep0=A.keep;
A.keep=function(){ var r=keep0.apply(this,arguments); PR.fill(); return r; };
/* ---- mobile bottom bar: Today, Calendar, Clock, Mine, Menu ---- */
var CLKI='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
var BB=[['today','Today','\u25CF'],['calendar','Calendar','\u25A6'],['clock','Clock',CLKI],['mine','Mine','\u270E'],['menu','Menu','\u2630']];
PR.bar=function(){
  var b=$('bbar'); if(!b){ b=document.createElement('nav'); b.id='bbar'; b.className='noprint'; b.setAttribute('aria-label','Quick navigation'); document.body.appendChild(b); }
  var ck=document.body.classList.contains('clockon');
  b.innerHTML=BB.map(function(x){
    var on=(x[0]==='clock')?ck:(x[0]==='menu'?false:S.view===x[0]);
    return '<button type="button" data-act="bb_'+x[0]+'" class="'+(on?'on':'')+'" aria-label="'+x[1]+'"><span class="bi">'+x[2]+'</span><span class="bl">'+x[1]+'</span></button>';
  }).join('');
};
['today','calendar','mine'].forEach(function(v){ HX['bb_'+v]=function(){ if(v==='calendar'){ S.calMonth=null; S.selDate=null; } A.go(v); }; });
HX.bb_menu=function(){ A.setSide(true); };
HX.bb_clock=function(){
  var C=AC.CLK; if(!C) return;
  if(!document.body.classList.contains('clockon')){ C.set(true); C.size('large'); }
  else C.size(C.cur==='large'?'mini':'large');
  PR.bar();
};
var render1=A.render;
A.render=function(){ var r=render1.apply(this,arguments); PR.bar(); return r; };
document.addEventListener('change',function(ev){ if(ev.target&&ev.target.id==='clockTog') setTimeout(PR.bar,30); });
PR.bar();
/* ---- handout as a PDF file (libraries load only when this is used) ---- */
var _ld={};
PR.loadScript=function(src){
  if(_ld[src]) return _ld[src];
  _ld[src]=new Promise(function(ok,no){ var e=document.createElement('script'); if(window.__VEND&&window.__VEND[src]){ e.text=window.__VEND[src]; document.head.appendChild(e); ok(); return; } e.src=src; e.onload=ok; e.onerror=function(){ delete _ld[src]; no(new Error('load '+src)); }; document.head.appendChild(e); });
  return _ld[src];
};
PR.fileName=function(){
  var r=(AC.S.pRutu||'')||(document.querySelector('.sheet .sh-foot span')||{textContent:''}).textContent.split(' ')[0]||'Handout';
  return 'AyurPanchanga_Pathya_Apathya_'+String(r).replace(/[^A-Za-z]/g,'')+'_'+U.today()+'.pdf';
};
PR.makePdf=function(){
  var sheets=document.querySelectorAll('.sheetwrap .sheet');
  if(!sheets.length) return Promise.reject(new Error('no sheets'));
  return PR.loadScript('js/vendor/html2canvas.min.js').then(function(){ return PR.loadScript('js/vendor/jspdf.umd.min.js'); }).then(function(){
    var box=document.createElement('div');
    box.style.cssText='position:fixed;left:-12000px;top:0;width:210mm;background:#fff;z-index:-1';
    Array.prototype.forEach.call(sheets,function(sh){ var c=sh.cloneNode(true); c.style.zoom='1'; c.style.margin='0'; c.style.boxShadow='none'; c.style.border='0'; c.style.borderRadius='0'; box.appendChild(c); });
    document.body.appendChild(box);
    var JS=window.jspdf.jsPDF, pdf=new JS({unit:'mm',format:'a4',compress:true}), list=Array.prototype.slice.call(box.children);
    var chain=Promise.resolve();
    list.forEach(function(c,i){
      chain=chain.then(function(){ return window.html2canvas(c,{scale:2,backgroundColor:'#ffffff',useCORS:true,logging:false}); }).then(function(cv){
        if(i>0) pdf.addPage('a4','p');
        pdf.addImage(cv.toDataURL('image/jpeg',0.86),'JPEG',10,10,190,276,undefined,'FAST');
      });
    });
    return chain.then(function(){ document.body.removeChild(box); return pdf.output('blob'); },function(e){ if(box.parentNode) box.parentNode.removeChild(box); throw e; });
  });
};
PR.download=function(blob,name){
  var u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click();
  setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(u); },1500);
};
PR.busy=false;
HX.patientPdf=function(){
  if(PR.busy) return; PR.busy=true; A.toast('Preparing the PDF');
  PR.makePdf().then(function(b){ PR.download(b,PR.fileName()); A.toast('PDF saved to your downloads'); },function(){ A.toast('Could not make the PDF here. Use Print, then Save as PDF.'); }).then(function(){ PR.busy=false; });
};
PR.shareText=function(){
  var t=V.patientText();
  if(navigator.share){ navigator.share({title:'Seasonal Pathya and Apathya',text:t}).catch(function(){}); }
  else if(navigator.clipboard){ navigator.clipboard.writeText(t).then(function(){ A.toast('Sharing is not available here. Text copied instead.'); }); }
  else A.toast('Sharing is not available on this browser.');
};
PR.sharePdf=function(){
  var probe; try{ probe=new File([new Blob(['x'],{type:'application/pdf'})],'x.pdf',{type:'application/pdf'}); }catch(e){ probe=null; }
  if(!probe||!navigator.canShare||!navigator.canShare({files:[probe]})) return PR.shareText();
  if(PR.busy) return; PR.busy=true; A.toast('Preparing the PDF to share');
  PR.makePdf().then(function(b){
    var name=PR.fileName(), f=new File([b],name,{type:'application/pdf'}); PR._file=f;
    return navigator.share({files:[f],title:'Seasonal Pathya and Apathya'}).catch(function(e){
      if(e&&e.name==='NotAllowedError') A.openModal('<h2 style="margin:0 0 6px">PDF is ready</h2><p class="small">Tap Share to send the two-page handout.</p><div class="row" style="margin-top:10px"><button class="btn" data-act="ptShareNow">Share PDF</button><button class="btn alt" data-act="ptSaveNow">Save to device</button></div>');
    });
  }).then(function(){ PR.busy=false; },function(){ PR.busy=false; A.toast('Could not make the PDF. Sharing the text instead.'); PR.shareText(); });
};
HX.ptShareNow=function(){ if(PR._file&&navigator.share) navigator.share({files:[PR._file],title:'Seasonal Pathya and Apathya'}).catch(function(){}); A.closeModal(); };
HX.ptSaveNow=function(){ if(PR._file) PR.download(PR._file,PR._file.name); A.closeModal(); };
/* version line in About */
var about0=V.about;
V.about=function(){ var h=about0.apply(this,arguments); return h+'<p class="small muted" style="text-align:center;margin:6px 0 14px">An AI Initiative by Prof. (Dr.) Prasanna Kulkarni</p>'; };
PR.applyFs();
})();
