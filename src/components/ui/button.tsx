import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

// The only place button looks are defined (DESIGN.md, Components > Button).
export const buttonVariants = cva(
  'vmq-button inline-flex items-center justify-center gap-2 rounded-pill font-semibold whitespace-nowrap transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        // Outline: text and border share one color (user feedback 20.12.2026).
        primary: 'vmq-primary border-2 border-accent bg-accent/10 text-accent hover:bg-accent/20',
        secondary: 'vmq-secondary border border-line text-ink hover:border-accent hover:text-accent',
        ghost: 'text-ink hover:bg-surface-raised',
        // Confirm/cancel always green/red, independent of the accent; pair with a Check/X icon.
        confirm: 'border-2 border-hit bg-hit/10 text-hit hover:bg-hit/20',
        cancel: 'border-2 border-miss bg-miss/10 text-miss hover:bg-miss/20',
      },
      size: {
        sm: 'h-11 px-4 text-small', // touch target stays >= 44 px
        md: 'h-11 px-6',
        lg: 'h-14 px-8 text-title',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
Button.displayName = 'Button';
