import { ObjectId } from 'mongodb';
import { Router } from 'express';
import { randomInt } from 'node:crypto';
import { getDb } from './db/conn.ts';

const clock = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Vienna', dateStyle: 'short' });
export const viennaDay = (time = Date.now()) => clock.format(time);
// Find the first instant of the next local date, including 23/25-hour days.
export function midnight(now: number) {
  const day = viennaDay(now);
  let low = now,
    high = now + 26 * 3600000;
  while (high - low > 1) {
    const mid = Math.floor((high + low) / 2);
    if (viennaDay(mid) === day) low = mid;
    else high = mid;
  }
  return high;
}
const stages = [0.1, 0.5, 2, 8, 15];
type Progress = { points: number; results: number[]; step: number };
export function judge(guess: string, id: string, series?: string, target?: string,
  video?: { link: string; songs?: { link: string }[] }) {
  if (!guess) return 'skip';
  if (guess === id || (video?.link && video.songs?.some(s => s.link === video.link))) return 'hit';
  const key = series?.trim().toLowerCase();
  return key && key === target?.trim().toLowerCase() ? 'near' : 'miss';
}
type Attempt = { round: number; step: number; guess: string; status: ReturnType<typeof judge> };
type Run = Progress & {
  history?: Attempt[];
  _id: string;
  day: string;
  name: string;
  skin: string;
  revision: number;
};
type Track = { id: string; title: string; name: string; link: string };
export function advance(run: Progress, hit: boolean) {
  if (run.results.length >= 3) throw Error('Finished');
  const gain = hit ? stages.length - run.step : 0;
  const done = hit || run.step === stages.length - 1;
  return {
    points: run.points + gain,
    step: done ? 0 : run.step + 1,
    results: done ? [...run.results, gain] : run.results,
  };
}

async function draw(day: string) {
  const db = getDb();
  const days = db.collection<{ _id: string; tracks: Track[] }>('DailyChallenges');
  const existing = await days.findOne({ _id: day });
  if (existing) return existing.tracks;
  const pool = await db
    .collection('Music')
    .find({ game: { $type: 'string' } }, { projection: { game: 1, 'songs.name': 1, 'songs.link': 1 } })
    .toArray();
  const tracks: Track[] = [];
  while (pool.length && tracks.length < 3) {
    const [entry] = pool.splice(randomInt(pool.length), 1);
    const songs = (entry.songs ?? []).filter(
      (s: Track) => /^[\w-]{11}$/.test(s?.link) && !tracks.some((t) => t.link === s.link),
    );
    if (!songs.length) continue;
    const { name, link } = songs[randomInt(songs.length)];
    tracks.push({ id: String(entry._id), title: entry.game, name, link });
  }
  if (tracks.length !== 3) throw Error('Insufficient catalog');
  await days.updateOne({ _id: day }, { $setOnInsert: { tracks } }, { upsert: true });
  return (await days.findOne({ _id: day }))!.tracks;
}

export const daily = Router();
daily.post('/daily', async (req, res) => {
  try {
    const { token, day: requested, name, skin, guess, revision } = req.body;
    if (typeof token !== 'string' || !/^[-a-f0-9]{36}$/.test(token)) return res.sendStatus(400);
    const day = viennaDay();
    const runs = getDb().collection<Run>('DailyRuns');
    const _id = day + '_' + token;
    if (req.body.statusOnly === true) {
      const finished = await runs.findOne({ _id, 'results.2': { $exists: true } }, { projection: { _id: 1 } });
      return res.json({ day, finished: !!finished, resetAt: midnight(Date.now()) });
    }
    let run = await runs.findOne({ _id });
    if (
      !run &&
      requested === day &&
      typeof name === 'string' &&
      name.trim() &&
      typeof skin === 'string' &&
      /^(?:\/skins\/[123]\.png|https:\/\/(?:github\.com|raw\.githubusercontent\.com)\/Eder03\/vmq_skins\/[^#]{1,400})$/.test(
        skin,
      )
    ) {
      await runs.updateOne(
        { _id },
        {
          $setOnInsert: {
            day,
            name: name.trim().slice(0, 32),
            skin,
            revision: 0,
            points: 0,
            results: [],
            step: 0,
          },
        },
        { upsert: true },
      );
      run = await runs.findOne({ _id });
    }
    if (!run) return res.json({ day });
    const tracks = await draw(day);
    const current = tracks[run.results.length];
    if (current && requested === day && revision === run.revision && typeof guess === 'string') {
      const music = getDb().collection('Music');
      if (guess && !/^[a-f0-9]{24}$/.test(guess)) return res.sendStatus(400);
      const [source, target] = guess && guess !== current.id ? await Promise.all([
        music.findOne({ _id: new ObjectId(guess) }, { projection: { series: 1, 'songs.link': 1 } }),
        music.findOne({ _id: new ObjectId(current.id) }, { projection: { series: 1 } }),
      ]) : [];
      const status = judge(guess, current.id, source?.series, target?.series, {
        link: current.link, songs: source?.songs,
      });
      const history: Attempt[] = [
        ...(run.history ?? []),
        { round: run.results.length, step: run.step, guess, status },
      ];
      const next = { ...advance(run, status === 'hit'), history };
      await runs.updateOne({ _id, revision }, { $set: next, $inc: { revision: 1 } });
      run = (await runs.findOne({ _id }))!;
    }
    const track = tracks[run.results.length];
    const board = track
      ? []
      : await runs
          .find({ day, 'results.2': { $exists: true } })
          .sort({ points: -1, name: 1 })
          .project({ _id: 0, name: 1, skin: 1, results: 1, points: 1 })
          .toArray();
    const { results, step, points } = run;
    res.json({
      day,
      run: {
        name: run.name,
        skin: run.skin,
        revision: run.revision,
        results,
        points,
        step,
        stages,
        link: track?.link,
        history: run.history ?? [],
        answers: tracks.slice(0, results.length).map(({ title, name, link }) => ({ title, name, link })),
        board,
      },
    });
  } catch (e) {
    console.error('Daily challenge failed', e);
    res.sendStatus(503);
  }
});
