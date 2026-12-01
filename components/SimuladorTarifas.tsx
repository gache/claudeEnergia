import { ArrowRight } from "lucide-react";
import { simularTarifa, type Consumo, type Tarifa } from "@/lib/calculadora";
import CajaResultado from "@/components/ui/CajaResultado";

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
        className={`${banda === "hc" ? "input-hc" : "input-hp"} font-mono text-base sm:text-sm`}
      />
      <p className="text-[10px] text-slate-400 mt-1">Actual: {actual.toFixed(5)} €/kWh</p>
    </div>
  );
}

export default function SimuladorTarifas({ consumo, actual, textoHC, textoHP, onChangeHC, onChangeHP }: Props) {
  const simulada = { hc: leerTarifa(textoHC, actual.hc), hp: leerTarifa(textoHP, actual.hp) };
  const r = simularTarifa(consumo, actual, simulada);

  return (
    <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden">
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

        <CajaResultado
          diferencia={r.diferencia}
          titulos={{ ahorro: "Ahorro con tarifa simulada", extra: "Coste adicional", igual: "Sin diferencia" }}
          detalle={`Coste simulado: ${r.costo.toFixed(3)} € vs ${r.costoActual.toFixed(3)} € actual`}
        />
      </div>
    </div>
  );
}
