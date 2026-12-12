import { Check, HelpCircle, X } from 'lucide-react';

interface LegendProps {
  compact?: boolean;
}

export default function Legend({ compact = false }: LegendProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${
        compact ? 'text-xs' : 'text-sm'
      } text-slate-700`}
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-emerald-600 bg-emerald-600 text-white">
          <Check className="h-3 w-3" strokeWidth={3} />
        </span>
        <span className="font-medium text-slate-800">Available</span>
        {!compact && <span className="text-slate-500">— Open to sit</span>}
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-red-600 bg-red-600 text-white">
          <X className="h-3 w-3" strokeWidth={3} />
        </span>
        <span className="font-medium text-slate-800">Occupied</span>
        {!compact && <span className="text-slate-500">— Currently in use</span>}
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-500 bg-slate-500 text-white">
          <HelpCircle className="h-3 w-3" strokeWidth={2.5} />
        </span>
        <span className="font-medium text-slate-800">Unknown</span>
        {!compact && <span className="text-slate-500">— Needs fresh report</span>}
      </div>
    </div>
  );
}
