"use client";

import { useState } from "react";
import { Calculator, Zap, ChevronDown, RefreshCw } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES, ANOS_DISPONIBLES } from "@/lib/data";
import { costo } from "@/lib/calculadora";
import DesplazamientoCarga from "@/components/DesplazamientoCarga";
import SimuladorTarifas from "@/components/SimuladorTarifas";

function ResultRow({ label, value, unit, highlight }: { label: string; value: string; unit: string; highlight?: "green" | "red" | "blue" }) {
  const colorMap = {
    green: "text-savings-700",
    red:   "text-hp-700",
    blue:  "text-brand-700",
  };
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className={`text-sm font-bold tabular-nums font-mono ${highlight ? colorMap[highlight] : "text-slate-700"}`}>
        {value} <span className="text-xs font-normal opacity-60">{unit}</span>
      </span>
    </div>
  );
}

export default function CalculadoraPage() {
  const { kpiFor, getTarifa } = useEnergy();

  const [año, setAño]   = useState(new Date().getFullYear());
  const [mes, setMes]   = useState(new Date().getMonth() + 1);
  const [hcStr, setHcStr] = useState("");
  const [hpStr, setHpStr] = useState("");
  // Vacío = usar la tarifa del mes seleccionado
  const [simHCRate, setSimHCRate] = useState("");
  const [simHPRate, setSimHPRate] = useState("");
  const [shift, setShift] = useState(0);

  const existing = kpiFor(mes, año);
  function loadExisting() {
    if (!existing) return;
    setHcStr(String(existing.hc));
    cambiarHP(String(existing.hp));
  }

  /** Cambiar el HP invalida el desplazamiento elegido. */
  function cambiarHP(texto: string) {
    setHpStr(texto);
    setShift(0);
  }

  const currentTarifa = getTarifa(año, mes);
  const hc = Math.max(0, parseFloat(hcStr) || 0);
  const hp = Math.max(0, parseFloat(hpStr) || 0);
  const consumo = { hc, hp };
  const hasValues = hc > 0 || hp > 0;
  const costoActual = costo(consumo, currentTarifa);

  return (
    <div className="space-y-7 max-w-3xl mx-auto animate-fade-in">

      {/* ── Header ── */}
      <div className="animate-slide-up text-center" style={{ animationDelay: "0ms" }}>
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="badge bg-brand-50 text-brand-700 border border-brand-100">Simulador</span>
          <span className="badge bg-slate-100 text-slate-600 border border-slate-200">Análisis what-if</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">Calculadora de consumo</h1>
        <p className="text-slate-500 text-sm mt-1">
          Simula tarifas alternativas y descubre el ahorro al desplazar carga HP → HC
        </p>
      </div>

      {/* ── Input card ── */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-card-md border border-slate-100/40 overflow-hidden animate-slide-up" style={{ animationDelay: "50ms" }}>
        <div className="h-1 bg-gradient-to-r from-hc-500 via-brand-500 to-hp-500 opacity-80" />
        <div className="p-6 space-y-5">

          {/* Year / Month */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Año</label>
              <div className="relative">
                <select value={año} onChange={e => setAño(+e.target.value)} className="input-base appearance-none pr-9">
                  {ANOS_DISPONIBLES.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Mes</label>
              <div className="relative">
                <select value={mes} onChange={e => setMes(+e.target.value)} className="input-base appearance-none pr-9">
                  {MESES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Load existing button */}
          {existing && (
            <button onClick={loadExisting} className="btn-secondary w-full gap-2 text-xs">
              <RefreshCw className="w-3.5 h-3.5" />
              Cargar datos de {MESES[mes - 1]} {año} ({existing.hc} HC · {existing.hp} HP kWh)
            </button>
          )}

          {/* HC / HP inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-hc-600 mb-2">HC — kWh</label>
              <input
                type="number" min="0" step="0.1" placeholder="Ej. 120"
                value={hcStr}
                onChange={e => setHcStr(e.target.value)}
                className="input-hc font-mono text-base"
              />
              <p className="text-xs text-hc-400 mt-1.5 font-mono">
                {currentTarifa.hc.toFixed(5)} €/kWh
                {hc > 0 && <span className="ml-2 text-hc-600 font-semibold">→ {(hc * currentTarifa.hc).toFixed(3)} €</span>}
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-hp-600 mb-2">HP — kWh</label>
              <input
                type="number" min="0" step="0.1" placeholder="Ej. 133"
                value={hpStr}
                onChange={e => cambiarHP(e.target.value)}
                className="input-hp font-mono text-base"
              />
              <p className="text-xs text-hp-400 mt-1.5 font-mono">
                {currentTarifa.hp.toFixed(5)} €/kWh
                {hp > 0 && <span className="ml-2 text-hp-600 font-semibold">→ {(hp * currentTarifa.hp).toFixed(3)} €</span>}
              </p>
            </div>
          </div>
        </div>
      </div>

      {hasValues && (
        <>
          {/* ── Coste actual ── */}
          <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden animate-slide-up" style={{ animationDelay: "80ms" }}>
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
              <Zap className="w-4 h-4 text-brand-500" />
              <h2 className="section-title text-base">Coste actual</h2>
              <span className="ml-auto text-xs text-slate-400 font-mono">
                Tarifas {MESES[mes - 1]} {año}
              </span>
            </div>
            <div className="px-5 py-1">
              <ResultRow label="Consumo HC" value={hc.toFixed(3)} unit="kWh" />
              <ResultRow label="Consumo HP" value={hp.toFixed(3)} unit="kWh" />
              <ResultRow label="Total" value={(hc + hp).toFixed(3)} unit="kWh" highlight="blue" />
              <ResultRow label="Coste HC" value={(hc * currentTarifa.hc).toFixed(3)} unit="€" />
              <ResultRow label="Coste HP" value={(hp * currentTarifa.hp).toFixed(3)} unit="€" highlight="red" />
              <ResultRow label="Coste total" value={costoActual.toFixed(3)} unit="€" highlight="blue" />
            </div>
          </div>

          {hp > 0 && (
            <DesplazamientoCarga consumo={consumo} tarifa={currentTarifa} kwh={shift} onChange={setShift} />
          )}

          <SimuladorTarifas
            consumo={consumo}
            actual={currentTarifa}
            textoHC={simHCRate}
            textoHP={simHPRate}
            onChangeHC={setSimHCRate}
            onChangeHP={setSimHPRate}
          />
        </>
      )}


      {!hasValues && (
        <div className="bg-white/70 rounded-2xl border border-slate-100/40 shadow-card p-12 text-center animate-slide-up" style={{ animationDelay: "80ms" }}>
          <Calculator className="w-10 h-10 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">Introduce valores de consumo para ver el análisis</p>
          {existing && (
            <button onClick={loadExisting} className="btn-secondary mt-4 text-xs">
              Cargar {MESES[mes - 1]} {año}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
