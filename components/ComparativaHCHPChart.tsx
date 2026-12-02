"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { MESES } from "@/lib/data";
import type { FilaComparativa } from "@/lib/comparativa";
import ChartCard from "@/components/chart/ChartCard";
import Leyenda from "@/components/chart/Leyenda";
import { TooltipCaja, FilaTooltip, SeccionTooltip, valorSerie, type PropsTooltip } from "@/components/chart/Tooltip";
import { COLOR, REJILLA, EJE_X, EJE_Y, ANIMACION, CURSOR_BARRA } from "@/components/chart/tema";

import { kwhTexto } from "@/lib/formato";
type Props = {
  data: Pick<FilaComparativa, "mes" | "hc1" | "hc2" | "hp1" | "hp2">[];
  year1: number;
  year2: number;
};

/** Orden de las barras: HC base, HC comparado, HP base, HP comparado. */
const SERIES = [
  { clave: "hc1", banda: "HC", año: 1, color: COLOR.hcSuave },
  { clave: "hc2", banda: "HC", año: 2, color: COLOR.hc },
  { clave: "hp1", banda: "HP", año: 1, color: COLOR.hpSuave },
  { clave: "hp2", banda: "HP", año: 2, color: COLOR.hp },
] as const;

function Detalle({ active, payload, label, años }: PropsTooltip & { años: Record<1 | 2, number> }) {
  if (!active || !payload?.length) return null;
  return (
    <TooltipCaja titulo={label}>
      {([1, 2] as const).map(año => (
        <SeccionTooltip key={año} titulo={años[año]}>
          {SERIES.filter(s => s.año === año).map(s => {
            const v = valorSerie(payload, s.clave);
            return v === null ? null : <FilaTooltip key={s.clave} nombre={s.banda} valor={kwhTexto(v)} color={s.color} tenue={año === 1} />;
          })}
        </SeccionTooltip>
      ))}
    </TooltipCaja>
  );
}

export default function ComparativaHCHPChart({ data, year1, year2 }: Props) {
  const años = { 1: year1, 2: year2 };
  const filas = data.map(d => ({ mes: MESES[d.mes - 1], hc1: d.hc1, hp1: d.hp1, hc2: d.hc2, hp2: d.hp2 }));

  return (
    <ChartCard
      titulo={`Desglose HC / HP — ${year1} vs ${year2}`}
      subtitulo={<Leyenda items={SERIES.map(s => ({ texto: `${s.banda} ${años[s.año]}`, color: s.color }))} />}
      anchoMinimo="min-w-[500px]"
    >
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={filas} maxBarSize={12} barCategoryGap="25%">
          <CartesianGrid {...REJILLA} />
          <XAxis {...EJE_X} />
          <YAxis {...EJE_Y} unit=" k" width={44} />
          <Tooltip content={<Detalle años={años} />} cursor={CURSOR_BARRA} />
          {SERIES.map(s => <Bar key={s.clave} dataKey={s.clave} fill={s.color} radius={[3, 3, 0, 0]} {...ANIMACION} />)}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
