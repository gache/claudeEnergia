import { ArrowLeftRight, PiggyBank } from "lucide-react";
import { type Comparacion } from "@/lib/calculadora";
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

/** Lo que supuso consumir en HC frente a pagar esos mismos kWh a precio HP: la cifra, el porcentaje y las dos barras. */
function AhorroPeriodo({ periodo, hc }: { periodo: string; hc: Comparacion["hc"] }) {
  const ahorro = hc.diferencia;
  const positivo = ahorro >= 0;
  const mayor = Math.max(hc.actual, hc.enOtra);
  const pct = hc.enOtra > 0 ? (Math.abs(ahorro) / hc.enOtra) * 100 : 0;
  const tono = positivo
    ? { caja: "bg-savings-50 border-savings-200", etiqueta: "text-savings-600", cifra: "text-savings-700", icono: "text-savings-600" }
    : { caja: "bg-red-50 border-red-200", etiqueta: "text-red-500", cifra: "text-red-600", icono: "text-red-500" };
  return (
    <div data-testid="ahorro-anual" className={`px-5 py-5 border-b ${tono.caja}`}>
      <div className="flex items-center gap-2 mb-1">
        <PiggyBank className={`w-4 h-4 ${tono.icono}`} />
        <p className={`text-[11px] font-bold uppercase tracking-widest ${tono.etiqueta}`}>
          {positivo ? `Ahorro ${periodo}` : `Sobrecoste ${periodo}`} por consumir en HC
        </p>
      </div>
      <p className={`text-4xl font-black tabular-nums leading-tight ${tono.cifra}`}>{euros(Math.abs(ahorro))}</p>
      <p className="text-sm text-slate-600 mt-1">
        {pct > 0 ? <><b>{porcentaje(pct)}</b> {positivo ? "menos" : "más"} que pagar esos kWh a precio HP.</> : "Igual que pagar esos kWh a precio HP."}
      </p>
      <div className="mt-4 space-y-3">
        <Barra etiqueta="Pagaste (HC)" importe={hc.actual} proporcion={mayor > 0 ? hc.actual / mayor : 0} color="bg-hc-500" />
        <Barra etiqueta="A precio HP serían" importe={hc.enOtra} proporcion={mayor > 0 ? hc.enOtra / mayor : 0} color="bg-hp-500" />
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
      {periodo ? <AhorroPeriodo periodo={periodo} hc={r.hc} /> : <Conclusion banda={mayor} datos={r[mayor]} />}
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
                <Td num className={`whitespace-nowrap font-bold ${r[b].diferencia > 0 ? "text-hp-700" : "text-savings-700"}`}>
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
        «En la otra franja»: lo que costarían esos kWh si se cobraran al precio de la otra. Diferencia en rojo = saldría más caro; en verde = más barato.
      </p>
    </div>
  );
}
