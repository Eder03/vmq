import test from 'node:test';
import assert from 'node:assert/strict';
import { midnight, judge, viennaDay, advance } from './daily.ts';
test('Vienna midnight in summer and winter', () => {
  for (const instant of ['2026-07-01T22:00:00Z', '2026-01-01T23:00:00Z']) {
    const time = Date.parse(instant);
    assert.equal(viennaDay(time - 1).slice(-2), '01');
    assert.equal(viennaDay(time).slice(-2), '02');
  }
});
test('skips and misses advance, third result closes the day', () => {
  let run = { points: 0, results: [] as number[], step: 0 };
  for (const hit of [false, true, true, false, false, false, false, false]) run = advance(run, hit);
  assert.deepEqual(run.results, [4, 5, 0]);
  assert.equal(run.points, 9);
  assert.throws(() => advance(run, true));
});
test('exact answers win, only matching nonempty franchises give a hint', () => {
  assert.equal(judge('a', 'a', '', ''), 'hit');
  assert.equal(judge('b', 'a', ' Mario ', 'mario'), 'near');
  assert.equal(judge('b', 'a', '', ''), 'miss');
  assert.equal(judge('b', 'a', 'Mario', 'Mario Kart'), 'miss');
  assert.equal(judge('', 'a', '', ''), 'skip');
});
test('countdown follows short and long Vienna days', () => {
  for (const [date, hours] of [
    ['2026-03-28T23:00:00Z', 23],
    ['2026-10-24T22:00:00Z', 25],
  ] as const) {
    const start = Date.parse(date);
    assert.equal(midnight(start) - start, hours * 3600000);
  }
});

test('the current video also wins under a different title, before franchise scoring',()=>{
 const video={link:'sharedID001',songs:[{link:'sharedID001'}]}
 assert.equal(judge('b','a','same','same',video),'hit')
 assert.equal(judge('b','a','same','same',{...video,link:'sharedId001'}),'near')
 assert.equal(judge('b','a','','',{...video,link:'otherLink01'}),'miss')
})
