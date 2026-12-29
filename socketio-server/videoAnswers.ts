type Entry = { _id?: string; songs: { link: string }[] };

// Keep the draw pool unchanged. Build the options once for the whole pool,
// never per round, so an extra title cannot reveal which song is playing.
export function videoAnswers<T extends Entry>(catalog: T[], pool: Entry[]) {
  const byVideo = new Map<string, Set<string>>();
  for (const title of pool) {
    for (const { link } of title.songs) {
      if (link && !byVideo.has(link)) byVideo.set(link, new Set());
    }
  }
  const titles = catalog.filter(({ _id, songs }) => {
    if (!_id) return false;
    let included = false;
    for (const { link } of songs) {
      const ids = byVideo.get(link);
      if (!ids) continue;
      ids.add(_id);
      included = true;
    }
    return included;
  });
  return { titles, byVideo };
}
