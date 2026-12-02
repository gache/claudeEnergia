"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Zap, LayoutDashboard, History, BarChart2, PenLine, Calculator,
  TrendingUp, Pencil, Check, X, ChevronDown,
} from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { ANOS_DISPONIBLES, MESES } from "@/lib/data";
import { ratioHPHC } from "@/lib/calculadora";
import { usePeriodo } from "@/lib/usePeriodo";
import Chips, { opcionesAño } from "@/components/ui/Chips";

import { numero, tarifaTexto } from "@/lib/formato";
const nav = [
  { href: "/",            label: "Dashboard",   icon: LayoutDashboard },
  { href: "/historial",   label: "Historial",   icon: History },
  { href: "/comparativa", label: "Comparativa", icon: BarChart2 },
  { href: "/calculadora", label: "Calculadora", icon: Calculator },
  { href: "/registro",    label: "Registrar",   icon: PenLine },
];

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
    <button onClick={onClick} className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold transition-colors min-h-[44px] sm:min-h-[32px] ${
      primario ? "bg-brand-600 hover:bg-brand-500 text-white" : "bg-white/10 hover:bg-white/20 text-slate-300"
    }`}>
      {children}
    </button>
  );
}

function TarifasPanel() {
  const { getTarifa, setTarifa } = useEnergy();
  const { año, mes, setPeriodo } = usePeriodo(ANOS_DISPONIBLES[ANOS_DISPONIBLES.length - 1]);
  const [borrador, setBorrador] = useState<Borrador | null>(null);

  const tarifa = getTarifa(año, mes);
  const ratio = ratioHPHC(tarifa);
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
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Tarifas</p>
        </div>
        {!borrador && (
          <button
            onClick={() => setBorrador({ hc: String(tarifa.hc), hp: String(tarifa.hp) })}
            className="w-11 h-11 sm:w-6 sm:h-6 -m-2.5 sm:m-0 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            title={`Editar tarifa ${MESES[mes - 1]} ${año}`}
          >
            <Pencil className="w-3 h-3 text-slate-400" />
          </button>
        )}
      </div>

      <Chips etiqueta="Año de la tarifa" variante="oscuro" opciones={OPCIONES_AÑO} valor={año} onChange={a => elegir(a, mes)} className="flex gap-1 flex-wrap mb-2" />
      <Chips etiqueta="Mes de la tarifa" variante="oscuro" opciones={OPCIONES_MES} valor={mes} onChange={m => elegir(año, m)} className="grid grid-cols-4 gap-1 mb-3" />

      <div className="space-y-2">
        <p className="text-[9px] text-slate-500 font-mono">{MESES[mes - 1]} {año}</p>
        {borrador ? (
          <>
            {BANDAS.map(b => (
              <div key={b.clave}>
                <label htmlFor={`tarifa-${b.clave}`} className={`text-[9px] font-bold uppercase tracking-widest block mb-1 ${b.etiqueta}`}>{b.nombre} €/kWh</label>
                <input
                  id={`tarifa-${b.clave}`} type="number" step="0.00001" min="0" value={borrador[b.clave]}
                  onChange={e => setBorrador(d => d && { ...d, [b.clave]: e.target.value })}
                  className={`w-full bg-white/10 border border-white/20 rounded-lg px-2.5 py-1.5 text-base sm:text-xs font-mono focus:outline-none ${b.input}`}
                />
              </div>
            ))}
            <div className="flex gap-2 pt-1">
              <BotonPanel onClick={guardar} primario><Check className="w-3 h-3" /> Guardar</BotonPanel>
              <BotonPanel onClick={() => setBorrador(null)}><X className="w-3 h-3" /> Cancelar</BotonPanel>
            </div>
          </>
        ) : (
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
        )}
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [tarifasOpen, setTarifasOpen] = useState(false);
  const tarifasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (tarifasRef.current && !tarifasRef.current.contains(e.target as Node)) {
        setTarifasOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <>
    {/* Skip to main content — visible on keyboard focus */}
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-brand-600 focus:text-white focus:rounded-xl focus:text-sm focus:font-semibold focus:shadow-lg"
    >
      Saltar al contenido principal
    </a>
    <header className="sticky top-0 z-50 w-full" style={{ background: "linear-gradient(180deg, #0f1f45 0%, #0a1628 100%)" }}>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-[env(safe-area-inset-top)]">
        <div className="flex items-center h-14 gap-3 sm:gap-6">

          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 mr-auto sm:mr-2 max-sm:min-h-[44px]">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-600/40">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-[15px] font-bold text-white leading-none tracking-tight">
              Energía
            </span>
          </Link>

          {/* Nav links */}
          <nav
            aria-label="Principal"
            className="max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-50 max-sm:grid max-sm:grid-cols-5 max-sm:border-t max-sm:border-white/10 max-sm:pb-[env(safe-area-inset-bottom)] max-sm:shadow-[0_-8px_24px_rgba(10,22,40,.25)] sm:flex sm:items-center sm:gap-1 sm:ml-auto"
            style={{ background: "linear-gradient(180deg, #0f1f45 0%, #0a1628 100%)" }}
          >
            {nav.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={`flex max-sm:flex-col items-center justify-center gap-0.5 sm:gap-2 sm:px-3 sm:py-1.5 max-sm:py-2 rounded-xl text-sm font-medium transition-all duration-150 max-sm:min-h-[56px] sm:min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
                    active
                      ? "bg-brand-600 text-white shadow-md"
                      : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="max-sm:text-[10px] max-sm:leading-none">{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Tarifas dropdown */}
          <div className="relative sm:ml-2" ref={tarifasRef}>
            <button
              onClick={() => setTarifasOpen(o => !o)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-150 min-h-[44px] sm:min-h-[36px] ${
                tarifasOpen
                  ? "bg-brand-600 text-white"
                  : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span className="hidden sm:inline">Tarifas</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${tarifasOpen ? "rotate-180" : ""}`} />
            </button>

            {tarifasOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50"
                style={{ background: "linear-gradient(180deg, #0f1f45 0%, #0a1628 100%)" }}
              >
                <TarifasPanel />
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
    </>
  );
}
