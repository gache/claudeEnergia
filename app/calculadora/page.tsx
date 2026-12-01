"use client";

import { useState } from "react";
import { Calculator, Zap, RefreshCw } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES } from "@/lib/data";
import { costo } from "@/lib/calculadora";
import KwhInput from "@/components/KwhInput";
import SelectorMesAño from "@/components/SelectorMesAño";
import { usePeriodo } from "@/lib/usePeriodo";
import { leerKwh } from "@/lib/registro";
import DesplazamientoCarga from "@/components/DesplazamientoCarga";
import OtraFranja from "@/components/OtraFranja";
import SimuladorTarifas from "@/components/SimuladorTarifas";
import CabeceraPagina, { Insignia } from "@/components/ui/CabeceraPagina";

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

  const { año, mes, setPeriodo } = usePeriodo();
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
    <div className="escalonado space-y-7 max-w-5xl mx-auto">

      <CabeceraPagina centrada titulo="Calculadora de consumo"
        descripcion="Simula tarifas alternativas y descubre el ahorro al desplazar carga HP → HC"
        insignias={<><Insignia tono="brand">Simulador</Insignia><Insignia>Análisis what-if</Insignia></>} />

      <div className="grid gap-7 lg:grid-cols-2">
      {/* ── Input card ── */}
      <div className="lg:col-start-1 lg:row-start-1 bg-white/70 backdrop-blur-md rounded-2xl shadow-card-md border border-slate-100/40 overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-hc-500 via-brand-500 to-hp-500 opacity-80" />
        <div className="p-6 space-y-5">

          <SelectorMesAño año={año} mes={mes} onChange={setPeriodo} />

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
          <div className="lg:col-start-2 lg:row-start-1 bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden">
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

          <div className="lg:col-start-1 lg:row-start-2 [&>div]:h-full">
            <OtraFranja consumo={consumo} tarifa={currentTarifa} />
          </div>

          {hp > 0 && (
            <div className="lg:col-start-2 lg:row-start-2 [&>div]:h-full">
              <DesplazamientoCarga consumo={consumo} tarifa={currentTarifa} kwh={shift} onChange={setShift} />
            </div>
          )}

          <div className="lg:col-span-2 lg:row-start-3 [&>div]:h-full">
            <SimuladorTarifas
              consumo={consumo}
              actual={currentTarifa}
              textoHC={simHCRate}
              textoHP={simHPRate}
              onChangeHC={setSimHCRate}
              onChangeHP={setSimHPRate}
            />
          </div>
        </>
      )}
      </div>

      {!hasValues && (
        <div className="bg-white/70 rounded-2xl border border-slate-100/40 shadow-card p-12 text-center">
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
