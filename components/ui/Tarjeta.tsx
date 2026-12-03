import type { HTMLAttributes, ReactNode } from "react";

// Clases literales para que Tailwind las detecte.
const TONO = {
  /** Blanco opaco: la tarjeta de siempre. */
  solida: "bg-white border-slate-100",
  /** Blanco translúcido con desenfoque: paneles de formularios y avisos. */
  suave: "bg-white/70 backdrop-blur-md border-slate-100/40",
} as const;

/** Color de una tarjeta: HC azul, HP rojo, total violeta, ahorro verde; brand para lo neutro. */
const ACENTO = {
  brand:   { fondo: "bg-gradient-to-br from-white to-brand-50 border-brand-200",     barra: "bg-brand-500"   },
  hc:      { fondo: "bg-gradient-to-br from-white to-hc-50 border-hc-200",           barra: "bg-hc-500"      },
  hp:      { fondo: "bg-gradient-to-br from-white to-hp-50 border-hp-200",           barra: "bg-hp-500"      },
  violet:  { fondo: "bg-gradient-to-br from-white to-violet-50 border-violet-200",   barra: "bg-violet-500"  },
  savings: { fondo: "bg-gradient-to-br from-white to-savings-50 border-savings-200", barra: "bg-savings-500" },
} as const;

export type Acento = keyof typeof ACENTO;

const SOMBRA = { ninguna: "", sm: "shadow-card", md: "shadow-card-md" } as const;

type Props = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  tono?: keyof typeof TONO;
  sombra?: keyof typeof SOMBRA;
  /** Tiñe el fondo y el borde y añade una barra de color arriba; sustituye a `tono`. */
  acento?: Acento;
  /** Realce al pasar el cursor. */
  interactiva?: boolean;
  className?: string;
  children: ReactNode;
};

/** Superficie común de la app: esquinas, borde y sombra. El relleno y el resto de clases van en `className`. */
export default function Tarjeta({ tono = "solida", sombra = "md", acento, interactiva = false, className = "", children, ...resto }: Props) {
  const superficie = acento ? `relative overflow-hidden ${ACENTO[acento].fondo}` : TONO[tono];
  return (
    <div {...resto} className={`rounded-2xl border ${superficie} ${SOMBRA[sombra]} ${interactiva ? "panel-hover" : ""} ${className}`.trim()}>
      {acento && <span data-barra aria-hidden className={`absolute inset-x-0 top-0 h-1 ${ACENTO[acento].barra}`} />}
      {children}
    </div>
  );
}
