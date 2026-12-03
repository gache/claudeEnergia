"use client";

import { useState, useEffect, useRef } from "react";
import { movimientoReducido } from "@/components/chart/tema";

import { numero, flecha } from "@/lib/formato";
import Tarjeta from "@/components/ui/Tarjeta";
/** Anima un número desde su valor anterior hasta `target`. */
function useCountUp(target: number, duration = 450): number {
  const [val, setVal] = useState(target);
  const raf = useRef<number>();
  const prev = useRef(target);
  useEffect(() => {
    const from = prev.current;
    if (from === target) return;
    if (movimientoReducido()) { setVal(target); prev.current = target; return; }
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

/** Color de una tarjeta: HC azul, HP rojo, total violeta; brand para lo neutro (p. ej. la diferencia). */
export type KpiAccent = "brand" | "hc" | "hp" | "violet";

const ACCENT: Record<KpiAccent, { value: string; label: string; iconBg: string; icon: string }> = {
  brand:   { value: "text-brand-700",   label: "text-slate-600",   iconBg: "bg-white",       icon: "text-brand-600"   },
  hc:      { value: "text-hc-700",      label: "text-hc-700",      iconBg: "bg-hc-100",      icon: "text-hc-600"      },
  hp:      { value: "text-hp-700",      label: "text-hp-700",      iconBg: "bg-hp-100",      icon: "text-hp-600"      },
  violet:  { value: "text-violet-700",  label: "text-violet-700",  iconBg: "bg-violet-100",  icon: "text-violet-600"  },
};

/** Comparación con el año anterior: variación % y cuánto queda de margen (anterior − actual). */
export type Comparacion = {
  pct: number; margen: number; unidad: string;
  /** El periodo comparado aún no ha terminado: la variación no es un ahorro ni un exceso, así que va en gris. */
  parcial?: boolean;
};

/** Diferencia con el periodo anterior: magnitud en kWh (o €) y su % con flecha, que indica si subió o bajó. */
function Tendencia({ c }: { c: Comparacion }) {
  const tono = c.parcial ? "text-slate-500 bg-slate-50 border-slate-200"
    : c.pct < 0 ? "text-savings-700 bg-savings-50 border-savings-200"
    : c.pct > 0 ? "text-hp-700 bg-hp-50 border-hp-100"
    : "text-slate-500 bg-slate-50 border-slate-200";

  return (
    <div className="pt-3 border-t border-black/5">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs font-mono font-semibold text-slate-700">
          {numero(Math.abs(c.margen), 3)} {c.unidad}
        </span>
        <span className={`px-1.5 py-0.5 rounded-md text-xs font-bold border ${tono}`}>
          {flecha(c.pct)} {Math.abs(c.pct)}%
        </span>
        {c.parcial && <span className="text-[11px] font-semibold text-slate-500">parcial</span>}
      </div>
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
  decimals?: number;
};

export default function KpiCard({ label, value, unit, subLabel, comparacion, accent = "brand", icon: Icon, decimals = 3 }: Props) {
  const mostrado = numero(useCountUp(value), decimals);
  const cfg = ACCENT[accent];

  return (
    <Tarjeta data-kpi acento={accent} interactiva className="p-5 tarjeta-hover group flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <p className={`text-sm font-bold uppercase tracking-widest ${cfg.label}`}>{label}</p>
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

      {comparacion && (
        <>
          {/* Empuja la comparación al fondo para alinear las tarjetas, pero nunca deja menos de 12 px. */}
          <div data-separador aria-hidden className="flex-1 min-h-3" />
          <Tendencia c={comparacion} />
        </>
      )}
    </Tarjeta>
  );
}
