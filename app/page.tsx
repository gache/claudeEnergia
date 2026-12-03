"use client";

import { useState } from "react";
import { Zap, BarChart3, PenLine, Wallet, ArrowLeftRight, AlertTriangle, Clock } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES, KPIMensual } from "@/lib/data";
import { variacionPct, proyectarAño } from "@/lib/proyeccion";
import { resumenPeriodo, ultimoMesCerrado, esMesEnCurso, type Modo } from "@/lib/dashboard";
import Link from "next/link";
import EstadoVacio from "@/components/ui/EstadoVacio";
import ChartSkeleton from "@/components/ChartSkeleton";
import { diferido } from "@/components/diferido";
import ComparativaMeses from "@/components/ComparativaMeses";
import KpiCard, { type Comparacion } from "@/components/KpiCard";
import DashboardHeader from "@/components/DashboardHeader";
import AhorroAcumulado from "@/components/AhorroAcumulado";
import ProyeccionAnual from "@/components/ProyeccionAnual";

import { numero } from "@/lib/formato";
import Tarjeta from "@/components/ui/Tarjeta";
import { hoy } from "@/lib/fecha";
const ConsumoHCHPChart = diferido(() => import("@/components/ConsumoHCHPChart"), ChartSkeleton);
const CostoEvolucionChart = diferido(() => import("@/components/CostoEvolucionChart"), ChartSkeleton);
const DonutHCHP = diferido(() => import("@/components/DonutHCHP"));

const UMBRAL_ALERTA = 15;

/** Variación y margen (anterior − actual) de un campo; undefined si no hay base para comparar. */
function comparar(actual: number, previo: number | undefined, unidad: string, parcial: boolean): Comparacion | undefined {
  const pct = variacionPct(actual, previo);
  return pct === undefined || previo === undefined ? undefined : { pct, margen: previo - actual, unidad, parcial };
}

const pctDe = (parte: number, total: number) => (total > 0 ? (parte / total) * 100 : 0);

function SinDatos({ nombreMes, año }: { nombreMes: string; año: number }) {
  return (
    <EstadoVacio icono={Zap} titulo={`Sin datos para ${nombreMes} ${año}`} descripcion="Ve a Registrar para añadir consumo.">
      <Link href="/registro" className="btn-primary">
        <PenLine className="w-4 h-4" />
        Registrar consumo
      </Link>
    </EstadoVacio>
  );
}

function AvisoMesEnCurso({ nombreMes, añoAnterior }: { nombreMes: string; añoAnterior: number }) {
  return (
    <div className="flex items-start gap-2.5 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl">
      <Clock className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
      <p className="text-sm text-slate-600">
        <span className="font-bold text-slate-700">{nombreMes} es el mes en curso:</span> sus datos son parciales: la diferencia con {añoAnterior} compara un mes incompleto con uno entero.
      </p>
    </div>
  );
}

function AlertaConsumo({ actual, previo, etiqueta, añoAnterior }: {
  actual: KPIMensual; previo: KPIMensual | null; etiqueta: string; añoAnterior: number;
}) {
  const total = variacionPct(actual.total, previo?.total);
  if (total === undefined || total <= UMBRAL_ALERTA) return null;
  const bandas = ([["HC", actual.hc, previo?.hc], ["HP", actual.hp, previo?.hp]] as const)
    .map(([nombre, a, p]) => [nombre, variacionPct(a, p)] as const)
    .filter(([, v]) => v !== undefined && v > UMBRAL_ALERTA);
  return (
    <div className="flex items-start gap-2.5 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl">
      <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
      <p className="text-sm font-semibold text-amber-800">
        <span className="font-bold">{etiqueta}:</span> consumo +{total}% vs {añoAnterior}
        {bandas.map(([nombre, v]) => <span key={nombre} className="ml-2 text-amber-700">· {nombre} +{v}%</span>)}
      </p>
    </div>
  );
}

function Reparto({ d }: { d: KPIMensual }) {
  const titulo = "section-title mb-5";
  return (
    <div className="escalonado grid grid-cols-1 xl:grid-cols-2 gap-5">
      <Tarjeta acento="violet" interactiva className="p-6">
        <h2 className={titulo}>Participación del consumo</h2>
        <DonutHCHP hcPct={d.pctHC} hpPct={d.pctHP} hcKwh={d.hc} hpKwh={d.hp} total={d.total} />
      </Tarjeta>
      <Tarjeta acento="violet" interactiva className="p-6">
        <h2 className={titulo}>Desglose del costo</h2>
        <DonutHCHP
          hcPct={pctDe(d.costoHC, d.costoTotal)} hpPct={pctDe(d.costoHP, d.costoTotal)}
          hcKwh={d.costoHC} hpKwh={d.costoHP}
          total={d.costoTotal} unit="€" decimals={2} totalDecimals={0} showUnitInline
        />
      </Tarjeta>
    </div>
  );
}

function TarjetasKpi({ d, p, parcial }: { d: KPIMensual; p: KPIMensual | null; parcial: boolean }) {
  const dif = Math.abs(d.difHCHP);
  return (
    <div className="escalonado grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
      <KpiCard label="Consumo HC" value={d.hc} unit="kWh"
        comparacion={comparar(d.hc, p?.hc, "kWh", parcial)} accent="hc" icon={Zap} />
      <KpiCard label="Consumo HP" value={d.hp} unit="kWh"
        comparacion={comparar(d.hp, p?.hp, "kWh", parcial)} accent="hp" icon={Zap} />
      <KpiCard label="Consumo Total" value={d.total} unit="kWh"
        comparacion={comparar(d.total, p?.total, "kWh", parcial)} accent="violet" icon={BarChart3} />
      <KpiCard label="Diferencia" value={dif} unit="kWh" subLabel={d.ventajaHC ? "Ventaja HC" : "Domina HP"}
        comparacion={comparar(dif, p ? Math.abs(p.difHCHP) : undefined, "kWh", parcial)} accent="brand" icon={ArrowLeftRight} />
      <KpiCard label="Costo Total" value={d.costoTotal} unit="€" subLabel={`${numero(d.total, 3)} kWh`}
        comparacion={comparar(d.costoTotal, p?.costoTotal, "€", parcial)} accent="violet" icon={Wallet} />
    </div>
  );
}

/** Año por defecto: el actual si tiene datos; si no, el último con datos. */
const añoInicial = (años: number[], hoy: number) => (años.includes(hoy) ? hoy : años[años.length - 1] ?? hoy);

/** Mes por defecto: el actual si tiene datos; si no, el último con datos. */
const mesInicial = (kpis: KPIMensual[], hoy: number) =>
  kpis.some(k => k.mes === hoy) ? hoy : kpis[kpis.length - 1]?.mes ?? hoy;

export default function DashboardPage() {
  const { registros, getByYear } = useEnergy();

  const ahora = hoy();
  const años = [...new Set(registros.map(r => r.año))].sort((a, b) => a - b);

  const [año, setAño] = useState(() => añoInicial(años, ahora.año));
  const [modo, setModo] = useState<Modo>("mes");
  const kpisAño = getByYear(año);
  const kpisAnterior = getByYear(año - 1);
  const [mes, setMes] = useState(() => mesInicial(kpisAño, ahora.mes));

  const nombreMes = MESES[mes - 1];
  // El mes en curso es parcial: no se compara con el año anterior y el ahorro acumulado solo cuenta meses cerrados.
  const enCurso = esMesEnCurso(año, mes, ahora);
  const cierre = ultimoMesCerrado({ año, mes, hoy: ahora });
  const r = resumenPeriodo({ modo, mes, año: kpisAño, anterior: kpisAnterior, cierre });

  const header = (
    <DashboardHeader
      año={año} años={años} onAño={setAño}
      mes={mes} mesesConDatos={new Set(kpisAño.map(k => k.mes))}
      mesActual={año === ahora.año ? ahora.mes : null} onMes={setMes}
      modo={modo} onModo={setModo}
      tarifa={r ? { hc: r.actual.tarifaHC, hp: r.actual.tarifaHP } : undefined}
    />
  );

  if (!r) {
    return (
      <div className="escalonado space-y-7">
        {header}
        <SinDatos nombreMes={nombreMes} año={año} />
      </div>
    );
  }

  // La estimación del año también se apoya solo en meses cerrados.
  const proyeccion = proyectarAño(r.hastaMes.filter(k => k.mes <= cierre), kpisAnterior, cierre);

  return (
    <div className="escalonado space-y-7">
      {header}
      {enCurso && <AvisoMesEnCurso nombreMes={nombreMes} añoAnterior={año - 1} />}
      <TarjetasKpi d={r.actual} p={r.previo} parcial={enCurso} />
      {!enCurso && <AlertaConsumo actual={r.actual} previo={r.previo} etiqueta={`${nombreMes} ${año}`} añoAnterior={año - 1} />}
      <Reparto d={r.actual} />

      <div className="escalonado grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ConsumoHCHPChart data={kpisAño} highlightMonth={mes} title={`Consumo HC/HP mensual ${año}`} />
        <CostoEvolucionChart data={kpisAño} highlightMonth={mes} title={`Evolución de costes — ${año} (€)`} />
      </div>

      {r.ahorro && <AhorroAcumulado kwh={r.ahorro.kwh} eur={r.ahorro.eur} añoAnterior={año - 1} nombreMes={MESES[cierre - 1]} />}
      {proyeccion && <ProyeccionAnual proyeccion={proyeccion} año={año} />}
      <ComparativaMeses meses={r.hastaMes.slice(-3)} anteriores={kpisAnterior} año={año} mesSeleccionado={mes}
        mesEnCurso={año === ahora.año ? ahora.mes : undefined} />
    </div>
  );
}
