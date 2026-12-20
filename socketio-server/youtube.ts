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
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  return parseInt(match[1] || '0', 10) * 3600 + parseInt(match[2] || '0', 10) * 60 + parseInt(match[3] || '0', 10);
}
