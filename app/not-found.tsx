import { SearchX } from "lucide-react";
import PantallaEstado from "@/components/ui/PantallaEstado";

export default function NotFound() {
  return (
    <PantallaEstado
      icono={<SearchX className="w-10 h-10 text-slate-400" />}
      titulo="Página no encontrada"
      texto="La dirección que buscas no existe o ha cambiado de sitio."
    >
      <a href="/" className="btn-primary">Ir al Dashboard</a>
    </PantallaEstado>
  );
}
