import { boot } from 'quasar/wrappers';
import { StorageService } from '@/services/storage';
import { migrateLocalToSQLite } from '@/services/sqlite-adapter';

export default boot(async () => {
  // Ejecutar sólo en entorno cliente
  if (typeof window === 'undefined') return;

  try {
    // Intentar detectar Capacitor de forma segura
    let isNative = false;
    try {
      // Import dinámico para evitar fallos en web

      const cap = await import('@capacitor/core');
      isNative = !!(cap && cap.Capacitor && cap.Capacitor.isNativePlatform && cap.Capacitor.isNativePlatform());
    } catch (e) {
      // No es entorno Capacitor
      console.debug('[sqlite boot] not in capacitor env', e);
      isNative = false;
    }

    if (!isNative) return;

    // Intentar migrar datos de localStorage a SQLite
    const migrated = await migrateLocalToSQLite();
    if (migrated) {
      StorageService.enableSqliteReplication(true);
      console.info('[sqlite boot] migration completed, replication enabled');
    } else {
      console.info('[sqlite boot] migration skipped or failed');
    }
  } catch (err) {
    console.debug('[sqlite boot] error', err);
  }
});
