interface StatProps {
  label: string;
  value: string | number;
  detail?: string;
  tone?: 'default' | 'green' | 'red' | 'blue';
}

export default function Stat({ label, value, detail, tone = 'default' }: StatProps) {
  const valueToneClass =
    tone === 'green'
      ? 'text-emerald-700'
      : tone === 'red'
      ? 'text-red-700'
      : tone === 'blue'
      ? 'text-blue-700'
      : 'text-slate-900';

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1.5 font-display text-2xl font-bold tracking-tight tabular-nums ${valueToneClass}`}>
        {value}
      </p>
      {detail && <p className="mt-1 text-xs text-slate-500 tabular-nums">{detail}</p>}
    </div>
  );
}
