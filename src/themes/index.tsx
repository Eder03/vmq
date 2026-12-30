import { CatsScene } from './cats/CatsScene';
import type { ComponentType, ReactNode } from 'react';
import { Crown, PawPrint } from 'lucide-react';
import type { Accent } from '../lib/accent';
import { NightSky } from './genshin/NightSky';
import { KingdomSky } from './kh2/KingdomSky';
import { PersonaScene } from './persona/PersonaScene';
import { SignalScene } from './signalis/SignalScene';
import { NeonCity } from './neon/NeonCity';

// A themed accent brings its own backdrop and is always dark (no light toggle). Assets live in public/themes/<name>/.
export type ThemeKit = {
  Backdrop: ComponentType<{ path: string }>;
  logo?: ReactNode;
  avatar?: ReactNode;
  soloPortrait?: string;
  hideSongArt?: boolean;
};

export const THEMES: Partial<Record<Accent, ThemeKit>> = {
  cats: {
    hideSongArt: true,
    Backdrop: CatsScene,
    logo: <PawPrint aria-hidden className="size-7 fill-current" />,
    avatar: <span className="cats-pilot"><img alt="" src="/themes/cats/pilot.jpg" /></span>,
  },
  kh2: {
    hideSongArt: true,
    Backdrop: KingdomSky,
    logo: <Crown aria-hidden className="size-7 fill-accent text-accent" />,
    avatar: <img src="/themes/kh2/icon.jpeg" alt="" className="size-10 rounded-full" />,
  },
  genshin: {
    hideSongArt: true,
    soloPortrait: '/themes/genshin/portrait.webp',
    Backdrop: NightSky,
    logo: <img alt="" className="size-9 rounded-full border border-accent" src="/themes/genshin/icon.webp" />,
    avatar: <img src="/themes/genshin/portrait.webp" alt="" className="size-8 rounded-full bg-surface-raised" />,
  },
  neon: { Backdrop: NeonCity },
  signalis: {
    hideSongArt: true,
    soloPortrait: '/themes/signalis/portrait.webp',
    Backdrop: SignalScene,
    logo: <span className="signal-mark"><img alt="" src="/themes/signalis/mark.png" /></span>,
    avatar: <img alt="" className="signal-portrait" src="/themes/signalis/portrait.webp" />,
  },
  persona: {
    hideSongArt: true,
    Backdrop: PersonaScene,
    logo: (
      <svg className="persona-mask" viewBox="0 0 64 44" aria-hidden>
        <path fill="var(--p5-red)" d="M1 34 19 5 63 0 45 39 15 44l6-9Z" />
        <path fill="white" stroke="#080808" strokeWidth="2"
          d="M2 5 23 10 32 17 42 9 62 3 55 27 41 34 36 31 32 39 27 31 20 34 9 28Z" />
        <path fill="#080808" d="M13 16 24 20 27 26 17 24Z M51 15 40 20 37 26 47 23Z" />
      </svg>
    ),
    avatar: <img alt="" className="size-11 object-contain" src="/themes/persona/futaba.webp" />,
  },
};
