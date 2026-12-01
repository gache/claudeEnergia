import type { ReactNode } from "react";

/** Barra gris que sustituye a un texto mientras carga. Tamaño con clases de Tailwind (alto, ancho, margen). */
export function Barra({ tamaño, suave = false }: { tamaño: string; suave?: boolean }) {
  return <div className={`rounded ${suave ? "bg-slate-100" : "bg-slate-200"} ${tamaño}`} />;
}

/** Tarjeta pulsante que contiene un esqueleto. */
export function TarjetaEsqueleto({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl shadow-card-md border border-slate-100 animate-pulse ${className}`}>
      {children}
    </div>
  );
}
