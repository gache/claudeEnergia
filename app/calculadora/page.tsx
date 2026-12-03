"use client";

import { useState } from "react";
import { Calculator, RefreshCw, ChevronDown } from "lucide-react";
import Chips from "@/components/ui/Chips";
import { aOtraFranja, aOtraFranjaAnual, type Tarifa, type Consumo } from "@/lib/calculadora";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES, type KPIMensual } from "@/lib/data";
import KwhInput from "@/components/KwhInput";
import SelectorMesAño from "@/components/SelectorMesAño";
import { usePeriodo } from "@/lib/usePeriodo";
import { leerKwh } from "@/lib/registro";
import DesplazamientoCarga from "@/components/DesplazamientoCarga";
import ComparacionFranjas from "@/components/ComparacionFranjas";
import SimuladorTarifas from "@/components/SimuladorTarifas";
import CabeceraPagina from "@/components/ui/CabeceraPagina";
import EstadoVacio from "@/components/ui/EstadoVacio";
import Tarjeta from "@/components/ui/Tarjeta";

const OPCIONES_VISTA = [{ valor: "mes" as const, texto: "Un mes" }, { valor: "año" as const, texto: "Año completo" }];

type Vista = typeof OPCIONES_VISTA[number]["valor"];

/** Todo el año con la tarifa de cada mes: cuánto costó y cuánto se ahorró consumiendo en HC. */
function ResumenAnual({ kpis, año }: { kpis: KPIMensual[]; año: number }) {
  if (kpis.length === 0) return <EstadoVacio icono={Calculator} titulo={`No hay registros en ${año}`} />;
  return <ComparacionFranjas comparacion={aOtraFranjaAnual(kpis)} periodo={String(año)} />;
}

/** HC y HP escritos a mano. Un valor no válido cuenta como 0; cambiar el HP invalida el desplazamiento elegido. */
function useConsumoManual() {
  const [hcStr, setHcStr] = useState("");
  const [hpStr, setHpStr] = useState("");
  const [shift, setShift] = useState(0);
  // Tarifas simuladas; vacío = usar la tarifa del mes seleccionado
  const [simHC, setSimHC] = useState("");
  const [simHP, setSimHP] = useState("");
  const lecturaHC = leerKwh(hcStr);
  const lecturaHP = leerKwh(hpStr);
  const consumo: Consumo = { hc: lecturaHC.invalido ? 0 : lecturaHC.kwh, hp: lecturaHP.invalido ? 0 : lecturaHP.kwh };

  function cambiarHP(texto: string) {
    setHpStr(texto);
    setShift(0);
  }

  return {
    hcStr, hpStr, lecturaHC, lecturaHP, consumo, shift, setShift, simHC, setSimHC, simHP, setSimHP,
    hayValores: consumo.hc > 0 || consumo.hp > 0,
    cambiarHC: setHcStr, cambiarHP,
    cargar: (k: KPIMensual) => { setHcStr(String(k.hc)); cambiarHP(String(k.hp)); },
  };
}

type Manual = ReturnType<typeof useConsumoManual>;

function PanelDatos({ vista, onVista, año, mes, onPeriodo, existing, tarifa, manual }: {
  vista: Vista; onVista: (v: Vista) => void; año: number; mes: number; onPeriodo: (año: number, mes: number) => void;
  existing: KPIMensual | null; tarifa: Tarifa; manual: Manual;
}) {
  const esMes = vista === "mes";
  return (
    <Tarjeta tono="suave" className="lg:sticky lg:top-20 overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-hc-500 via-brand-500 to-hp-500 opacity-80" />
      <div className="p-6 space-y-5">
        <Chips etiqueta="Periodo" variante="grande" opciones={OPCIONES_VISTA} valor={vista} onChange={onVista}
          className="flex gap-2 flex-wrap" />
        <SelectorMesAño año={año} mes={mes} onChange={onPeriodo} soloAño={!esMes} />

        {esMes && existing && (
          <button onClick={() => manual.cargar(existing)} className="btn-secondary w-full gap-2 text-xs">
            <RefreshCw className="w-3.5 h-3.5" />
            Cargar datos de {MESES[mes - 1]} {año} ({existing.hc} HC · {existing.hp} HP kWh)
          </button>
        )}

        {esMes && (
          <div className="grid grid-cols-2 gap-4">
            <KwhInput banda="hc" etiqueta="HC — kWh" placeholder="Ej. 120"
              texto={manual.hcStr} lectura={manual.lecturaHC} tarifa={tarifa.hc} onChange={manual.cambiarHC} />
            <KwhInput banda="hp" etiqueta="HP — kWh" placeholder="Ej. 133"
              texto={manual.hpStr} lectura={manual.lecturaHP} tarifa={tarifa.hp} onChange={manual.cambiarHP} />
          </div>
        )}
      </div>
    </Tarjeta>
  );
}

function MasSimulaciones({ manual, tarifa }: { manual: Manual; tarifa: Tarifa }) {
  const { consumo } = manual;
  return (
    <details className="group bg-white rounded-2xl border border-slate-100 shadow-card">
      <summary className="flex items-center justify-between gap-3 px-5 py-4 min-h-[56px] cursor-pointer list-none font-semibold text-slate-700">
        <span>Más simulaciones <span className="font-normal text-sm text-slate-500">· desplazar carga y probar otras tarifas</span></span>
        <ChevronDown className="w-4 h-4 text-slate-500 transition-transform group-open:rotate-180" />
      </summary>
      <div className="p-4 pt-0 space-y-5">
        {consumo.hp > 0 && <DesplazamientoCarga consumo={consumo} tarifa={tarifa} kwh={manual.shift} onChange={manual.setShift} />}
        <SimuladorTarifas consumo={consumo} actual={tarifa}
          textoHC={manual.simHC} textoHP={manual.simHP} onChangeHC={manual.setSimHC} onChangeHP={manual.setSimHP} />
      </div>
    </details>
  );
}

function ResultadosMes({ manual, tarifa, existing, mes, año }: {
  manual: Manual; tarifa: Tarifa; existing: KPIMensual | null; mes: number; año: number;
}) {
  if (!manual.hayValores) {
    return (
      <EstadoVacio icono={Calculator} titulo="Introduce valores de consumo para ver el análisis">
        {existing && (
          <button onClick={() => manual.cargar(existing)} className="btn-secondary text-xs">
            Cargar {MESES[mes - 1]} {año}
          </button>
        )}
      </EstadoVacio>
    );
  }
  return (
    <>
      <ComparacionFranjas comparacion={aOtraFranja(manual.consumo, tarifa)} />
      <MasSimulaciones manual={manual} tarifa={tarifa} />
    </>
  );
}

export default function CalculadoraPage() {
  const { kpiFor, getTarifa, getByYear } = useEnergy();
  const { año, mes, setPeriodo } = usePeriodo();
  const [vista, setVista] = useState<Vista>("mes");
  const manual = useConsumoManual();
  const existing = kpiFor(mes, año);
  const tarifa = getTarifa(año, mes);

  return (
    <div className="escalonado space-y-7 max-w-6xl mx-auto">
      <CabeceraPagina titulo="Calculadora de consumo"
        descripcion="Simula tarifas alternativas y descubre el ahorro al desplazar carga HP → HC" />

      {/* Escritorio: datos a la izquierda, resultados a la derecha, sin bajar. */}
      <div className="grid gap-7 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        <PanelDatos vista={vista} onVista={setVista} año={año} mes={mes} onPeriodo={setPeriodo}
          existing={existing} tarifa={tarifa} manual={manual} />
        <div className="space-y-7 min-w-0">
          {vista === "año"
            ? <ResumenAnual kpis={getByYear(año)} año={año} />
            : <ResultadosMes manual={manual} tarifa={tarifa} existing={existing} mes={mes} año={año} />}
        </div>
      </div>
    </div>
  );
}
