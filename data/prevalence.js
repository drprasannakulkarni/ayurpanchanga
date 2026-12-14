/* AyurKALender | Disease Prevalence data.
   Biomedical seasonal patterns for India, drawn from the sources listed below.
   Levels by calendar month (Jan to Dec): 0 no seasonal rise noted, 1 present, 2 raised, 3 peak.
   These are national or regional tendencies, not forecasts for a place. */
window.AC=window.AC||{};
AC.PREV={
levels:['','Present','Raised','Peak'],
groups:['Vector-borne','Rain and water linked','Respiratory and infectious','Heat, cold and the heart','Skin'],
src:{
 dengue1:['Fortis Healthcare. Is dengue now a year-round disease in India? (12/10/2026)','https://www.fortishealthcare.com/blogs/dengue-now-year-round-disease-india-what-doctors-say'],
 dengue2:['The Week. How Karnataka, Tamil Nadu, Maharashtra emerged as India\'s dengue hotspots (20/08/2025)','https://www.theweek.in/news/health/2025/08/20/how-karnataka-tamil-nadu-maharashtra-emerged-as-india-dengue-hotspots.html'],
 dengue3:['Aggarwal P et al. Post-monsoon season surveillance for dengue in rural India. Natl J Community Med, 2014','https://doaj.org/article/1b9c87a7ad69450eaf55c4dc5c7dc80a'],
 mal1:['The Tribune. National capital witnesses spike in vector borne diseases (MCD report)','https://www.tribuneindia.com/news/delhi/national-capital-witnesses-spike-in-vector-borne-diseases'],
 mal2:['Down To Earth. 390 per cent increase in chikungunya cases despite rise in vector borne diseases','https://www.downtoearth.org.in/news/health/390-per-cent-increase-in-chikungunya-cases-despite-rise-in-vector-borne-diseases-58283'],
 scrub1:['Scrub typhus in Uttarakhand and adjoining Uttar Pradesh: seasonality, clinical presentations and predictors of mortality. Indian J Med Res','https://pmc.ncbi.nlm.nih.gov/articles/PMC5433283'],
 scrub2:['Mohapatra RK et al. Increasing epidemiology of scrub typhus transmission in India and South Asia. Front Trop Dis, 2024','https://frontiersin.org/articles/10.3389/fitd.2024.1371905/full'],
 scrub3:['Kumar S et al. Burden and clinical characteristics of scrub typhus in Deoghar. Int J Res Med Sci, 2026','https://www.msjonline.org/index.php/ijrms/article/view/16513'],
 je1:['Vikaspedia (Government of India health portal). Acute Encephalitis Syndrome','https://ml.vikaspedia.in/health/diseases/vector-borne-diseases/acute-encephalitis-syndrome'],
 je2:['Japanese encephalitis in Uttar Pradesh, India: a situational analysis','https://pmc.ncbi.nlm.nih.gov/articles/PMC7567188'],
 lepto1:['Leptospirosis trend and forecast, Thrissur district, Kerala. Int J Community Med Public Health','https://www.ijcmph.com/index.php/ijcmph/article/download/5405/3497/21051'],
 lepto2:['NCDC. Epi-Dis-Phere, Volume 1, Issue 1 (January 2025), leptospirosis','https://ncdc.mohfw.gov.in/wp-content/uploads/2025/05/NCDC-Quarterly-Journal-with-QR-Code-47-52.pdf'],
 wf1:['Shukla D et al. Burden of infectious diseases and their seasonal variation in India. Int J Health Sci Res, 2016','https://mail.ijhsr.org/IJHSR_Vol.6_Issue.12_Dec2016/6.pdf'],
 wf2:['Down To Earth. Kerala faces a deadly leptospirosis outbreak (hepatitis A and cholera late in the monsoon)','https://www.downtoearth.org.in/health/as-nipah-threat-subsides-kerala-faces-a-new-health-challenge-a-deadly-leptospirosis-outbreak'],
 flu1:['Medical Dialogues, citing PIB. Union Health Minister chairs meeting on seasonal influenza preparedness (04/12/2025)','https://medicaldialogues.in/news/health/union-health-minister-chairs-meeting-on-seasonal-influenza-preparedness-159896'],
 flu2:['Dynamics of influenza seasonality at sub-regional levels in India and implications for vaccination timing. PLoS ONE, 2015','https://doaj.org/article/9c3ad987036c463d92a3dea472d98283'],
 vpd1:['Roy R et al. Trend and seasonality of infectious diseases, a tertiary care hospital of West Bengal. J Mahatma Gandhi Inst Med Sci, 2020','https://doaj.org/article/564e523863264b15b12e736462dfdae2'],
 vpd2:['Bhatnagar N et al. Introducing combined MMR vaccine in Chandigarh. Indian Pediatrics, 2014','https://indianpediatrics.net/june2014/441.pdf'],
 resp1:['National Herald (IANS). Delhi air pollution: 30 per cent more asthma, COPD cases','https://www.nationalheraldindia.com/national/delhi-air-pollution-30-per-cent-more-asthma-copd-cases'],
 resp2:['Medical Dialogues. Winter pollution behind surge in respiratory illnesses (ManipalCigna claims analysis)','https://health.medicaldialogues.in/health/winter-pollution-behind-surge-in-respiratory-illnesses-160407'],
 pol1:['Singh N et al. Correlation of pollen counts and hospital visits of asthmatic and allergic rhinitis patients (Jaipur). Lung India, 2017','https://pmc.ncbi.nlm.nih.gov/articles/PMC5351353'],
 pol2:['Department of Science and Technology. Chandigarh first pollen calendar','https://dst.gov.in/node/5807'],
 pol3:['Seasonal nasobronchial allergy during the wheat threshing period, Chandigarh. Indian Pediatrics, 1996','https://indianpediatrics.net/july1996/566.pdf'],
 heat1:['ThePrint, citing NCDC. India saw 56 heat-related deaths, nearly 25,000 heat stroke cases from March to May (2024)','https://theprint.in/health/india-saw-56-heat-related-deaths-nearly-25000-heat-stroke-cases-from-march-to-may-shows-govt-data/2111613'],
 heat2:['The Week (PTI). Over 7,000 suspected heatstroke cases, 14 deaths, March to June 2025 (RTI)','https://www.theweek.in/wire-updates/national/2025/07/27/del4-climate-heat-rti.html'],
 heat3:['MoHFW and NCDC. Strengthening health systems preparedness for heat related illnesses in India (18/04/2023)','https://ncdc.mohfw.gov.in/wp-content/uploads/2024/03/4_Strengthening-Health-Systems-Preparedness-for-Heat-Related-Illnesses-HRI-in-India_180423.pdf'],
 cv1:['Goyal A et al. Factors affecting seasonal changes in blood pressure in North India. Indian Heart J, 2018','https://pmc.ncbi.nlm.nih.gov/articles/PMC6034019'],
 skin1:['Seasonal prevalence of dermatophytosis, tertiary care hospital, Puducherry. J Clin Diagn Res','https://jcdr.net/ReadXMLFile.aspx?id=12615']
},
conds:[
 {id:'dengue',n:'Dengue',g:0,m:[1,1,1,1,1,1,2,3,3,3,2,1],note:'Classically a July to November disease, peaking between August and October and lagging the rains by a few weeks. Cases outside this window are now reported more often, so a fever in any month should still be considered for dengue.',src:['dengue1','dengue2','dengue3']},
 {id:'malaria',n:'Malaria',g:0,m:[0,0,0,0,0,1,2,3,3,2,2,0],note:'Follows the monsoon. The Delhi corporation reports malaria, chikungunya and dengue together peaking from July to November.',src:['mal1','mal2']},
 {id:'chik',n:'Chikungunya',g:0,m:[0,0,0,0,0,1,2,3,3,2,2,0],note:'Rises with the monsoon and continues till November. Fever with marked joint pain is the clue.',src:['mal2','mal1']},
 {id:'scrub',n:'Scrub typhus',g:0,m:[0,0,0,0,0,1,2,3,2,2,3,1],note:'Mostly July to November in a Uttarakhand series. A Jharkhand hospital found the highest positivity in August and November, falling in December. Seen in rural, farm and scrub exposure.',src:['scrub1','scrub2','scrub3']},
 {id:'je',n:'Japanese encephalitis and acute encephalitis syndrome',g:0,m:[0,0,0,0,0,0,1,2,3,3,1,0],note:'Endemic states report cases from July with a peak in September and October; Assam starts earlier and peaks in July. Uttar Pradesh data show a September peak, mostly in children aged 1 to 5 years.',src:['je1','je2']},
 {id:'lepto',n:'Leptospirosis',g:1,m:[0,0,0,0,0,2,2,3,2,1,0,0],note:'In a Thrissur series cases began in June, peaked in August and fell to baseline by September or October. NCDC summarises the Indian pattern as June to October, with flood-related outbreaks. Kerala, Gujarat, Tamil Nadu and Maharashtra report the most cases.',src:['lepto1','lepto2']},
 {id:'wf',n:'Diarrhoeal disease, enteric fever, hepatitis A and E',g:1,m:[0,0,0,1,1,2,3,3,3,2,1,0],note:'An analysis of reported outbreaks found food and water-borne disease clustering in summer and autumn (June to November). Kerala reports hepatitis A and cholera late in the monsoon.',src:['wf1','wf2'],ed:true},
 {id:'flu',n:'Seasonal influenza',g:2,m:[3,3,2,1,0,1,2,3,3,3,1,1],note:'The Union Health Secretary describes two national peaks: August to October and January to March. Timing varies with latitude: Srinagar peaks in winter, most plains cities in the monsoon, Chennai and Vellore in October and November.',src:['flu1','flu2']},
 {id:'vpd',n:'Chickenpox, measles and mumps',g:2,m:[1,2,3,3,2,0,0,0,0,0,0,1],note:'A West Bengal hospital series showed measles and chickenpox peaking from February to May. An analysis of reported outbreaks found vaccine-preventable outbreaks in winter and spring with a March peak. Mumps outbreaks in Chandigarh are reported in winter months.',src:['vpd1','wf1','vpd2']},
 {id:'resp',n:'Asthma, COPD and acute respiratory infection from air pollution',g:2,m:[3,2,0,0,0,0,0,0,0,2,3,3],note:'Mainly the north Indian plains, where crop-residue burning and winter inversion raise particulate levels from October. Hospitals in the Delhi region reported about 30% more asthma and COPD cases in late October 2024, and an insurer analysis shows winter respiratory claims rising in other metros too.',src:['resp1','resp2']},
 {id:'pollen',n:'Allergic rhinitis and pollen asthma',g:2,m:[0,0,2,3,2,0,0,2,3,2,0,0],note:'Jaipur pollen counts peaked from March to April and from August to October; the Chandigarh pollen calendar shows spring and autumn seasons. Wheat threshing (mid April to mid May) triggered asthma and rhinitis in Chandigarh children.',src:['pol1','pol2','pol3']},
 {id:'heat',n:'Heat exhaustion and heatstroke',g:3,m:[0,0,1,2,3,2,0,0,0,0,0,0],note:'Summer runs from March to June. In the 2024 NCDC surveillance, May alone had 19,189 of 24,849 suspected heatstroke cases; in 2025 April had 2,140 and March 705. Hospital-reported counts miss deaths outside facilities.',src:['heat1','heat2','heat3']},
 {id:'cv',n:'Blood pressure and cardiovascular events',g:3,m:[3,2,1,0,0,0,0,0,0,0,1,3],note:'Cardiovascular illness and blood pressure rise in the cold months. In a Ludhiana four-season study the seasonal change was greater in rural residents and older people. The data are from north India; the size of the effect in warmer regions is not established here.',src:['cv1']},
 {id:'skin',n:'Fungal skin infection (tinea)',g:4,m:[0,0,0,2,3,3,2,2,2,0,0,0],note:'A Puducherry hospital series found the most cases from April to June, followed by July to September. Sweat, humidity and damp clothing favour spread.',src:['skin1']}
]};
