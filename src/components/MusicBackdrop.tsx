import { Music, Music2, Sparkle } from 'lucide-react';

export function MusicBackdrop() {
  return (
    <div aria-hidden className="music-backdrop">
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
        {[0, 1, 2, 3, 4].map(i => (
          <path key={i} d={`M-50 ${30+i*22} C430 ${475-i*32} 910 ${-235+i*55} 1490 ${216-i*20}`} />
        ))}
      </svg>
    </div>
  );
}

export function SongArt() {
  return (
    <div aria-hidden className="song-art">
      {['goro', 'builder'].map(name => (
        <div key={name} className={`record record-${name}`}>
          <img alt="" src={`/art/${name}.png`} draggable={false} />
          <Music /><Music2 /><Sparkle />
        </div>
      ))}
    </div>
  );
}
