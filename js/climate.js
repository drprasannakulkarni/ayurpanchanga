/* AyurPanchanga | weather check (Open-Meteo, no API key). Estimates the "felt" Ritu from local conditions
   and compares it with the calendar Ritu. Indicative only; confirm with Ritu Lakshana. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, CL=AC.CL={};
var FC='https://api.open-meteo.com/v1/forecast', AR='https://archive-api.open-meteo.com/v1/archive';

function mean(a){ var n=0,s=0; a.forEach(function(x){ if(x!=null&&!isNaN(x)){s+=x;n++;} }); return n? s/n : null; }
function sum(a){ var s=0; a.forEach(function(x){ if(x!=null&&!isNaN(x)) s+=x; }); return s; }
function tr(x,a,b,c,d){ if(x<=a||x>=d) return 0; if(x>=b&&x<=c) return 1; return x<b? (x-a)/(b-a) : (d-x)/(d-c); }

CL.fetchJSON = function(url){
  return fetch(url).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); });
};
CL.fetchAll = function(lat,lon){
  var f = FC+'?latitude='+lat+'&longitude='+lon+
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,cloud_cover,wind_speed_10m,weather_code'+
    '&hourly=relative_humidity_2m&daily=temperature_2m_mean,temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code,precipitation_probability_max,uv_index_max'+
    '&past_days=28&forecast_days=8&timezone=auto';
  var end = U.addDays(U.today(),-6), start = U.addDays(U.today(),-370);
  var a = AR+'?latitude='+lat+'&longitude='+lon+'&start_date='+start+'&end_date='+end+'&daily=temperature_2m_mean,precipitation_sum&timezone=auto';
  return Promise.all([ CL.fetchJSON(f), CL.fetchJSON(a).catch(function(){ return null; }) ]).then(function(r){ return { fc:r[0], ar:r[1] }; });
};

/* turn raw API payloads into features */
CL.features = function(raw, zoneProfile){
  var fc=raw.fc, d=fc.daily, n=d.time.length, ti=28; /* index of today (past_days=28) */
  var t=d.temperature_2m_mean, r=d.precipitation_sum;
  var last7=t.slice(ti-6,ti+1), prev=t.slice(0,ti-6);
  var f={ nowT:fc.current.temperature_2m, feels:fc.current.apparent_temperature, rhNow:fc.current.relative_humidity_2m,
    rainNow:fc.current.precipitation, cloud:fc.current.cloud_cover, wind:fc.current.wind_speed_10m,
    t7:mean(last7), tPrev:mean(prev), rain7:sum(r.slice(ti-6,ti+1)), rainPrev:sum(r.slice(0,ti-6)),
    rd7: r.slice(ti-6,ti+1).filter(function(x){return x>=1;}).length,
    tmax7:mean(d.temperature_2m_max.slice(ti-6,ti+1)), tmin7:mean(d.temperature_2m_min.slice(ti-6,ti+1)),
    fcRain3: sum(r.slice(ti+1,ti+4)), tz: fc.timezone };
  f.trend = f.t7-f.tPrev;
  var h=fc.hourly.relative_humidity_2m, hl=h.length; /* last 7 days of hourly up to the end of today */
  var hStart=Math.max(0,(ti-6)*24), hEnd=Math.min(hl,(ti+1)*24); f.rh7=mean(h.slice(hStart,hEnd));
  /* local climate context from the previous year */
  f.ctx='none'; f.tPct=null; f.wetRatio=null; f.wetRatioPrev=null;
  if(raw.ar && raw.ar.daily && raw.ar.daily.temperature_2m_mean && raw.ar.daily.temperature_2m_mean.length>250){
    var at=raw.ar.daily.temperature_2m_mean.map(function(x){return x==null?null:x;}), ap=raw.ar.daily.precipitation_sum;
    var roll=[]; for(var i=6;i<at.length;i++){ var m=mean(at.slice(i-6,i+1)); if(m!=null) roll.push(m); }
    if(roll.length>200){
      var below=roll.filter(function(x){return x<f.t7;}).length; f.tPct = below/roll.length; f.ctx='archive';
      var yr=sum(ap)*365/ap.length; var wk=yr/52;
      f.wetRatio=f.rain7/(wk+1); f.wetRatioPrev=f.rainPrev/(wk*3+1); f.annualRain=Math.round(yr);
    }
  }
  if(f.tPct==null){ /* fall back to the zone sheet's temperature spread */
    var means=[]; if(zoneProfile){ for(var k in zoneProfile) means.push((zoneProfile[k].tmin+zoneProfile[k].tmax)/2); }
    if(means.length){ var lo=Math.min.apply(null,means), hi=Math.max.apply(null,means); f.tPct=U.clamp((f.t7-lo)/(hi-lo||1),0,1); f.ctx='sheet'; }
    else { f.tPct=U.clamp((f.t7-10)/25,0,1); f.ctx='absolute'; }
    f.wetRatio=f.rain7/30; f.wetRatioPrev=f.rainPrev/90;
  }
  return f;
};

/* fuzzy scores 0..1 for each Ritu */
CL.score = function(f){
  var rainIdx = U.clamp(f.wetRatio/2, 0, 1); if(f.rain7<5) rainIdx*=0.3;
  var wetBefore = U.clamp(f.wetRatioPrev/1.5, 0, 1);
  var humH = U.clamp((f.rh7-60)/25, 0, 1), cloud = U.clamp((f.cloud||0)/100, 0, 1);
  var p=f.tPct, rising = U.clamp((f.trend+1)/3, 0, 1), falling = f.trend<=0.5 ? 1 : 0.7;
  var s={};
  s.Varsha  = 0.55*rainIdx + 0.30*humH + 0.15*cloud;
  s.Grishma = U.clamp((p-0.6)/0.3,0,1) * (1-0.7*rainIdx);
  s.Vasanta = tr(p,0.35,0.5,0.75,0.9) * (0.5+0.5*rising) * (1-0.8*rainIdx) * (1-0.5*wetBefore);
  s.Sharad  = tr(p,0.3,0.45,0.8,0.95) * (0.25+0.75*wetBefore) * (1-rainIdx) * falling;
  s.Hemanta = tr(p,0.05,0.15,0.35,0.5) * (1-rainIdx) * falling;
  s.Shishira= tr(p,-0.01,0,0.12,0.25) * (1-rainIdx);
  return s;
};
CL.felt = function(s){
  var arr=Object.keys(s).map(function(k){return [k,s[k]];}).sort(function(a,b){return b[1]-a[1];});
  var top=arr[0], second=arr[1];
  return { rutu: top[1]>=0.2 ? top[0] : null, top:top, second:second, margin: top[1]>0? (top[1]-second[1])/top[1] : 0, ranked:arr };
};
/* relationship between the felt and the calendar Ritu */
CL.relation = function(cal, felt){
  if(!felt) return 'unclear';
  if(felt===cal) return 'agree';
  if(AC.RC.neighbours[cal].indexOf(felt)>=0) return 'adjacent';
  return 'opposed';
};
CL.statement = function(cal, felt, rel){
  if(rel==='unclear') return 'Current conditions do not point clearly to one Ritu. As per the calendar it is '+cal+'.';
  if(rel==='agree') return 'Based on current climatic conditions it feels like '+felt+', and as per the calendar it is also '+cal+'.';
  return 'Based on current climatic conditions it feels like '+felt+', but as per the calendar it is '+cal+'.';
};
CL.advice = function(cal, felt, rel){
  if(rel==='agree') return 'Calendar and weather agree. Follow the standard '+cal+' regimen.';
  if(rel==='unclear') return 'Follow the calendar Ritu regimen and review against Lakshana (appetite, thirst, sleep, bowel, skin, respiratory symptoms).';
  if(rel==='adjacent') return 'The neighbouring Ritu is showing early or late. Treat this like Ritu Sandhi: shift diet, exercise, clothing and hydration gradually from '+cal+' towards '+felt+', not in one step.';
  return 'The weather is out of step with the calendar (a Ritu Viparyaya pattern). Use the '+felt+' pathya for day to day advice, keep '+cal+' risks in mind, and confirm with Lakshana and local weather or health alerts before changing the regimen.';
};

/* WMO weather code to text and emoji */
CL.WMO = function(c){
  if(c===0) return ['\u2600\uFE0F','Clear sky'];
  if(c===1) return ['\uD83C\uDF24\uFE0F','Mainly clear'];
  if(c===2) return ['\u26C5','Partly cloudy'];
  if(c===3) return ['\u2601\uFE0F','Overcast'];
  if(c===45||c===48) return ['\uD83C\uDF2B\uFE0F','Fog'];
  if(c>=51&&c<=57) return ['\uD83C\uDF26\uFE0F','Drizzle'];
  if(c>=61&&c<=65) return ['\uD83C\uDF27\uFE0F',c>=65?'Heavy rain':'Rain'];
  if(c===66||c===67) return ['\uD83C\uDF27\uFE0F','Freezing rain'];
  if(c>=71&&c<=77) return ['\uD83C\uDF28\uFE0F','Snow'];
  if(c>=80&&c<=82) return ['\uD83C\uDF26\uFE0F',c===82?'Violent showers':'Rain showers'];
  if(c===85||c===86) return ['\uD83C\uDF28\uFE0F','Snow showers'];
  if(c>=95) return ['\u26C8\uFE0F','Thunderstorm'];
  return ['\uD83C\uDF21\uFE0F','Weather'];
};
/* human report: now, today, next three days */
CL.report = function(raw){
  var fc=raw.fc, d=fc.daily, ti=28, c=fc.current;
  function day(i){ return { date:d.time[i], tmax:d.temperature_2m_max[i], tmin:d.temperature_2m_min[i], rain:d.precipitation_sum[i], pop:d.precipitation_probability_max?d.precipitation_probability_max[i]:null, uv:d.uv_index_max?d.uv_index_max[i]:null, code:d.weather_code?d.weather_code[i]:null }; }
  return { now:{ t:c.temperature_2m, feels:c.apparent_temperature, rh:c.relative_humidity_2m, rain:c.precipitation, cloud:c.cloud_cover, wind:c.wind_speed_10m, code:c.weather_code }, today:day(ti), next:[1,2,3,4,5,6,7].map(function(k){ return day(ti+k); }).filter(function(x){ return x.date; }) };
};
CL.run = function(cb){
  var c=AC.D.current(); if(!c) return cb(new Error('No district selected'));
  var z=AC.D.zone();
  CL.fetchAll(c.lat,c.lon).then(function(raw){
    var f=CL.features(raw, z && z.profile); var sc=CL.score(f); var fe=CL.felt(sc);
    cb(null,{ f:f, scores:sc, felt:fe, rep:CL.report(raw), at:new Date(), place:c, key:AC.S.state+'|'+AC.S.district });
  }).catch(function(e){ cb(e); });
};
})();
