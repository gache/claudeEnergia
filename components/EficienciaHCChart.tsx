"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";
import { KPIMensual, MESES, porMes } from "@/lib/data";
import ChartCard from "@/components/chart/ChartCard";
import Leyenda from "@/components/chart/Leyenda";
import { TooltipCaja, FilaTooltip, SeccionTooltip, valorSerie, type PropsTooltip } from "@/components/chart/Tooltip";
import { COLOR, REJILLA, EJE_X, EJE_Y, SERIE_PREVIA, CURSOR_LINEA, ANIMACION } from "@/components/chart/tema";

import { porcentaje } from "@/lib/formato";
interface Props {
  data: KPIMensual[];
  prevData?: KPIMensual[];
  year: number;
}

const BANDAS = [
  { banda: "HC", clave: "pctHC", color: COLOR.hc, suave: COLOR.hcSuave, insignia: "bg-hc-50 text-hc-700 border-hc-200" },
  { banda: "HP", clave: "pctHP", color: COLOR.hp, suave: COLOR.hpSuave, insignia: "bg-red-50 text-red-600 border-red-200" },
] as const;

const pct = (v: number) => porcentaje(v);
const unDecimal = (v: number | undefined) => (v === undefined ? null : parseFloat(v.toFixed(1)));
const media = (xs: number[]) => (xs.length > 0 ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

function Detalle({ active, payload, label, year }: PropsTooltip & { year: number }) {
  if (!active || !payload?.length) return null;
  const previos = BANDAS.map(b => [b.banda, valorSerie(payload, `${b.clave}Prev`)] as const).filter(([, v]) => v !== null);
  return (
    <TooltipCaja titulo={label}>
      {BANDAS.map(b => {
        const v = valorSerie(payload, b.clave);
        return v === null ? null : <FilaTooltip key={b.banda} nombre={b.banda} valor={pct(v)} color={b.color} />;
      })}
      {previos.length > 0 && (
        <SeccionTooltip titulo={year - 1}>
          {previos.map(([banda, v]) => <FilaTooltip key={banda} nombre={banda} valor={pct(v!)} tenue />)}
        </SeccionTooltip>
      )}
    </TooltipCaja>
  );
}

export default function EficienciaHCChart({ data, prevData, year }: Props) {
  const actual = porMes(data);
  const previo = porMes(prevData ?? []);
  const hayPrevio = previo.size > 0;

  const filas = MESES.map((mes, i) => {
    const [c, p] = [actual.get(i + 1), previo.get(i + 1)];
    return {
      mes: mes.slice(0, 3),
      pctHC: unDecimal(c?.pctHC), pctHP: unDecimal(c?.pctHP),
      pctHCPrev: unDecimal(p?.pctHC), pctHPPrev: unDecimal(p?.pctHP),
    };
  }).filter(d => d.pctHC !== null || d.pctHCPrev !== null);

  const insignias = BANDAS.map(b => {
    const m = media(data.map(k => k[b.clave]));
    return m === null ? null : (
      <span key={b.banda} className={`text-xs font-bold px-2 py-1 rounded-lg border tabular-nums ${m >= 50 ? b.insignia : "bg-slate-50 text-slate-500 border-slate-200"}`}>
        {b.banda} {pct(m)}
      </span>
    );
  });

  return (
    <ChartCard
      titulo="Eficiencia HC / HP"
      subtitulo={
        <div className="space-y-2">
          <p>% consumo mensual por tarifa · HC alto = ahorro</p>
          <Leyenda items={[
            { texto: "HC (fuera punta)", color: COLOR.hc, forma: "linea" },
            { texto: "HP (punta)", color: COLOR.hp, forma: "linea" },
            ...(hayPrevio ? [{ texto: String(year - 1), color: COLOR.previo, forma: "discontinua" as const }] : []),
          ]} />
        </div>
      }
      extra={insignias}
    >
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={filas} margin={{ top: 8, right: 24, left: -16, bottom: 0 }}>
          <CartesianGrid {...REJILLA} />
          <XAxis {...EJE_X} />
          <YAxis {...EJE_Y} domain={[0, 100]} tickFormatter={v => `${v}%`} />
          <Tooltip content={<Detalle year={year} />} cursor={CURSOR_LINEA} />
          <ReferenceLine y={50} stroke={COLOR.previo} strokeDasharray="4 4"
            label={{ value: "50%", position: "insideTopRight", fontSize: 10, fill: COLOR.previo }} />
          {hayPrevio && BANDAS.map(b => <Line key={`${b.clave}Prev`} dataKey={`${b.clave}Prev`} stroke={b.suave} {...SERIE_PREVIA} strokeDasharray="5 5" {...ANIMACION} />)}
          {BANDAS.map(b => (
            <Line key={b.clave} dataKey={b.clave} stroke={b.color} strokeWidth={2.5}
              dot={{ r: 4, fill: b.color, strokeWidth: 0 }} activeDot={{ r: 6 }} connectNulls {...ANIMACION} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
