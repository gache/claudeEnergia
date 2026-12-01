"use client";

import { Barra, TarjetaEsqueleto } from "@/components/ui/Esqueleto";

function LeyendaFalsa() {
  return (
    <div className="flex items-center gap-2">
      <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
      <Barra tamaño="h-3 w-24" />
    </div>
  );
}

export default function ChartSkeleton() {
  return (
    <TarjetaEsqueleto className="p-6">
      <div className="mb-6">
        <Barra tamaño="h-5 w-48 mb-2" />
        <Barra tamaño="h-3 w-64" suave />
      </div>

      <div className="flex items-end gap-3 justify-center h-64">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex-1 bg-gradient-to-t from-slate-200 to-slate-100 rounded-t"
            style={{ height: `${40 + (i % 3) * 30}%` }} />
        ))}
      </div>

      <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t border-slate-100">
        <LeyendaFalsa />
        <LeyendaFalsa />
      </div>
    </TarjetaEsqueleto>
  );
}
