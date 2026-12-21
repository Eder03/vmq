import * as React from 'react';
import { cn } from '../../lib/utils';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('vmq-card rounded-lg border border-line bg-surface p-6', className)} {...props} />;
}
