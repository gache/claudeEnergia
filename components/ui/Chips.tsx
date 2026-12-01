/** Aspecto de un grupo de chips según dónde se use. Clases literales para Tailwind. */
const VARIANTES = {
  /** Cabecera del dashboard: compactos, negro al activarse. */
  suave: {
    base: "px-2.5 py-1 max-sm:min-h-[44px] rounded-lg text-xs font-bold transition-all duration-150",
    on: "bg-slate-900 text-white shadow-sm",
    off: "bg-slate-100 text-slate-600 hover:bg-slate-200",
  },
  /** Selector principal de página: táctil (40 px), color de marca. */
  grande: {
    base: "min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer",
    on: "bg-brand-600 text-white shadow-sm",
    off: "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300",
  },
  /** Sobre fondo oscuro (panel de tarifas). */
  oscuro: {
    base: "px-2 py-0.5 max-sm:min-h-[44px] rounded-md text-[10px] font-bold transition-colors",
    on: "bg-brand-600 text-white",
    off: "bg-white/10 text-slate-400 hover:bg-white/20 hover:text-slate-200",
  },
} as const;

export type Opcion<T> = { valor: T; texto: string };

/** Grupo de botones de selección única. Cada botón expone aria-pressed. */
export default function Chips<T extends string | number>({ opciones, valor, onChange, variante = "suave", etiqueta, className = "flex gap-1 flex-wrap" }: {
  opciones: Opcion<T>[];
  valor: T;
  onChange: (v: T) => void;
  variante?: keyof typeof VARIANTES;
  /** Nombre accesible del grupo. */
  etiqueta: string;
  /** Disposición del contenedor (flex por defecto, p. ej. una rejilla). */
  className?: string;
}) {
  const v = VARIANTES[variante];
  return (
    <div role="group" aria-label={etiqueta} className={className}>
      {opciones.map(o => (
        <button key={o.valor} type="button" onClick={() => onChange(o.valor)} aria-pressed={o.valor === valor}
          className={`${v.base} ${o.valor === valor ? v.on : v.off}`}>
          {o.texto}
        </button>
      ))}
    </div>
  );
}

/** Opciones de año a partir de una lista de números. */
export const opcionesAño = (años: number[]): Opcion<number>[] => años.map(a => ({ valor: a, texto: String(a) }));
