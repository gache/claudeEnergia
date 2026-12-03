"use client";

import { useEffect, useRef, useState } from "react";
import { CloudUpload, Check, WifiOff } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";

/** Pastilla discreta, abajo a la derecha, por encima de la barra inferior del móvil. */
function Pastilla({ icono: Icono, texto, clase }: { icono: React.ElementType; texto: string; clase: string }) {
  return (
    <div role="status" className={`fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-4 z-40 flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-card-md animate-aparecer ${clase}`}>
      <Icono className="w-3.5 h-3.5" />
      {texto}
    </div>
  );
}

export default function SyncStatusBanner() {
  const { syncStatus } = useEnergy();
  const [confirmado, setConfirmado] = useState(false);
  const anterior = useRef(syncStatus);

  // Tras subir cambios pendientes se confirma un instante: así se sabe que llegaron.
  useEffect(() => {
    const antes = anterior.current;
    anterior.current = syncStatus;
    if (antes === "pending" && syncStatus === "ok") {
      setConfirmado(true);
      const t = setTimeout(() => setConfirmado(false), 2500);
      return () => clearTimeout(t);
    }
  }, [syncStatus]);

  if (syncStatus === "pending") {
    return <Pastilla icono={CloudUpload} texto="Guardando en la nube…" clase="bg-white border-slate-200 text-slate-600" />;
  }
  if (confirmado && syncStatus === "ok") {
    return <Pastilla icono={Check} texto="Guardado en la nube" clase="bg-savings-50 border-savings-200 text-savings-700" />;
  }
  if (syncStatus !== "error") return null;

  return (
    <div className="flex items-center justify-center gap-2 bg-amber-50 border-b border-amber-200 px-4 py-2">
      <WifiOff className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
      <p className="text-xs text-amber-700 font-medium">
        Sin conexión a la nube — los cambios se guardan localmente y se reintentará al siguiente cambio o al cerrar la pestaña
      </p>
    </div>
  );
}
