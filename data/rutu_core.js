/* AyurKALender | curated rutu layer. Every line carries its basis (textbook chapter or Samhita reference).
   Items marked draft:true are listed in the review workbook. */
window.AC = window.AC || {};
AC.RC = {
  order: ["Shishira","Vasanta","Grishma","Varsha","Sharad","Hemanta"],
  colour: {Shishira:"#6B8CAE",Vasanta:"#7FAE4F",Grishma:"#D9962B",Varsha:"#2F8B9A",Sharad:"#C9805F",Hemanta:"#8573A6"},
  masa: {Shishira:["Magha","Phalguna"],Vasanta:["Chaitra","Vaishakha"],Grishma:["Jyeshtha","Ashadha"],Varsha:["Shravana","Bhadrapada"],Sharad:["Ashwayuja","Kartika"],Hemanta:["Margashirsha","Pausha"]},
  ayana: {Shishira:"Uttarayana",Vasanta:"Uttarayana",Grishma:"Uttarayana",Varsha:"Dakshinayana",Sharad:"Dakshinayana",Hemanta:"Dakshinayana"},
  kala:  {Shishira:"Adana Kala",Vasanta:"Adana Kala",Grishma:"Adana Kala",Varsha:"Visarga Kala",Sharad:"Visarga Kala",Hemanta:"Visarga Kala"},
  rasa:  {Shishira:"Tikta",Vasanta:"Kashaya",Grishma:"Katu",Varsha:"Amla",Sharad:"Lavana",Hemanta:"Madhura"},
  rasaBasis: "CS Sutrasthana 6/6-7 (Tasyashitiya); Swasthavritta Ch.4, section 4.2.3",
  neighbours: {Shishira:["Hemanta","Vasanta"],Vasanta:["Shishira","Grishma"],Grishma:["Vasanta","Varsha"],Varsha:["Grishma","Sharad"],Sharad:["Varsha","Hemanta"],Hemanta:["Sharad","Shishira"]},
  shodhana: {
    Shishira: {txt:"Not counted among the moderate or extreme Ritus. No routine Shodhana; Kapha is accumulating, so plan ahead for Vasanta by assessment.", ref:"Swasthavritta Ch.4, sections 4.2.8, 4.2.14", draft:true},
    Vasanta:  {txt:"A relatively moderate season. Kapha is aggravated, so Vamana or Nasya may be considered for selected persons under supervision (Vamana relates to Kapha).", ref:"Swasthavritta Ch.4, sections 4.2.9, 4.2.14; AH Su 3/18-19; Su Chi 24/107-109"},
    Grishma:  {txt:"A climatic extreme. Tolerance and recovery may be poorer, so routine Shodhana is not suggested.", ref:"CS Siddhisthana 6/4; Swasthavritta Ch.4, section 4.2.14"},
    Varsha:   {txt:"A climatic extreme. Routine Shodhana is not suggested; Agni support and food and water safety come first.", ref:"CS Siddhisthana 6/4; Swasthavritta Ch.4, section 4.2.14"},
    Sharad:   {txt:"A relatively moderate season. Pitta is aggravated, so Virechana or Raktamokshana may be considered for selected persons under supervision (Virechana relates to Pitta).", ref:"Swasthavritta Ch.4, sections 4.2.12, 4.2.14; AH Su 3/49-50; Su Chi 24/107-109"},
    Hemanta:  {txt:"A climatic extreme. Nourishing regimen is the priority; routine Shodhana is not suggested.", ref:"CS Siddhisthana 6/4; AH Su 3/7-8"}
  },
  shodhanaRule: "Healthy-person Shodhana is justified only when the classical indication, season, Bala, Agni and safety assessment support it. Not an automatic annual schedule. (Swasthavritta Ch.4.2.14)",
  watch: {
    Hemanta: [
      {t:"Dhatu depletion if food intake is inadequate (strong Agni consumes tissues)", b:"AH Su 3/7-8"},
      {t:"Overnutrition in obesity, diabetes or fatty liver if 'eat more' is applied indiscriminately", b:"Swasthavritta Ch.4.2.7"},
      {t:"Respiratory and cardiovascular stress in abrupt cold spells", b:"Swasthavritta Ch.4, section 4.2.18"}],
    Shishira: [
      {t:"Dryness-related Vata complaints: dry skin, cracked lips and heels, stiffness", b:"CS Su 6/19-21 (dosha logic)", draft:true},
      {t:"Kapha accumulation, the forerunner of Vasanta Kapha disorders", b:"Swasthavritta Ch.4, section 4.2.5"},
      {t:"Cold-related respiratory and cardiovascular stress (abrupt cold spells)", b:"Swasthavritta Ch.4, section 4.2.18"}],
    Vasanta: [
      {t:"Kapha disorders with weakened Agni: cough, rhinitis, heaviness, indigestion", b:"AH Su 3/18-19"},
      {t:"Heavy, oily, sweet diet and inactivity aggravating Kapha", b:"Swasthavritta Ch.4, section 4.2.13"}],
    Grishma: [
      {t:"Heat exhaustion and heatstroke (urgent medical referral, never delay)", b:"Swasthavritta Ch.4.2.10; WHO heat-health fact sheet"},
      {t:"Dehydration, with extra risk in older adults, infants, outdoor workers, cardiac, renal and metabolic disease", b:"Swasthavritta Ch.4.2.10"},
      {t:"Vata increase, weakness and reduced Agni", b:"AH Su 3/26-27; section 4.2.6"}],
    Varsha: [
      {t:"Weak, unstable Agni: indigestion, loss of appetite, loose stools", b:"AH Su 3/42-44; section 4.2.6"},
      {t:"Vata prakopa: joint, muscle and nerve complaints", b:"Swasthavritta Ch.4, section 4.2.5"},
      {t:"Water- and food-borne infection after flooding or unsafe storage", b:"Swasthavritta Ch.4.2.11"},
      {t:"Vector-borne disease: diagnose and refer; do not attribute to Ritu alone", b:"Swasthavritta Ch.4.2.11, 4.2.18; WHO vector-borne disease fact sheet"},
      {t:"Damp-related skin infection from wet clothing and prolonged exposure", b:"Swasthavritta Ch.4.2.11", draft:true}],
    Sharad: [
      {t:"Pitta prakopa after the rains: burning, acidity, skin eruptions, Pitta-type fever", b:"AH Su 3/49-50 (dosha logic)", draft:true},
      {t:"Sudden strong sun after a cool rainy phase", b:"AH Su 3/49"},
      {t:"Water safety: Hamsodaka is a classical concept, not a potability test", b:"Swasthavritta Ch.4.2.12"}]
  },
  sandhi: {
    rule: "Ritu Sandhi: the last seven days of the outgoing Ritu and the first seven days of the incoming Ritu. Withdraw the previous regimen and adopt the next gradually; abrupt change gives Asatmya-related disorders.",
    ref: "AH Su 3/58-59",
    step: "Make changes stepwise, in quarter steps (Padika krama), for diet, exercise, clothing, sleep and hydration.",
    stepRef: "CS Su 7/36-38 (Navegandharaniya)"
  },
  yamadamshtra: {
    rule: "Yamadamshtra: the last eight days of Kartika and the first eight days of Margashirsha (Agrahayana). A traditional high-caution transition at the onset of winter; restrain quantity of food to suit Agni, Bala and activity. It is not starvation and not a prediction of death.",
    ref: "Sharngadhara Samhita, Prathama Khanda, Ch.2, 29-30"
  },
  viparyaya: {
    rule: "A season is harmful when its features appear opposite, excessive or deficient. Confirm with local Ritu Lakshana and weather advisories before applying the printed calendar.",
    ref: "CS Vimanasthana, Janapadodhwamsaniya 3/7 (Kala); Swasthavritta Ch.4.2.4, 4.2.18"
  }
};
