"use client";

import { useState } from "react";
import { Calculator, RefreshCw, ChevronDown } from "lucide-react";
import Chips from "@/components/ui/Chips";
import { aOtraFranja, aOtraFranjaAnual } from "@/lib/calculadora";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES, type KPIMensual } from "@/lib/data";
import KwhInput from "@/components/KwhInput";
import SelectorMesAño from "@/components/SelectorMesAño";
import { usePeriodo } from "@/lib/usePeriodo";
import { leerKwh } from "@/lib/registro";
import DesplazamientoCarga from "@/components/DesplazamientoCarga";
import ComparacionFranjas from "@/components/ComparacionFranjas";
import SimuladorTarifas from "@/components/SimuladorTarifas";
import CabeceraPagina, { Insignia } from "@/components/ui/CabeceraPagina";

const OPCIONES_VISTA = [{ valor: "mes" as const, texto: "Un mes" }, { valor: "año" as const, texto: "Año completo" }];

/** Todo el año con la tarifa de cada mes: cuánto costó y cuánto se ahorró consumiendo en HC. */
function ResumenAnual({ kpis, año }: { kpis: KPIMensual[]; año: number }) {
  if (kpis.length === 0) {
    return (
      <div className="bg-white/70 rounded-2xl border border-slate-100/40 shadow-card p-12 text-center">
        <Calculator className="w-10 h-10 text-slate-200 mx-auto mb-3" />
        <p className="text-slate-500 font-medium">No hay registros en {año}</p>
      </div>
    );
  }
  return <ComparacionFranjas comparacion={aOtraFranjaAnual(kpis)} periodo={String(año)} />;
}

export default function CalculadoraPage() {
  const { kpiFor, getTarifa, getByYear } = useEnergy();

  const { año, mes, setPeriodo } = usePeriodo();
  const [hcStr, setHcStr] = useState("");
  const [hpStr, setHpStr] = useState("");
  // Vacío = usar la tarifa del mes seleccionado
  const [simHCRate, setSimHCRate] = useState("");
  const [simHPRate, setSimHPRate] = useState("");
  const [shift, setShift] = useState(0);
  const [vista, setVista] = useState<"mes" | "año">("mes");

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

  return (
    <div className="escalonado space-y-7 max-w-6xl mx-auto">

      <CabeceraPagina centrada titulo="Calculadora de consumo"
        descripcion="Simula tarifas alternativas y descubre el ahorro al desplazar carga HP → HC"
        insignias={<><Insignia tono="brand">Simulador</Insignia><Insignia>Análisis what-if</Insignia></>} />

      {/* Escritorio: datos a la izquierda, resultados a la derecha, sin bajar. */}
      <div className="grid gap-7 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
      {/* ── Input card ── */}
      <div className="lg:sticky lg:top-20 bg-white/70 backdrop-blur-md rounded-2xl shadow-card-md border border-slate-100/40 overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-hc-500 via-brand-500 to-hp-500 opacity-80" />
        <div className="p-6 space-y-5">
          <Chips etiqueta="Periodo" variante="grande" opciones={OPCIONES_VISTA} valor={vista} onChange={setVista}
            className="flex gap-2 flex-wrap" />

          <SelectorMesAño año={año} mes={mes} onChange={setPeriodo} soloAño={vista === "año"} />

          {/* Load existing button */}
          {vista === "mes" && existing && (
            <button onClick={loadExisting} className="btn-secondary w-full gap-2 text-xs">
              <RefreshCw className="w-3.5 h-3.5" />
              Cargar datos de {MESES[mes - 1]} {año} ({existing.hc} HC · {existing.hp} HP kWh)
            </button>
          )}

          {/* HC / HP inputs */}
          {vista === "mes" && <div className="grid grid-cols-2 gap-4">
            <KwhInput banda="hc" etiqueta="HC — kWh" placeholder="Ej. 120"
              texto={hcStr} lectura={lecturaHC} tarifa={currentTarifa.hc} onChange={setHcStr} />
            <KwhInput banda="hp" etiqueta="HP — kWh" placeholder="Ej. 133"
              texto={hpStr} lectura={lecturaHP} tarifa={currentTarifa.hp} onChange={cambiarHP} />
          </div>}
        </div>
      </div>

        <div className="space-y-7 min-w-0">
      {vista === "año" && <ResumenAnual kpis={getByYear(año)} año={año} />}

      {vista === "mes" && hasValues && (
        <>
          <ComparacionFranjas comparacion={aOtraFranja(consumo, currentTarifa)} />

          <details className="group bg-white rounded-2xl border border-slate-100 shadow-card">
            <summary className="flex items-center justify-between gap-3 px-5 py-4 min-h-[56px] cursor-pointer list-none font-semibold text-slate-700">
              <span>Más simulaciones <span className="font-normal text-sm text-slate-400">· desplazar carga y probar otras tarifas</span></span>
              <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180" />
            </summary>
            <div className="p-4 pt-0 space-y-5">
              {hp > 0 && <DesplazamientoCarga consumo={consumo} tarifa={currentTarifa} kwh={shift} onChange={setShift} />}
              <SimuladorTarifas
                consumo={consumo}
                actual={currentTarifa}
                textoHC={simHCRate}
                textoHP={simHPRate}
                onChangeHC={setSimHCRate}
                onChangeHP={setSimHPRate}
              />
            </div>
          </details>
        </>
      )}

      {vista === "mes" && !hasValues && (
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
      </div>
    </div>
  );
}
