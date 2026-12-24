# Isiganwa
A 3D racing game on real Rwandan roads. No build step: open `index.html` through any web server.

- `src/` the game. `world.js` draws the roads, `physics.js` the car, `race.js` and `powers.js` the races and power-ups, `net.js` the online rooms, `duo.js` two players on one computer, `places.js` the real buildings.
- `server/` the online rooms and leaderboard (Cloudflare Workers, free plan). `src/config.js` holds its address.
- `data/` roads, hills and buildings from OpenStreetMap contributors and Overture Maps (ODbL).
- Tests: `node tools/drive-test.mjs`, `python3 tools/play-test.py`, `python3 tools/friends-test.py`, `python3 tools/duo-test.py`.

## Switching on the online rooms
In Cloudflare: Workers & Pages, Create application, GitHub, pick this repository. Worker name `isiganwa-rooms`, deploy command `npx wrangler deploy --config server/wrangler.jsonc`, no build command. Save and Deploy. Then put the `workers.dev` address in `src/config.js`, and the site's address in `SITES` in `server/wrangler.jsonc`.
