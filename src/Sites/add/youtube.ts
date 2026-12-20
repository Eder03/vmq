const YOUTUBE_ID = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

/** YouTube URL to its 11-character video id; '' when the URL has none. */
export function extractYoutubeId(url: string): string {
  return YOUTUBE_ID.exec(url)?.[1] ?? '';
}

/** Comma separated text to a trimmed list without empty entries. */
export function splitList(text: string): string[] {
  return text.split(',').map((s) => s.trim()).filter(Boolean);
}
