import { useEffect, useRef } from 'react';

interface Props {
  /** YouTube embed URL, with or without query string. */
  src: string;
  visible?: boolean;
  /** 0–100; leave out to keep the player default. */
  volume?: number;
  /** Pause/resume, e.g. while the same video plays in the reveal dialog. */
  paused?: boolean;
  /** Called once per song when YouTube reports it playing (or after a 6 s fallback, e.g. autoplay blocked). */
  onPlaying?: () => void;
}

const PLAYING = 1;
const FALLBACK_MS = 6000;

// The same YouTube player stays mounted through the reveal; volume, pause and play state go through the iframe API.
export default function SongPlayer({ src, visible, volume, paused = false, onPlaying }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const onPlayingRef = useRef(onPlaying);
  useEffect(() => { onPlayingRef.current = onPlaying; });

  // YouTube iframe API: say "listening", then wait for playerState 1 from this iframe.
  useEffect(() => {
    if (!src) return;
    let done = false;
    const fire = () => { clearInterval(hello); if (!done) { done = true; onPlayingRef.current?.(); } };
    const onMessage = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || typeof e.data !== 'string') return;
      try {
        const msg = JSON.parse(e.data) as { event?: string; info?: number | { playerState?: number } };
        const state = typeof msg.info === 'number' ? msg.info : msg.info?.playerState;
        if ((msg.event === 'onStateChange' || msg.event === 'infoDelivery') && state === PLAYING) fire();
      } catch { /* not a player message */ }
    };
    const listen = () => ref.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
    window.addEventListener('message', onMessage);
    const hello = setInterval(listen, 500);
    const fallback = setTimeout(fire, FALLBACK_MS);
    return () => { done = true; window.removeEventListener('message', onMessage); clearInterval(hello); clearTimeout(fallback); };
  }, [src]);

  const command = (func: string, args: unknown[] = []) =>
    ref.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  const wasPaused = useRef(paused);
  useEffect(() => {
    if (paused === wasPaused.current) return;
    wasPaused.current = paused;
    command(paused ? 'pauseVideo' : 'playVideo');
  });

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
      tabIndex={-1}
      className={visible
        ? 'pointer-events-none mx-auto aspect-video w-full max-w-md rounded-md'
        : 'pointer-events-none absolute size-0 opacity-0'}
    />
  );
}
