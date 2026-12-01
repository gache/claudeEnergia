import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { MESES, ANOS_DISPONIBLES } from "@/lib/data";

function Desplegable({ etiqueta, valor, opciones, onChange }: {
  etiqueta: string; valor: number; opciones: { valor: number; texto: string }[]; onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{etiqueta}</label>
      <div className="relative">
        <select id={id} value={valor} onChange={e => onChange(+e.target.value)} className="input-base appearance-none pr-9">
          {opciones.map(o => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>
    </div>
  );
}

const OPCIONES_AÑO = ANOS_DISPONIBLES.map(y => ({ valor: y, texto: String(y) }));
const OPCIONES_MES = MESES.map((m, i) => ({ valor: i + 1, texto: m }));

/** Año + mes en dos desplegables etiquetados. `onChange` recibe siempre ambos. */
export default function SelectorMesAño({ año, mes, onChange, soloAño = false }: {
  año: number; mes: number; onChange: (año: number, mes: number) => void;
  /** Oculta el mes (para trabajar con el año completo). */
  soloAño?: boolean;
}) {
  return (
    <div className={`grid gap-4 ${soloAño ? "grid-cols-1" : "grid-cols-2"}`}>
      <Desplegable etiqueta="Año" valor={año} opciones={OPCIONES_AÑO} onChange={a => onChange(a, mes)} />
      {!soloAño && <Desplegable etiqueta="Mes" valor={mes} opciones={OPCIONES_MES} onChange={m => onChange(año, m)} />}
    </div>
  );
}
