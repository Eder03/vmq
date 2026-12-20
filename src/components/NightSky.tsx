import { Sparkle } from 'lucide-react';

export function NightSky({ path }: { path: string }) {
  const home = path === '/';
  const adding = path === '/addsong' || path === '/addgame';
  return (
    <div aria-hidden className={`night-sky ${home ? 'city' : ''}`}>
      <div className="starlight">
        {Array.from({ length: 28 }, (_, i) => (
          <Sparkle key={i} size={5 + i % 4 * 3} fill="currentColor"
            style={{ left: (i * 37 + 3) % 99 + '%', top: (i * i * 7 + 13 * i) % 83 + '%', animationDelay: -i * .53 + 's' }} />
        ))}
      </div>
      {(home || adding) && (
        <div className={home ? 'companions' : 'companions scribes'}>
          <img alt="" src={home ? '/genshin/venti.png' : '/genshin/kazuha.png'} />
          <img alt="" src={home ? '/genshin/paimon.png' : '/genshin/hu_tao.png'} />
        </div>
      )}
    </div>
  );
}

export function NightEmblem() {
  return (
    <div className="night-emblem">
      <svg viewBox="0 0 400 240" aria-hidden fill="none" stroke="currentColor">
        <circle cx="200" cy="120" r="109" strokeDasharray="1 6" />
        <circle cx="200" cy="120" r="100" />
        <path d="M92 120L200 12L308 120L200 228Z" opacity=".55" />
        <path d="M12 120H90M310 120H388M120 59H280M120 181H280" />
        {[12,90,310,388].map(x => <path key={x} d={`M${x} 111l5 9-5 9-5-9z`} fill="currentColor" />)}
        <path fill="currentColor" d="M200 25l5 19 13 5-13 5-5 19-5-19-13-5 13-5zM200 168l5 10 10 3-10 3-5 11-5-11-10-3 10-3z" />
      </svg>
      <h1>VMQ</h1>
    </div>
  );
}
