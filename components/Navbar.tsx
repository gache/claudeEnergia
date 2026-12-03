"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, LayoutDashboard, History, BarChart2, PenLine, Calculator, TrendingUp, ChevronDown } from "lucide-react";
import TarifasPanel from "@/components/TarifasPanel";

const nav = [
  { href: "/",            label: "Dashboard",   icon: LayoutDashboard },
  { href: "/historial",   label: "Historial",   icon: History },
  { href: "/comparativa", label: "Comparativa", icon: BarChart2 },
  { href: "/calculadora", label: "Calculadora", icon: Calculator },
  { href: "/registro",    label: "Registrar",   icon: PenLine },
];

const FONDO_OSCURO = { background: "linear-gradient(180deg, #0f1f45 0%, #0a1628 100%)" };

/** Cierra al hacer clic fuera del elemento al que se asigna `ref`. */
function useCerrarAlClicFuera(abierto: boolean, cerrar: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const alClic = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) cerrar(); };
    document.addEventListener("mousedown", alClic);
    return () => document.removeEventListener("mousedown", alClic);
  }, [abierto, cerrar]);
  return ref;
}

function SaltarAlContenido() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-brand-600 focus:text-white focus:rounded-xl focus:text-sm focus:font-semibold focus:shadow-lg"
    >
      Saltar al contenido principal
    </a>
  );
}

function Marca() {
  return (
    <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 mr-auto sm:mr-2 max-sm:min-h-[44px]">
      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-600/40">
        <Zap className="w-4 h-4 text-white" />
      </div>
      <span className="text-[15px] font-bold text-white leading-none tracking-tight">Energía</span>
    </Link>
  );
}

function EnlaceNav({ href, label, icon: Icon, activo }: typeof nav[number] & { activo: boolean }) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={activo ? "page" : undefined}
      className={`flex max-sm:flex-col items-center justify-center gap-0.5 sm:gap-2 sm:px-3 sm:py-1.5 max-sm:py-2 rounded-xl text-sm font-medium transition-all duration-150 max-sm:min-h-[56px] sm:min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
        activo ? "bg-brand-600 text-white shadow-md" : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
      }`}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span className="max-sm:text-[10px] max-sm:leading-none">{label}</span>
    </Link>
  );
}

function MenuPrincipal({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Principal"
      className="max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-50 max-sm:grid max-sm:grid-cols-5 max-sm:border-t max-sm:border-white/10 max-sm:pb-[env(safe-area-inset-bottom)] max-sm:shadow-[0_-8px_24px_rgba(10,22,40,.25)] sm:flex sm:items-center sm:gap-1 sm:ml-auto"
      style={FONDO_OSCURO}
    >
      {nav.map(e => <EnlaceNav key={e.href} {...e} activo={pathname === e.href} />)}
    </nav>
  );
}

function MenuTarifas() {
  const [abierto, setAbierto] = useState(false);
  const ref = useCerrarAlClicFuera(abierto, () => setAbierto(false));
  return (
    <div className="relative sm:ml-2" ref={ref}>
      <button
        onClick={() => setAbierto(o => !o)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-150 tactil ${
          abierto ? "bg-brand-600 text-white" : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
        }`}
      >
        <TrendingUp className="w-4 h-4" />
        <span className="hidden sm:inline">Tarifas</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${abierto ? "rotate-180" : ""}`} />
      </button>

      {abierto && (
        <div
          className="absolute right-0 top-full mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50"
          style={FONDO_OSCURO}
        >
          <TarifasPanel />
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  return (
    <>
      <SaltarAlContenido />
      <header className="sticky top-0 z-50 w-full" style={FONDO_OSCURO}>
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-[env(safe-area-inset-top)]">
          <div className="flex items-center h-14 gap-3 sm:gap-6">
            <Marca />
            <MenuPrincipal pathname={pathname} />
            <MenuTarifas />
          </div>
        </div>
      </header>
    </>
  );
}
