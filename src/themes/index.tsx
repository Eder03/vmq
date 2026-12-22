import type { ComponentType, ReactNode } from 'react';
import { Crown } from 'lucide-react';
import type { Accent } from '../lib/accent';
import { NightSky } from './genshin/NightSky';
import { KingdomSky } from './kh2/KingdomSky';
import { NeonCity } from './neon/NeonCity';

// A themed accent brings its own backdrop and is always dark (no light toggle). Assets live in public/themes/<name>/.
export type ThemeKit = {
  Backdrop: ComponentType<{ path: string; mondstadt?: boolean }>;
  logo?: ReactNode;
  avatar?: ReactNode;
};

export const THEMES: Partial<Record<Accent, ThemeKit>> = {
  kh2: {
    Backdrop: KingdomSky,
    logo: <Crown aria-hidden className="size-7 fill-accent text-accent" />,
    avatar: <img src="/themes/kh2/icon.jpeg" alt="" className="size-10 rounded-full" />,
  },
  genshin: {
    Backdrop: NightSky,
    logo: <img alt="" className="size-9 rounded-full border border-accent" src="/themes/genshin/icon.webp" />,
    avatar: <img src="/themes/genshin/portrait.webp" alt="" className="size-8 rounded-full bg-surface-raised" />,
  },
  neon: { Backdrop: NeonCity },
};
