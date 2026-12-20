import { useEffect, useId, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { useT } from '../../i18n';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';

export interface ChatMessage { username: string; message: string }

// Chat log + input. The parent places it in a side panel (lg) or a bottom sheet (mobile).
export default function Chat({ messages, onSend }: { messages: ChatMessage[]; onSend: (text: string) => void }) {
  const { t } = useT();
  const id = useId();
  const [text, setText] = useState('');
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [messages.length]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div ref={log} role="log" aria-label={t('mp.chat')} className="h-64 min-h-0 flex-1 space-y-1 overflow-y-auto rounded-md bg-surface-raised p-3 lg:h-auto">
        {messages.map((m, i) => <p key={i} className="break-words"><strong>{m.username}:</strong> {m.message}</p>)}
      </div>
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (text) { onSend(text); setText(''); } }}>
        <div className="min-w-0 flex-1 space-y-1">
          <Label htmlFor={id} className="sr-only">{t('mp.chat.message')}</Label>
          <Input id={id} value={text} placeholder={t('mp.chat.placeholder')} onChange={(e) => setText(e.target.value)} />
        </div>
        <Button type="submit" size="icon" aria-label={t('mp.chat.send')}><Send aria-hidden /></Button>
      </form>
    </div>
  );
}
