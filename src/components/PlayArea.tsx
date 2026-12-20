import CountdownRing from './CountdownRing';
import GuessBox from './GuessBox';
import RoundResult, { type Result } from './RoundResult';

interface Props {
  remaining: number;
  total: number;
  options: string[];
  onGuess: (game: string) => void;
  locked: boolean;
  result: Result | null;
}

// Center stack of every play screen (DESIGN.md Solo Game): ring → guess box → last-round reveal.
// Solo and multiplayer both render this; multiplayer adds chat, players and podium around it.
export default function PlayArea({ remaining, total, options, onGuess, locked, result }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <CountdownRing remaining={remaining} total={total} />
      <GuessBox options={options} onSubmit={onGuess} locked={locked} focusOnRound />
      <RoundResult result={result} />
    </div>
  );
}
