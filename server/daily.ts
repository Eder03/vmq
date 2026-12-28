import { Router } from 'express';
import { randomInt } from 'node:crypto';
import { getDb } from './db/conn.ts';

const clock = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Vienna', dateStyle: 'short' });
export const viennaDay = (time = Date.now()) => clock.format(time);
const stages = [0.1, 0.5, 2, 8, 15];
type Progress = { points: number; results: number[]; step: number };
type Run = Progress & { _id: string; day: string; name: string; skin: string; revision: number };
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
      const next = advance(run, current.id === guess);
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
        answers: tracks.slice(0, results.length).map(({ title, name }) => ({ title, name })),
        board,
      },
    });
  } catch (e) {
    console.error('Daily challenge failed', e);
    res.sendStatus(503);
  }
});
