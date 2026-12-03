"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import PantallaEstado from "@/components/ui/PantallaEstado";
import Link from "next/link";

/** Error inesperado en una página: evita la pantalla en blanco y permite reintentar. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <PantallaEstado
      icono={<AlertTriangle className="w-10 h-10 text-amber-500" />}
      titulo="Algo ha fallado"
      texto="Ha ocurrido un error al mostrar esta página. Tus datos guardados no se han perdido."
    >
      <button onClick={reset} className="btn-primary"><RotateCcw className="w-4 h-4" />Reintentar</button>
      <Link href="/" className="btn-secondary">Ir al Dashboard</Link>
    </PantallaEstado>
  );
}
