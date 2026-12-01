import { ArrowLeftRight } from "lucide-react";
import { type Comparacion } from "@/lib/calculadora";
import { conSigno } from "@/lib/formato";
import { Th, Td } from "@/components/ui/Tabla";

type Banda = "hc" | "hp";
const NOMBRE: Record<Banda, string> = { hc: "HC", hp: "HP" };
const OTRA: Record<Banda, Banda> = { hc: "hp", hp: "hc" };
// Clases literales para que Tailwind las detecte.
const COLOR: Record<Banda, string> = { hc: "text-hc-700", hp: "text-hp-700" };

const euros = (n: number) => `${n.toFixed(3)} €`;
const kwhTexto = (n: number) => `${Number(n.toFixed(3))} kWh`;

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

/** Lo que supuso consumir en HC frente a pagar esos mismos kWh a precio HP. */
function AhorroPeriodo({ periodo, ahorro }: { periodo: string; ahorro: number }) {
  const positivo = ahorro >= 0;
  return (
    <div data-testid="ahorro-anual" className={`px-5 py-4 border-b ${positivo ? "bg-savings-50 border-savings-200" : "bg-red-50 border-red-200"}`}>
      <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${positivo ? "text-savings-500" : "text-red-500"}`}>
        {positivo ? `Ahorro ${periodo}` : `Sobrecoste ${periodo}`}
      </p>
      <p className={`text-2xl font-bold tabular-nums ${positivo ? "text-savings-700" : "text-red-600"}`}>{euros(Math.abs(ahorro))}</p>
      <p className="text-xs text-slate-500 mt-1">
        {positivo ? "Es lo que te ahorraste por consumir en HC en lugar de pagar esos kWh a precio HP." : "Es lo que pagaste de más por consumir en HC frente al precio HP."}
      </p>
    </div>
  );
}

/** Cada franja valorada a su precio y al de la otra, con una frase que resume la principal. */
export default function ComparacionFranjas({ comparacion: r, periodo }: {
  comparacion: Comparacion;
  /** Si se da (p. ej. "2026"), añade lo que se ahorró (o se pagó de más) por consumir en HC en vez de a precio HP. */
  periodo?: string;
}) {
  const bandas = (["hc", "hp"] as const).filter(b => r[b].kwh > 0);
  const mayor = principal(r);
  return (
    <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <ArrowLeftRight className="w-4 h-4 text-brand-500" />
        <h2 className="section-title text-base">¿Cuánto costaría en la otra franja?</h2>
      </div>
      {periodo && <AhorroPeriodo periodo={periodo} ahorro={r.hc.diferencia} />}
      <Conclusion banda={mayor} datos={r[mayor]} />
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm" aria-label="Comparación HC y HP">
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
                  {conSigno(r[b].diferencia, 3)} €
                </Td>
              </tr>
            ))}
            <tr>
              <Td pie className="font-bold text-slate-700">Total<span className="block sm:inline whitespace-nowrap font-normal text-slate-500"> · {kwhTexto(r.hc.kwh + r.hp.kwh)}</span></Td>
              <Td pie num className="font-bold text-slate-900">{euros(r.hc.actual + r.hp.actual)}</Td>
              <Td pie />
              <Td pie />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
