"use client";
import { useEnergy } from "@/lib/EnergyContext";
import { ANOS_DISPONIBLES, MESES, porMes } from "@/lib/data";
import ChartCard from "@/components/chart/ChartCard";
import { esMesEnCurso } from "@/lib/dashboard";

import { euros, kwhTexto, numero } from "@/lib/formato";
function lerp(a: number, b: number, t: number) {
  return Math.round(a + (b - a) * t);
}

/** Color de una celda según su coste normalizado (0 = más barato, 1 = más caro). */
function cellBg(t: number): string {
  if (t <= 0) return "#f8fafc";
  if (t >= 1) return "#dc2626";
  if (t <= 0.5) {
    const s = t * 2;
    return `rgb(${lerp(248, 251, s)},${lerp(250, 191, s)},${lerp(252, 36, s)})`;
  }
  const s = (t - 0.5) * 2;
  return `rgb(${lerp(251, 220, s)},${lerp(191, 38, s)},${lerp(36, 38, s)})`;
}

/** Misma rejilla para la cabecera y cada fila: etiqueta + 12 meses. */
const FILA = { gridTemplateColumns: "52px repeat(12, 1fr)", gap: "3px" };

const estiloCelda = (indice: number, extra: React.CSSProperties) =>
  ({ height: 40, animationDelay: `${indice * 12}ms`, ...extra }) as React.CSSProperties;

function Celda({ año, mes, indice, costo, kwh, t, enCurso }: { año: number; mes: number; indice: number; costo?: number; kwh?: number; t: number; enCurso: boolean }) {
  if (costo === undefined) {
    return <div className="rounded-lg animate-aparecer" style={estiloCelda(indice, { backgroundColor: "#f8fafc", border: "1px dashed #e2e8f0" })} />;
  }
  const claro = t < 0.42;
  return (
    <div className="rounded-lg flex flex-col items-center justify-center cursor-default animate-aparecer"
      style={estiloCelda(indice, { backgroundColor: cellBg(t), ...(enCurso && { outline: "2px dashed #64748b", outlineOffset: -3 }) })}
      title={`${MESES[mes - 1]} ${año} · ${euros(costo)}${kwh === undefined ? "" : ` · ${kwhTexto(kwh)}`}${enCurso ? " · mes en curso (parcial)" : ""}`}>
      <span className="text-[10px] font-bold tabular-nums leading-none" style={{ color: claro ? "#475569" : "#fff" }}>{numero(costo, 1)}</span>
      <span className="text-[8px] leading-none mt-0.5" style={{ color: claro ? "#94a3b8" : "rgba(255,255,255,0.7)" }}>€</span>
    </div>
  );
}

/** Coste de cada mes de cada año con datos, coloreado de más barato a más caro. */
export default function HeatmapCosto() {
  const { getByYear } = useEnergy();
  const filas = ANOS_DISPONIBLES.map(año => ({ año, meses: porMes(getByYear(año)) })).filter(f => f.meses.size > 0);
  if (filas.length === 0) return null;

  // El mes en curso es parcial: no fija los extremos de la escala (si fuera el único dato, sí).
  const hoy = new Date();
  const enCursoEn = (año: number, mes: number) => esMesEnCurso(año, mes, { año: hoy.getFullYear(), mes: hoy.getMonth() + 1 });
  const todos = filas.flatMap(f => [...f.meses.values()].map(k => ({ coste: k.costoTotal, abierto: enCursoEn(f.año, k.mes) })));
  const cerrados = todos.filter(c => !c.abierto);
  const costes = (cerrados.length > 0 ? cerrados : todos).map(c => c.coste);
  const [min, max] = [Math.min(...costes), Math.max(...costes)];
  const normalizar = (v: number) => (v - min) / (max - min || 1);

  return (
    <ChartCard
      titulo="Mapa de calor · coste mensual"
      subtitulo="Intensidad por coste · claro = bajo · rojo = alto"
      anchoMinimo="min-w-[480px]"
      extra={
        <>
          <span className="text-[10px] text-slate-500">Bajo</span>
          <div className="w-20 h-2.5 rounded-full" style={{ background: `linear-gradient(to right, ${[0, 0.25, 0.5, 0.75, 1].map(cellBg).join(", ")})` }} />
          <span className="text-[10px] text-slate-500">Alto</span>
        </>
      }
    >
      <div className="px-1">
        <div className="grid mb-1.5" style={FILA}>
          <div />
          {MESES.map(m => <div key={m} className="text-center text-[9px] font-bold text-slate-500 uppercase tracking-wide">{m.slice(0, 3)}</div>)}
        </div>

        {filas.map(({ año, meses }, fi) => (
          <div key={año} className="grid mb-1" style={FILA}>
            <div className="flex items-center pr-2"><span className="text-xs font-bold text-slate-500 tabular-nums">{año}</span></div>
            {MESES.map((_, mi) => {
              const k = meses.get(mi + 1);
              return <Celda key={mi} año={año} mes={mi + 1} indice={fi * 12 + mi} costo={k?.costoTotal} kwh={k?.total} t={k ? normalizar(k.costoTotal) : 0} enCurso={enCursoEn(año, mi + 1)} />;
            })}
          </div>
        ))}

        <div className="flex items-center justify-between mt-3 px-0.5">
          <span className="text-[10px] text-slate-500 font-mono">{euros(min)} mín</span>
          <span className="text-[10px] text-slate-500 font-mono">{euros(max)} máx</span>
        </div>
      </div>
    </ChartCard>
  );
}
