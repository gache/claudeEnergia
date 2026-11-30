"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Zap, TrendingUp, BarChart3, PenLine, Wallet, ArrowLeftRight, AlertTriangle, Leaf, DollarSign } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES, acumularKPIs } from "@/lib/data";
import { variacionPct, proyectarAño } from "@/lib/proyeccion";
import ComparativaMeses from "@/components/ComparativaMeses";
import KpiCard, { type Comparacion } from "@/components/KpiCard";

const ConsumoHCHPChart = dynamic(() => import("@/components/ConsumoHCHPChart"), { ssr: false });
const CostoEvolucionChart = dynamic(() => import("@/components/CostoEvolucionChart"), { ssr: false });
const DonutHCHP = dynamic(() => import("@/components/DonutHCHP"), { ssr: false });

/** Solo hay comparación si existe variación (base distinta de cero) y dato del año anterior. */
const comparar = (pct: number | undefined, margen: number | undefined, unidad: string): Comparacion | undefined =>
  pct !== undefined && margen !== undefined ? { pct, margen, unidad } : undefined;

/* ── Dashboard Page ──────────────────────────────────────────────── */
export default function DashboardPage() {
  const { registros, kpiFor, getByYear } = useEnergy();

  const currentMonth = new Date().getMonth() + 1;
  const thisYear = new Date().getFullYear();

  // Years with data
  const availableYears = [...new Set(registros.map(r => r.año))].sort((a, b) => a - b);
  const defaultYear = availableYears.includes(thisYear) ? thisYear
    : (availableYears[availableYears.length - 1] ?? thisYear);

  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);
  const [mode, setMode] = useState<"mes" | "acum">("mes");

  const kpisYear    = getByYear(selectedYear);
  const kpisPrevYear = getByYear(selectedYear - 1);

  const availableMonths = new Set(kpisYear.map(k => k.mes));
  const defaultMonth = availableMonths.has(currentMonth) ? currentMonth
    : kpisYear.length > 0 ? kpisYear[kpisYear.length - 1].mes : currentMonth;

  const [selectedMonth, setSelectedMonth] = useState<number>(defaultMonth);

  const actual   = kpiFor(selectedMonth, selectedYear);
  const anterior = kpiFor(selectedMonth, selectedYear - 1);
  const mesLabel = MESES[selectedMonth - 1];

  // ── Selector header (shared between empty & normal states) ──
  const headerLabel = mode === "mes"
    ? `${mesLabel} ${selectedYear}`
    : `Ene–${mesLabel} ${selectedYear}`;

  const selectorRow = (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex gap-1 flex-wrap">
        {MESES.map((mes, i) => {
          const num = i + 1;
          const hasData = availableMonths.has(num);
          const isSelected = selectedMonth === num;
          const isCurrent = num === currentMonth && selectedYear === thisYear;
          return (
            <button
              key={num}
              onClick={() => setSelectedMonth(num)}
              disabled={!hasData}
              className={`relative px-2.5 py-1 rounded-lg text-xs font-bold transition-all duration-150 ${
                isSelected
                  ? "bg-slate-900 text-white shadow-sm"
                  : hasData
                    ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    : "bg-slate-50 text-slate-300 cursor-not-allowed"
              }`}
            >
              {mes.slice(0, 3)}
              {isCurrent && !isSelected && (
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-hc-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Mes / Acumulado toggle */}
      <div className="flex rounded-lg overflow-hidden border border-slate-200 text-xs font-bold flex-shrink-0">
        <button
          onClick={() => setMode("mes")}
          className={`px-3 py-1 transition-colors ${mode === "mes" ? "bg-slate-900 text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}
        >
          Mes
        </button>
        <button
          onClick={() => setMode("acum")}
          className={`px-3 py-1 transition-colors ${mode === "acum" ? "bg-slate-900 text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}
        >
          Acumulado
        </button>
      </div>
    </div>
  );

  if (!actual) {
    return (
      <div className="space-y-7 animate-fade-in">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest" style={{ fontFamily: "var(--font-space-mono, monospace)" }}>
                {headerLabel}
              </p>
              <h1 className="text-3xl font-black text-slate-900 leading-tight tracking-tight" style={{ fontFamily: "var(--font-jakarta, sans-serif)" }}>
                Dashboard Energético
              </h1>
            </div>
            {availableYears.length > 1 && (
              <div className="flex gap-1 flex-shrink-0">
                {availableYears.map(y => (
                  <button key={y} onClick={() => setSelectedYear(y)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all duration-150 ${
                      selectedYear === y ? "bg-slate-900 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}>
                    {y}
                  </button>
                ))}
              </div>
            )}
          </div>
          {selectorRow}
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center">
            <Zap className="w-10 h-10 text-slate-300" />
          </div>
          <div>
            <p className="text-slate-700 font-semibold text-lg">Sin datos para {mesLabel} {selectedYear}</p>
            <p className="text-slate-400 text-sm mt-1">Ve a Registrar para añadir consumo.</p>
          </div>
          <a href="/registro" className="btn-primary mt-2">
            <PenLine className="w-4 h-4" />
            Registrar consumo
          </a>
        </div>
      </div>
    );
  }

  // ── Acumulado computation ──────────────────────────────────────
  const kpisForAccum     = kpisYear.filter(k => k.mes <= selectedMonth);
  const kpisPrevForAccum = kpisPrevYear.filter(k => k.mes <= selectedMonth);

  const display     = mode === "mes" ? actual : { ...actual, ...acumularKPIs(kpisForAccum) };
  const displayPrev = mode === "mes"
    ? anterior
    : kpisPrevForAccum.length > 0
      ? { ...actual, ...acumularKPIs(kpisPrevForAccum) }
      : anterior;

  // ── Variances ──────────────────────────────────────────────────
  const varTotalHC = variacionPct(display.hc, displayPrev?.hc);
  const varTotalHP = variacionPct(display.hp, displayPrev?.hp);
  const varTotal   = variacionPct(display.total, displayPrev?.total);
  const varCosto   = variacionPct(display.costoTotal, displayPrev?.costoTotal);
  const difActual   = Math.abs(display.difHCHP);
  const difAnterior = displayPrev ? Math.abs(displayPrev.difHCHP) : 0;
  const varDif      = variacionPct(difActual, difAnterior);

  const pctCostoHC = display.costoTotal > 0 ? (display.costoHC / display.costoTotal) * 100 : 0;
  const pctCostoHP = display.costoTotal > 0 ? (display.costoHP / display.costoTotal) * 100 : 0;

  // ── Ahorro acumulado (always vs prev year, Jan–selectedMonth) ──
  const hasAhorro = kpisPrevForAccum.length > 0;
  const accumCurr = acumularKPIs(kpisForAccum);
  const accumPrev = acumularKPIs(kpisPrevForAccum);
  const ahorroKwh = accumPrev.total - accumCurr.total;
  const ahorroEur = accumPrev.costoTotal - accumCurr.costoTotal;

  // ── Proyección fin de año ─────────────────────────────────────
  const proyeccion = proyectarAño(kpisForAccum, kpisPrevYear, selectedMonth);

  // ── Trend alert threshold ──────────────────────────────────────
  const alertThreshold = 15;
  const showAlert = (varTotal !== undefined && varTotal > alertThreshold) && displayPrev !== null;


  return (
    <div className="space-y-7 animate-fade-in">

      {/* ── Page Header ── */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest" style={{ fontFamily: "var(--font-space-mono, monospace)" }}>
              {headerLabel}
            </p>
            <h1 className="text-3xl font-black text-slate-900 leading-tight tracking-tight" style={{ fontFamily: "var(--font-jakarta, sans-serif)" }}>
              Dashboard Energético
            </h1>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-hc-700 bg-hc-50 border border-hc-200 px-2.5 py-1 rounded-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-hc-500 inline-block" />
              HC {actual.tarifaHC.toFixed(3)} €/kWh
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-hp-700 bg-hp-50 border border-hp-200 px-2.5 py-1 rounded-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-hp-500 inline-block" />
              HP {actual.tarifaHP.toFixed(3)} €/kWh
            </span>
            {/* Year selector */}
            {availableYears.length > 1 && (
              <div className="flex gap-1 flex-shrink-0">
                {availableYears.map(y => (
                  <button key={y} onClick={() => setSelectedYear(y)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all duration-150 ${
                      selectedYear === y ? "bg-slate-900 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}>
                    {y}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {selectorRow}
      </div>

      {/* ── 1. KPI CARDS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
        <KpiCard
          label="Consumo HC"
          value={display.hc}
          unit="kWh"
          subLabel={`${display.costoHC.toFixed(3)} €`}
          comparacion={comparar(varTotalHC, displayPrev ? displayPrev.hc - display.hc : undefined, "kWh")}
          accent="hc"
          icon={Zap}
          delay={0}
        />
        <KpiCard
          label="Consumo HP"
          value={display.hp}
          unit="kWh"
          subLabel={`${display.costoHP.toFixed(3)} €`}
          comparacion={comparar(varTotalHP, displayPrev ? displayPrev.hp - display.hp : undefined, "kWh")}
          accent="hp"
          icon={Zap}
          delay={75}
        />
        <KpiCard
          label="Consumo Total"
          value={display.total}
          unit="kWh"
          subLabel={`${display.costoTotal.toFixed(3)} €`}
          comparacion={comparar(varTotal, displayPrev ? displayPrev.total - display.total : undefined, "kWh")}
          accent="indigo"
          icon={BarChart3}
          delay={150}
        />
        <KpiCard
          label="Diferencia"
          value={difActual}
          unit="kWh"
          subLabel={display.ventajaHC ? "Ventaja HC" : "Domina HP"}
          comparacion={comparar(varDif, displayPrev ? difAnterior - difActual : undefined, "kWh")}
          accent="violet"
          icon={ArrowLeftRight}
          delay={225}
        />
        <KpiCard
          label="Costo Total"
          value={display.costoTotal}
          unit="€"
          subLabel={`${display.total.toFixed(3)} kWh`}
          comparacion={comparar(varCosto, displayPrev ? displayPrev.costoTotal - display.costoTotal : undefined, "€")}
          accent="emerald"
          icon={Wallet}
          delay={300}
        />
      </div>

      {/* ── 1b. TREND ALERT ── */}
      {showAlert && (
        <div className="flex items-start gap-2.5 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl animate-slide-up">
          <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm font-semibold text-amber-800">
            <span className="font-bold">{mesLabel} {selectedYear}:</span> consumo +{varTotal}% vs {selectedYear - 1}
            {varTotalHC !== undefined && varTotalHC > alertThreshold && <span className="ml-2 text-amber-700">· HC +{varTotalHC}%</span>}
            {varTotalHP !== undefined && varTotalHP > alertThreshold && <span className="ml-2 text-amber-700">· HP +{varTotalHP}%</span>}
          </p>
        </div>
      )}

      {/* ── 2. PARTICIPACIÓN + DESGLOSE DE COSTO ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Participación del consumo */}
        <div className="bg-white rounded-2xl shadow-card-md border border-slate-100/40 p-6 animate-slide-up hover:shadow-card-lg hover:-translate-y-0.5 transition-all duration-300" style={{ animationDelay: "100ms" }}>
          <h2 className="text-xl font-black text-slate-900 mb-5 tracking-tight" style={{ fontFamily: "var(--font-jakarta, sans-serif)" }}>Participación del consumo</h2>
          <DonutHCHP
            hcPct={display.pctHC} hpPct={display.pctHP}
            hcKwh={display.hc} hpKwh={display.hp}
            total={display.total} layout="featured"
          />
        </div>

        {/* Desglose del costo */}
        <div className="bg-white rounded-2xl shadow-card-md border border-slate-100/40 p-6 animate-slide-up hover:shadow-card-lg hover:-translate-y-0.5 transition-all duration-300" style={{ animationDelay: "200ms" }}>
          <h2 className="text-xl font-black text-slate-900 mb-5 tracking-tight" style={{ fontFamily: "var(--font-jakarta, sans-serif)" }}>Desglose del costo</h2>
          <DonutHCHP
            hcPct={pctCostoHC} hpPct={pctCostoHP}
            hcKwh={display.costoHC} hpKwh={display.costoHP}
            total={display.costoTotal} unit="€" decimals={3} totalDecimals={0} showUnitInline layout="featured"
          />
        </div>
      </div>

      {/* ── 3. GRÁFICOS ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 animate-slide-up" style={{ animationDelay: "350ms" }}>
        <ConsumoHCHPChart
          data={kpisYear}
          highlightMonth={selectedMonth}
          title={`Consumo HC/HP mensual ${selectedYear}`}
        />
        <CostoEvolucionChart
          data={kpisYear}
          highlightMonth={selectedMonth}
          title={`Evolución de costes — ${selectedYear} (€)`}
        />
      </div>

      {/* ── 4. AHORRO ACUMULADO ── */}
      {hasAhorro && (
        <div className="animate-slide-up" style={{ animationDelay: "325ms" }}>
          <h2 className="text-xl font-black text-slate-900 tracking-tight mb-4" style={{ fontFamily: "var(--font-jakarta, sans-serif)" }}>
            Ahorro acumulado — Ene–{mesLabel}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${ahorroKwh >= 0 ? "bg-emerald-100" : "bg-red-100"}`}>
                <Leaf className={`w-5 h-5 ${ahorroKwh >= 0 ? "text-emerald-600" : "text-red-500"}`} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Consumo vs {selectedYear - 1}</p>
                <p className={`text-xl font-black tabular-nums ${ahorroKwh >= 0 ? "text-emerald-700" : "text-red-600"}`}>
                  {ahorroKwh < 0 ? "+" : ""}{Math.abs(ahorroKwh).toFixed(0)} kWh
                </p>
                <p className="text-[11px] text-slate-400 font-medium">{ahorroKwh >= 0 ? "menos consumo" : "más consumo"}</p>
              </div>
            </div>
            <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${ahorroEur >= 0 ? "bg-emerald-100" : "bg-red-100"}`}>
                <DollarSign className={`w-5 h-5 ${ahorroEur >= 0 ? "text-emerald-600" : "text-red-500"}`} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Ahorro en € vs {selectedYear - 1}</p>
                <p className={`text-xl font-black tabular-nums ${ahorroEur >= 0 ? "text-emerald-700" : "text-red-600"}`}>
                  {ahorroEur < 0 ? "+" : ""}{Math.abs(ahorroEur).toFixed(2)} €
                </p>
                <p className="text-[11px] text-slate-400 font-medium">{ahorroEur >= 0 ? "gastado menos" : "gastado más"}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 5. PROYECCIÓN FIN DE AÑO ── */}
      {proyeccion && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 animate-slide-up" style={{ animationDelay: "450ms" }}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              <h2 className="text-base font-black text-slate-900" style={{ fontFamily: "var(--font-jakarta, sans-serif)" }}>
                Estimado {selectedYear}
              </h2>
            </div>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg">
              {proyeccion.usaAñoAnterior ? `datos ${selectedYear - 1}` : "promedio"} · {proyeccion.mesesRestantes}m restantes
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-hc-50/50 border border-hc-100 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-hc-500 mb-1.5">HC estimado año</p>
              <p className="text-xl font-black text-hc-700 tabular-nums leading-none">
                {proyeccion.total.hc.toFixed(0)}<span className="text-xs font-normal text-hc-400 ml-1">kWh</span>
              </p>
              <p className="text-[10px] text-slate-400 font-mono mt-1">
                {proyeccion.acumulado.hc.toFixed(0)} + ~{proyeccion.restante.hc.toFixed(0)}
              </p>
            </div>
            <div className="rounded-xl bg-hp-50/50 border border-hp-100 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-hp-500 mb-1.5">HP estimado año</p>
              <p className="text-xl font-black text-hp-700 tabular-nums leading-none">
                {proyeccion.total.hp.toFixed(0)}<span className="text-xs font-normal text-hp-400 ml-1">kWh</span>
              </p>
              <p className="text-[10px] text-slate-400 font-mono mt-1">
                {proyeccion.acumulado.hp.toFixed(0)} + ~{proyeccion.restante.hp.toFixed(0)}
              </p>
            </div>
            <div className="rounded-xl bg-white border border-slate-100 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Total kWh año</p>
              <p className="text-xl font-black text-indigo-700 tabular-nums leading-none">
                {proyeccion.total.kwh.toFixed(0)}<span className="text-xs font-normal text-slate-400 ml-1">kWh</span>
              </p>
              <p className="text-[10px] text-slate-400 font-mono mt-1">
                {proyeccion.acumulado.kwh.toFixed(0)} + ~{proyeccion.restante.kwh.toFixed(0)}
              </p>
            </div>
            <div className="rounded-xl bg-white border border-slate-100 p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">€ estimado año</p>
              <p className="text-xl font-black text-emerald-700 tabular-nums leading-none">
                {proyeccion.total.costo.toFixed(2)}<span className="text-xs font-normal text-slate-400 ml-1">€</span>
              </p>
              <p className="text-[10px] text-slate-400 font-mono mt-1">
                {proyeccion.acumulado.costo.toFixed(2)} + ~{proyeccion.restante.costo.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── 6. COMPARATIVA DE MESES ── */}
      <ComparativaMeses
        meses={kpisForAccum.slice(-3)}
        anteriores={kpisPrevYear}
        año={selectedYear}
        mesSeleccionado={selectedMonth}
      />

    </div>
  );
}
