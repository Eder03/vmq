import { useEffect, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '../../components/ui/dialog';
import { useT } from '../../i18n';
import './extras.css';

const challenges = ['speed', 'silence', 'encore', 'year', 'boss'];
const mixes = ['red', 'ice', 'gold'];

function CallingCard() {
  const { t } = useT();
  const [index, setIndex] = useState(() => Math.floor(Math.random() * challenges.length));
  function draw() {
    // A nonzero offset guarantees a different card, including on reopen.
    const offset = 1 + Math.floor(Math.random() * (challenges.length - 1));
    setIndex(current => (current + offset) % challenges.length);
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="shibuya-sticker p5-letter" aria-label={t('home.draw')} onClick={draw}>
          <img alt="" src="/themes/persona/letter.svg" />
        </button>
      </DialogTrigger>
      <DialogContent title={t('home.card')} className="calling-card max-h-[90dvh] overflow-y-auto">
        <div className="calling-title">{t('home.intro')}</div>
        <p aria-live="polite">{t('home.' + challenges[index])}</p>
        <Button onClick={draw}><Shuffle aria-hidden />{t('home.again')}</Button>
      </DialogContent>
    </Dialog>
  );
}

export function ShibuyaExtras() {
  const { t } = useT();
  const [mixIndex, setMixIndex] = useState(0);
  const mix = mixes[mixIndex];
  // Only one caption at a time, even when the stickers are side by side on mobile.
  const [feedback, setFeedback] = useState<number | 'mix'>(0);
  const shots = feedback === 'mix' ? 0 : feedback;
  const captions = ['', 'Espresso!', 'Doppio!', t('home.rush')];

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(0), 1800);
    return () => window.clearTimeout(timer);
  }, [feedback, mix]);

  function remix() {
    setMixIndex(i => (i + 1) % mixes.length);
    setFeedback('mix');
  }

  return (
    <div className="shibuya-extras" data-mix={mix}>
      <CallingCard />
      <button type="button" className="shibuya-sticker p5-record" aria-label={t('home.remix')} onClick={remix}>
        <img alt="" src="/themes/persona/record.svg" />
        <span role="status">
          {feedback === 'mix' && <span key={mix} className="shibuya-pop">{t('home.' + mix)}</span>}
        </span>
      </button>
      <button type="button" className="shibuya-sticker p5-espresso" aria-label={t('home.coffee')}
        data-shots={shots} onClick={() => setFeedback(shots % 3 + 1)}>
        {shots === 3 && (
          <span className="espresso-burst" aria-hidden>
            {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ rotate: i * 36 + 'deg' }} />)}
          </span>
        )}
        <img alt="" src="/themes/persona/espresso.svg" />
        <span role="status">
          {shots > 0 && <span key={shots} className="shibuya-pop">{captions[shots]}</span>}
        </span>
      </button>
    </div>
  );
}
