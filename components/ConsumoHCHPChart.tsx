"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";
import { MESES, porMes } from "@/lib/data";
import { indiceMesEnCurso } from "@/lib/dashboard";
import ChartCard, { type PropsGraficoMensual } from "@/components/chart/ChartCard";
import Leyenda from "@/components/chart/Leyenda";
import { TooltipCaja, FilaTooltip, SeccionTooltip, valorSerie, type PropsTooltip } from "@/components/chart/Tooltip";
import { conTramoParcial, valorConParcial, PARCIAL } from "@/components/chart/parcial";
import { COLOR, REJILLA, EJE_X, EJE_Y, LEYENDA, ANIMACION, SERIE_PREVIA } from "@/components/chart/tema";


import { kwhTexto, numero } from "@/lib/formato";
function Punto({ cx, cy, stroke }: { cx?: number; cy?: number; stroke?: string }) {
  return (
    <circle cx={cx} cy={cy} r={4} fill="#fff" stroke={stroke} strokeWidth={2.5}
      style={{ filter: `drop-shadow(0 1px 4px ${stroke}55)` }} />
  );
}

/** El tramo del mes en curso solo pinta punto donde tiene valor (en un área, los nulos se dibujarían arriba). */
function PuntoSiHayValor({ clave, ...p }: { clave: string; cx?: number; cy?: number; stroke?: string; payload?: Record<string, unknown> }) {
  return p.payload?.[clave] == null ? null : <Punto cx={p.cx} cy={p.cy} stroke={p.stroke} />;
}

function Detalle({ active, payload, label, prevYear }: PropsTooltip & { prevYear?: number }) {
  if (!active || !payload?.length) return null;
  const hc = valorConParcial(payload, "HC") ?? 0;
  const hp = valorConParcial(payload, "HP") ?? 0;
  const enCurso = valorSerie(payload, "HC") === null && valorSerie(payload, "HC" + PARCIAL) !== null;
  const previos = (["HC", "HP"] as const)
    .map(b => [b, valorSerie(payload, `${b}_prev`)] as const)
    .filter(([, v]) => v !== null);
  return (
    <TooltipCaja titulo={label}>
      {enCurso && <p className="text-[10px] font-semibold text-amber-700 mb-1">Mes en curso · datos parciales</p>}
      <FilaTooltip nombre="HC" valor={kwhTexto(hc)} color={COLOR.hc} />
      <FilaTooltip nombre="HP" valor={kwhTexto(hp)} color={COLOR.hp} />
      <FilaTooltip nombre="Total" valor={kwhTexto(hc + hp)} color={COLOR.total} />
      {previos.length > 0 && (
        <SeccionTooltip titulo={prevYear}>
          {previos.map(([b, v]) => <FilaTooltip key={b} nombre={b} valor={kwhTexto(v!)} tenue />)}
        </SeccionTooltip>
      )}
    </TooltipCaja>
  );
}

const SERIES = [
  { clave: "HC", nombre: "HC (Heures Creuses)", color: COLOR.hc, opacidad: 0.18, ancho: 2.5 },
  { clave: "HP", nombre: "HP (Heures Pleines)", color: COLOR.hp, opacidad: 0.18, ancho: 2.5 },
  { clave: "Total", nombre: "Total", color: COLOR.total, opacidad: 0.12, ancho: 2, discontinua: true },
];

export default function ConsumoHCHPChart({ data, title = "Consumo HC / HP (kWh)", highlightMonth, prevData, prevYear }: PropsGraficoMensual) {
  const previo = porMes(prevData ?? []);
  const hayPrevio = previo.size > 0;
  const hoy = new Date();
  const parcial = indiceMesEnCurso(data, { año: hoy.getFullYear(), mes: hoy.getMonth() + 1 });
  const completas = data.map(d => ({
    mes: MESES[d.mes - 1],
    HC: d.hc,
    HP: d.hp,
    Total: d.total,
    HC_prev: previo.get(d.mes)?.hc ?? null,
    HP_prev: previo.get(d.mes)?.hp ?? null,
  }));
  // El mes en curso no es un mes completo: la línea se corta en el último cerrado y el resto va discontinuo.
  const filas = conTramoParcial(completas, SERIES.map(s => s.clave), parcial);

  return (
    <ChartCard
      titulo={title}
      subtitulo="Evolución mensual HC (fuera punta) y HP (punta)"
      extra={hayPrevio && <Leyenda items={[{ texto: String(prevYear), color: COLOR.previo, forma: "linea" }]} />}
      tabla={{
        columnas: [{ titulo: "Mes" }, { titulo: "HC (kWh)", clase: "text-hc-600" }, { titulo: "HP (kWh)", clase: "text-hp-600" }, { titulo: "Total (kWh)", clase: "text-violet-600" }],
        filas: completas.map(f => [f.mes, numero(f.HC, 2), numero(f.HP, 2), numero(f.Total, 2)]),
      }}
    >
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={filas} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            {SERIES.map(s => (
              <linearGradient key={s.clave} id={`grad${s.clave}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color} stopOpacity={s.opacidad} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0.01} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid {...REJILLA} />
          <XAxis {...EJE_X} />
          <YAxis {...EJE_Y} width={40} />
          <Tooltip content={<Detalle prevYear={prevYear} />} cursor={{ stroke: COLOR.previoSuave, strokeWidth: 1, strokeDasharray: "4 4" }} />
          <Legend {...LEYENDA} payload={SERIES.map(s => ({ value: s.nombre, type: "circle" as const, color: s.color, id: s.clave }))} />
          {highlightMonth !== undefined && (
            <ReferenceLine x={MESES[highlightMonth - 1]} stroke={COLOR.resaltado} strokeWidth={2} strokeDasharray="5 3"
              label={{ value: "◀", position: "insideTopRight", fontSize: 9, fill: COLOR.resaltado, dy: -2 }} />
          )}
          {hayPrevio && <Area type="monotone" dataKey="HC_prev" name={`HC ${prevYear}`} stroke={COLOR.previo} fill="none" {...SERIE_PREVIA} {...ANIMACION} />}
          {hayPrevio && <Area type="monotone" dataKey="HP_prev" name={`HP ${prevYear}`} stroke={COLOR.previoSuave} fill="none" {...SERIE_PREVIA} {...ANIMACION} />}
          {SERIES.map(s => (
            <Area key={s.clave} type="monotone" dataKey={s.clave} name={s.nombre}
              stroke={s.color} strokeWidth={s.ancho} strokeDasharray={s.discontinua ? "5 3" : undefined} fill={`url(#grad${s.clave})`}
              dot={p => <PuntoSiHayValor key={p.key} {...p} clave={s.clave} />} activeDot={{ r: s.ancho === 2 ? 5 : 6, fill: s.color, stroke: "#fff", strokeWidth: 2 }} {...ANIMACION} />
          ))}
          {parcial >= 0 && SERIES.map(s => (
            <Area key={s.clave + PARCIAL} type="monotone" dataKey={s.clave + PARCIAL} name={`${s.nombre} (mes en curso)`} legendType="none"
              stroke={s.color} strokeWidth={s.ancho} strokeDasharray="2 5" strokeLinecap="round" fill="none"
              dot={p => <PuntoSiHayValor key={p.key} {...p} clave={s.clave + PARCIAL} />} activeDot={{ r: 5, fill: s.color, stroke: "#fff", strokeWidth: 2 }} {...ANIMACION} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
