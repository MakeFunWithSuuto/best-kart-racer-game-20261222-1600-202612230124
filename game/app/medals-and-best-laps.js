const KEY = 'bobbin-derby';
const blank = () => ({ laps: {}, medals: {}, cups: {}, ghosts: {}, zips: {}, patterns: [], options: { mouse: false, sound: true, chalk: true }, last: { racer: 0, mate: 1, speed: 1 } });

/** Best laps, medals, cup wins and options, kept in this browser only. */
export function openSave() {
  let data = blank();
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (kept) data = { ...data, ...kept, options: { ...data.options, ...kept.options }, last: { ...data.last, ...kept.last } };
  } catch {
    data = blank();
  }
  data.keep = () => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private window: play on without saving */ }
  };
  return data;
}

/** Records a finished race. Returns what was new, so the results can say so. */
export function recordRace(save, { trackId, speed, place, bestLap }) {
  const key = `${trackId}/${speed}`;
  const newLap = !(save.laps[key] <= bestLap);
  if (newLap) save.laps[key] = bestLap;
  const medal = place <= 3 ? 4 - place : 0;
  const newMedal = medal > (save.medals[key] ?? 0);
  if (newMedal) save.medals[key] = medal;
  save.keep();
  return { newLap, newMedal, medal };
}

/** Your best time trial on a track at one speed: { racer, time, trail }. A trail is a list of [x, y, z, heading] taken ten times a second. */
export const bestRun = (save, trackId, speed) => save.ghosts[`${trackId}/${speed}`];

/** Keeps a run as your ghost if it beats the old one. */
export function keepGhost(save, trackId, speed, run) {
  if (bestRun(save, trackId, speed)?.time <= run.time) return false;
  save.ghosts[`${trackId}/${speed}`] = run;
  save.keep();
  return true;
}

/** Remembers which zip cuts you have found. Returns true the first time. */
export function findZip(save, trackId, cut) {
  const key = `${trackId.replace('-mirror', '')}/${cut}`;
  if (save.zips[key]) return false;
  save.zips[key] = 1;
  save.keep();
  return true;
}

/** Medals won on the 24 tracks. Mirrored tracks keep their own records and do not count here. */
export const medalCount = (save) => Object.keys(save.medals).filter((key) => !key.includes('-mirror/') && !key.startsWith('own-')).length;
