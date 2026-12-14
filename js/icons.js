/* AyurPanchanga | line icons for calendar markers, moon phase glyph and Roman tithi numerals.
   Inline SVG so every phone and computer shows the same picture. Colour follows the text colour. */
(function(){
'use strict';
var AC=window.AC=window.AC||{};
var A0='<svg class="mk mk-', A1='" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
var P={
  /* Pushya: a child inside a star (Pushya is the nakshatra used for Swarna Prashana in children) */
  pushya:'<path d="M12.0 1.6 L15.9 7.5 L22.7 9.3 L18.3 14.8 L18.6 21.9 L12.0 19.4 L5.4 21.9 L5.7 14.8 L1.3 9.3 L8.1 7.5z" stroke-width="1.5"/><circle cx="12" cy="10.3" r="1.75"/><path d="M12 12.6L9.9 17.8H14.1z" stroke-width="1.3"/><path d="M10.6 14.1L9.2 12.9M13.4 14.1L14.8 12.9" stroke-width="1.3"/>',
  /* Ekadashi: a lamp */
  ekadashi:'<path d="M3.5 13.5h17c0 3.9-3.8 6.5-8.5 6.5s-8.5-2.6-8.5-6.5z"/><path d="M12 3.2c2.5 2.7 2.9 4.7 1 6.4-.5.4-1.1.4-2 0-1.9-1.7-1.5-3.7 1-6.4z"/>',
  /* Purnima: full moon */
  purnima:'<circle cx="12" cy="12" r="7.6" fill="currentColor" fill-opacity=".16"/><path d="M12 2.2v1.6M12 20.2v1.6M2.2 12h1.6M20.2 12h1.6M5.1 5.1l1.1 1.1M17.8 17.8l1.1 1.1M5.1 18.9l1.1-1.1M17.8 6.2l1.1-1.1" stroke-width="1.4"/>',
  /* Amavasya: new moon */
  amavasya:'<circle cx="12" cy="12" r="7" fill="currentColor"/><circle cx="12" cy="12" r="9.6" stroke-opacity=".4" stroke-dasharray="1.6 2.6"/>',
  /* Health day: cross in a rounded square */
  health:'<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5"/><path d="M12 8v8M8 12h8"/>',
  /* Eclipse: a disc passing over another */
  eclipse:'<circle cx="10.2" cy="12" r="6.6"/><circle cx="14.6" cy="12" r="6.6" fill="currentColor" fill-opacity=".85" stroke="none"/>',
  /* Government holiday: a flag */
  holiday:'<path d="M5.5 21.5V3.5"/><path d="M5.5 4.5h12.2l-2.6 3.9 2.6 3.9H5.5"/>',
  /* Sandhi: change of season */
  sandhi:'<path d="M4 8h14l-3.4-3.4M20 16H6l3.4 3.4"/>',
  yama:'<path d="M12 3.8l9 15.6H3z"/><path d="M12 10v4.2M12 17v.2"/>',
  rutu:'<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14z"/><path d="M5 19l8-8"/>',
  sankranti:'<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  obs:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  mine:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4H6.5A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>',
  image:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.7"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4"/>',
  chat:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'
};
/* other Pushya pictures that were considered, kept for the review sheet */
AC.PUSHYA_ALT={
  'Child inside a star':null,
  'Child with a star above':'<circle cx="9" cy="10" r="3"/><path d="M9 13.4L5.2 22h7.6z"/><path d="M7.2 16L4.6 13.6M10.8 16L13.4 13.6"/><path d="M18.2 1.4L19.4 4L22.2 4.3L20.1 6.2L20.7 9L18.2 7.6L15.7 9L16.3 6.2L14.2 4.3L17 4z" stroke-width="1.3"/>',
  'Child with sparkles':'<circle cx="12" cy="9.6" r="3.2"/><path d="M12 13.2L8 22h8z"/><path d="M10 16.2L7.2 13.8M14 16.2L16.8 13.8"/><path d="M19.4 2.2v4M17.4 4.2h4M4.6 3.4v2.8M3.2 4.8h2.8" stroke-width="1.5"/>',
  'Mother and child':'<circle cx="8.2" cy="6.2" r="2.7"/><path d="M4.4 21l.9-6.2c.2-1.4 1.2-2.3 2.9-2.3s2.7.9 2.9 2.3l.9 6.2"/><circle cx="17.2" cy="11.6" r="1.9"/><path d="M14.8 21l.5-4c.1-1 .8-1.6 1.9-1.6s1.8.6 1.9 1.6l.5 4M11 15.2l3.3.9"/>'
};
AC.ICO=function(k){ return P[k]? A0+k+A1+P[k]+'</svg>' : ''; };
/* event object to icon key */
AC.evKey=function(e){ var t=e&&e.type; return P[t]?t:'obs'; };

/* Moon phase glyph for a tithi number 1..30 (15 full moon, 30 new moon). Waxing is lit on the right, waning on the left. */
AC.moonSVG=function(t){
  var r=8, c=12, waning=t>15, a=waning?Math.PI-((t-15)/15)*Math.PI:(t/15)*Math.PI, lit, k=Math.abs(Math.cos(a)).toFixed(2)*r;
  var full=(t===15), nu=(t===30||t===0);
  var body='<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/>';
  if(full) body='<circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity=".85" stroke="currentColor" stroke-width="1.5"/>';
  else if(!nu){
    var sweep=Math.cos(a)>=0?0:1; /* crescent bulges right, gibbous bulges left */
    lit='<path d="M12 4A8 8 0 0 1 12 20A'+k.toFixed(2)+' 8 0 0 '+sweep+' 12 4z" fill="currentColor" fill-opacity=".85"/>';
    body+= waning? '<g transform="translate(24 0) scale(-1 1)">'+lit+'</g>' : lit;
  }
  return '<svg class="mk mk-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+body+'</svg>';
};

/* Roman numerals for tithi: Shukla and Krishna each run I to XIV. Purnima (15) and Amavasya (30) have none. */
var R=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV'];
AC.tithiRoman=function(t){
  if(t===15||t===30||t<1||t>29) return '';
  return R[t<15?t:t-15];
};
AC.tithiKrishna=function(t){ return t>15&&t<30; };
})();
