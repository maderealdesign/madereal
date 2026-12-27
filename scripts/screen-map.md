# Nationwide screen planner

The Colne page at `/billboards/#nationwide` uses a static list for planning. No availability lookup or reservation takes place. The estimate in `campaign.js` uses £300 per screen per fortnight, doubled for double frequency. Update the explanatory text and tests together if this changes. Netlify receives the selected frame list as a CSV attachment to the Billboard Campaign form. Validate the customer’s choices and current rates with the owners before quoting.

## Nearest screen

The fixed finder starts on Gordon Street, frame 2000204191. Searching, tapping or dragging previews the nearest listed screen by straight-line distance. The postcode position is the postcode centre. At equal coordinates, the lowest frame ID wins, and the detailed map lets people choose individual faces. Opening the campaign with the add button includes that screen once. Opening the campaign summary only reviews existing choices. Selections last for the current page visit.

Keep the square crop and orientation of `uk-relief.webp` aligned with `position` and `coordinates` in `finder-geo.js`. The raised artwork combines the UK outline from Natural Earth with [NOAA ETOPO1](https://doi.org/10.7289/V5C8276M). It spans 61.45°N to 49.15°N, centred on 3.25°W. The artwork and its labels use the same latitude-dependent horizontal scale.

## Directory refresh

The reviewed snapshot combines 15,882 fixed digital 6-sheet and 48-sheet frame records from [Route 61, Q4 2026](https://www.route.org.uk/data/llms.txt), 18 additional numbered [Alight](https://alightmedia.com/locations) frames, and 9 named [Outdoor Platform](https://www.outdoorplatform.co.uk/locations/) locations in Northern Ireland. The latter use local references derived from the listing URLs. Treat the list as partial. Data are sourced from publicly listed location facts. Confirm applicable rights for future feeds and reuse. Keep contracts, credentials, rates, audience statistics and raw input files outside the site.

1. Get the same release of `frames.json` and `fixed-frames.json` from the Route index. In a private working folder, produce normalised records and a source summary with `python3 scripts/import-route.py INPUT --output INPUT/screens.json` from the repository root. This checks frame type and dimension independently using the common ID.
2. Review current owner data. Supply the checked files `alight.json`, `alight-40m.json` and `outdoor-platform-ni.json` in INPUT. Each is an array of records with id, format, provider, address, lat, lng and source. Alight additions must have distinct IDs absent from the full Route release. This snapshot excludes unrecognised listings within 40 metres of any existing Route point. Several different faces can share a position. For matched IDs the owner point is used within 20 metres. Larger discrepancies retain Route’s position and a warning. Check the two supermarket addresses and the A56 Street View direction in Colne separately.
3. Run `node scripts/build-screen-map.mjs INPUT`. Review additions, removals, shifted points, names, cross-owner overlaps and formats. Update snapshot expectations only after review. Run `node --test scripts/test-screen-map.mjs scripts/test-finder.mjs` and the standard build and verification. No network dependency is introduced at deploy time.
4. The overview uses [Natural Earth](https://www.naturalearthdata.com/) boundaries via world-atlas 2. The UK place index is adapted from [GeoNames](https://www.geonames.org/export/) cities500 and admin2Codes under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Detailed views use OpenStreetMap tiles with visible attribution. Only an explicitly selected GB postcode is sent to Postcodes.io. Northern Ireland supports town and site searches.

The map and source timestamps should be reviewed each quarter. When accepting a future owner feed, reconcile it by frame identity. A venue centroid or postcode is insufficient to place an extra screen.
