const test = require('node:test');
const assert = require('node:assert/strict');
const { id, reason, inspect } = require('./Check_links.js');
test('VMQ IDs and URLs', () => {
  for (const v of [
    'abcdefghijk',
    'https://youtu.be/abcdefghijk?t=3',
    'https://youtube.com/watch?v=abcdefghijk',
    'https://www.youtube.com/embed/abcdefghijk',
  ])
    assert.equal(id(v), 'abcdefghijk');
  assert.equal(id('https://notyoutube.com/watch?v=abcdefghijk'), null);
});
test('territory and embedding', () => {
  const video = {
    status: { embeddable: true, privacyStatus: 'unlisted', uploadStatus: 'processed' },
    contentDetails: { regionRestriction: { blocked: ['DE'] } },
  };
  assert.equal(reason(video), '');
  video.contentDetails.regionRestriction.blocked = ['AT'];
  assert.match(reason(video), /AT/);
  video.status.embeddable = false;
  assert.match(reason(video), /Einbettung/);
});
test('network failures never mark videos as deleted', async () => {
  await assert.rejects(
    inspect(['abcdefghijk'], async () => {
      throw Error('offline');
    }),
    /offline/,
  );
});
test('suggestions exclude the source and blocked videos', async () => {
  const { suggest } = require('./Check_links.js');
  const api = async (method) =>
    method === 'search'
      ? ['aaaaaaaaaaa', 'bbbbbbbbbbb', 'ccccccccccc'].map((videoId) => ({
          id: { videoId },
          snippet: { title: 'Test' },
        }))
      : [
          { id: 'bbbbbbbbbbb', status: { embeddable: false }, contentDetails: {} },
          { id: 'ccccccccccc', status: { embeddable: true }, contentDetails: {} },
        ];
  const list = await suggest({ oldLink: 'aaaaaaaaaaa', title: 'Test', song: 'Test' }, api);
  assert.deepEqual(
    list.map((r) => r.id),
    ['ccccccccccc'],
  );
});
