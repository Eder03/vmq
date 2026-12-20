import { useEffect, useRef } from 'react';
import { cn } from '../lib/utils';

interface Props {
  /** YouTube embed URL, with or without query string. */
  src: string;
  /** 0–100; leave out to keep the player default. */
  volume?: number;
  /** Show the video (e.g. after the round), otherwise audio only. */
  visible?: boolean;
}

// The one YouTube embed of the app; volume goes through the iframe API.
export default function SongPlayer({ src, volume, visible = false }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (volume === undefined) return;
    const send = () =>
      ref.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [volume] }), '*');
    send();
    // The player ignores commands until it has loaded, so retry a few times after a new song.
    const id = setInterval(send, 500);
    const stop = setTimeout(() => clearInterval(id), 2500);
    return () => { clearInterval(id); clearTimeout(stop); };
  }, [volume, src]);

  if (!src) return null;
  return (
    <iframe
      ref={ref}
      title="YouTube video player"
      src={`${src}${src.includes('?') ? '&' : '?'}enablejsapi=1&version=3`}
      allow="autoplay; encrypted-media"
      className={cn(visible ? 'aspect-video w-full rounded-lg' : 'pointer-events-none absolute size-0 opacity-0')}
    />
  );
}
