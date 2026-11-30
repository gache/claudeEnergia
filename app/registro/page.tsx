"use client";

import { useState, Suspense } from "react";
import { Save, CheckCircle, AlertCircle, ChevronDown, Trash2 } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES, calcularKPI, ANOS_DISPONIBLES } from "@/lib/data";
import { leerKwh, estadoGuardado, type EstadoGuardado } from "@/lib/registro";
import KPISkeleton from "@/components/KPISkeleton";
import KwhInput from "@/components/KwhInput";
import RegistroPreview from "@/components/RegistroPreview";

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

export default function RegistroPage() {
  const { addOrUpdate, removeRegistro, kpiFor, getTarifa } = useEnergy();

  const [año, setAño]     = useState(new Date().getFullYear());
  const [mes, setMes]     = useState(new Date().getMonth() + 1);
  const [hcStr, setHcStr] = useState("");
  const [hpStr, setHpStr] = useState("");
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const hc = leerKwh(hcStr);
  const hp = leerKwh(hpStr);
  const estado = estadoGuardado(hc, hp, saved);
  const puedeGuardar = estadoGuardado(hc, hp, false) === "listo";

  const tarifaMes = getTarifa(año, mes);
  const preview   = puedeGuardar ? calcularKPI({ mes, año, hc: hc.kwh, hp: hp.kwh }, tarifaMes) : null;
  const existing  = kpiFor(mes, año);

  function limpiar() {
    setHcStr("");
    setHpStr("");
    setSaved(false);
    setConfirmDelete(false);
  }

  function editar(set: (t: string) => void) {
    return (texto: string) => { set(texto); setSaved(false); };
  }

  function handleSave() {
    if (!puedeGuardar) return;
    addOrUpdate({ mes, año, hc: hc.kwh, hp: hp.kwh });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handleLoad() {
    if (!existing) return;
    setHcStr(String(existing.hc));
    setHpStr(String(existing.hp));
  }

  function handleYearMesChange(newAño: number, newMes: number) {
    setAño(newAño);
    setMes(newMes);
    limpiar();
  }

  function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    removeRegistro(mes, año);
    limpiar();
  }

  return (
    <div className="space-y-7 max-w-2xl mx-auto animate-fade-in">

      {/* ── Header ── */}
      <div className="animate-slide-up text-center" style={{ animationDelay: "0ms" }}>
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="badge bg-brand-50 text-brand-700 border border-brand-100">
            {MESES[mes - 1]} {año}
          </span>
          {existing && (
            <span className="badge bg-amber-50 text-amber-700 border border-amber-200">
              Registro existente
            </span>
          )}
        </div>
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">Registrar consumo</h1>
        <p className="text-slate-500 text-sm mt-1">
          Introduce el consumo mensual separado por tarifa HC y HP
        </p>
      </div>

      {/* ── Form card ── */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-card-md border border-slate-100/40 overflow-hidden animate-slide-up hover:shadow-card-lg transition-shadow duration-300" style={{ animationDelay: "50ms" }}>

        {/* Form top accent — HC left, HP right */}
        <div className="h-1 flex">
          <div className="flex-1 bg-hc-500" aria-hidden="true" />
          <div className="flex-1 bg-hp-500" aria-hidden="true" />
        </div>

        <div className="p-6 space-y-5">
          {/* Year / Month selectors */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Año</label>
              <div className="relative">
                <select
                  value={año}
                  onChange={e => handleYearMesChange(+e.target.value, mes)}
                  className="input-base appearance-none pr-9"
                >
                  {ANOS_DISPONIBLES.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Mes</label>
              <div className="relative">
                <select
                  value={mes}
                  onChange={e => handleYearMesChange(año, +e.target.value)}
                  className="input-base appearance-none pr-9"
                >
                  {MESES.map((m, i) => (
                    <option key={i} value={i + 1}>{m}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Existing entry notice */}
          {existing && (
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
                onClick={handleLoad}
                className="text-xs font-semibold text-amber-700 hover:text-amber-900 border border-amber-300 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap min-h-[32px]"
              >
                Cargar valores
              </button>
            </div>
          )}

          {/* HC / HP inputs */}
          <div className="grid grid-cols-2 gap-4">
            <KwhInput banda="hc" etiqueta="HC — Heures Creuses" placeholder="Ej. 120"
              texto={hcStr} lectura={hc} tarifa={tarifaMes.hc} onChange={editar(setHcStr)} />
            <KwhInput banda="hp" etiqueta="HP — Heures Pleines" placeholder="Ej. 133"
              texto={hpStr} lectura={hp} tarifa={tarifaMes.hp} onChange={editar(setHpStr)} />
          </div>

          {/* Save / Delete buttons */}
          <div className="space-y-2">
            <button
              onClick={handleSave}
              disabled={!puedeGuardar}
              className={`w-full flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 min-h-[48px] ${CLASE_GUARDAR[estado]}`}
            >
              <ContenidoGuardar estado={estado} actualizar={Boolean(existing)} />
            </button>

            {existing && (
              <button
                onClick={handleDelete}
                className={`w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 min-h-[40px] ${
                  confirmDelete
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {confirmDelete ? "¿Confirmar eliminación?" : `Eliminar registro ${MESES[mes - 1]} ${año}`}
              </button>
            )}

            {saved && (
              <div className="flex gap-2 mt-1 justify-start">
                <a href="/" className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-2.5 rounded-xl transition-colors">
                  Ver Dashboard
                </a>
                <a href="/historial" className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-2.5 rounded-xl transition-colors">
                  Ver Historial
                </a>
              </div>
            )}

            {estado === "error" && (
              <p className="text-xs text-red-600 mt-2 text-center font-semibold">
                Los valores deben ser números no negativos válidos
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Live KPI preview ── */}
      <Suspense fallback={<KPISkeleton count={9} />}>
        {preview && <RegistroPreview kpi={preview} />}
      </Suspense>
    </div>
  );
}
