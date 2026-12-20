import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

// side="bottom" turns the dialog into a mobile bottom sheet (chat, skin picker).
export function DialogContent({
  className,
  children,
  side = 'center',
  title,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { side?: 'center' | 'bottom'; title: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-void/80" />
      <DialogPrimitive.Content
        aria-describedby={undefined}
        className={cn(
          'fixed z-50 border border-line bg-surface p-6 text-ink',
          side === 'center'
            ? 'top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg'
            : 'inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-xl',
          className,
        )}
        {...props}
      >
        <DialogPrimitive.Title className="mb-4 font-display text-title">{title}</DialogPrimitive.Title>
        {children}
        <DialogPrimitive.Close className="absolute top-4 right-4 rounded-pill p-2 text-ink-muted hover:bg-surface-raised" aria-label="Close">
          <X className="size-5" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
