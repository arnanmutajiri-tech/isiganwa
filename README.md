# Isiganwa
A 3D racing game on real Rwandan roads. No build step: open `index.html` through any web server.

- `src/` the game. `world.js` draws the roads, `physics.js` the car, `race.js` and `nitro.js` the races and the nitro, `net.js` the online rooms, `duo.js` two players on one computer, `places.js` the real buildings, `city.js` the real neighbourhood: every house with its true shape, height and roof colour.
- **Racing only.** Nitro is the one extra. A tank fills by drifting, jumping, passing close, driving in the wind of a rival and through the yellow lights (`GIVES` in `src/nitro.js`). Races against the computer earn bottles that buy a bigger tank, a stronger push or faster filling (`PARTS`, `PRICE`). With friends and with 2 players everybody's nitro is the same, and the clock has none. The version with six powers (fireball, lightning and so on) is commit `d1e4350`.
- `tools/street-pics.py` and `tools/city-atlas.py` cut the shops, homes, flats, paving and moto taxi out of Arnan's pictures.
- `server/` the online rooms and leaderboard (Cloudflare Workers, free plan). `src/config.js` holds its address.
- `data/` roads, hills and buildings from OpenStreetMap contributors and Overture Maps (ODbL). Building heights: Google Open Buildings 2.5D (CC BY 4.0). Trees: Meta and WRI canopy height map (CC BY 4.0). Land and roof colours: contains modified Copernicus Sentinel data 2026.
- `src/golf.js` the lake and the greens of the golf course below Nyarutarama.
- `src/downtown.js` the city centre: Centenary buildings, the towers, both roundabouts and the KIGALI letters.
- `src/mtn-centre.js` the shopping and office centre at the top of Nyarutarama.
- `src/nyamirambo.js` the Pelé stadium and the mosque in Nyamirambo.
- `src/musanze.js` Goico Plaza, the main street and the church in Musanze. The volcanoes come from the same height data (`peaks` in `tools/routes.py`).
- `src/musanze-town.js` Musanze from the friend's second set of photos and clips: the Food Court, the brown galleries, the petrol station at the bend, the straight road between tall trees, and the shops of the main street in their real order.
- `src/zaria-court.js` Zaria Court from a friend's drone video: the folded roof over the basketball court, the pavilion, the container gate, the football pitches and the courts by BK Arena. The hotel is in `src/places.js`, the night lights of the stadiums in `src/city.js`.
- `src/rugunga.js` the Murugunga road (`rugunga-loop`): KK 2 Avenue along the hill, KK 31 Avenue through the valley and KK 4 Avenue in Gikondo. Streets follow the map; the villas, walls and palms follow a friend's video, their exact spots are our guess.
- `src/kimihurura.js` Kimihurura (`kimihurura-loop`), `src/rwandex.js` Rwandex and Gikondo (`rwandex-loop`), `src/kacyiru.js` KG 7 Avenue (`kacyiru-loop`): walls, hedges, trees and houses after a friend's clips. Streets and outlines follow the map; the exact spots of restaurants, shops and offices are our guess. `src/where.js` knows these roads and what stands where; `src/roadside.js` has the shared building tools.
- `src/detail.js` what you see from close by: grain, stains, rain streaks, cracks, chipped kerbs, red dust. All from one small picture drawn at the start, so nothing is downloaded. `finish(material, kind)` turns it on; Low leaves it out, Medium has the cheap part, High and 4K have all of it. The 4K setting (`ultra`, computers only) draws 3840 x 2160 points on any screen and steps down by itself if the computer is too slow.
- `src/gisenyi.js` more of Gisenyi (`gisenyi-loop`): the white boat of Rubavu district, the avenue of casuarinas, the orange office. `src/kivu.js` the lake road south of the town (`kivu-loop`): rail, ivy banks, straw roofs. Both after a friend's clips; streets, shore and outlines follow the map, exact spots along them are our guess.
- `link` in `tools/routes.py` joins two streets by a short piece that the map does not have.
- `src/nyamirambo-street.js` the two roads in Nyamirambo from the friend's third set of clips: the rows of clothes shops, the building with wavy balconies, the green and the white mosque, and the painted car-free street (KN 126 Street, from the map; our own pattern). The main street road is `nyamirambo-main`; its paving comes from `tools/paving-hex.py`.
- `src/kimironko.js` Kimironko: the market with its yellow gables, its stalls, the shops on KG 11 Avenue and the Anglican church.
- `src/zone.js` The economic zone in Masoro: factory halls (`sheds` in `tools/real-zone-loop.json`), grain silos, the mill and trucks. Hidden from the menu for now (`off:1` in `TRIPS`, `src/main.js`).
- `src/lakeside.js` Gisenyi: the beach, boats, straw umbrellas, hotels and villas by Lake Kivu. The lake level comes from `lake` in `tools/routes.py`, the sand and the park trees from `beach` and `woods` in `tools/real-gisenyi-loop.json`.
- `src/convention.js` the Convention Centre hill: dome, hall, hotel, the office blocks and the square.
- `tools/sources/fetch.py` gets building heights, tree heights and satellite colours for a new place. `tools/real.py` adds the real neighbourhood to a road made by `tools/routes.py`; `tools/city-atlas.py` makes the wall pictures.
- `src/coach.js` the lesson that teaches the buttons, and the reminders in Beginner races.
- `src/tour.js` medals (first three, for each road and level) and the Tour of Rwanda (five races, points, the first three go on). `src/ghost.js` the see-through car: your own best drive, kept on the device.
- Depth in flat pictures: `relief()` in `src/look.js` makes bumps, dark gaps and smooth glass from a material's own picture (High, Medium only the gaps); `Shade` in the same file is the ambient occlusion (High only).
- Levels: the order of `TRIPS` in `src/main.js`, from the easiest road to the hardest. Every road is open from the start except the two finals; wins are saved on the device. `SKILLS` in the same file sets how fast the computer drivers are and how often they attack. Friends, 2 players and Clock can use every road.
- Offline: after one visit the game runs without internet. `node tools/offline.mjs` writes `sw.js`, the list of saved files with a fingerprint of each; Vercel runs it on every push. A new version downloads only what changed and takes over at the menu. Friends races and the leaderboard need internet.
- Tests: `node tools/drive-test.mjs`, `python3 tools/play-test.py`, `python3 tools/friends-test.py`, `python3 tools/duo-test.py`, `python3 tools/lesson-test.py`, `python3 tools/offline-test.py`.

## Switching on the online rooms
In Cloudflare: Workers & Pages, Create application, GitHub, pick this repository. Worker name `isiganwa-rooms`, deploy command `npx wrangler deploy --config server/wrangler.jsonc`, no build command. Save and Deploy. Then put the `workers.dev` address in `src/config.js`, and the site's address in `SITES` in `server/wrangler.jsonc`. With Settings, Builds connected to this repository, every push to `main` updates the server too. A new road also needs its length in `ROADS` in `server/core.js` (a loop also goes in `LOOPS`). Roads marked `off` in `src/main.js` are kept but not shown on the menu.

## Off the road and back

- **Drive anywhere** (`src/rough.js`): there are no invisible walls. A car can leave the road at any place, drive over the real ground, between trees and houses, and join the road again. What stops it is what can be seen: solid things are found by cutting through the drawn shapes at the height of a bumper. More than 330 m from the road, or after a way that leaves out more than a third of a lap, the car is put back on the road. Shallow water can be driven; when the car goes under, it comes back to the road. Around a few quiet places stands an ordinary wall that does not break (`src/quiet.js`).
- **Things that break** (`src/smash.js`): walls, gates, fences, hedges and stalls up to 2.85 m high fly apart when a car drives into them fast enough, and fill the nitro a little. Houses, trees and tall poles stay solid. At the next start everything stands again. A rival who is hit hard spins once round. People go head over heels, get up and wave (`src/life.js`); nobody is hurt.
- **Ways between the houses** (`tools/ways.py`): free ground between houses that leads out again; those places get a lowered kerb so that they can be seen (`ways` in `data/<road>.json`).
- **Standing still** (`src/physics.js`): with no pedal pressed a stopped car stays where it is, also on a hill.
- **The gates** (`src/gate.js`): the banner over the start shows the way from 0 to the finish, then the lap, then FINISH.
- Check: `python3 tools/rough-test.py 4` drives off and back at every fourth open place of all roads.

## Two roads, a jump and a living street
- **Second roads** (`src/forks.js`, `src/fork-road.js`, made by `tools/forks.py`): on eleven loops a real side street leaves the race road and joins it again, fourteen in all. Both ways reach the same finish line, and some are shorter. Places along a second road are counted in the same numbers as the main road, so laps and ranks stay right. Computer drivers choose a road at every junction, friends see which one you took, and every second row of lights lies on the other road.
- **Small roads** (`tools/more-roads.py`): about 45 more ways that leave a loop and come back, drawn as they are: tar, stone paving or red dirt. Most are real streets from OpenStreetMap; where a loop has few, or where a street ends just before the road, a piece of dirt track is our own. There are no signs for them: you see them and know.
- **The bridge at Kicukiro** (`kicukiro-loop`, `src/bridge.js`): KK 15 Road goes over the crossing, and a ramp leads down, under the bridge, round the roundabout and up again. The place and the streets are from the map; height, walls and the flower island are drawn after videos from a friend.
- **The jump** (`src/jump-site.js`): on the Zaria Court road a way leads through an invented building site, up a wooden ramp and over a bed of loose sand. At about 75 km/h or more you fly over the sand; slower cars land in it and lose time.
- **Fuller streets** (`src/world.js`): compound walls where homes stand near the road, big shade trees, and concrete poles with wires on most roads. A friend's driving game showed us how much these do for the feel of a Kigali street; all of it is our own work.
- **People and motos** (`src/life.js`): people walk, motos ride along the edge. People jump clear before a car can reach them. A moto that is touched wobbles, is pushed aside and rides on, and the car slows down. Nobody is ever hurt.

## Open streets
In the "Open streets" mode the walls round the race road are gone: every real street of the area can be driven, and you choose your own way to one of three finishes, or drive freely.
- **The streets** come from OpenStreetMap (through Overture Maps). `tools/streets.py` collects the streets round a loop, joins them at their real crossings, leaves out what can't be reached and what lies near places that don't belong in a game, and writes `data/<road>-streets.json`. Say there which finishes the area has, then add `open:['Name',km]` to the road in `src/main.js`.
- **Driving on them** (`src/open-streets.js`): each piece between two crossings is a "lane" with its own width, surface and edges. A car may be anywhere in the space of all lanes together, so crossings need no special care. The same file finds the way to a finish for the map and for the computer drivers.
- **The race** (`src/open-race.js`): each computer driver picks its own streets. Places go by the metres left to the finish.
- **How they look** (`src/open-draw.js`): tarmac, paving or red earth, kerbs, walls with gates, hedges, poles, lamps, name plates, people and motos.
- **What is our guess**: street widths, walls, gates and hedges, and the surface where the map doesn't say. Some small houses that the open data puts on top of a street are left out.
- **Checks**: `node tools/open-test.mjs zaria-loop 24` drives the streets without graphics, `python3 tools/open-race-test.py remera` (or musanze, gisenyi, pele, biryogo, kimihurura) races to every finish, `python3 tools/open-shot.py out.jpg 51,-1` takes pictures.

## The two finals
Kigali (night, one big lap) opens after a place in the first three on any three roads, Bugesera (sunset, three laps) after a place in the first three in Kigali. All cars are equal and there are no attacks, only nitro.
- **Locks, teams, cups** are in `src/final.js`, the race itself (following in the wind of another car, nitro, the grid from your best lap in Clock) in `src/final-race.js`, the racing car in `src/formula.js`. The settings of each one are the `final` part of its line in `TRIPS` (`src/main.js`).
- **Bugesera** (`src/circuit.js`, `src/track.js`): a circuit of our own, 5.3 km. It is NOT the official drawing of any real circuit. Its shape is a list of points in `src/circuit.js`.
- **Kigali** (`src/kigali-final.js`): one lap of 8.8 km on real streets: the Convention Centre and its hotel, Kimihurura, KN 5 Road, the Kisimenti roundabout, Zaria Court, Amahoro Stadium, BK Arena and back over KG 8 Avenue. Made like every road with `tools/routes.py` (`kigali-final`) and `tools/real.py`. The walls, stand, flags, beams of light and everything that stands on the three roundabouts (flowers, palms, the golden dancers) are our own drawing.
- **How the racing cars steer**: `quick` in `src/physics.js`, only for cars with `quick` in their settings (`src/formula.js`). They answer the keys at once and drift when a side is held. Normal cars don't use it.
- **The music** (`src/music.js`): drums and a tune of our own, made in code while you drive; no song or recording of anybody. A growling bass and deep horns, after the old amakondera, play over the drums. The drums also have a skin and a stick sound that small laptop speakers can play, and engine and wind are quieter in the finals. The notes are in `RIFF`, `HORN`, `BEAT` and `SOLO`; `band()` in `src/main.js` says when each part plays.
- **The show** (`src/show.js`): the start seen from the sky with aeroplanes, five red lights, the podium, and the replay of your best pass. `src/screen.js` is the big screen beside the start.
- Check: `python3 tools/final-test.py locks`, `friends` or `sizes` (they can run at the same time).

## Phones

The game is always shown sideways. On a phone `src/start.js` puts the game in a frame and turns the frame when the phone is held upright, so rotation lock doesn't matter. Open `index.html?game` to get the game without the frame. Check with `python3 tools/phone-test.py` (`LIVE=1` for the real site).

## How it looks

The cars: `src/car-model.js` shapes the yellow hatchback and everything all cars share, `src/garage.js` the four other bodies (Ingwe, Kagoma, Ingagi, Intashya), their names, colours and wheels. They only look different: `src/physics.js` knows one car, so the leaderboard stays fair. To add one: a line in `CARS`, `SHAPES` and `WHEELS`, its details in `shell()`, its name in `CARS` of `server/core.js` and a button in `index.html`, then `python3 tools/car-pictures.py` for the menu pictures. Friends see each other's car; if two choose the same one, the second gets another colour.

`src/look.js` holds the finer looks: valley mist and sun haze, the wet road with lamp and tail light streaks, the street mirrored in the rain (High only, it switches itself off if the computer slows down), buildings sliding over the paint, exhaust flames. `assets/car-shade.js` and `assets/under.webp` are the soft shadows on and under the car, worked out in Blender with `tools/bake-car.py`; run it again if the shape of the car changes.

The road in front of BK Arena (`src/arena-road.js`), the arena's front, the pavement (`assets/paving-zigzag.webp`, cut from a photo by `tools/paving-photo.py`), the paved square (`tools/arena-square.py`), the drain covers, the yellow centre line and the night colours of the Convention Centre dome follow Arnan's own photos of December 2026. The big screen shows the name of the game, because what it really shows changes with every event.

`src/streets.js` holds the streets that follow photos and drone clips taken by a friend of Arnan's (December 2026, used with permission): the arched-roof offices and tall trees on KG 9 Avenue in Nyarutarama, the Kisimenti corner, the palm strip on KN 5 Road, shopping blocks and the car-free street in the city centre, a supermarket in Kimironko. The big roundabout (`src/downtown.js`), the paving of the Convention Centre square and the night look of Amahoro Stadium follow them too. Where a photo did not say exactly where it was taken (the shopping blocks), the look was put on the fitting street nearby. No brand names, faces or number plates.

**Google**: `about.html` is a plain page that search engines can read (the game itself is a picture drawn by code). `robots.txt` and `sitemap.xml` point to it. When the roads change, change the list on that page too.

**Lake, sky and film colours**: `src/water.js` is the lake (waves on every setting, a real mirror image on High, drawn every second picture). `look.js` holds the film colours (`CustomToneMapping`, also on phones) and the cloud shade on the hills. High and 4K have shadows further away (`far` in `Q`) and a sharper picture. Wheels turn into a soft disc at speed (`spin` in `car-model.js`), dirt roads throw up red dust, leaves let light through, and in bends the street blurs sideways (High).

## On a television

`start.js` recognises a television (or open the page with `#tv`; `#notv` takes it back). Then `src/remote.js` runs the whole game with a remote: arrows and OK in the menu, and while driving one press of Up keeps the car going, left and right steer, down brakes, OK is nitro and Back pauses. Some TV browsers keep the arrows for a cursor of their own: then the way the cursor moves counts as the button. Graphics start on Low, are Medium at most and step down by themselves, and materials and pictures get ready one at a time (`prepare` in `main.js`), because a television's browser closes a page that is silent for too long. If the game froze at the last visit, the next one uses a lighter version (`tvLight`). `/tv` is a short address for `#tv`. Test: `python3 tools/tv-test.py`.
