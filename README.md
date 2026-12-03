# claudeEnergía

Dashboard de análisis energético para consumo eléctrico doméstico, con separación por tarifa horaria **HC (Heures Creuses)** y **HP (Heures Pleines)**. Toda la interfaz está en español y los números se muestran en formato es-ES (`1.263,42 €`).

## Funcionalidades

### Dashboard (`/`)
- Selector de año, de mes y de modo: **Mes** o **Acumulado** (enero hasta el mes elegido).
- KPIs: consumo HC, HP y total, diferencia HC–HP y coste total, cada uno con su variación (▲/▼) frente al mismo mes del año anterior.
- Participación del consumo y desglose del coste por franja (donuts).
- Gráficos de consumo HC/HP y de evolución de costes del año, con el mes seleccionado resaltado.
- **Ahorro acumulado** frente al año anterior (kWh y €), calculado solo con meses cerrados.
- **Estimación anual** (consumo y coste) a partir de los meses cerrados.
- Comparativa de los últimos 3 meses frente al mismo periodo del año anterior.
- Alerta cuando el consumo del mes sube más de un 15 % respecto al año anterior.
- **Mes en curso:** sus datos son parciales, así que no se comparan con el año anterior, se dibujan con trazo discontinuo y se marcan como "en curso".

### Historial (`/historial`)
- Selector de año (2022 hasta el año actual) y exportación a CSV del año elegido.
- Franja con las tarifas del año, la ratio HP/HC y los totales HC/HP.
- Mejor y peor mes por coste (sin contar el mes en curso) y aviso cuando HP predomina en más de la mitad de los meses.
- Gráficos de consumo y costes frente al año anterior, mapa de calor del coste mensual de todos los años y eficiencia HC.
- **Detalle mensual:** tabla con botones de año (arriba a la derecha) para ver cualquier año; muestra kWh y € por franja, reparto HC/HP, variación mensual y el acumulado del año.

### Comparativa (`/comparativa`)
- Dos años cualesquiera lado a lado (no permite elegir el mismo en ambos).
- KPIs: variación media de consumo y de coste, mejor y peor mes, ahorro total acumulado.
- Gráficos de consumo total, coste y HC/HP por mes, y tabla con la variación de cada mes.

### Registro (`/registro`)
- Formulario de kWh HC y HP por mes y año, con validación y vista previa de los KPIs antes de guardar.
- Detecta un registro existente y permite cargarlo, actualizarlo o eliminarlo (con confirmación en dos pasos).

### Calculadora (`/calculadora`)
- **Un mes** o **año completo**: cuánto costaría el mismo consumo si fuera todo en HC o todo en HP, y cuánto se ahorra consumiendo en HC.
- Se puede cargar un mes ya registrado o escribir kWh a mano.
- "Más simulaciones": desplazar kWh de HP a HC y probar otras tarifas.

### Tarifas
- Menú **Tarifas** en la barra superior: consulta y edición de la tarifa HC/HP de cualquier mes, con la ratio HP/HC.
- Cada mes puede tener su precio; si falta, se usa la tarifa más reciente anterior.

### Móvil
- Barra de navegación inferior, zonas táctiles de 44 px y campos de 16 px (sin zoom en iOS). Sin desbordes de 320 px en adelante.

## Cómo se interpretan los colores

| Color | Significa |
|-------|-----------|
| Azul | Franja HC (valle, más barata) |
| Rojo | Franja HP (punta) y también "subió / peor" — la flecha ▲/▼ distingue ambos usos |
| Verde | Ahorro o variación a la baja |
| Violeta | Totales |

## KPIs calculados

| KPI | Descripción |
|-----|-------------|
| Consumo total | HC + HP en kWh |
| Coste HC / HP | kWh de la franja × tarifa vigente del mes |
| Coste total | Coste HC + Coste HP |
| % HC / % HP | Participación de cada franja sobre el total |
| Diferencia | Valor absoluto de HC − HP (ventaja HC o domina HP) |
| Variación % | Cambio respecto al mismo mes del año anterior |
| Ahorro acumulado | Año anterior − año actual, de enero al último mes cerrado |

## Stack técnico

- **Next.js 16** (App Router) con **TypeScript** estricto y React 18
- **React Context + localStorage** — estado global con caché local
- **Firebase Firestore + Auth anónima** — copia en la nube
- **Tailwind CSS** — paleta propia (HC, HP, brand, savings)
- **Recharts** — gráficos
- **Lucide React** — iconos
- **Vitest + Testing Library** — tests; ESLint 9 (flat config)

## Inicio rápido

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint     # eslint .
npm test         # vitest
```

Requiere `.env.local` con las 6 variables de Firebase (`NEXT_PUBLIC_FIREBASE_*`). Sin ellas, la app funciona solo con localStorage.

> **Ojo:** si `.env.local` apunta al proyecto de producción, lo que edite en local modifica los datos reales.

## Estructura

```
app/               Páginas (/, /historial, /comparativa, /registro, /calculadora)
components/        Gráficos, tablas y bloques de página
  chart/           ChartCard, Leyenda, Tooltip, tema (colores y ejes)
  ui/              Tarjeta, EstadoVacio, Chips, Tabla, CabeceraPagina…
lib/               Lógica pura y contextos
  data.ts          Tipos, calcularKPI, calcularTotales
  formato.ts       Formato es-ES de números, €, %, flechas
  dashboard.ts     Resumen de periodo y mes en curso
  comparativa.ts   Comparación entre dos años
  calculadora.ts   Escenarios HC↔HP y simulaciones
  fecha.ts         hoy(): única lectura del reloj
  EnergyContext.tsx  Datos, localStorage y sincronización con Firestore
__tests__/         Tests de lib, componentes y páginas
```

Los KPIs nunca se guardan: se calculan siempre con `calcularKPI()` a partir de los registros y la tarifa de cada mes.

## Arquitectura de datos

```
familias/hogar/data/profile (Firestore)
├── registros: RegistroMensual[]   # { mes, año, hc, hp } en kWh
├── tarifas:   TarifaMensual[]     # { año, mes, hc, hp } en €/kWh
└── updatedAt: timestamp
```

Al arrancar se lee localStorage y después Firestore una sola vez (sin listener). Los cambios se guardan en localStorage al instante y en Firestore con un retraso de 60 s para ahorrar cuota.

**Limitaciones conocidas:** si se cierra la pestaña antes de esos 60 s, el último cambio no llega a la nube (sí queda en localStorage); con dos dispositivos gana el último que guarda; y las reglas de seguridad de Firestore no están en este repositorio.
