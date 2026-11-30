"use client";

import { useState } from "react";
import { Calculator, Zap, RefreshCw } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES } from "@/lib/data";
import { costo } from "@/lib/calculadora";
import KwhInput from "@/components/KwhInput";
import SelectorMesAño from "@/components/SelectorMesAño";
import { leerKwh } from "@/lib/registro";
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
  const lecturaHC = leerKwh(hcStr);
  const lecturaHP = leerKwh(hpStr);
  // Un valor no válido no entra en los cálculos
  const hc = lecturaHC.invalido ? 0 : lecturaHC.kwh;
  const hp = lecturaHP.invalido ? 0 : lecturaHP.kwh;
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

          <SelectorMesAño año={año} mes={mes} onChange={(a, m) => { setAño(a); setMes(m); }} />

          {/* Load existing button */}
          {existing && (
            <button onClick={loadExisting} className="btn-secondary w-full gap-2 text-xs">
              <RefreshCw className="w-3.5 h-3.5" />
              Cargar datos de {MESES[mes - 1]} {año} ({existing.hc} HC · {existing.hp} HP kWh)
            </button>
          )}

          {/* HC / HP inputs */}
          <div className="grid grid-cols-2 gap-4">
            <KwhInput banda="hc" etiqueta="HC — kWh" placeholder="Ej. 120"
              texto={hcStr} lectura={lecturaHC} tarifa={currentTarifa.hc} onChange={setHcStr} />
            <KwhInput banda="hp" etiqueta="HP — kWh" placeholder="Ej. 133"
              texto={hpStr} lectura={lecturaHP} tarifa={currentTarifa.hp} onChange={cambiarHP} />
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
