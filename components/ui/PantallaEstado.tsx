import type { ReactNode } from "react";

/** Pantalla centrada para estados excepcionales: error, página inexistente... */
export default function PantallaEstado({ icono, titulo, texto, children }: {
  icono: ReactNode; titulo: string; texto: ReactNode; children: ReactNode;
}) {
  return (
    <div className="escalonado flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto">
      <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-5">{icono}</div>
      <h1 className="text-2xl font-bold text-slate-900 leading-tight">{titulo}</h1>
      <p className="text-slate-500 text-sm mt-2 leading-relaxed">{texto}</p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-6">{children}</div>
    </div>
  );
}
