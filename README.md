# AyurPanchanga | Live in Rhythm with Ayurveda

An AI Initiative by Prof. (Dr.) Prasanna Kulkarni.

A static web app (no build step, no server) for practitioners, students and teachers of Ayurveda: Ritu, Masa, Sandhi, Dosha stages, Agni, Pushya, health days, Desha, seasonal disease patterns, classical and proprietary formulations, and a printable patient handout, all for 2027.

This is a separate app from AyurKALender. It has its own repository, its own Vercel project and its own address, and nothing here changes the earlier app.

## Screens

Today, Calendar, Ritu Masa and Sandhi, Dosha and Agni, Desha and Disease Patterns, Health Days and Pushya, Formulations, Patient Handout, Mine, Settings, How to Use, About and Data Basis.

## What changed from AyurKALender v8.2

- Installable on phones and computers: manifest with id, scope and maskable icons, service worker with an offline shell, an install banner and sidebar button on Android and desktop Chrome, and a Share then Add to Home Screen guide for iPhone. The same steps sit in Settings and in How to Use.
- Name AyurPanchanga, with the Six Seasons wheel as the logo and app icon. The Kerala Ayurveda logo and name were removed from the interface. Proprietary products keep their label, photos and product page links.
- Top left brand block 25% larger, with the line An AI Initiative by Prof. (Dr.) Prasanna Kulkarni. The old version line was replaced by the same credit in About and in every page footer.
- Products and Formulary merged into Formulations (By Ritu and concern, Search products).
- v1.6: 786 cleaned classical formulations (ingredients and conditions) added to Formulations, searchable by ingredient and condition. Source: Ayurveda_Medicine_Database_CLASSICAL_v2 (15/12/2026). Dose and anupana are withheld until physician review.
- Sandhi, Yamadamshtra, Viparyaya and Ritu Haritaki moved into Ritu, Masa and Sandhi (second tab), with a next Sandhi strip on the first tab.
- Agni merged with Dosha stages as Dosha and Agni: one Ritu selector, a summary strip, and two views.
- Desha merged with Disease Prevalence as Desha and Disease Patterns.
- Pushya merged into Health Days and Pushya.
- Theme and Screen layout moved to Settings. The Depth switch left the sidebar; Clinic and Scholar are switched from the bar at the top of each page.
- How to Use: the flow from place to patient, a guide to every screen, shared tools and four common routines.
- Phone layout: top bar with brand and credit, bottom bar (Today, Calendar, Ritu, Formulations, More), tab strips that scroll sideways, bottom sheets for pop-ups, and the Live Ayurveda Clock as a small dial at the top right that opens to the full clock on tap.
- Public and searchable: indexing allowed, description, Open Graph tags, robots.txt and sitemap.xml.
- Clock basis now cites Ashtanga Hridaya Sutrasthana 1/8. The Pushya note no longer carries a to-be-added placeholder.

## What changed in v1.1

- Products removed from Today and Calendar. Products now appear only in the Formulations tab. The Ritu page keeps a shortcut button that opens Formulations.
- Calendar markers drawn as small icons (child for Pushya, lamp for Ekadashi, full moon, new moon, health cross, eclipse, Sandhi arrows, pencil for Mine), with a Key directly under the month grid.
- Settings has a Calendar markers card. Everything is shown by default and each marker can be switched off.
- Small Roman numerals under each date for the tithi (plain for Shukla, italic for Krishna), which can be switched off in Settings.
- Patient Handout header uses icon buttons only.
- Go to date on the Calendar tab.
- Share a day as an image that carries the app link and the credit.
- Patient WhatsApp message for the month (Ekadashi, Pushya, Purnima, Amavasya, health days, eclipses).
- Optional reminders for Ekadashi and Pushya in the .ics export (evening before or that morning).
- Text size A- and A+ in the sidebar and in Settings.
- A message with a Refresh button when a newer version of the app is available.

## What changed in v1.2

- Date cells carry icons only (no Sandhi, Yama, Ekadashi, Purnima or Amavasya words). The Key under the last row explains each icon and doubles as the show or hide switch, so the chip row above the month is gone and nothing is listed twice.
- Pushya has a child-inside-a-star icon, drawn larger, with a gold tint on the date.
- Every month has its own colour, named in the banner.
- The banner shows the Ritu and Masa that hold most of the month, and notes a change inside it (April 2027 is Vasanta, Shishira only until 6 April). Its arrow buttons moved out; Today sits between the arrows in the month tools.
- Opening Calendar from the sidebar or the bottom bar always shows the current month.
- The Clinic and Scholar switch moved to the sidebar, beside the text size buttons.
- Desha and Disease Patterns names the district and state, and says that disease patterns are for India as a whole.
- Fixed raw markup text in the Agni Bala row.
- Health days are named inside the date box (short form, full name on hover and in the day card).
- Month, Year and Agenda sit on the left of the calendar tools and the three share and print icons on the right.
- Ritu pictures keep their own 4:3 shape in every banner, so the season name painted on them is never cut.
- The print and share icons were removed from the Today banner.
- Date boxes: warm cream for the bright half (Shukla) and cool grey-blue for the dark half (Krishna), with a faint moon-phase picture in the corner. No nakshatra or sunrise text in the boxes (the Ayurveda clock covers sunrise and sunset). The month colour line was removed from the banner.
- v1.5: slimmer calendar banner. Central Government (DoPT) holidays added to the calendar with a flag marker, named in the date box (Republic Day, Independence Day, Gandhi Jayanti and the festival holidays; 2026 list from O.M. dated 03.07.2025, 2027 list from O.M. dated 16.07.2026; 2028 will be added once notified). A new Govt holidays switch is in the key and in Settings. Date boxes: the small moon beside the date is removed, the Roman numeral sits on the date row, icons are at the top and names at the bottom as plain coloured text with no background. Every printout now ends with "An AI Initiative by Prof. (Dr.) Prasanna Kulkarni".

## Files

- `index.html`, `css/` (style, fx, v8, v9, v10), `js/` (views, app, `v9.js` for navigation and merged tabs, `icons.js` for marker icons, `v10.js` for settings, share and reminders), `data/`
- `manifest.webmanifest`, `sw.js`, `icons/`, `img/`, `robots.txt`, `sitemap.xml`, `vercel.json`

## Deploy

Static hosting. On Vercel, no build command and no output directory (the project root is served). `cleanUrls` is on.

## Data and privacy

Panchang values are computed with Swiss Ephemeris (Moshier), Lahiri ayanamsa, for Bengaluru, IST. Notes, tasks, practice details and settings stay in the browser. The weather check sends only the coordinates of the chosen district to Open-Meteo.
