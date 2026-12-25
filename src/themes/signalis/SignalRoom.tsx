import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useT } from '../../i18n';
import { Button } from '../../components/ui/button';
import './room.css';

export function UnitBadge() {
  return (
    <div className="unit-badge" aria-hidden>
      <svg viewBox="0 0 100 48" fill="currentColor">
        <path fill="#827e76" d="M0 10h36v6H8z M100 10H64v6h28z M12 20h24v5H20z M88 20H64v5h16z" />
        <path fill="#28bde5" d="M40 25h5v13h-5z M55 25h5v13h-5z M48 24h4v23h-4z" />
        <path d="M47 4h6v6h6v6h-6v6h-6v-6h-6v-6h6z" />
      </svg>
      <span>LST<b>R</b></span>
    </div>
  );
}

export function SignalStatus({ children }: { children: ReactNode }) {
  const { t } = useT();
  return (
    <aside className="signal-status">
      <div className="signal-monitor">
        <h2>{t('mp.status')}</h2>
        <div aria-hidden>
          <img alt="" src="/themes/signalis/portrait.webp" />
          <svg viewBox="0 0 120 50" fill="none" stroke="white" strokeWidth="2">
            <path pathLength="100" d="M0 32h12l4-7 4 7h8l5-25 5 38 5-18 4 5h10l4-5 4 5h55" />
          </svg>
        </div>
      </div>
      {children}
    </aside>
  );
}

// Keep the full player list accessible by touch, keyboard and inventory arrows.
export function SignalRoster({ children }: { children: ReactNode[] }) {
  const { t } = useT();
  const list = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  useEffect(() => {
    const row = list.current;
    if (!row) return;
    const measure = () => setEdges({ start: row.scrollLeft <= 1, end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 1 });
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    row.addEventListener('scroll', measure);
    measure();
    return () => { observer.disconnect(); row.removeEventListener('scroll', measure); };
  }, [children.length]);

  function scroll(direction: number) {
    const row = list.current;
    if (row) row.scrollBy({ left: direction * row.clientWidth });
  }
  return (
    <section className="signal-roster" aria-label={t('mp.players')}>
      <Button variant="ghost" size="icon" aria-label={t('mp.prev')} disabled={edges.start} onClick={() => scroll(-1)} />
      <ul ref={list}>
        {children}
        {Array.from({ length: Math.max(0, 4 - children.length) }, (_, i) => <li aria-hidden key={'slot-' + i} className="empty-slot" />)}
      </ul>
      <Button variant="ghost" size="icon" aria-label={t('mp.next')} disabled={edges.end} onClick={() => scroll(1)} />
    </section>
  );
}
