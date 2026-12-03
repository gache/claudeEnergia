"use client";

import { useState } from "react";
import Link from "next/link";
import { Save, CheckCircle, AlertCircle, Trash2 } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES, calcularKPI, type KPIMensual } from "@/lib/data";
import { leerKwh, estadoGuardado, type EstadoGuardado } from "@/lib/registro";
import KwhInput from "@/components/KwhInput";
import SelectorMesAño from "@/components/SelectorMesAño";
import { usePeriodo } from "@/lib/usePeriodo";
import RegistroPreview from "@/components/RegistroPreview";
import CabeceraPagina, { Insignia } from "@/components/ui/CabeceraPagina";
import Tarjeta from "@/components/ui/Tarjeta";

const CLASE_GUARDAR: Record<EstadoGuardado, string> = {
  guardado: "bg-savings-600 text-white shadow-sm",
  error:    "bg-red-100 text-red-500 cursor-not-allowed",
  listo:    "bg-brand-600 hover:bg-brand-700 text-white shadow-sm hover:shadow-md",
  vacio:    "bg-slate-100 text-slate-400 cursor-not-allowed",
};

function ContenidoGuardar({ estado, actualizar }: { estado: EstadoGuardado; actualizar: boolean }) {
  if (estado === "guardado") return <><CheckCircle className="w-[18px] h-[18px]" />¡Guardado correctamente!</>;
  if (estado === "error") return <><AlertCircle className="w-4 h-4" />Corrige los errores antes de guardar</>;
  return <><Save className="w-4 h-4" />{actualizar ? "Actualizar registro" : "Guardar registro"}</>;
}

function AvisoRegistroExistente({ existing, mes, año, onCargar }: { existing: KPIMensual; mes: number; año: number; onCargar: () => void }) {
  return (
    <div className="flex items-start justify-between bg-amber-50/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-amber-200/60 gap-3">
      <div className="flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-800">Registro existente</p>
          <p className="text-xs text-amber-600 mt-0.5">
            {MESES[mes - 1]} {año}: HC = <strong>{existing.hc}</strong> kWh · HP = <strong>{existing.hp}</strong> kWh
          </p>
        </div>
      </div>
      <button
        onClick={onCargar}
        className="text-xs font-semibold text-amber-700 hover:text-amber-900 border border-amber-300 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap tactil [--tactil-sm:32px]"
      >
        Cargar valores
      </button>
    </div>
  );
}

function BotonEliminar({ confirmando, mes, año, onClick }: { confirmando: boolean; mes: number; año: number; onClick: () => void }) {
  const tono = confirmando ? "bg-red-600 text-white hover:bg-red-700" : "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100";
  return (
    <button onClick={onClick}
      className={`w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 tactil [--tactil-sm:40px] ${tono}`}>
      <Trash2 className="w-3.5 h-3.5" />
      {confirmando ? "¿Confirmar eliminación?" : `Eliminar registro ${MESES[mes - 1]} ${año}`}
    </button>
  );
}

const CLASE_ENLACE = "text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-2.5 rounded-xl transition-colors";

function EnlacesTrasGuardar() {
  return (
    <div className="flex gap-2 mt-1 justify-start">
      <Link href="/" className={CLASE_ENLACE}>Ver Dashboard</Link>
      <Link href="/historial" className={CLASE_ENLACE}>Ver Historial</Link>
    </div>
  );
}

/** Texto de los dos campos, el aviso de "guardado" y las acciones que los modifican. */
function useFormularioRegistro(mes: number, año: number) {
  const { addOrUpdate, removeRegistro, kpiFor, getTarifa } = useEnergy();
  const [hcStr, setHcStr] = useState("");
  const [hpStr, setHpStr] = useState("");
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const hc = leerKwh(hcStr);
  const hp = leerKwh(hpStr);
  const puedeGuardar = estadoGuardado(hc, hp, false) === "listo";
  const existing = kpiFor(mes, año);
  const tarifaMes = getTarifa(año, mes);

  const limpiar = () => { setHcStr(""); setHpStr(""); setSaved(false); setConfirmDelete(false); };
  const editar = (set: (t: string) => void) => (texto: string) => { set(texto); setSaved(false); };

  function guardar() {
    if (!puedeGuardar) return;
    addOrUpdate({ mes, año, hc: hc.kwh, hp: hp.kwh });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function cargarExistente() {
    if (!existing) return;
    setHcStr(String(existing.hc));
    setHpStr(String(existing.hp));
  }

  function eliminar() {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    removeRegistro(mes, año);
    limpiar();
  }

  return {
    hcStr, hpStr, hc, hp, saved, confirmDelete, existing, puedeGuardar,
    estado: estadoGuardado(hc, hp, saved),
    tarifaMes,
    preview: puedeGuardar ? calcularKPI({ mes, año, hc: hc.kwh, hp: hp.kwh }, tarifaMes) : null,
    editarHC: editar(setHcStr), editarHP: editar(setHpStr),
    limpiar, guardar, cargarExistente, eliminar,
  };
}

export default function RegistroPage() {
  const { año, mes, setPeriodo } = usePeriodo();
  const f = useFormularioRegistro(mes, año);

  function cambiarPeriodo(nuevoAño: number, nuevoMes: number) {
    setPeriodo(nuevoAño, nuevoMes);
    f.limpiar();
  }

  return (
    <div className="escalonado space-y-7 max-w-2xl mx-auto">

      <CabeceraPagina titulo="Registrar consumo"
        descripcion="Introduce el consumo mensual separado por tarifa HC y HP"
        insignias={<><Insignia tono="brand">{MESES[mes - 1]} {año}</Insignia>{f.existing && <Insignia tono="ambar">Registro existente</Insignia>}</>} />

      <Tarjeta tono="suave" interactiva className="overflow-hidden">
        <div className="h-1 flex">
          <div className="flex-1 bg-hc-500" aria-hidden="true" />
          <div className="flex-1 bg-hp-500" aria-hidden="true" />
        </div>

        <div className="p-6 space-y-5">
          <SelectorMesAño año={año} mes={mes} onChange={cambiarPeriodo} />

          {f.existing && <AvisoRegistroExistente existing={f.existing} mes={mes} año={año} onCargar={f.cargarExistente} />}

          <div className="grid grid-cols-2 gap-4">
            <KwhInput banda="hc" etiqueta="HC — Heures Creuses" placeholder="Ej. 120"
              texto={f.hcStr} lectura={f.hc} tarifa={f.tarifaMes.hc} onChange={f.editarHC} />
            <KwhInput banda="hp" etiqueta="HP — Heures Pleines" placeholder="Ej. 133"
              texto={f.hpStr} lectura={f.hp} tarifa={f.tarifaMes.hp} onChange={f.editarHP} />
          </div>

          <div className="space-y-2">
            <button
              onClick={f.guardar}
              disabled={!f.puedeGuardar}
              className={`w-full flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 min-h-[48px] ${CLASE_GUARDAR[f.estado]}`}
            >
              <ContenidoGuardar estado={f.estado} actualizar={Boolean(f.existing)} />
            </button>

            {f.existing && <BotonEliminar confirmando={f.confirmDelete} mes={mes} año={año} onClick={f.eliminar} />}
            {f.saved && <EnlacesTrasGuardar />}

            {f.estado === "error" && (
              <p className="text-xs text-red-600 mt-2 text-center font-semibold">
                Los valores deben ser números no negativos válidos
              </p>
            )}
          </div>
        </div>
      </Tarjeta>

      {f.preview && <RegistroPreview kpi={f.preview} />}
    </div>
  );
}
