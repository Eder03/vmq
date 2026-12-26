export type Title = {
  _id: string;
  game: string;
  mediaType?: string;
  aliases?: string[];
  releaseYear?: number;
  duplicate?: boolean;
};
export type Choice = { id: string; label: string; aliases?: string[] };
export function choices(entries: Title[], t: (key: string) => string): Choice[] {
  const counts = new Map<string, number>();
  for (const e of entries) counts.set(e.game, (counts.get(e.game) ?? 0) + 1);
  return entries.map((e) => ({
    id: e._id,
    label:
      e.game +
      (e.duplicate || counts.get(e.game)! > 1
        ? ' (' + t('media.' + (e.mediaType ?? 'game')) + (e.releaseYear ? ', ' + e.releaseYear : '') + ')'
        : ''),
    aliases: e.aliases,
  }));
}
