import { AlertCircle } from "lucide-react";
import type { LecturaKwh } from "@/lib/registro";

import { euros, tarifaTexto } from "@/lib/formato";
// Clases literales para que Tailwind las detecte.
const ESTILO = {
  hc: { label: "text-hc-600", input: "input-hc", nota: "text-hc-600" },
  hp: { label: "text-hp-600", input: "input-hp", nota: "text-hp-600" },
} as const;

type Props = {
  banda: "hc" | "hp";
  etiqueta: string;
  placeholder: string;
  texto: string;
  lectura: LecturaKwh;
  tarifa: number;
  onChange: (texto: string) => void;
};

export default function KwhInput({ banda, etiqueta, placeholder, texto, lectura, tarifa, onChange }: Props) {
  const id = `input-${banda}`;
  const errorId = `error-${banda}`;
  const estilo = ESTILO[banda];

  return (
    <div>
      <label htmlFor={id} className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${estilo.label}`}>
        {etiqueta}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        step="0.1"
        placeholder={placeholder}
        value={texto}
        onChange={e => onChange(e.target.value)}
        aria-invalid={lectura.invalido ? "true" : "false"}
        aria-describedby={lectura.invalido ? errorId : undefined}
        className={`${estilo.input} font-mono text-base ${lectura.invalido ? "border-red-500 bg-red-50" : ""}`}
      />
      {lectura.invalido ? (
        <p id={errorId} role="alert" className="text-xs text-red-600 mt-1.5 font-semibold flex items-center gap-1">
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          Debe ser un número válido y no negativo
        </p>
      ) : (
        <p className={`text-xs mt-1.5 font-mono ${estilo.nota}`}>
          Tarifa: {tarifaTexto(tarifa)} €/kWh
          {lectura.kwh > 0 && (
            <span className="ml-2 font-semibold">→ {euros(lectura.kwh * tarifa)}</span>
          )}
        </p>
      )}
    </div>
  );
}
