import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/**
 * Componente que se descarga bajo demanda (solo en cliente; Recharts no se pinta en servidor).
 * Mientras llega se muestra `Esqueleto`, así que no hace falta envolverlo en <Suspense>.
 */
export function diferido<P extends object>(
  importar: () => Promise<{ default: ComponentType<P> }>,
  Esqueleto?: ComponentType,
) {
  return dynamic(importar, { ssr: false, loading: Esqueleto ? () => <Esqueleto /> : undefined });
}
