import { Star } from 'lucide-react';

interface StarsProps {
  value: number;
  onChange?: (rating: number) => void;
  size?: 'sm' | 'md';
  label?: string;
}

export default function Stars({
  value,
  onChange,
  size = 'sm',
  label,
}: StarsProps) {
  const iconClass = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const rounded = Math.round(value);

  if (!onChange) {
    return (
      <div
        className="inline-flex items-center gap-0.5"
        aria-label={label ? `${label}: ${value} out of 5` : `${value} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${
              star <= rounded
                ? 'fill-amber-400 text-amber-500'
                : 'fill-slate-100 text-slate-300'
            }`}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? '' : 's'}`}
            onClick={() => onChange(star)}
            className="rounded p-1 hover:bg-slate-100 transition-colors"
          >
            <Star
              className={`${iconClass} transition-colors ${
                active
                  ? 'fill-amber-400 text-amber-500'
                  : 'fill-slate-100 text-slate-300 hover:text-amber-400'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
