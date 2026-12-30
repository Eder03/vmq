import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Cat, ChevronLeft, ChevronRight, Heart, MessageSquare, RotateCcw, Sparkles, X } from 'lucide-react';
import Chat, { type ChatMessage } from '../../Sites/multiplayer/Chat';
import Celebration from '../../components/Celebration';
import { useT } from '../../i18n';
import { PointerTrail } from '../PointerTrail';
import './cats.css';

export function CatsScene({ path }: { path: string }) {
  return (
    <>
      <div aria-hidden className={path === '/' ? 'cats-scene' : 'cats-scene cabin'} />
      <PointerTrail className="cats-trail" />
    </>
  );
}

// The targets share the storefront's coordinate system, including when its sides are cropped.
const kittens = [
  { left: '36.4%', top: '95.5%', width: '3%', height: '6%' },
  { left: '55.7%', top: '88%', width: '7%', height: '12%' },
  { left: '69.5%', top: '77.7%', width: '4%', height: '10%' },
];

export function CatsMenu({ children }: { children: ReactNode }) {
  const { t } = useT();
  const [found, setFound] = useState<number[]>([]);
  const complete = found.length === kittens.length;
  return (
    <div className="cats-menu">
      {complete && <Celebration />}
      <div className="cats-street">
        {kittens.map((position, i) => (
          <button key={i} style={position} className="cats-target" disabled={found.includes(i)}
            aria-label={t('cats.cat', { n: i + 1 })} onClick={() => setFound(prev => [...prev, i])}>
            {found.includes(i) && <Heart aria-hidden />}
          </button>
        ))}
      </div>
      <h1 className="cats-title"><span>VMQ</span><small>Full of Cats</small></h1>
      {children}
      <div className="cats-count">
        {complete ? <Sparkles aria-hidden /> : <Cat aria-hidden />}
        <span role="status">{t(complete ? 'cats.found' : 'cats.find')} {found.length}/{kittens.length}</span>
        {complete && <button aria-label={t('cats.reset')} onClick={() => setFound([])}><RotateCcw aria-hidden /></button>}
      </div>
    </div>
  );
}

interface RoomProps {
  room: string;
  playing: boolean;
  hud: ReactNode;
  players: ReactNode[];
  messages: ChatMessage[];
  onSend: (text: string) => void;
  children: ReactNode;
}

export function CatsRoom({ room, playing, hud, players, messages, onSend, children }: RoomProps) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(0);
  const chatId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const last = messages.at(-1);
  const [edges, setEdges] = useState({ start: true, end: true });
  useEffect(() => {
    const list = row.current;
    if (!list) return;
    const measure = () => setEdges({
      start: list.scrollLeft <= 1,
      end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
    });
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    list.addEventListener('scroll', measure);
    measure();
    return () => {
      observer.disconnect();
      list.removeEventListener('scroll', measure);
    };
  }, [players.length]);

  const closeChat = useCallback(() => {
    setSeen(messages.length);
    setOpen(false);
    toggle.current?.focus();
  }, [messages.length]);

  useEffect(() => {
    if (!open) return;
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && event.target instanceof Element && event.target.closest('.cats-comms')) closeChat();
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open, closeChat]);

  function scrollCrew(direction: number) {
    const list = row.current;
    if (list) list.scrollBy({ left: direction * list.clientWidth });
  }
  return (
    <div className="cats-room" data-playing={playing}>
      <div className="cats-cockpit">
        <h1 className="cats-title">
          <span title={room}>{room}</span>
          {!playing && <small><Cat aria-hidden />{t('mp.players')} · {players.length}</small>}
        </h1>
        <div className="cats-score">{hud}</div>
        {children}
        <div className="cats-radio" aria-hidden>
          <span className="cats-pilot"><img alt="" src="/themes/cats/pilot.jpg" /></span>
          {Array.from({ length: 17 }, (_, i) => (
            <i key={i} style={{ animationDelay: -i * .17 + 's', height: (20 + i * 31 % 50) + '%' }} />
          ))}
        </div>
      </div>
      <div className="cats-dock">
        <section className="cats-crew" aria-label={t('mp.players')}>
          <button disabled={edges.start} aria-label={t('mp.prev')} onClick={() => scrollCrew(-1)}><ChevronLeft /></button>
          <ul ref={row}>{players}</ul>
          <button disabled={edges.end} aria-label={t('mp.next')} onClick={() => scrollCrew(1)}><ChevronRight /></button>
        </section>
        <div className="cats-comms">
          <button
            className="cats-talk" ref={toggle} aria-controls={chatId} aria-expanded={open}
            aria-label={t('mp.chat')} onClick={() => open ? closeChat() : setOpen(true)}
          >
            {open ? <X /> : <MessageSquare />}
            <span>{t('mp.chat')}</span>
            {!open && messages.length > seen && <b>{messages.length - seen}</b>}
          </button>
          {!open && last && messages.length > seen && (
            <button className="cats-bubble" onClick={() => setOpen(true)}>
              <strong>{last.username}</strong> {last.message}
            </button>
          )}
          <div className="cats-chat" id={chatId} aria-hidden={!open}>
            <Chat messages={messages} onSend={onSend} />
          </div>
        </div>
      </div>
    </div>
  );
}
