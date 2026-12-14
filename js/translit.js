/* AyurPanchanga | Devanagari to IAST, used when the script toggle is set to Latin. */
(function(){
'use strict';
var AC=window.AC=window.AC||{};
var VW={'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ऋ':'ṛ','ॠ':'ṝ','ऌ':'ḷ','ए':'e','ऐ':'ai','ओ':'o','औ':'au'};
var MT={'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','ॄ':'ṝ','े':'e','ै':'ai','ो':'o','ौ':'au'};
var CN={'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ','ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'ś','ष':'ṣ','स':'s','ह':'h','ळ':'ḷ'};
var OT={'ं':'ṃ','ः':'ḥ','ँ':'m̐','ऽ':"'",'।':'|','॥':'||','०':'0','१':'1','२':'2','३':'3','४':'4','५':'5','६':'6','७':'7','८':'8','९':'9'};
var VIR='्';
function run(s){
  var o='', i=0, n=s.length, ch;
  while(i<n){
    ch=s.charAt(i);
    if(CN[ch]!==undefined){
      o+=CN[ch]; var nx=s.charAt(i+1);
      if(nx===VIR){ i+=2; continue; }
      if(nx==='़'){ i++; nx=s.charAt(i+1); }
      if(MT[nx]!==undefined){ o+=MT[nx]; i+=2; continue; }
      o+='a'; i++; continue;
    }
    if(VW[ch]!==undefined){ o+=VW[ch]; i++; continue; }
    if(MT[ch]!==undefined){ o+=MT[ch]; i++; continue; }
    if(OT[ch]!==undefined){ o+=OT[ch]; i++; continue; }
    if(ch===VIR||ch==='़'||ch==='‌'||ch==='‍'){ i++; continue; }
    o+=ch; i++;
  }
  return o;
}
AC.translit=function(t){ return String(t).replace(/[ऀ-ॿ]+/g,run); };
/* "देवनागरी (English)" collapses to the English; any other Devanagari is transliterated */
AC.latinize=function(t){
  var s=String(t);
  if(!/[ऀ-ॿ]/.test(s)) return s;
  s=s.replace(/[ऀ-ॿ][ऀ-ॿ \-‌‍]*\s*\(([^)]*[A-Za-z][^)]*)\)/g,'$1');
  return AC.translit(s);
};
})();
