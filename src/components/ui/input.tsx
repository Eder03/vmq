import * as React from 'react';
import { cn } from '../../lib/utils';

export const inputClass =
  'h-11 w-full rounded-md border border-line bg-surface-raised px-4 text-ink placeholder:text-ink-muted disabled:opacity-50';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(inputClass, className)} {...props} />
));
Input.displayName = 'Input';
