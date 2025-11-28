/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Adapter inicial para usar SQLite en móviles (Capacitor) como alternativa a localStorage.
 *
 * Esta implementación intenta hacer un `dynamic import` del plugin
 * `@capacitor-community/sqlite`. Si no está disponible se comporta como stub
 * y no cambia el comportamiento (la app seguirá usando localStorage).
 *
 * Recomendación de uso:
 * - Instalar en el proyecto de capacitor: `pnpm install @capacitor-community/sqlite`
 * - Ejecutar `npx cap sync` y seguir la documentación del plugin.
 * - Llamar a `migrateLocalToSQLite()` desde un boot file en entorno móvil para
 *   copiar los datos actuales de localStorage a la base SQLite y luego usar
 *   las funciones `save*`/`get*` aquí definidas.
 */


// Tipo mínimo esperado del plugin (evitar 'any' directo)
type SqlitePlugin = {
  open: (opts: unknown) => Promise<unknown>;
  run?: (opts: unknown) => Promise<unknown>;
  execute?: (opts: unknown) => Promise<unknown>;
  query?: (opts: unknown) => Promise<unknown>;
  close?: (opts: unknown) => Promise<unknown>;
};

let sqlitePlugin: SqlitePlugin | null = null;

export async function isSqliteAvailable(): Promise<boolean> {
  if (sqlitePlugin) return true;
  try {
    // Intentar importe dinámico (solo en runtime mobile)
    // Nota: esto fallará en web donde el paquete no existe; capturamos error.
    const mod = await import('@capacitor-community/sqlite');
    // Cast dinámico a la forma mínima que esperamos
    sqlitePlugin = (mod as unknown) as SqlitePlugin;
    return !!sqlitePlugin;
  } catch (err) {
    sqlitePlugin = null;
    console.debug('SQLite plugin not available:', err);
    return false;
  }
}

/**
 * Migrar datos de localStorage a una base SQLite simple.
 * Crea una tabla `kv` (key TEXT PRIMARY KEY, value TEXT) y guarda las claves
 * usadas por la app (`coin-counter-sessions`, `coin-counter-currencies`, ...)
 */
export async function migrateLocalToSQLite(): Promise<boolean> {
  const available = await isSqliteAvailable();
  if (!available) {
    console.warn('SQLite plugin not available; migration skipped');
    return false;
  }

  try {
    // Abrir base y ejecutar operaciones (API del plugin puede variar entre versiones)
    // Hacemos operaciones SQL básicas protegiendo con try/catch.
    const dbName = 'coin_counter_db';
    await sqlitePlugin!.open({ database: dbName });

    // Crear tabla kv si no existe
    const create = `CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT)`;
    try {
      await sqlitePlugin!.execute!({ statements: create });
    } catch (e) {
      // Algunos wrappers usan run/execute por registro; intentar alternativa
      try {
        await sqlitePlugin!.run!({ statement: create });
      } catch (e2) {
        console.warn('Could not create kv table', e2 ?? e);
      }
    }

    const keys = [
      'coin-counter-sessions',
      'coin-counter-currencies',
      'coin-counter-currency-overrides',
      'coin-counter-settings',
    ];

    for (const key of keys) {
      const value = localStorage.getItem(key);
      if (value == null) continue;

      // Insert or replace
      const stmt = `INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)`;
      try {
        await sqlitePlugin!.run!({ statement: stmt, values: [key, value] });
      } catch (e) {
        // Algunos wrappers esperan `execute` con instrucciones; usar fallback
        try {
          await sqlitePlugin!.execute!({ statements: `REPLACE INTO kv (key, value) VALUES ('${key.replace(/'/g, "''")}', '${value.replace(/'/g, "''")}')` });
        } catch (e2) {
          console.error('Failed to write key to sqlite', key, e2 ?? e);
        }
      }
    }

    await sqlitePlugin!.close!({ database: dbName });
    return true;
  } catch (error) {
    console.error('Migration to SQLite failed:', error);
    return false;
  }
}

/**
 * Leer un valor por clave desde SQLite kv table. Retorna null si no existe o no hay plugin.
 */
export async function sqliteGetKey(key: string): Promise<string | null> {
  const available = await isSqliteAvailable();
  if (!available) return null;

  try {
    const dbName = 'coin_counter_db';
    await sqlitePlugin!.open({ database: dbName });
    // Query usando la API disponible
    let res: unknown = null;
    try {
      res = await sqlitePlugin!.query!({ statement: `SELECT value FROM kv WHERE key = ?`, values: [key] });
    } catch {
      // Fallback a ejecutar SQL simple
      const q = await sqlitePlugin!.query!({ statement: `SELECT value FROM kv WHERE key = '${key.replace(/'/g, "''")}'` });
      res = q;
    }

    await sqlitePlugin!.close!({ database: dbName });

    // Dependiendo del wrapper, res.values o res.rows puede contener datos
    if (!res) return null;
    // usar atribución flexible ya que distintos wrappers devuelven diferentes shapes
    const anyRes = res as any;
    const rows = anyRes.values || anyRes.rows || anyRes.result || [];
    if (!rows || rows.length === 0) return null;
    const first = rows[0];
    return first.value ?? null;
  } catch (err) {
    console.error('sqliteGetKey error', err);
    return null;
  }
}

/**
 * Escribe (o reemplaza) un par key/value en la tabla kv.
 */
export async function sqliteSetKey(key: string, value: string): Promise<boolean> {
  const available = await isSqliteAvailable();
  if (!available) return false;

  try {
    const dbName = 'coin_counter_db';
    await sqlitePlugin!.open({ database: dbName });

    const stmt = `INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)`;
    try {
      await sqlitePlugin!.run!({ statement: stmt, values: [key, value] });
    } catch (e) {
      try {
        await sqlitePlugin!.execute!({ statements: `REPLACE INTO kv (key, value) VALUES ('${key.replace(/'/g, "''")}', '${value.replace(/'/g, "''")}')` });
      } catch (e2) {
        console.error('Failed to sqliteSetKey', key, e2 ?? e);
        await sqlitePlugin!.close!({ database: dbName });
        return false;
      }
    }

    await sqlitePlugin!.close!({ database: dbName });
    return true;
  } catch (err) {
    console.error('sqliteSetKey error', err);
    return false;
  }
}

// Nota: esta es una implementación de ayuda, no reemplaza todavía la StorageService.
// Para integrar plenamente, refactorizar StorageService para delegar en estas funciones
// y añadir llamadas a `migrateLocalToSQLite()` desde un boot-file (por ejemplo `src/boot/sqlite.ts`).
