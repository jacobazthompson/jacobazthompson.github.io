# Jacob Thompson · GIS Portfolio

**Aspiring GIS Practitioner and Professional. Specializes in Remote sensing, Flood risk, Land use management, Storytelling.**

Live site: https://jacobazthompson.github.io/ · [Contact](mailto:jacobazthompson@gmail.com) · [LinkedIn](https://www.linkedin.com/in/jacobazri)

This portfolio is itself a map. Every project is a glowing pin on a dark basemap. Click a pin to fly there and open that project's scroll-driven story, with a live map and a process section covering data sources, validation and limits.

## Maps

| Project | What it shows |
| --- | --- |
| [Where are Binghamton alumni?](https://jacobazthompson.github.io/projects/binghamton-alumni.html) | About 140,000 Binghamton University alumni across the US. Four in five live in the Northeast. |
| [Coachella Valley vegetation change](https://jacobazthompson.github.io/projects/coachella-valley.html) | June greenness from 2015 to 2025 across the Agua Caliente reservation's checkerboard, from Landsat, per square-mile section. |
| [New York vs. Tennessee: the Dunkin' wager](https://jacobazthompson.github.io/projects/dunkin-ny-tn.html) | A coffee bet settled with a web scraper, geocoding and a county map: 1,161 locations in New York to Tennessee's 75. |
| [Bodega cats vs. rats](https://jacobazthompson.github.io/projects/bodega-cats.html) | Whether bodega cats control rodents in New York City. Bodegas with a cat had fewer signs of mice, but just as many signs of rats. |

## GIS experience

**Metro Water Services, Stormwater Division** · Reporting Intern · Nashville, TN · 2025
- Built a geospatial layer in ArcGIS Pro, compiling and cleaning 300+ parcel boundary datasets in a file geodatabase to fix stormwater liability routing.
- Field assessments of 150+ tributaries with the NPDES team for TDEC compliance audits; repaired USGS stream sensors in the field.
- Supported urban canopy planning for flood and heat island mitigation, including tree inventory and stormwater control measure tracking.

**Information for Humans** · Data Visualization Intern · Phoenix, AZ · 2023 to 2024
- Analyzed multi-county engagement datasets in ArcGIS Pro and produced publication-quality maps for stakeholders and funding advocacy.

**Village of Owego flood-risk screening** · Binghamton University Environmental Studies Program · 2023 to 2026
- Built a flood-risk environmental screening simulation with ESRI geoprocessing, working with the Village of Owego planning subcommittee and using community and stakeholder input to set the model parameters.

## Other Digital Resource Roles

**Binghamton University Digital Data Studies and DH Lab** · Department Intern · 2025 to 2026
- Designed accessible instructional modules for 500+ students per semester, meeting ADA and WCAG standards.

## Projects
- A Python package that generates site screening reports from live federal environmental data services.

## Skills

- **Mapping and GIS:** ArcGIS Pro, ArcGIS Online, ESRI Field Maps and Survey123, QGIS, Avenza Maps, geodatabase design and management, map production
- **Data and code:** Python, SQL, Tableau, Excel, web scraping and geocoding, technical report writing
- **Field data:** GPS/GNSS (Garmin, Trimble), field data collection, vegetation and tree inventory, ecological monitoring
- **Working toward:** GISP certification

**Education:** B.A. Environmental Studies, minor in Digital Data Analytics, Binghamton University (SUNY), 2026

---

## About this site

Plain HTML, CSS and JavaScript with [MapLibre GL JS](https://maplibre.org/) 4.7.1. No build step, no API keys, free to host.

### Structure

```
index.html                     Homepage map with one pin per project
about.html                     About page: experience, skills, education and maps
projects/binghamton-alumni.html Story page: where Binghamton alumni live
projects/coachella-valley.html Story page: vegetation change
projects/dunkin-ny-tn.html     Story page: Dunkin' locations in NY and TN
projects/bodega-cats.html      Chart and map page: bodega cats and rodents (its own D3 map, not js/story.js)
data/projects.json             The list of pins: title, place, center, zoom, summary, url
data/*.geojson                 Map data for each story
data/bodega-cats/*.json        Map data for the bodega cats page (EPSG:2263, offset by 913000,120000, in 10 ft units)
css/style.css                  Styles for every page except bodega cats
css/bodega-cats.css            Styles for the bodega cats page
fonts/                         Barlow and Barlow Condensed (SIL Open Font License)
js/config.js                   Map colors, basemap, reduced motion check
js/home.js                     Homepage pins, fly-to and project card
js/story.js                    Chart, map key and scrollytelling engine shared by every story page
tools/export_for_web.py        Converts an analysis layer (GeoPackage, shapefile, geodatabase) to small web GeoJSON
tools/check_contrast.py        Checks map colors against the basemap (WCAG 1.4.11)
.nojekyll                      Tells GitHub Pages to serve files as they are
```

### Run it locally

The pages load JSON with `fetch`, so open them through a small web server rather than double-clicking the file:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000.

### Deploy to GitHub Pages

1. Create a public repository named `jacobazthompson.github.io` (so the site lives at the root URL) and push these files to the `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://jacobazthompson.github.io/`. (Any other repository name works too; it is then served at `https://jacobazthompson.github.io/<repo-name>/`.)

All links are relative, so the site works in a subfolder like this without changes. Cloudflare Pages works the same way: connect the repository, leave the build command empty, and set the output directory to `/`.

### Add a project

1. Add an entry to `data/projects.json` (the pin). Add `"draft": true` to keep it off the live map while you work on it; preview drafts with `index.html?drafts`.
2. Export your result into `data/` with `python tools/export_for_web.py <your file> data/<name>.geojson --layer <layer> --keep <fields>`. It reprojects to WGS84, simplifies and rounds so the file stays small. Over about 5 MB, consider PMTiles instead.
3. Copy one of the pages in `projects/` and edit:
   - the opening `.chart-col` and each `<section class="step">`: `data-center="lon,lat"`, `data-zoom`, optional `data-pitch` and `data-bearing`, and `data-layers` (the layer ids shown at that step)
   - the `window.STORY` block: data path, chart, places for the jump menu, color ramp, layers (MapLibre layer specs with a key symbol) and hover text
   - the Process section: data sources, method, validation, limits

### Accessibility choices

- **Color ramps.** Vegetation change uses a diverging brown to teal scheme based on ColorBrewer BrBG. Alumni density uses a green sequential ramp, and the Dunkin' map pairs a purple county fill with orange points. The strongest values stand out most from the background.
- **Contrast.** `python3 tools/check_contrast.py` reads the colors from `js/config.js` and shows that every meaningful map color reaches at least 3:1 against the basemap land color, and text reaches at least 4.5:1.
- **Not color alone.** Keys have text labels, strong values can also be outlined, and every feature's value can be read by hovering or tapping.
- **Keyboard and screen readers.** Pins are real buttons with names, the project list duplicates the pins, skip links jump past the maps, and the story announces map changes through a live region.
- **Motion.** If the system asks for reduced motion, fly-to animations become instant jumps and the pin pulse stops.
- **Scrolling.** Story maps need Ctrl/⌘ + scroll or two fingers to zoom, so page scrolling never gets trapped in the map.

### Credits

Basemap © [CARTO](https://carto.com/attributions), map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Mapping library: MapLibre GL JS (BSD-3-Clause). Type: Barlow by Jeremy Tribby (SIL Open Font License).
