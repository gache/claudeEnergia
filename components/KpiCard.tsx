"use client";

import { useState, useEffect, useRef } from "react";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";

/** Anima un número desde su valor anterior hasta `target`. */
function useCountUp(target: number, duration = 500): number {
  const [val, setVal] = useState(target);
  const raf = useRef<number>();
  const prev = useRef(target);
  useEffect(() => {
    const from = prev.current;
    if (from === target) return;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setVal(from + (target - from) * ease);
      if (t < 1) raf.current = requestAnimationFrame(tick);
      else { setVal(target); prev.current = target; }
    };
    raf.current = requestAnimationFrame(tick);
    prev.current = target;
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [target, duration]);
  return val;
}

export type KpiAccent = "brand" | "hc" | "hp" | "violet" | "indigo" | "emerald";

const ACCENT: Record<KpiAccent, { value: string; label: string; iconBg: string; icon: string }> = {
  brand:   { value: "text-brand-700",   label: "text-slate-500",   iconBg: "bg-brand-50",    icon: "text-brand-600"   },
  hc:      { value: "text-hc-700",      label: "text-hc-600",      iconBg: "bg-hc-100",      icon: "text-hc-600"      },
  hp:      { value: "text-hp-700",      label: "text-hp-600",      iconBg: "bg-hp-100",      icon: "text-hp-600"      },
  violet:  { value: "text-violet-700",  label: "text-violet-600",  iconBg: "bg-violet-100",  icon: "text-violet-600"  },
  indigo:  { value: "text-indigo-700",  label: "text-indigo-600",  iconBg: "bg-indigo-100",  icon: "text-indigo-600"  },
  emerald: { value: "text-emerald-700", label: "text-emerald-600", iconBg: "bg-emerald-100", icon: "text-emerald-600" },
};

/** Comparación con el año anterior: variación % y cuánto queda de margen (anterior − actual). */
export type Comparacion = { pct: number; margen: number; unidad: string };

function Tendencia({ c, accent }: { c: Comparacion; accent: KpiAccent }) {
  const cfg = ACCENT[accent];
  const sube = c.pct > 0;
  const baja = c.pct < 0;
  const Flecha = baja ? TrendingDown : sube ? TrendingUp : Minus;
  const superado = c.margen < 0;

  const claseMargen = superado ? `${cfg.value} font-bold`
    : c.margen > 0 ? "text-savings-600 font-bold"
    : "text-slate-400 font-semibold";
  const claseBadge = baja ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
    : sube ? `${cfg.iconBg} ${cfg.icon} border border-slate-100`
    : "bg-slate-50 text-slate-500 border border-slate-200";

  return (
    <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-50 flex-wrap">
      <span className={`flex items-center gap-1 text-xs font-mono font-semibold ${claseMargen}`}>
        <Flecha className="w-3.5 h-3.5" />
        {superado ? `+${Math.abs(c.margen).toFixed(3)} ${c.unidad}` : `${c.margen.toFixed(3)} ${c.unidad}`}
      </span>
      <span className={`px-1.5 py-0.5 rounded-md text-xs font-bold ${claseBadge}`}>
        {sube ? "+" : ""}{Math.abs(c.pct)}%
      </span>
    </div>
  );
}

type Props = {
  label: string;
  value: number;
  unit?: string;
  subLabel?: string;
  comparacion?: Comparacion;
  accent?: KpiAccent;
  icon?: React.ElementType;
  delay?: number;
  decimals?: number;
};

export default function KpiCard({ label, value, unit, subLabel, comparacion, accent = "brand", icon: Icon, delay = 0, decimals = 3 }: Props) {
  const mostrado = useCountUp(value).toFixed(decimals);
  const cfg = ACCENT[accent];

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-card-md p-5 hover:shadow-card-xl hover:-translate-y-1 hover:bg-slate-50/40 transition-all duration-200 group animate-slide-up" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-start justify-between mb-3">
        <p className={`text-sm font-bold uppercase tracking-widest ${cfg.label}`} style={{ fontFamily: "var(--font-jakarta, sans-serif)" }}>{label}</p>
        {Icon && (
          <div className={`w-8 h-8 rounded-lg ${cfg.iconBg} flex items-center justify-center flex-shrink-0 transition-all duration-300`}>
            <Icon className={`w-4 h-4 ${cfg.icon}`} />
          </div>
        )}
      </div>

      <p className={`text-[28px] font-bold tracking-tight leading-none tabular-nums transition-colors duration-300 ${cfg.value}`}>
        {mostrado}
        {unit && <span className="text-sm font-normal text-slate-500 ml-1.5">{unit}</span>}
      </p>

      {subLabel && (
        <p className="text-xs text-slate-600 mt-1 group-hover:text-slate-700 transition-colors">{subLabel}</p>
      )}

      {comparacion && <Tendencia c={comparacion} accent={accent} />}
    </div>
  );
}
