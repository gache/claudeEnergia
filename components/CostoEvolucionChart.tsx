"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";
import { MESES, fmtNum, porMes } from "@/lib/data";
import { indiceMesEnCurso } from "@/lib/dashboard";
import ChartCard, { type PropsGraficoMensual } from "@/components/chart/ChartCard";
import Leyenda from "@/components/chart/Leyenda";
import { TooltipCaja, FilaTooltip, SeccionTooltip, valorSerie, type PropsTooltip } from "@/components/chart/Tooltip";
import { conTramoParcial, valorConParcial, PARCIAL } from "@/components/chart/parcial";
import { COLOR, REJILLA, EJE_X, EJE_Y, LEYENDA, ANIMACION, SERIE_PREVIA, CURSOR_LINEA } from "@/components/chart/tema";

import { euros, numero } from "@/lib/formato";
const SERIES = [
  { clave: "Coste HC", color: COLOR.hc, ancho: 2.5, punto: 4 },
  { clave: "Coste HP", color: COLOR.hp, ancho: 2.5, punto: 4 },
  { clave: "Total", color: COLOR.total, ancho: 2, punto: 3, discontinua: true },
];


function Detalle({ active, payload, label, prevYear }: PropsTooltip & { prevYear?: number }) {
  if (!active || !payload?.length) return null;
  const previo = valorSerie(payload, "Total_prev");
  const enCurso = valorSerie(payload, "Total") === null && valorSerie(payload, "Total" + PARCIAL) !== null;
  return (
    <TooltipCaja titulo={label}>
      {enCurso && <p className="text-[10px] font-semibold text-amber-700 mb-1">Mes en curso · datos parciales</p>}
      {SERIES.map(s => {
        const v = valorConParcial(payload, s.clave);
        return v === null ? null : <FilaTooltip key={s.clave} nombre={s.clave} valor={euros(v)} color={s.color} />;
      })}
      {previo !== null && (
        <SeccionTooltip titulo={prevYear}>
          <FilaTooltip nombre="Total" valor={euros(previo)} tenue />
        </SeccionTooltip>
      )}
    </TooltipCaja>
  );
}

export default function CostoEvolucionChart({ data, title = "Evolución del coste (€)", highlightMonth, prevData, prevYear }: PropsGraficoMensual) {
  const previo = porMes(prevData ?? []);
  const hayPrevio = previo.size > 0;
  const hoy = new Date();
  const parcial = indiceMesEnCurso(data, { año: hoy.getFullYear(), mes: hoy.getMonth() + 1 });
  const completas = data.map(d => {
    const p = previo.get(d.mes);
    return {
      mes: MESES[d.mes - 1],
      "Coste HC": fmtNum(d.costoHC, 3),
      "Coste HP": fmtNum(d.costoHP, 3),
      "Total": fmtNum(d.costoTotal, 3),
      "Total_prev": p ? fmtNum(p.costoTotal, 3) : null,
    };
  });
  // El mes en curso no es un mes completo: la línea se corta en el último cerrado y el resto va discontinuo.
  const filas = conTramoParcial(completas, SERIES.map(s => s.clave), parcial);

  return (
    <ChartCard
      titulo={title}
      subtitulo="Líneas de coste HC (azul), HP (rojo) y total (violeta)"
      extra={hayPrevio && <Leyenda items={[{ texto: String(prevYear), color: COLOR.previoSuave, forma: "discontinua" }]} />}
      tabla={{
        columnas: [{ titulo: "Mes" }, { titulo: "Coste HC (€)", clase: "text-hc-600" }, { titulo: "Coste HP (€)", clase: "text-hp-600" }, { titulo: "Total (€)", clase: "text-violet-600" }],
        filas: completas.map(f => [f.mes, numero(f["Coste HC"], 2), numero(f["Coste HP"], 2), numero(f.Total, 2)]),
      }}
    >
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={filas}>
          <CartesianGrid {...REJILLA} />
          <XAxis {...EJE_X} />
          <YAxis {...EJE_Y} unit=" €" width={52} />
          <Tooltip content={<Detalle prevYear={prevYear} />} cursor={CURSOR_LINEA} />
          {highlightMonth !== undefined && (
            <ReferenceLine x={MESES[highlightMonth - 1]} stroke={COLOR.resaltado} strokeWidth={2} strokeDasharray="5 3" />
          )}
          <Legend {...LEYENDA} payload={SERIES.map(s => ({ value: s.clave, type: "circle" as const, color: s.color, id: s.clave }))} />
          {hayPrevio && <Line type="monotone" dataKey="Total_prev" name={`Total ${prevYear}`} stroke={COLOR.previoSuave} {...SERIE_PREVIA} {...ANIMACION} />}
          {SERIES.map(s => (
            <Line key={s.clave} type="monotone" dataKey={s.clave} stroke={s.color} strokeWidth={s.ancho}
              strokeDasharray={s.discontinua ? "6 3" : undefined}
              dot={{ r: s.punto, fill: s.color, strokeWidth: 0 }} activeDot={{ r: s.punto + 2, fill: s.color }} {...ANIMACION} />
          ))}
          {parcial >= 0 && SERIES.map(s => (
            <Line key={s.clave + PARCIAL} type="monotone" dataKey={s.clave + PARCIAL} name={`${s.clave} (mes en curso)`} legendType="none"
              stroke={s.color} strokeWidth={s.ancho} strokeDasharray="2 5" strokeLinecap="round"
              dot={{ r: s.punto, fill: "#fff", stroke: s.color, strokeWidth: 2 }} activeDot={{ r: s.punto + 2, fill: s.color }} {...ANIMACION} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
