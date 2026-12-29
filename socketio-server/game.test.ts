import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, publicSong, newRound, applyGuess, settleRound, roundResult, fastestCorrect, winners, validateName, allReady } from './game.ts';

const zelda = {
  game: 'The Legend of Zelda: Breath of the Wild',
  series: 'Zelda',
  songs: [{ name: 'Main Theme', link: 'abc123', composers: ['Manaka Kataoka'] }],
};
const selected = {
  video: 'https://www.youtube.com/embed/abc123?start=42&autoplay=1&enablejsapi=1',
  currentGame: zelda,
  currentSong: zelda.songs[0],
};

test('publicSong only exposes the video url, never the solution', () => {
  const pub = publicSong(selected);
  assert.deepEqual(pub, { video: selected.video });
  assert.ok(!JSON.stringify(pub).includes('Zelda'));
  assert.ok(!JSON.stringify(pub).includes('Main Theme'));
});

test('normalize ignores case, punctuation and extra spaces', () => {
  assert.equal(normalize('The Legend of Zelda: BotW'), normalize('  the legend of zelda   botw '));
  assert.equal(normalize('Pokémon Red'), normalize('pokemon red'));
  assert.notEqual(normalize('Zelda'), normalize('Zelda II'));
});

test('applyGuess: correct guess scores 1, wrong guess scores 0', () => {
  const round = newRound(zelda.game);
  assert.deepEqual(applyGuess(round, 'p1', 'the legend of zelda breath of the wild'), { accepted: true, points: 1 });
  assert.deepEqual(applyGuess(round, 'p2', 'Super Mario 64'), { accepted: true, points: 0 });
});


test('applyGuess: guesses after the timer and empty guesses are ignored', () => {
  const round = newRound(zelda.game);
  assert.deepEqual(applyGuess(round, 'p1', '   '), { accepted: false, points: 0 });
  round.finished = true;
  assert.deepEqual(applyGuess(round, 'p2', zelda.game), { accepted: false, points: 0 });
});

test('settleRound books points only at the end and closes the round', () => {
  const round = newRound(zelda.game);
  const players = [
    { id: 'p1', username: 'Ana', points: 2 },
    { id: 'p2', username: 'Ben', points: 2 },
  ];
  applyGuess(round, 'p1', 'Super Mario 64');
  applyGuess(round, 'p2', zelda.game);
  applyGuess(round, 'p1', zelda.game);
  applyGuess(round, 'p2', 'Super Mario 64');
  assert.deepEqual(players.map((p) => p.points), [2, 2], 'no points visible during the round');
  settleRound(round, players);
  assert.deepEqual(players.map((p) => p.points), [3, 2]);
  assert.equal(round.finished, true);
  settleRound(round, players);
  assert.deepEqual(players.map((p) => p.points), [3, 2], 'settling twice changes nothing');
});

test('roundResult reveals solution and every guess with its verdict', () => {
  const round = newRound(zelda.game);
  applyGuess(round, 'p1', zelda.game);
  applyGuess(round, 'p2', 'Super Mario 64');
  const clients = [
    { id: 'p1', username: 'Ana', points: 1 },
    { id: 'p2', username: 'Ben', points: 0 },
    { id: 'p3', username: 'Cem', points: 0 },
  ];
  assert.deepEqual(roundResult(selected, round, clients), {
    game: zelda.game,
    series: 'Zelda',
    song: 'Main Theme',
    composers: ['Manaka Kataoka'],
    guesses: [
      { username: 'Ana', guess: zelda.game, correct: true },
      { username: 'Ben', guess: 'Super Mario 64', correct: false },
    ],
    fastestId: 'p1',
  });
});

test('fastestCorrect: earliest held correct guess wins, changing away loses the place', () => {
  const round = newRound(zelda.game);
  assert.equal(fastestCorrect(round), null);
  applyGuess(round, 'p1', 'Super Mario 64', 1);
  assert.equal(fastestCorrect(round), null, 'wrong guesses never win');
  applyGuess(round, 'p2', zelda.game, 2);
  applyGuess(round, 'p3', zelda.game, 3);
  assert.equal(fastestCorrect(round), 'p2');
  applyGuess(round, 'p2', zelda.game, 4);
  assert.equal(fastestCorrect(round), 'p2', 're-sending the same guess keeps the earlier time');
  applyGuess(round, 'p2', 'Super Mario 64', 5);
  applyGuess(round, 'p2', zelda.game, 6);
  assert.equal(fastestCorrect(round), 'p3', 'switching away and back counts from the new guess');
});

test('winners returns every player with the top score', () => {
  const clients = [
    { id: 'a', username: 'A', points: 3 },
    { id: 'b', username: 'B', points: 5 },
    { id: 'c', username: 'C', points: 5 },
  ];
  assert.deepEqual(winners(clients).map((c) => c.id), ['b', 'c']);
  assert.deepEqual(winners([]), []);
});

test('validateName accepts trimmed 1-24 char strings only', () => {
  assert.equal(validateName('  Ann '), 'Ann');
  assert.equal(validateName('a'.repeat(24)), 'a'.repeat(24));
  assert.equal(validateName('a'.repeat(25)), null);
  assert.equal(validateName('   '), null);
  assert.equal(validateName(42), null);
  assert.equal(validateName(undefined), null);
});

test('allReady: the round may start once every player in the lobby reported the song playing', () => {
  const players = [{ id: 'a', username: 'A', points: 0 }, { id: 'b', username: 'B', points: 0 }];
  assert.equal(allReady(new Set(['a']), players), false);
  assert.equal(allReady(new Set(['a', 'b', 'gone']), players), true);
  assert.equal(allReady(new Set(), []), true);
});

import { videoAnswers } from './videoAnswers.ts';
test('only the current video links answers, independently of draw filters', () => {
  const song = {name:'Opening',link:'sharedID001'};
  const other = {name:'Opening',link:'sharedId001'};
  const a = {_id:'a',game:'Game',songs:[song,other]};
  const b = {_id:'b',game:'Anime',songs:[{...song,name:'Track'}]};
  const c = {_id:'c',game:'Movie',songs:[{...song,link:'separate001'}]};
  for(const [picked,alternate] of [[a,b],[b,a]]) {
    const index = videoAnswers([a,b,c],[picked]);
    assert.deepEqual(index.titles.map(t=>t._id),['a','b']);
    const round=newRound(picked._id,index.byVideo.get(song.link));
    assert.equal(applyGuess(round,'1',alternate._id).points,1);
    assert.equal(applyGuess(round,'2',picked._id).points,1);
    assert.equal(applyGuess(round,'3','c').points,0);
  }
  const index=videoAnswers([a,b,c],[a]);
  assert.equal(applyGuess(newRound('a',index.byVideo.get(other.link)),'1','b').points,0);
});
