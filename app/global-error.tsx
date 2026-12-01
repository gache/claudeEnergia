"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import PantallaEstado from "@/components/ui/PantallaEstado";
import "./globals.css";

/** Error en el propio layout o en los proveedores: aquí no hay navegación, así que reemplaza toda la página. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 antialiased">
        <PantallaEstado
          icono={<AlertTriangle className="w-10 h-10 text-amber-500" />}
          titulo="La aplicación no ha podido arrancar"
          texto="Ha ocurrido un error inesperado. Tus datos guardados no se han perdido."
        >
          <button onClick={reset} className="btn-primary"><RotateCcw className="w-4 h-4" />Reintentar</button>
        </PantallaEstado>
      </body>
    </html>
  );
}
