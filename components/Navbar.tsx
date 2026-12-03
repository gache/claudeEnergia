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

const FONDO_OSCURO = { background: "linear-gradient(180deg, var(--nav-1) 0%, var(--nav-2) 100%)" };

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
    <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 mr-auto lg:mr-2 max-lg:min-h-[44px]">
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-energia flex items-center justify-center shadow-lg shadow-energia/25">
        <Zap className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-slate-900" />
      </div>
      <span className="text-xl sm:text-[22px] font-bold text-white leading-none tracking-tight">Energía</span>
    </Link>
  );
}

function EnlaceNav({ href, label, icon: Icon, activo }: typeof nav[number] & { activo: boolean }) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={activo ? "page" : undefined}
      className={`relative flex max-lg:flex-col items-center justify-center gap-0.5 lg:gap-2 lg:px-3 lg:py-1.5 max-lg:py-2 rounded-xl text-sm lg:text-base font-medium transition-all duration-150 max-lg:min-h-[56px] lg:min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-energia focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
        activo ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
      }`}
    >
      {activo && <span data-activo aria-hidden className="absolute inset-x-3 max-lg:top-0 lg:-bottom-1 h-0.5 rounded-full bg-energia" />}
      <Icon className={`w-4 h-4 lg:w-[18px] lg:h-[18px] flex-shrink-0 ${activo ? "text-energia" : ""}`} />
      <span className="max-lg:text-[11px] max-lg:leading-none">{label}</span>
    </Link>
  );
}

function MenuPrincipal({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Principal"
      className="max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-50 max-lg:grid max-lg:grid-cols-5 max-lg:border-t max-lg:border-white/10 max-lg:pb-[env(safe-area-inset-bottom)] max-lg:shadow-[0_-8px_24px_rgba(10,22,40,.25)] lg:flex lg:items-center lg:gap-1 lg:ml-auto"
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
    <div className="relative lg:ml-2" ref={ref}>
      <button
        onClick={() => setAbierto(o => !o)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm lg:text-base font-medium transition-all duration-150 tactil ${
          abierto ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
        }`}
      >
        <TrendingUp className="w-4 h-4" />
        <span className="hidden lg:inline">Tarifas</span>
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
