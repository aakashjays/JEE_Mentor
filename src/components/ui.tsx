import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function ProgressBar({ value, colorClass = "bg-indigo-500", height = "h-2.5" }: { value: number; colorClass?: string; height?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={`w-full rounded-full bg-slate-100 ${height} overflow-hidden`}>
      <div className={`h-full rounded-full transition-all duration-500 ${colorClass}`} style={{ width: `${v}%` }} />
    </div>
  );
}

export function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      {sub && <p className="mt-0.5 text-sm text-slate-500">{sub}</p>}
    </div>
  );
}

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{children}</span>;
}

export function PrimaryButton({ children, onClick, className = "", disabled }: { children: ReactNode; onClick?: () => void; className?: string; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({ children, onClick, className = "", disabled }: { children: ReactNode; onClick?: () => void; className?: string; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-0.5 text-2xl font-extrabold text-slate-900">{value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

/** Simple SVG line chart for mock totals. */
export function ScoreChart({ points, height = 180 }: { points: Array<{ label: string; value: number }>; height?: number }) {
  if (points.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500" style={{ height }}>
        Log your first mock below to see your score trend here.
      </div>
    );
  }
  const W = 640, H = height, PAD = 36;
  const maxV = 300, minV = 0;
  const x = (i: number) => PAD + (i * (W - PAD * 2)) / Math.max(1, points.length - 1 || 1);
  const y = (v: number) => H - PAD - ((v - minV) / (maxV - minV)) * (H - PAD * 2);
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const targetY = y(175);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Mock score trend chart">
      {[0, 100, 200, 300].map((g) => (
        <g key={g}>
          <line x1={PAD} x2={W - PAD} y1={y(g)} y2={y(g)} stroke="#e2e8f0" strokeWidth="1" />
          <text x={PAD - 8} y={y(g) + 4} textAnchor="end" fontSize="11" fill="#94a3b8">{g}</text>
        </g>
      ))}
      <line x1={PAD} x2={W - PAD} y1={targetY} y2={targetY} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="6 4" />
      <text x={W - PAD} y={targetY - 6} textAnchor="end" fontSize="11" fill="#b45309" fontWeight="700">NIT CSE SC working target ≈175</text>
      <path d={line} fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.value)} r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
          <text x={x(i)} y={y(p.value) - 10} textAnchor="middle" fontSize="12" fontWeight="700" fill="#3730a3">{Math.round(p.value)}</text>
          <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="10" fill="#94a3b8">{p.label}</text>
        </g>
      ))}
    </svg>
  );
}
