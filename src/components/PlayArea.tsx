import type { Choice } from '../lib/titles';
import { useState } from 'react';
import { useT } from '../i18n';
import CountdownRing from './CountdownRing';
import GuessBox from './GuessBox';
import { HeroVideoDialog } from './magicui/hero-video-dialog';
import RoundResult, { type Result } from './RoundResult';
import SongPlayer from './SongPlayer';

interface Props {
  remaining: number;
  total: number;
  options: string[] | Choice[];
  onGuess: (game: string) => void;
  locked: boolean;
  result: Result | null;
  /** YouTube embed URL of the current song ('' while none). */
  video: string;
  /** After the round: show the video where the countdown was. */
  reveal: boolean;
  inlineReveal?: boolean;
  volume?: number;
  onPlaying?: () => void;
}

const thumbnail = (video: string) => `https://i.ytimg.com/vi/${/embed\/([\w-]{11})/.exec(video)?.[1] ?? ''}/hqdefault.jpg`;

// Center stack of every play screen: countdown (or the video after the round) → guess box → last-round reveal.
// Solo and multiplayer both render this; multiplayer adds chat, players and podium around it.
export default function PlayArea({ remaining, total, options, onGuess, locked, result, video, reveal, inlineReveal, volume, onPlaying }: Props) {
  const { t } = useT();
  const [watching, setWatching] = useState(false);
  return (
    <div className="play-area mx-auto flex w-full max-w-xl flex-col gap-3">
      <div className="mx-auto flex aspect-video w-full max-w-[clamp(21rem,48svh,28rem)] items-center justify-center">
        {reveal && video ? (
          !inlineReveal && (
            <HeroVideoDialog
              videoSrc={video} thumbnailSrc={thumbnail(video)} thumbnailAlt={t('result.video')}
              onOpenChange={setWatching} className="aspect-video h-full max-w-full"
            />
          )
        ) : (
          <CountdownRing remaining={remaining} total={total} />
        )}
        <SongPlayer visible={inlineReveal && reveal} src={video} volume={volume} paused={watching && reveal} onPlaying={onPlaying} />
      </div>
      <GuessBox options={options} onSubmit={onGuess} locked={locked} focusOnRound />
      <div className={video ? 'round-result h-36 overflow-y-auto rounded-lg' : 'round-result'}>
        <RoundResult result={result} />
      </div>
    </div>
  );
}
