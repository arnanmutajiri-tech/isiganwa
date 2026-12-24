// Address of the online rooms and leaderboard. Empty means they are switched off.
const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const SERVER=local?`http://${location.hostname}:8787`:'https://isiganwa-rooms.arnanmutajiri2005.workers.dev';
