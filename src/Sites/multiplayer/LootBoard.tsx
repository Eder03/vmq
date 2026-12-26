import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Clock3,
  Disc3,
  Music2,
  Database,
  X,
} from 'lucide-react';
import type { LootView } from '../../../socketio-server/loot';
import { useT } from '../../i18n';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import type { Client } from './ranking';
import './loot.css';

type Props = { labels:Map<string,string>; state: LootView; clients: Client[]; myId?: string; send: (action: unknown) => void };
const label = (i: number) => 'ABCD'[Math.floor(i / 4)] + ((i % 4) + 1);
const position = ({ x, y }: { x: number; y: number }) => ({ left: x + '%', top: y + '%' });
const exits = [
  { x: 50, y: 0, offset: -4, Icon: ArrowUp },
  { x: 50, y: 100, offset: 4, Icon: ArrowDown },
  { x: 0, y: 50, offset: -1, Icon: ArrowLeft },
  { x: 100, y: 50, offset: 1, Icon: ArrowRight },
];

export default function LootBoard({ labels,state, clients, myId, send }: Props) {
  const { t } = useT();
  const { zone, seconds, players, bag, items, ready, capacity } = state;
  const [selected, select] = useState<number>();
  const current = items.find((i) => i.id === selected);
  const me = players.find((p) => p.id === myId);
  const controls = useRef({ me, send });
  useEffect(() => {
    controls.current = { me, send };
  }, [me, send]);
  useEffect(() => {
    if (zone < 0 || ready) return;
    const held = new Set<string>();
    const move = () => {
      const { me, send } = controls.current;
      if (!me || !held.size) return;
      const axis = (a: string, b: string) => Number(held.has(a) || held.has(b));
      const clamp = (n: number) => Math.min(100, Math.max(0, n));
      send({
        type: 'walk',
        x: clamp(me.x + 16 * (axis('d', 'arrowright') - axis('a', 'arrowleft'))),
        y: clamp(me.y + 16 * (axis('s', 'arrowdown') - axis('w', 'arrowup'))),
      });
    };
    const stop = () => {
      held.clear();
      controls.current.send({ type: 'stop' });
    };
    const key = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (!['w', 'a', 's', 'd', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) return;
      if (e.type === 'keyup') {
        if (held.delete(k) && !held.size) stop();
      } else if (!e.altKey && !e.ctrlKey && !e.metaKey && !document.querySelector('[role=dialog]')) {
        e.preventDefault();
        if (!e.repeat) {
          held.add(k);
          select(undefined);
          move();
        }
      }
    };
    const timer = setInterval(move, 100);
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', key);
    window.addEventListener('blur', stop);
    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', key);
      window.removeEventListener('blur', stop);
    };
  }, [zone, ready]);

  const walk = (x: number, y: number, id?: number) => {
    select(id);
    send({ type: 'walk', x, y });
  };
  const cells = Array.from({ length: 16 }, (_, i) => i);
  const clock = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  return (
    <div className="loot">
      <Card className="loot-info">
        <div className="loot-title">
          <Disc3 aria-hidden />
          Looting
        </div>
        <strong className={seconds <= 10 ? 'text-miss' : 'text-accent'}>
          <Clock3 size={20} />
          {clock}
        </strong>
        {zone >= 0 && (
          <div className="loot-mini" aria-hidden>
            {cells.map((i) => (
              <i key={i} data-here={i === zone}>
                {label(i)}
              </i>
            ))}
          </div>
        )}
        <div className="loot-team">
          <h2>
            {t('loot.players')} · {players.length}
          </h2>
          {players.map((p) => (
            <div key={p.id} className="flex items-center gap-2">
              <span className="truncate">{clients.find((c) => c.id === p.id)?.username}</span>
              <span className="ml-auto">{p.ready ? '✓' : p.count + '/' + capacity}</span>
            </div>
          ))}
        </div>
      </Card>
      <div className="loot-stage">
        <div className="loot-caption">{zone < 0 ? t('loot.spawn') : t('loot.sector') + '  /  ' + label(zone)}</div>
        {zone < 0 ? (
          <div className="loot-zones">
            {cells.map((i) => (
              <button key={i} onClick={() => send({ type: 'spawn', zone: i })}>
                {label(i)}
              </button>
            ))}
          </div>
        ) : (
          <div
            className="loot-map"
            onPointerDown={(e) => {
              if (e.target !== e.currentTarget || ready) return;
              const r = e.currentTarget.getBoundingClientRect();
              walk((100 * (e.clientX - r.left)) / r.width, (100 * (e.clientY - r.top)) / r.height);
            }}
          >
            {exits.map(({ x, y, offset, Icon }) => {
              const dest = zone + offset;
              if (dest < 0 || dest >= 16 || (x === 0 && zone % 4 === 0) || (x === 100 && zone % 4 === 3))
                return null;
              return (
                <button
                  key={dest}
                  className="loot-exit"
                  style={position({ x, y })}
                  disabled={ready}
                  aria-label={t('loot.sector') + ' ' + label(dest)}
                  onClick={() => walk(x, y)}
                >
                  <Icon />
                </button>
              );
            })}
            {items.map((i) => (
              <button
                key={i.id}
                style={position(i)}
                disabled={ready}
                aria-label={i.crate ? t('loot.crate') : labels.get(i.titles[0])}
                data-side={i.x < 30 ? 'left' : i.x > 70 ? 'right' : 'center'}
                className="loot-item"
                data-crate={i.crate}
                data-near={i.near}
                data-active={current === i}
                onClick={() => {
                  if (i.near && !i.crate && bag.length < capacity && !bag.includes(i.titles[0])) {
                    send({ type: 'take', id: i.id, title: i.titles[0] });
                  } else walk(i.x + (i.x > 50 ? -8 : 8), i.y, i.id);
                }}
              >
                {i.crate ? <Database /> : <Music2 />}
                {!i.crate && <span>{labels.get(i.titles[0])}</span>}
              </button>
            ))}
            {players
              .filter((p) => p.zone === zone)
              .map((p) => {
                const c = clients.find((c) => c.id === p.id);
                return (
                  <div key={p.id} className="loot-avatar" data-self={p.id === myId} style={position(p)}>
                    {c?.username.slice(0, 1)}
                    {c?.skin && (
                      <img src={c.skin} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />
                    )}
                    <small>{c?.username}</small>
                  </div>
                );
              })}
          </div>
        )}
        <div className="loot-help">
          {zone < 0
            ? t('loot.choose')
            : ready
              ? t('loot.waiting')
              : current?.near
                ? current.titles.map((title) => (
                    <Button
                      key={title}
                      size="sm"
                      disabled={bag.includes(title) || bag.length >= capacity}
                      onClick={() => send({ type: 'take', id: current.id, title })}
                    >
                      <Music2 />
                      {current.crate ? labels.get(title) : t('loot.take')}
                    </Button>
                  ))
                : t('loot.move')}
        </div>
      </div>
      <Card className="loot-bag">
        <h2>
          {t('loot.bag')} · {bag.length}/{capacity}
        </h2>
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: capacity }, (_, i) => (
            <i key={i} data-filled={i < bag.length} />
          ))}
        </div>
        <ol>
          {bag.map((title) => (
            <li key={title}>
              <Disc3 size={18} />
              <span>{labels.get(title)}</span>
              <Button
                size="icon"
                variant="ghost"
                disabled={ready}
                aria-label={t('loot.drop') + ' ' + labels.get(title)}
                onClick={() => send({ type: 'drop', title })}
              >
                <X />
              </Button>
            </li>
          ))}
        </ol>
        {!bag.length && <p>{t('loot.empty')}</p>}
        <p>{ready ? t('loot.waiting') : bag.length === capacity ? t('loot.full') : t('loot.early')}</p>
        <Button disabled={ready || !bag.length} onClick={() => send({ type: 'ready' })}>
          <Check />
          {t('loot.ready')}
        </Button>
      </Card>
    </div>
  );
}
