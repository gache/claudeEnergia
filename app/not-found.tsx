import { SearchX } from "lucide-react";
import PantallaEstado from "@/components/ui/PantallaEstado";
import Link from "next/link";

export default function NotFound() {
  return (
    <PantallaEstado
      icono={<SearchX className="w-10 h-10 text-slate-500" />}
      titulo="Página no encontrada"
      texto="La dirección que buscas no existe o ha cambiado de sitio."
    >
      <Link href="/" className="btn-primary">Ir al Dashboard</Link>
    </PantallaEstado>
  );
}
