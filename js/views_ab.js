/* AyurPanchanga | About and data basis: where the numbers come from, what is indicative, and how the climate terms are read. */
(function(){
'use strict';
var AC=window.AC, U=AC.U, E=AC.E, S=AC.S, D=AC.D, V=AC.V, H=V.h, DS=AC.DESHA;
var esc=H.esc, hdr=H.hdr, kv=H.kv;
function card(t,body){ return '<div class="card"><h3>'+t+'</h3>'+body+'</div>'; }
V.about=function(){
  var z=D.zone(), c=D.current(), di=V.deshaInfo?V.deshaInfo():null, s=hdr('About and Data Basis','What sits behind the screens, and what is still indicative');
  s+=card('AyurPanchanga','<p class="small" style="margin:0 0 6px"><b>Live in Rhythm with Ayurveda.</b> A seasonal Panchanga and clinical planner for practitioners, students and teachers of Ayurveda, built for the year 2027 (Ritu, Masa, Sandhi, Dosha stages, Agni, Pushya, health days, Desha, disease patterns, formulations and patient handouts).</p>'+
    '<p class="small" style="margin:0"><b>An AI Initiative by Prof. (Dr.) Prasanna Kulkarni</b></p>');
  s+=card('Your selected place',c?kv([
    ['State and district',esc(c.state)+', '+esc(c.name)],
    ['Climate data used',esc(z.name)+' (zone-level values from the district sheet, so indicative; live weather is added on top when available)'],
    ['Desha',di?DS.classes[di.cls]+(di.how==='n'?' (nearest district in the same state used)':di.how==='f'?' (approximate name match)':''):'Not available for this place'],
    ['Local Ritu override',S.override?esc(S.override):'None (the calendar Ritu is followed)']]):'<p class="small">Choose a state and district in the sidebar.</p>');
  s+=card('Calendar and panchang',
    '<ul class="small" style="margin:0;padding-left:18px"><li>Tithi, nakshatra, masa, Pushya windows, Ekadashi and eclipses are computed (Swiss Ephemeris, Lahiri ayanamsa) for a Bengaluru reference. Sunrise-based tithi can differ by a few hours elsewhere, so confirm with a local panchang for ritual use.</li>'+
    '<li>Ritu and masa boundaries are computed from the masa, not copied from fixed date windows. The Purnimanta or Amanta scheme can be changed in Settings.</li>'+
    '<li>Classical background for the Ritu layer: Charaka Samhita Sutrasthana 6 (Tasyashitiya), Sushruta Samhita Sutrasthana 6 (Ritucharya), Ashtanga Hridaya Sutrasthana 3 (Ritucharya). Verse level references are shown only where they have been checked.</li></ul>');
  s+=card('Climate terms used for Desha',
    '<p class="small" style="margin:0 0 8px">The Desha page reads a district through a few climate numbers. Together they tell how wet or dry the air and land are, which is what the classical Anupa and Jangala descriptions are about.</p>'+
    '<div class="tbl-wrap"><table><thead><tr><th>Short form</th><th>Full form</th><th>Unit</th><th>What it measures</th><th>How it is read here</th></tr></thead><tbody>'+
    '<tr><td><b>RH</b></td><td>Relative Humidity</td><td>%</td><td>Water vapour in the air as a share of the most the air could hold at that temperature.</td><td>High RH goes with moist, Kapha-leaning, Anupa surroundings. Low RH goes with dry, Vata-leaning, Jangala surroundings.</td></tr>'+
    '<tr><td><b>VPD</b></td><td>Vapour Pressure Deficit</td><td>kPa</td><td>The gap between the water vapour the air could hold and what it holds now. It shows how strongly the air pulls moisture from skin, soil and leaves.</td><td>A high VPD means thirsty, drying air (Jangala, Vata and Pitta aggravation). A low VPD means near-saturated air where sweat dries slowly (Anupa, Kapha). RH alone can mislead because the same RH is drier at higher temperatures, which VPD corrects for.</td></tr>'+
    '<tr><td><b>ET&#8320;</b></td><td>Reference Evapotranspiration</td><td>mm per year</td><td>Water a standard grass surface would lose to the air through evaporation and plant transpiration, worked out from temperature, sunshine, wind and humidity (FAO-56 Penman-Monteith).</td><td>It is the atmosphere\'s demand for water. When ET&#8320; is far above rainfall the land is water-short (Jangala). When rainfall exceeds ET&#8320; the land stays wet (Anupa).</td></tr>'+
    '</tbody></table></div>'+
    '<div class="acad"><h4 style="margin-top:10px">Derived indices (Scholar view)</h4><ul class="small" style="margin:0;padding-left:18px"><li><b>Atmospheric Moisture Index</b> = (RH / 100) / (VPD + 0.1). Above 5 is read as Anupa, 2 to 5 as Sadharana and below 2 as Jangala.</li><li><b>Desiccation Index</b> = ET&#8320; / annual rainfall. Above 2.5 is read as strongly Jangala, 1 to 2.5 as Sadharana and below 1 as Anupa.</li><li>Soil moisture (0 to 7 cm) is the wetness of the top soil layer. Rainfall, RH, VPD, ET&#8320; and temperature are 2025 district values from the Rutu-Desha knowledge base.</li></ul>'+
    '<p class="small" style="margin:6px 0 0">Reference for ET&#8320;: Allen RG, Pereira LS, Raes D, Smith M (1998). Crop evapotranspiration: guidelines for computing crop water requirements. FAO Irrigation and Drainage Paper 56, Food and Agriculture Organization of the United Nations.</p></div>');
  s+=card('Desha',
    '<p class="small" style="margin:0 0 6px">Every district is placed in one of five classes: <b>'+DS.classes.join(', ')+'</b>. The classical triad is Jangala, Anupa and Sadharana. Jangala-Sadharana and Anupa-Sadharana are the transitional classes of the knowledge base, leaning towards one side of the triad. The composite score runs from about -8 (Jangala tendency) to +8 (Anupa tendency), and the class shown is the workbook\'s own final classification.</p>'+
    '<p class="small" style="margin:0">Source: '+esc(DS.src)+'. The workbook names the Brihat Trayi without verse numbers, so no verse is quoted here until it has been verified. '+Object.keys(DS.d).length+' districts are covered; a few are matched by nearest district and are flagged on the Desha page.</p>');
  s+=card('Local food examples','<p class="small" style="margin:0">Local grains, pulses, vegetables and drinks shown with Pathya and Apathya are arranged by region and by the guna being advised. They are examples for counselling, not a complete diet list.</p>');
  s+=card('Formulary','<p class="small" style="margin:0">Formulations suggested for each Ritu are drawn from the classical product list. No dose is given.</p>');
  s+=card('Disease Prevalence','<p class="small" style="margin:0">Month and season patterns combine the classical Ritu-wise roga tendencies with Indian surveillance and public health sources. They show when a condition is usually more common, not case numbers for a place. Sources are listed on that page.</p>');
  s+=card('Weather and privacy','<p class="small" style="margin:0">Weather comes from Open-Meteo (no account needed) using the district coordinates only. Notes, tasks, reminders, the clinic heading and settings stay in this browser on this device. Use Settings and Export to take a backup.</p>');
  return s+V.foot();
};
})();
