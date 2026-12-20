import { useId } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> & { label: string };

// Label + Input pair, so every form field is wired with htmlFor/id the same way.
export default function Field({ label, ...props }: Props) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </div>
  );
}
