"use client";

import { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from "react";
import { doc, setDoc, getDoc, serverTimestamp, collection, getDocs } from "firebase/firestore";
import {
  RegistroMensual, KPIMensual, TarifaMensual,
  calcularKPI, datosIniciales, TARIFAS_INICIALES,
} from "./data";
import { reemplazarOAñadir, tarifaVigente } from "./registros";
import { useAuth } from "./AuthContext";
import { getDb } from "./firebase";

const KEY_REGISTROS = "energia-registros-v1";
const KEY_TARIFAS   = "energia-tarifas-v2";

/** pending: hay cambios del usuario que aún no han llegado a la nube. */
export type SyncStatus = "loading" | "ok" | "pending" | "error";

export type EnergyContextType = {
  registros:  RegistroMensual[];
  tarifas:    TarifaMensual[];
  syncStatus: SyncStatus;
  addOrUpdate:    (r: RegistroMensual) => void;
  removeRegistro: (mes: number, año: number) => void;
  setTarifa:   (año: number, mes: number, hc: number, hp: number) => void;
  getTarifa:   (año: number, mes: number) => { hc: number; hp: number };
  getByYear:   (año: number) => KPIMensual[];
  kpiFor:      (mes: number, año: number) => KPIMensual | null;
};

const EnergyContext = createContext<EnergyContextType | null>(null);

type Perfil = { registros: RegistroMensual[]; tarifas: TarifaMensual[] };
type Db = NonNullable<ReturnType<typeof getDb>>;

/** Documento compartido del hogar en Firestore. */
const refPerfil = (db: Db) => doc(db, "familias", "hogar", "data", "profile");

const guardarPerfil = (ref: ReturnType<typeof refPerfil>, p: Perfil) =>
  setDoc(ref, { registros: p.registros, tarifas: p.tarifas, updatedAt: serverTimestamp() });

/** Rellena con los datos semilla lo que falte en un documento leído de Firestore. */
const completar = (data: Partial<Perfil>): Perfil =>
  ({ registros: data.registros || datosIniciales, tarifas: data.tarifas || TARIFAS_INICIALES });

/** Copia el perfil del primer usuario del esquema antiguo (users/{id}/data/profile). true si había algo que copiar. */
async function migrarDesdeLegado(db: Db, destino: ReturnType<typeof refPerfil>): Promise<boolean> {
  try {
    const usuarios = await getDocs(collection(db, "users"));
    if (usuarios.empty) return false;
    const legado = await getDoc(doc(db, "users", usuarios.docs[0].id, "data", "profile"));
    if (!legado.exists()) return false;
    await guardarPerfil(destino, completar(legado.data()));
    console.log("✅ Datos migrados de Google account a /familias/hogar");
    return true;
  } catch {
    console.log("No legacy data found, using initial data");
    return false;
  }
}

/**
 * Lee el perfil del hogar. Si no existe, lo crea (migrando el esquema antiguo o con los datos semilla)
 * y devuelve null: el estado local se queda como está.
 */
async function cargarPerfil(db: Db): Promise<Perfil | null> {
  const ref = refPerfil(db);
  const snap = await getDoc(ref);
  if (snap.exists()) return completar(snap.data());
  if (!(await migrarDesdeLegado(db, ref))) await guardarPerfil(ref, completar({}));
  return null;
}

/** Valor guardado en localStorage, o null si falta o está corrupto (en cuyo caso se borra). */
function leerLocal<T>(clave: string): T | null {
  try {
    const v = localStorage.getItem(clave);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    localStorage.removeItem(clave);
    return null;
  }
}

/** Registros y tarifas en memoria, cacheados en localStorage. `hidratado` indica que ya se leyó la caché. */
function useDatosLocales() {
  const [registros, setRegistros] = useState<RegistroMensual[]>(datosIniciales);
  const [tarifas, setTarifas] = useState<TarifaMensual[]>(TARIFAS_INICIALES);
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    const r = leerLocal<RegistroMensual[]>(KEY_REGISTROS);
    const t = leerLocal<TarifaMensual[]>(KEY_TARIFAS);
    if (r) setRegistros(r);
    if (t) setTarifas(t);
    setHidratado(true);
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    localStorage.setItem(KEY_REGISTROS, JSON.stringify(registros));
    localStorage.setItem(KEY_TARIFAS, JSON.stringify(tarifas));
  }, [registros, tarifas, hidratado]);

  /** Sustituye el estado por el perfil leído de Firestore (referencia estable). */
  const reemplazar = useCallback((p: Perfil) => { setRegistros(p.registros); setTarifas(p.tarifas); }, []);

  return { registros, setRegistros, tarifas, setTarifas, hidratado, reemplazar };
}

/**
 * Una lectura de Firestore al arrancar y, después, guardado con debounce de 60 s (minimiza la cuota).
 * `marcarPendiente` avisa de un cambio del usuario; al ocultar la pestaña se sube sin esperar.
 */
function useSincronizacionFirestore(
  { registros, tarifas, hidratado, alCargar }: Perfil & { hidratado: boolean; alCargar: (p: Perfil) => void },
): { syncStatus: SyncStatus; marcarPendiente: () => void } {
  const [estado, setEstado] = useState<"loading" | "ok" | "error">("loading");
  const [pendiente, setPendiente] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const datos = useRef<Perfil>({ registros, tarifas });
  const hayPendiente = useRef(false);
  useEffect(() => { datos.current = { registros, tarifas }; }, [registros, tarifas]);
  useEffect(() => { hayPendiente.current = pendiente; }, [pendiente]);

  useEffect(() => {
    if (!hidratado) return;
    const db = getDb();
    if (!db) { setEstado("error"); return; }
    cargarPerfil(db)
      .then(perfil => {
        if (perfil) alCargar(perfil);
        setEstado("ok");
      })
      .catch(error => {
        console.error("Error initializing Firestore:", error);
        setEstado("error");
      });
  }, [hidratado, alCargar]);

  const subir = useCallback(async () => {
    const db = getDb();
    if (!db) return;
    try {
      await guardarPerfil(refPerfil(db), datos.current);
      console.log("💾 Datos guardados en Firestore");
      setPendiente(false);
      setEstado("ok");
    } catch (error) {
      console.error("Error saving to Firestore:", error);
      setEstado("error");
    }
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(subir, 60000);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [registros, tarifas, hidratado, subir]);

  // Al ocultar la pestaña (cambio de app, cierre) ya no se puede esperar al debounce.
  useEffect(() => {
    const alOcultar = () => {
      if (document.visibilityState !== "hidden" || !hayPendiente.current) return;
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      subir();
    };
    document.addEventListener("visibilitychange", alOcultar);
    return () => document.removeEventListener("visibilitychange", alOcultar);
  }, [subir]);

  const marcarPendiente = useCallback(() => setPendiente(true), []);
  // Un error pesa más que un cambio pendiente: el usuario debe saber que no se está subiendo.
  return { syncStatus: estado === "ok" && pendiente ? "pending" : estado, marcarPendiente };
}

export function EnergyProvider({ children }: { children: ReactNode }) {
  useAuth();
  const { registros, setRegistros, tarifas, setTarifas, hidratado, reemplazar } = useDatosLocales();
  const { syncStatus, marcarPendiente } = useSincronizacionFirestore({
    registros, tarifas, hidratado,
    alCargar: reemplazar,
  });
  /** Aplica un cambio del usuario y lo marca como pendiente de subir. */
  const cambio = <A extends unknown[]>(f: (...a: A) => void) => (...a: A) => { f(...a); marcarPendiente(); };

  const getTarifa = (año: number, mes: number) => tarifaVigente(tarifas, año, mes);
  const kpiDe = (r: RegistroMensual) => calcularKPI(r, getTarifa(r.año, r.mes));

  const value: EnergyContextType = {
    registros, tarifas, syncStatus, getTarifa,
    addOrUpdate: cambio(r => setRegistros(prev => reemplazarOAñadir(prev, r))),
    removeRegistro: cambio((mes, año) => setRegistros(prev => prev.filter(x => !(x.mes === mes && x.año === año)))),
    setTarifa: cambio((año, mes, hc, hp) => setTarifas(prev => reemplazarOAñadir(prev, { año, mes, hc, hp }))),
    getByYear: año => registros.filter(r => r.año === año).sort((a, b) => a.mes - b.mes).map(kpiDe),
    kpiFor: (mes, año) => {
      const r = registros.find(x => x.mes === mes && x.año === año);
      return r ? kpiDe(r) : null;
    },
  };

  return <EnergyContext.Provider value={value}>{children}</EnergyContext.Provider>;
}

export function useEnergy() {
  const ctx = useContext(EnergyContext);
  if (!ctx) throw new Error("useEnergy must be inside EnergyProvider");
  return ctx;
}
