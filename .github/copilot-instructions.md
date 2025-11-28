## Propósito

Archivo breve para guiar a agentes AI sobre cómo ser productivos en este repositorio Quasar + Vue 3 + TypeScript.

## Resumen rápido del proyecto

- Stack: Quasar v2 (Vite), Vue 3, Pinia, TypeScript (strict), Pinia para estado, Capacitor/Android/IOS empaquetado en `src-capacitor/`.
- Código fuente: `src/` (componentes en `src/components`, páginas en `src/pages`).
- Entrada de configuración: `quasar.config.ts` (alias `@` → `src`).

## Comandos esenciales

- Instalar dependencias (se recomienda pnpm, `package.json` incluye campo `packageManager`):
  - `pnpm install` (o `npm install` / `yarn` si el desarrollador lo prefiere)
- Desarrollo (hot-reload): `pnpm run dev` (alias `quasar dev`)
- Build producción: `pnpm run build` (alias `quasar build`)
- Lint: `pnpm run lint` (usa `eslint -c ./eslint.config.js` sobre `./src`)
- Formatear: `pnpm run format` (Prettier)
- Typecheck rápido: `pnpm exec vue-tsc --noEmit`

Nota: `quasar prepare` se ejecuta en `postinstall` (ver `package.json`).

## Arquitectura y flujos clave (qué mirar primero)

- Estado y reglas de negocio: `src/stores/counter-store.ts` (Pinia). Aquí está la mayor parte de la lógica de sesiones, monedas y tasas de cambio.
- Persistencia: `src/services/storage.ts` — servicio central que usa `localStorage` y define las claves (`coin-counter-sessions`, `coin-counter-currencies`, `coin-counter-currency-overrides`, `coin-counter-settings`). Sustituible por otra capa de persistencia.
- Lógica reutilizable / UI glue: `src/composables/useCoinCounter.ts` — consumidores de la store, cálculos de totales y formato.
- Datos estáticos: `src/constants/currencies.ts` — monedas predefinidas y `DEFAULT_EXCHANGE_RATES`.
- Tipos: `src/types/currency.ts` — formato de `Currency`, `CoinCount`, `CounterSession` (ver para shape exacto antes de modificar funciones que lo usan).
- Utilidades: `src/utils/denomination-utils.ts` — parseo de ids de denominación (usado en `useCoinCounter`).

Patrón común: combinar PREDEFINED_CURRENCIES + overrides + custom (ver `getMergedCurrencies()` en `counter-store.ts`).

## Convenciones de código y prácticas específicas

- Import paths usan el alias `@` → `src` (ver `quasar.config.ts`). Usar `@/` para nuevas importaciones.
- Cambios de estado complejos se hacen vía acciones en la store (no mutar directamente desde componentes). Ejemplo: `addCurrencyTotal`, `saveCurrentSession`, `updateExchangeRate`.
- Las acciones devuelven `boolean` para indicar éxito/fallo en persistencia; los llamadores esperan ese contrato (ver `saveCurrentSession()` y `StorageService.saveSession()`).
- Persistencia: StorageService encapsula transformaciones (p. ej. parseo de fechas). Si sustituyes el backend, mantener la misma API estática facilita la integración.

## Integraciones y puntos de atención

- Capacitor: hay una carpeta `src-capacitor/` para builds móviles; artefactos web generados se colocan en `src-capacitor/www` durante empaquetado.
- Type checking y linting: `vite-plugin-checker` ya está configurado en `quasar.config.ts` para ejecutar `vue-tsc` y `eslint` en builds. Pero es recomendable ejecutar `vue-tsc` localmente antes de PR.
- No hay tests unitarios en el repo actualmente. Cualquier cambio crítico de negocio debería añadirse con tests (sugerido), pero no es un requisito existente que el agente invente.

### Migración a SQLite (móvil)

- Objetivo: usar SQLite en builds móviles (Capacitor) en lugar de `localStorage` para persistencia.
- Archivo de ayuda añadido: `src/services/sqlite-adapter.ts` — contiene helpers para detectar el plugin `@capacitor-community/sqlite` y una función `migrateLocalToSQLite()` que copia las claves principales (`coin-counter-sessions`, `coin-counter-currencies`, `coin-counter-currency-overrides`, `coin-counter-settings`) a una tabla `kv`.
- Pasos recomendados para integrar plenamente:
  1. Instalar el plugin: `npm install @capacitor-community/sqlite` y ejecutar `npx cap sync`.
  2. Crear un boot file (por ejemplo `src/boot/sqlite.ts`) que llame a `migrateLocalToSQLite()` en entornos Capacitor y que, si la migración fue exitosa, cambie el adaptador de `StorageService` para usar SQLite (refactor requerido).
  3. Refactorizar `src/services/storage.ts` para delegar en un adaptador (localStorage vs sqlite) y exponer una inicialización asíncrona en el boot file.
  4. Probar la migración en un dispositivo/emulador y verificar que `SessionsView` y `counter-store` leen las sesiones correctamente.

Nota: `sqlite-adapter.ts` es un helper inicial — la integración completa requiere instalar el plugin y adaptar `StorageService` para delegar en las funciones SQL.

## Ejemplos concretos para consultas y modificaciones

- ¿Cómo se calcula el total de una sesión? → Ver `useCoinCounter.ts` y `counter-store.ts:addCurrencyTotal` (reduce sobre `CoinCount[]` y guarda `total`).
- ¿Dónde guardar overrides de moneda predefinida? → `StorageService.savePredefinedCurrencyOverride()` y luego `getMergedCurrencies()` aplica los overrides.
- ¿Formato de una moneda? → `src/constants/currencies.ts` y `src/types/currency.ts`.

## Qué evitar / limitaciones detectadas

- Evitar usar `StorageService` en código que pueda ejecutarse fuera de navegador sin un polyfill/mock; `StorageService` usa `localStorage` directamente.
- No asumir endpoints remotos para tasas de cambio: las tasas por defecto viven en `constants`; la app no consulta una API externa por defecto.

## Si haces cambios de código

1. Ejecuta `pnpm run format` y `pnpm run lint` antes de crear PR.
2. Ejecuta `pnpm exec vue-tsc --noEmit` para comprobar tipos strict.
3. Comprueba la UI en `pnpm run dev` (quasar dev) — la app usa router en modo `hash`.

## Preguntas frecuentes para el agente

- ¿Dónde comienzo para añadir una nueva moneda? → Añade la definición en `src/constants/currencies.ts` o usa `StorageService.saveCustomCurrency()` para moneda de usuario; luego `counter-store` la incluirá tras `getMergedCurrencies()`.
- ¿Cómo persistir un nuevo tipo de dato? → Añadir métodos en `StorageService` y usarlos desde `counter-store`.

---

Si algo aquí es ambiguo o te falta un archivo/ejemplo, dime qué parte necesitas y actualizo/incluyo referencias concretas (por ejemplo, fragmentos de `src/types/currency.ts` o `src/utils/denomination-utils.ts`).
