export const mediaTypes = ['game', 'anime', 'movie', 'series'];
export function metadata(body: Record<string, unknown>) {
  const mediaType = body.mediaType === undefined ? 'game' : body.mediaType;
  if (
    typeof mediaType !== 'string' ||
    !mediaTypes.includes(mediaType) ||
    typeof body.game !== 'string' ||
    !body.game.trim()
  )
    throw Error('Invalid title');
  if (
    body.releaseYear != null &&
    (!Number.isSafeInteger(body.releaseYear) || Number(body.releaseYear) <= 0 || Number(body.releaseYear) > 9999)
  )
    throw Error('Invalid release year');
  for (const key of ['series', 'studio', 'director', 'publisher', 'developer'])
    if (body[key] != null && typeof body[key] !== 'string') throw Error('Invalid text');
  for (const values of [body.platforms, body.genres])
    if (values != null && (!Array.isArray(values) || values.some((v) => typeof v !== 'string')))
      throw Error('Invalid list');
  if (
    body.aliases !== undefined &&
    (!Array.isArray(body.aliases) || body.aliases.some((a) => typeof a !== 'string'))
  )
    throw Error('Invalid aliases');
  return {
    mediaType,
    game: body.game.trim(),
    series: body.series,
    platforms: body.platforms,
    genres: body.genres,
    publisher: body.publisher,
    developer: body.developer,
    ...(body.aliases !== undefined && { aliases: body.aliases }),
    ...(body.releaseYear !== undefined && { releaseYear: body.releaseYear }),
    ...(mediaType !== 'game' && { studio: body.studio, director: body.director }),
  };
}
export function songFields(song: Record<string, unknown>, mediaType: string) {
  if (typeof song.name !== 'string' || !song.name.trim() || typeof song.link !== 'string' || !song.link.trim())
    throw Error('Invalid song');
  if (
    mediaType === 'anime' &&
    (typeof song.songType !== 'string' || !['opening', 'ending', 'ost', 'insert'].includes(song.songType))
  )
    throw Error('Invalid anime song');
  if (
    song.artists !== undefined &&
    (!Array.isArray(song.artists) || song.artists.some((v) => typeof v !== 'string'))
  )
    throw Error('Invalid artists');
  const screen = mediaType === 'movie' || mediaType === 'series';
  if (screen && song.songType !== 'ost' && song.songType !== 'song') throw Error('Choose song or OST');
  const optional = (key: string) => {
    const n = song[key];
    if (n == null || n === '') return null;
    if (!Number.isSafeInteger(n) || Number(n) < 1) throw Error('Invalid number');
    return n;
  };
  return {
    name: song.name,
    link: song.link,
    composers: mediaType === 'game' || song.songType === 'ost' ? song.composers : [],
    ...(screen && { songType: song.songType }),
    songapproved: song.songapproved === true,
    ...(mediaType !== 'game' && song.songType === 'ost'
      ? { artists: [] }
      : song.artists !== undefined
        ? { artists: song.artists }
        : {}),
    ...(mediaType === 'anime' && {
      songType: song.songType,
      season: optional('season'),
      number: optional('number'),
    }),
  };
}
export function toMusicDoc(body: Record<string, unknown>) {
  const info = metadata(body);
  if (!Array.isArray(body.songs) || !body.songs.length) throw Error('Song required');
  const songs = body.songs.map((s) => songFields(s, info.mediaType));
  if (new Set(songs.map((s) => s.link)).size !== songs.length) throw Error('Duplicate song');
  return { ...info, songs, approved: false };
}
