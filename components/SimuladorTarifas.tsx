import { ArrowRight } from "lucide-react";
import { simularTarifa, tendencia, type Consumo, type Tarifa, type Tendencia } from "@/lib/calculadora";

const ESTILO: Record<Tendencia, { caja: string; titulo: string; cifra: string; anual: string; texto: string }> = {
  ahorro: { caja: "bg-savings-50 border-savings-200", titulo: "text-savings-500", cifra: "text-savings-700", anual: "text-savings-600", texto: "Ahorro con tarifa simulada" },
  extra:  { caja: "bg-red-50 border-red-200",         titulo: "text-red-500",     cifra: "text-red-600",     anual: "text-red-500",     texto: "Coste adicional" },
  igual:  { caja: "bg-slate-50 border-slate-200",     titulo: "text-slate-400",   cifra: "text-slate-400",   anual: "text-slate-400",   texto: "Sin diferencia" },
};

const conSigno = (n: number, decimales: number) => `${n > 0 ? "+" : ""}${n.toFixed(decimales)}`;

type Props = {
  consumo: Consumo;
  actual: Tarifa;
  textoHC: string;
  textoHP: string;
  onChangeHC: (t: string) => void;
  onChangeHP: (t: string) => void;
};

/** Un campo vacío o no válido usa la tarifa actual del mes. */
const leerTarifa = (texto: string, actual: number) => Math.max(0, parseFloat(texto) || actual);

function CampoTarifa({ banda, texto, actual, onChange }: { banda: "hc" | "hp"; texto: string; actual: number; onChange: (t: string) => void }) {
  const id = `tarifa-sim-${banda}`;
  const color = banda === "hc" ? "text-hc-600" : "text-hp-600";
  return (
    <div>
      <label htmlFor={id} className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${color}`}>
        Tarifa {banda.toUpperCase()} simulada (€/kWh)
      </label>
      <input
        id={id}
        type="number" min="0" step="0.00001" placeholder={actual.toFixed(5)}
        value={texto}
        onChange={e => onChange(e.target.value)}
        className={`${banda === "hc" ? "input-hc" : "input-hp"} font-mono text-sm`}
      />
      <p className="text-[10px] text-slate-400 mt-1">Actual: {actual.toFixed(5)} €/kWh</p>
    </div>
  );
}

export default function SimuladorTarifas({ consumo, actual, textoHC, textoHP, onChangeHC, onChangeHP }: Props) {
  const simulada = { hc: leerTarifa(textoHC, actual.hc), hp: leerTarifa(textoHP, actual.hp) };
  const r = simularTarifa(consumo, actual, simulada);
  const t = tendencia(r.diferencia);
  const e = ESTILO[t];

  return (
    <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden animate-slide-up" style={{ animationDelay: "120ms" }}>
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <ArrowRight className="w-4 h-4 text-violet-500" />
        <h2 className="section-title text-base">Simulador de tarifas alternativas</h2>
      </div>
      <div className="p-5 space-y-4">
        <p className="text-xs text-slate-400">
          Modifica las tarifas para comparar lo que pagarías con otra comercializadora o contrato.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <CampoTarifa banda="hc" texto={textoHC} actual={actual.hc} onChange={onChangeHC} />
          <CampoTarifa banda="hp" texto={textoHP} actual={actual.hp} onChange={onChangeHP} />
        </div>

        <div className={`rounded-xl p-4 border flex items-center justify-between ${e.caja}`}>
          <div>
            <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${e.titulo}`}>{e.texto}</p>
            <p className={`text-2xl font-bold tabular-nums ${e.cifra}`}>{conSigno(r.diferencia, 3)} €</p>
            <p className="text-xs text-slate-400 mt-1">
              Coste simulado: {r.costo.toFixed(3)} € vs {r.costoActual.toFixed(3)} € actual
            </p>
          </div>
          {t !== "igual" && (
            <div className="text-right">
              <p className={`text-xs font-semibold ${e.anual}`}>Anual estimado</p>
              <p className={`text-lg font-bold ${e.cifra}`}>{conSigno(r.diferencia * 12, 2)} €</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
