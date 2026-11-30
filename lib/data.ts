export const TARIFA_HC = 0.19008; // €/kWh — default 2026
export const TARIFA_HP = 0.27436; // €/kWh — default 2026

export const MESES = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
export const ANOS_DISPONIBLES: number[] = (() => {
  const current = new Date().getFullYear();
  const end = Math.max(current, 2026);
  return Array.from({ length: end - 2022 + 1 }, (_, i) => 2022 + i);
})();

export type TarifaMensual = {
  año: number;
  mes: number;
  hc: number;
  hp: number;
};

export const TARIFAS_INICIALES: TarifaMensual[] = [];

export type RegistroMensual = {
  mes: number;
  año: number;
  hc: number;
  hp: number;
};

export type KPIMensual = RegistroMensual & {
  total: number;
  costoHC: number;
  costoHP: number;
  costoTotal: number;
  pctHC: number;
  pctHP: number;
  difHCHP: number;
  ventajaHC: boolean;
  tarifaHC: number;
  tarifaHP: number;
};

/** Reparto HC/HP de un consumo: la única definición de %, diferencia y ventaja. */
function repartoHCHP(hc: number, hp: number) {
  const total = hc + hp;
  return {
    total,
    pctHC:     total > 0 ? (hc / total) * 100 : 0,
    pctHP:     total > 0 ? (hp / total) * 100 : 0,
    difHCHP:   hp - hc,               // positivo = HP domina; negativo = HC domina
    ventajaHC: total > 0 && hc >= hp,
  };
}

export function calcularKPI(
  r: RegistroMensual,
  tarifa: { hc: number; hp: number } = { hc: TARIFA_HC, hp: TARIFA_HP }
): KPIMensual {
  const costoHC = r.hc * tarifa.hc;
  const costoHP = r.hp * tarifa.hp;
  return {
    ...r, ...repartoHCHP(r.hc, r.hp),
    costoHC, costoHP, costoTotal: costoHC + costoHP,
    tarifaHC: tarifa.hc, tarifaHP: tarifa.hp,
  };
}

/** KPIs de varios meses sumados; cada mes conserva el coste de su propia tarifa. */
export type KPIAcumulado = Omit<KPIMensual, "mes" | "año" | "tarifaHC" | "tarifaHP">;

export function acumularKPIs(kpis: KPIMensual[]): KPIAcumulado {
  const sum = (f: (k: KPIMensual) => number) => kpis.reduce((s, k) => s + f(k), 0);
  const hc = sum(k => k.hc);
  const hp = sum(k => k.hp);
  const costoHC = sum(k => k.costoHC);
  const costoHP = sum(k => k.costoHP);
  return { hc, hp, ...repartoHCHP(hc, hp), costoHC, costoHP, costoTotal: costoHC + costoHP };
}

export function fmt(n: number, dec = 3): string {
  return n.toFixed(dec);
}

export function fmtNum(n: number, dec = 3): number {
  return Math.round(n * Math.pow(10, dec)) / Math.pow(10, dec);
}

export function calcularTotales(data: KPIMensual[]) {
  return data.reduce(
    (acc, d) => ({
      totalHC:      acc.totalHC      + d.hc,
      totalHP:      acc.totalHP      + d.hp,
      totalKwh:     acc.totalKwh     + d.total,
      totalCostoHC: acc.totalCostoHC + d.costoHC,
      totalCostoHP: acc.totalCostoHP + d.costoHP,
      totalCosto:   acc.totalCosto   + d.costoTotal,
      sumPctHC:     acc.sumPctHC     + d.pctHC,
      sumPctHP:     acc.sumPctHP     + d.pctHP,
      ventajaMeses: acc.ventajaMeses + (d.ventajaHC ? 1 : 0),
    }),
    { totalHC: 0, totalHP: 0, totalKwh: 0, totalCostoHC: 0, totalCostoHP: 0,
      totalCosto: 0, sumPctHC: 0, sumPctHP: 0, ventajaMeses: 0 }
  );
}

export const datosIniciales: RegistroMensual[] = [];

/** Índice de registros por número de mes (1–12). */
export function porMes<T extends { mes: number }>(registros: T[]): Map<number, T> {
  return new Map(registros.map(r => [r.mes, r]));
}

/** Mes más barato y más caro por coste total; null sin datos. */
export function extremosPorCoste(kpis: KPIMensual[]): { mejor: KPIMensual; peor: KPIMensual } | null {
  if (kpis.length === 0) return null;
  const ordenados = [...kpis].sort((a, b) => a.costoTotal - b.costoTotal);
  return { mejor: ordenados[0], peor: ordenados[ordenados.length - 1] };
}
