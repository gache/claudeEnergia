export type ItemLeyenda = {
  texto: string;
  color: string;
  forma?: "punto" | "cuadro" | "linea" | "discontinua";
};

function Muestra({ color, forma = "cuadro" }: Pick<ItemLeyenda, "color" | "forma">) {
  if (forma === "linea") return <span className="w-5 h-0.5 inline-block rounded" style={{ backgroundColor: color }} />;
  if (forma === "discontinua") return <span className="w-4 inline-block border-t-2 border-dashed" style={{ borderColor: color }} />;
  return <span className={`w-3 h-3 inline-block ${forma === "punto" ? "rounded-full" : "rounded-sm"}`} style={{ backgroundColor: color }} />;
}

export default function Leyenda({ items }: { items: ItemLeyenda[] }) {
  return (
    <div className="flex items-center gap-x-4 gap-y-1 flex-wrap">
      {items.map(i => (
        <span key={i.texto} className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
          <Muestra color={i.color} forma={i.forma} />
          {i.texto}
        </span>
      ))}
    </div>
  );
}
