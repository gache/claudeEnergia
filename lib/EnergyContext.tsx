"use client";

import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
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

export type EnergyContextType = {
  registros:  RegistroMensual[];
  tarifas:    TarifaMensual[];
  syncStatus: "loading" | "ok" | "error";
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

export function EnergyProvider({ children }: { children: ReactNode }) {
  useAuth();
  const [registros, setRegistros] = useState<RegistroMensual[]>(datosIniciales);
  const [tarifas,   setTarifas]   = useState<TarifaMensual[]>(TARIFAS_INICIALES);
  const [hydrated,  setHydrated]  = useState(false);
  const [syncStatus, setSyncStatus] = useState<"loading" | "ok" | "error">("loading");
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Caché local
  useEffect(() => {
    const r = leerLocal<RegistroMensual[]>(KEY_REGISTROS);
    const t = leerLocal<TarifaMensual[]>(KEY_TARIFAS);
    if (r) setRegistros(r);
    if (t) setTarifas(t);
    setHydrated(true);
  }, []);

  // 2. Firestore: una sola lectura al arrancar (no listener continuo)
  useEffect(() => {
    if (!hydrated) return;
    const db = getDb();
    if (!db) { setSyncStatus("error"); return; }
    cargarPerfil(db)
      .then(perfil => {
        if (perfil) { setRegistros(perfil.registros); setTarifas(perfil.tarifas); }
        setSyncStatus("ok");
      })
      .catch(error => {
        console.error("Error initializing Firestore:", error);
        setSyncStatus("error");
      });
  }, [hydrated]);

  // 3. Guardar en Firestore con debounce de 60 s (minimiza la cuota)
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(async () => {
      const db = getDb();
      if (!db) return;
      try {
        await guardarPerfil(refPerfil(db), { registros, tarifas });
        console.log("💾 Datos guardados en Firestore");
        setSyncStatus("ok");
      } catch (error) {
        console.error("Error saving to Firestore:", error);
        setSyncStatus("error");
      }
    }, 60000);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [registros, tarifas, hydrated]);

  // 4. Guardar en localStorage siempre (caché local)
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(KEY_REGISTROS, JSON.stringify(registros));
    localStorage.setItem(KEY_TARIFAS, JSON.stringify(tarifas));
  }, [registros, tarifas, hydrated]);

  function addOrUpdate(r: RegistroMensual) {
    setRegistros(prev => reemplazarOAñadir(prev, r));
  }

  function removeRegistro(mes: number, año: number) {
    setRegistros(prev => prev.filter(x => !(x.mes === mes && x.año === año)));
  }

  function setTarifa(año: number, mes: number, hc: number, hp: number) {
    setTarifas(prev => reemplazarOAñadir(prev, { año, mes, hc, hp }));
  }

  function getTarifa(año: number, mes: number): { hc: number; hp: number } {
    return tarifaVigente(tarifas, año, mes);
  }

  function getByYear(año: number): KPIMensual[] {
    return registros
      .filter(r => r.año === año)
      .sort((a, b) => a.mes - b.mes)
      .map(r => calcularKPI(r, getTarifa(r.año, r.mes)));
  }

  function kpiFor(mes: number, año: number): KPIMensual | null {
    const r = registros.find(x => x.mes === mes && x.año === año);
    if (!r) return null;
    return calcularKPI(r, getTarifa(año, mes));
  }

  return (
    <EnergyContext.Provider value={{ registros, tarifas, syncStatus, addOrUpdate, removeRegistro, setTarifa, getTarifa, getByYear, kpiFor }}>
      {children}
    </EnergyContext.Provider>
  );
}

export function useEnergy() {
  const ctx = useContext(EnergyContext);
  if (!ctx) throw new Error("useEnergy must be inside EnergyProvider");
  return ctx;
}
