// Address of the online rooms and leaderboard. Empty means they are not switched on yet.
const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const SERVER=local?`http://${location.hostname}:8787`:'';
