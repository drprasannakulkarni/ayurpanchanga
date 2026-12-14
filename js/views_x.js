/* AyurPanchanga | reusable tools: Compare Ritus, Patient data, Camp planner text. The patient handout page is in views_hd.js. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, RC=AC.RC, ST=AC.RUTU_TEXT.structured, V=AC.V, H=V.h;
var esc=H.esc, sa=H.sa, st=H.st, chip=H.chip, hdr=H.hdr;

V.compare=function(){
  var s='<div class="row" style="justify-content:space-between"><h2 style="margin:0">Six Ritus side by side</h2><button class="btn alt sm" data-act="closeModal">Close</button></div><div class="tbl-wrap" style="margin-top:8px"><table><thead><tr><th>Ritu</th><th>Dosha</th><th>Agni Bala</th><th>Ahara</th><th>Vihara</th><th>Apathya</th></tr></thead><tbody>';
  s+=RC.order.map(function(r){ var p=ST.pathya[r], a=ST.agni[r]; return '<tr><td>'+chip(r)+'</td><td>'+H.dosha(r)+'</td><td>'+sa(H.abOf(a.bala))+'</td><td>'+st(p.ahara)+'</td><td>'+st(p.vihara)+'</td><td>'+st(p.apathya)+'</td></tr>'; }).join('');
  return s+'</tbody></table></div>';
};
function curRutu(){ var t=U.today(); if(!E.inRange(t)) t=E.range.start; return S.pRutu||E.effectiveRutu(t).eff||E.rutuOn(t).rutu; }
function nextSandhi(){
  var t=U.today(); if(!E.inRange(t)) t=E.range.start;
  return E.sandhiWindows().filter(function(w){ return w.to>=t; })[0];
}
V.patientData=function(){
  var r=curRutu(), p=ST.pathya[r], a=ST.agni[r], t=U.today(); if(!E.inRange(t)) t=E.range.start;
  var sw=nextSandhi(), sn='';
  if(sw){ if(t>=sw.from&&t<=sw.to) sn='Seasons are changing between now and '+U.fmt(sw.to)+'. Change food and routine slowly, over about a week.'; else if(U.diff(t,sw.from)<=14) sn='A season change begins on '+U.fmt(sw.from)+'. Start easing your food and routine a few days earlier.'; }
  return {r:r,p:p,a:a,sn:sn};
};
/* camp planner: tasks and reminders counted back from a health day */
V.campPlan=function(date,name){
  var steps=[[-21,'Fix venue, speakers and screening team'],[-14,'Prepare handouts and registration sheet'],[-7,'Publicise the camp and confirm volunteers'],[-1,'Final check of materials and equipment'],[0,'Camp day: '+name],[3,'Review attendance and follow-up list']];
  return steps.map(function(x){ return {due:U.addDays(date,x[0]),title:name+': '+x[1]}; });
};
})();
