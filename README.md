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
- Sandhi, Yamadamshtra, Viparyaya and Ritu Haritaki moved into Ritu, Masa and Sandhi (second tab), with a next Sandhi strip on the first tab.
- Agni merged with Dosha stages as Dosha and Agni: one Ritu selector, a summary strip, and two views.
- Desha merged with Disease Prevalence as Desha and Disease Patterns.
- Pushya merged into Health Days and Pushya.
- Theme and Screen layout moved to Settings. The Depth switch left the sidebar; Clinic and Scholar are switched from the bar at the top of each page.
- How to Use: the flow from place to patient, a guide to every screen, shared tools and four common routines.
- Phone layout: top bar with brand and credit, bottom bar (Today, Calendar, Ritu, Formulations, More), tab strips that scroll sideways, bottom sheets for pop-ups, and the Live Ayurveda Clock as a small dial at the top right that opens to the full clock on tap.
- Public and searchable: indexing allowed, description, Open Graph tags, robots.txt and sitemap.xml.
- Clock basis now cites Ashtanga Hridaya Sutrasthana 1/8. The Pushya note no longer carries a to-be-added placeholder.

## Files

- `index.html`, `css/` (style, fx, v8, v9), `js/` (views, app, `v9.js` for navigation and merged tabs), `data/`
- `manifest.webmanifest`, `sw.js`, `icons/`, `img/`, `robots.txt`, `sitemap.xml`, `vercel.json`

## Deploy

Static hosting. On Vercel, no build command and no output directory (the project root is served). `cleanUrls` is on.

## Data and privacy

Panchang values are computed with Swiss Ephemeris (Moshier), Lahiri ayanamsa, for Bengaluru, IST. Notes, tasks, practice details and settings stay in the browser. The weather check sends only the coordinates of the chosen district to Open-Meteo.
