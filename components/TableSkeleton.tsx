"use client";

import { Barra, TarjetaEsqueleto } from "@/components/ui/Esqueleto";

const COLUMNAS = 7;

export default function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <TarjetaEsqueleto className="overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <Barra tamaño="h-5 w-48" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100">
              {[...Array(COLUMNAS)].map((_, i) => (
                <th key={i} className="px-4 py-3"><Barra tamaño="h-3 w-20" /></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...Array(rows)].map((_, fila) => (
              <tr key={fila} className="border-b border-slate-50">
                {[...Array(COLUMNAS)].map((_, col) => (
                  <td key={col} className="px-4 py-3"><Barra tamaño="h-4 w-24" suave /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </TarjetaEsqueleto>
  );
}
