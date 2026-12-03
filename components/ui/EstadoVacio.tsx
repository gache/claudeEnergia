import type { ComponentType, ReactNode } from "react";
import Tarjeta from "@/components/ui/Tarjeta";

/** Pantalla o bloque sin datos: icono, mensaje y, opcionalmente, qué hacer a continuación. */
export default function EstadoVacio({ icono: Icono, titulo, descripcion, children }: {
  icono: ComponentType<{ className?: string }>;
  titulo: ReactNode;
  descripcion?: ReactNode;
  /** Acciones (botones o enlaces). */
  children?: ReactNode;
}) {
  return (
    <Tarjeta tono="suave" sombra="sm" className="p-12 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
        <Icono className="w-8 h-8 text-slate-500" />
      </div>
      <p className="text-slate-600 font-semibold text-base">{titulo}</p>
      {descripcion && <p className="text-slate-500 text-sm mt-1">{descripcion}</p>}
      {children && <div className="mt-4 flex justify-center">{children}</div>}
    </Tarjeta>
  );
}
