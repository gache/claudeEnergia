import { ArrowLeftRight } from "lucide-react";
import type { ReactNode } from "react";
import { escenarios, type Comparacion } from "@/lib/calculadora";
import { euros, eurosConSigno, kwhTexto, porcentaje } from "@/lib/formato";
import { Th, Td } from "@/components/ui/Tabla";

type Banda = "hc" | "hp";
const NOMBRE: Record<Banda, string> = { hc: "HC", hp: "HP" };
const OTRA: Record<Banda, Banda> = { hc: "hp", hp: "hc" };
// Clases literales para que Tailwind las detecte.
const COLOR: Record<Banda, string> = { hc: "text-hc-700", hp: "text-hp-700" };

/** La franja en la que más se consume: la que más interesa comparar. */
const principal = (c: Comparacion): Banda => (c.hc.kwh >= c.hp.kwh ? "hc" : "hp");

function Conclusion({ banda, datos }: { banda: Banda; datos: Comparacion[Banda] }) {
  const otra = OTRA[banda];
  const cambio = datos.diferencia > 0 ? "más" : "menos";
  return (
    <p data-testid="conclusion" className="px-5 py-4 text-sm text-slate-600 border-b border-slate-100 bg-slate-50/60">
      Tus <b className={COLOR[banda]}>{kwhTexto(datos.kwh)} de {NOMBRE[banda]}</b>, tu franja principal, costarían{" "}
      <b className={`font-mono ${COLOR[otra]}`}>{euros(datos.enOtra)} a precio {NOMBRE[otra]}</b>
      {datos.diferencia === 0
        ? ": lo mismo que ahora."
        : <>: <b className="font-mono">{euros(Math.abs(datos.diferencia))} {cambio}</b> de lo que pagas ahora ({euros(datos.actual)}).</>}
    </p>
  );
}

function Barra({ etiqueta, importe, proporcion, color }: { etiqueta: string; importe: number; proporcion: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-slate-500">{etiqueta}</span>
        <span className="font-mono font-bold text-slate-700">{euros(importe)}</span>
      </div>
      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(proporcion * 100, 2)}%` }} />
      </div>
    </div>
  );
}

/** Una cifra destacada, teñida con el color de la franja a la que se refiere. */
function Cifra({ banda, titulo, importe, detalle }: { banda: Banda; titulo: string; importe: number; detalle: ReactNode }) {
  const caja = banda === "hc" ? "bg-hc-50 border-hc-100" : "bg-hp-50 border-hp-100";
  const etiqueta = banda === "hc" ? "text-hc-600" : "text-hp-600";
  return (
    <div className={`rounded-xl border p-3 sm:p-4 ${caja}`}>
      <p className={`text-[10px] font-bold uppercase tracking-wider sm:tracking-widest mb-1 ${etiqueta}`}>{titulo}</p>
      <p className={`text-xl min-[400px]:text-2xl sm:text-3xl font-black tabular-nums leading-tight ${COLOR[banda]}`}>{euros(importe)}</p>
      <p className="text-xs text-slate-600 mt-1">{detalle}</p>
    </div>
  );
}

/**
 * Qué supuso el reparto HC/HP de un periodo: lo que ya se ahorró por consumir en HC,
 * lo que aún se ahorraría pasando el HP a HC, y el coste frente a los dos extremos.
 */
function AhorroPeriodo({ r }: { r: Comparacion }) {
  const e = escenarios(r);
  const pct = e.todoHP > 0 ? (Math.abs(e.ahorrado) / e.todoHP) * 100 : 0;
  const mayor = Math.max(e.actual, e.todoHP, e.todoHC);
  const proporcion = (importe: number) => (mayor > 0 ? importe / mayor : 0);
  return (
    <div data-testid="ahorro-anual" className="px-5 py-5 border-b border-slate-100 grid gap-5 lg:grid-cols-2 lg:items-center">
      <div className="grid grid-cols-2 gap-3 items-stretch">
        <Cifra banda="hc" titulo={e.ahorrado >= 0 ? "Ya ahorraste" : "Pagaste de más"} importe={Math.abs(e.ahorrado)}
          detalle={<>por tus {kwhTexto(r.hc.kwh)} en HC{pct > 0 && <>: <b>{porcentaje(pct)}</b> {e.ahorrado >= 0 ? "menos" : "más"} que todo a precio HP</>}.</>} />
        {e.potencial > 0 && (
          <Cifra banda="hp" titulo="Podrías ahorrar" importe={e.potencial}
            detalle={<>si pasaras tus {kwhTexto(r.hp.kwh)} de HP a HC.</>} />
        )}
      </div>
      <div className="space-y-3">
        <Barra etiqueta="Pagaste" importe={e.actual} proporcion={proporcion(e.actual)} color="bg-slate-700" />
        <Barra etiqueta="Todo a precio HP" importe={e.todoHP} proporcion={proporcion(e.todoHP)} color="bg-hp-500" />
        <Barra etiqueta="Todo a precio HC" importe={e.todoHC} proporcion={proporcion(e.todoHC)} color="bg-hc-500" />
      </div>
    </div>
  );
}

/**
 * Cada franja valorada a su precio y al de la otra.
 * Con `periodo` (p. ej. "2026") destaca el ahorro de ese periodo; sin él, resume la franja principal en una frase.
 */
export default function ComparacionFranjas({ comparacion: r, periodo }: { comparacion: Comparacion; periodo?: string }) {
  const bandas = (["hc", "hp"] as const).filter(b => r[b].kwh > 0);
  const mayor = principal(r);
  return (
    <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <ArrowLeftRight className="w-4 h-4 text-brand-500" />
        <h2 className="section-title text-base">{periodo ? `Tu ahorro en ${periodo}` : "¿Cuánto costaría en la otra franja?"}</h2>
      </div>
      {periodo ? <AhorroPeriodo r={r} /> : <Conclusion banda={mayor} datos={r[mayor]} />}
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm max-sm:[&_th]:px-2 max-sm:[&_td]:px-2" aria-label="Comparación HC y HP">
          <thead>
            <tr>
              <Th alinear="left">Franja</Th>
              <Th>Coste actual</Th>
              <Th>En la otra franja</Th>
              <Th>Diferencia</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {bandas.map(b => (
              <tr key={b}>
                <Td className={`font-bold ${COLOR[b]}`}>{NOMBRE[b]}<span className="block sm:inline whitespace-nowrap font-normal text-slate-500"> · {kwhTexto(r[b].kwh)}</span></Td>
                <Td num className="whitespace-nowrap">{euros(r[b].actual)}</Td>
                <Td num className={`whitespace-nowrap ${COLOR[OTRA[b]]}`}>{euros(r[b].enOtra)}</Td>
                <Td num className="whitespace-nowrap font-bold text-slate-700">
                  {eurosConSigno(r[b].diferencia)}
                </Td>
              </tr>
            ))}
            <tr>
              <Td pie className="font-bold text-slate-700">Total<span className="block sm:inline whitespace-nowrap font-normal text-slate-500"> · {kwhTexto(r.hc.kwh + r.hp.kwh)}</span></Td>
              <Td pie num className="whitespace-nowrap font-bold text-slate-900">{euros(r.hc.actual + r.hp.actual)}</Td>
              <Td pie />
              <Td pie />
            </tr>
          </tbody>
        </table>
      </div>
      <p className="px-5 py-3 text-[11px] text-slate-400 border-t border-slate-50">
        «En la otra franja»: lo que costarían esos kWh si se cobraran al precio de la otra. Azul = HC, rojo = HP. Con signo + saldría más caro; con signo − más barato.
      </p>
    </div>
  );
}
