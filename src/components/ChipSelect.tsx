import { Button } from './ui/button';

interface Props {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  label: string;
}

// Multi-select as toggle chips; built on Button so it follows the button design.
export default function ChipSelect({ options, value, onChange, label }: Props) {
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o]);
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Button data-silent key={o} type="button" size="sm" variant={value.includes(o) ? 'primary' : 'secondary'} aria-pressed={value.includes(o)} onClick={() => toggle(o)}>
          {o}
        </Button>
      ))}
    </div>
  );
}
