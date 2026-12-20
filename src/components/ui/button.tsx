import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

// The only place button looks are defined (DESIGN.md, Components > Button).
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-pill font-semibold whitespace-nowrap transition-[transform,box-shadow,background-color] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-signal text-void shadow-glow-sm hover:shadow-glow-md hover:scale-[1.03]',
        secondary: 'border-[1.5px] border-pulse text-ink hover:bg-pulse/10',
        ghost: 'text-ink hover:bg-surface-raised',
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
