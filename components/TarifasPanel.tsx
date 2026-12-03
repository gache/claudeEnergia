"use client";

import { useState } from "react";
import { TrendingUp, Pencil, Check, X } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { ANOS_DISPONIBLES, MESES } from "@/lib/data";
import { ratioHPHC, type Tarifa } from "@/lib/calculadora";
import { usePeriodo } from "@/lib/usePeriodo";
import Chips, { opcionesAño } from "@/components/ui/Chips";
import { numero, tarifaTexto } from "@/lib/formato";

/** Estilo de cada franja en el panel oscuro. Clases literales para Tailwind. */
const BANDAS = [
  { clave: "hc", nombre: "HC", punto: "bg-hc-400", valor: "text-hc-300", etiqueta: "text-hc-400", input: "text-hc-200 focus:border-hc-400/50" },
  { clave: "hp", nombre: "HP", punto: "bg-red-400",  valor: "text-red-300",  etiqueta: "text-red-400",  input: "text-red-200 focus:border-red-400/50" },
] as const;

const OPCIONES_AÑO = opcionesAño(ANOS_DISPONIBLES);
const OPCIONES_MES = MESES.map((m, i) => ({ valor: i + 1, texto: m }));

type Borrador = Record<"hc" | "hp", string>;

function BotonPanel({ onClick, primario = false, children }: { onClick: () => void; primario?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold transition-colors tactil [--tactil-sm:32px] ${
      primario ? "bg-energia hover:brightness-110 text-slate-900" : "bg-white/10 hover:bg-white/20 text-slate-300"
    }`}>
      {children}
    </button>
  );
}

function CabeceraTarifas({ onEditar, periodo }: { onEditar?: () => void; periodo: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-1.5">
        <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Tarifas</p>
      </div>
      {onEditar && (
        <button onClick={onEditar}
          className="w-11 h-11 sm:w-6 sm:h-6 -m-2.5 sm:m-0 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          title={`Editar tarifa ${periodo}`}>
          <Pencil className="w-3 h-3 text-slate-400" />
        </button>
      )}
    </div>
  );
}

function TarifasEnLectura({ tarifa }: { tarifa: Tarifa }) {
  const ratio = ratioHPHC(tarifa);
  return (
    <>
      {BANDAS.map(b => (
        <div key={b.clave} className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${b.punto}`} />{b.nombre}
          </span>
          <span className={`text-xs font-semibold font-mono ${b.valor}`}>{tarifaTexto(tarifa[b.clave])} €/kWh</span>
        </div>
      ))}
      <div className="pt-2 mt-1 border-t border-white/10 flex items-center justify-between">
        <span className="text-[10px] text-slate-500">Ratio HP/HC</span>
        <span className="text-[10px] font-semibold text-slate-400 font-mono">{ratio === null ? "—" : numero(ratio, 3)}×</span>
      </div>
    </>
  );
}

function TarifasEnEdicion({ borrador, onCambiar, onGuardar, onCancelar }: {
  borrador: Borrador; onCambiar: (banda: keyof Borrador, texto: string) => void; onGuardar: () => void; onCancelar: () => void;
}) {
  return (
    <>
      {BANDAS.map(b => (
        <div key={b.clave}>
          <label htmlFor={`tarifa-${b.clave}`} className={`text-[9px] font-bold uppercase tracking-widest block mb-1 ${b.etiqueta}`}>{b.nombre} €/kWh</label>
          <input
            id={`tarifa-${b.clave}`} type="number" step="0.00001" min="0" value={borrador[b.clave]}
            onChange={e => onCambiar(b.clave, e.target.value)}
            className={`w-full bg-white/10 border border-white/20 rounded-lg px-2.5 py-1.5 text-base lg:text-xs font-mono focus:outline-none ${b.input}`}
          />
        </div>
      ))}
      <div className="flex gap-2 pt-1">
        <BotonPanel onClick={onGuardar} primario><Check className="w-3 h-3" /> Guardar</BotonPanel>
        <BotonPanel onClick={onCancelar}><X className="w-3 h-3" /> Cancelar</BotonPanel>
      </div>
    </>
  );
}

/** Panel para consultar y editar la tarifa HC/HP de cualquier mes. */
export default function TarifasPanel() {
  const { getTarifa, setTarifa } = useEnergy();
  const { año, mes, setPeriodo } = usePeriodo(ANOS_DISPONIBLES[ANOS_DISPONIBLES.length - 1]);
  const [borrador, setBorrador] = useState<Borrador | null>(null);

  const tarifa = getTarifa(año, mes);
  /** Cambiar de periodo descarta una edición a medias. */
  const elegir = (nuevoAño: number, nuevoMes: number) => { setPeriodo(nuevoAño, nuevoMes); setBorrador(null); };

  function guardar() {
    if (!borrador) return;
    const hc = parseFloat(borrador.hc);
    const hp = parseFloat(borrador.hp);
    if (hc > 0 && hp > 0) setTarifa(año, mes, hc, hp);
    setBorrador(null);
  }

  return (
    <div className="p-4">
      <CabeceraTarifas periodo={`${MESES[mes - 1]} ${año}`} onEditar={borrador ? undefined : () => setBorrador({ hc: String(tarifa.hc), hp: String(tarifa.hp) })} />

      <Chips etiqueta="Año de la tarifa" variante="oscuro" opciones={OPCIONES_AÑO} valor={año} onChange={a => elegir(a, mes)} className="flex gap-1 flex-wrap mb-2" />
      <Chips etiqueta="Mes de la tarifa" variante="oscuro" opciones={OPCIONES_MES} valor={mes} onChange={m => elegir(año, m)} className="grid grid-cols-4 gap-1 mb-3" />

      <div className="space-y-2">
        <p className="text-[9px] text-slate-500 font-mono">{MESES[mes - 1]} {año}</p>
        {borrador
          ? <TarifasEnEdicion borrador={borrador} onCambiar={(b, t) => setBorrador(d => d && { ...d, [b]: t })} onGuardar={guardar} onCancelar={() => setBorrador(null)} />
          : <TarifasEnLectura tarifa={tarifa} />}
      </div>
    </div>
  );
}
