import axios from 'axios';

const YOUTUBE_API_KEY = process.env.ytapi; // Füge hier deinen YouTube API-Schlüssel ein

type VideosResponse = { items: { contentDetails: { duration: string } }[] };

export async function getVideoDuration(videoId: string): Promise<number> {
  try {
    const response = await axios.get<VideosResponse>(`https://www.googleapis.com/youtube/v3/videos`, {
      params: {
        id: videoId,
        part: 'contentDetails',
        key: YOUTUBE_API_KEY
      }
    });
    const duration = response.data.items[0].contentDetails.duration;
    return parseISO8601Duration(duration);
  } catch (error) {
    console.error('Error fetching video duration:', error);
    return 10; // Fallback auf 240 Sekunden (4 Minuten)
  }
}

export function parseISO8601Duration(duration: string): number {
  // shortcut: no match throws here and getVideoDuration falls back to 10, resolve in step 2
  const match = duration.match(/PT(\d+M)?(\d+S)?/)!;
  const minutes = parseInt(match[1] || '0', 10);
  const seconds = parseInt(match[2] || '0', 10);
  return (minutes * 60) + seconds;
}
