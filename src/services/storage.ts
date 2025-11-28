import type { CounterSession, Currency } from '@/types/currency';
import LocalStorageAdapter from '@/services/storage-adapters/local-storage-adapter';
import { sqliteSetKey, migrateLocalToSQLite } from '@/services/sqlite-adapter';

interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  defaultCurrency?: string;
  autoSave: boolean;
  showTutorial: boolean;
}

/**
 * StorageService: wrapper que delega en un adapter síncrono (LocalStorageAdapter)
 * y opcionalmente replica escrituras a SQLite en segundo plano cuando
 * `enableSqliteReplication()` es llamado por el boot file móvil.
 */
export class StorageService {
  private static adapter = LocalStorageAdapter;
  private static sqliteReplication = false;

  static async migrateToSqliteIfAvailable(): Promise<boolean> {
    const migrated = await migrateLocalToSQLite();
    if (migrated) {
      // enable replication so further writes are mirrored
      StorageService.sqliteReplication = true;
    }
    return migrated;
  }

  static enableSqliteReplication(enabled = true) {
    StorageService.sqliteReplication = enabled;
  }

  // Helper to replicate a key to sqlite asynchronously (fire-and-forget)
  private static replicateKey(key: string, value: string) {
    if (!StorageService.sqliteReplication) return;
    // Do not await - best-effort replication
    sqliteSetKey(key, value).catch((e) => console.warn('SQLite replicate failed', e));
  }

  // === SESIONES ===

  static getSessions(): CounterSession[] {
    return StorageService.adapter.getSessions();
  }

  static saveSession(session: CounterSession): boolean {
    const ok = StorageService.adapter.saveSession(session);
    try {
      const sessions = StorageService.adapter.getSessions();
      StorageService.replicateKey('coin-counter-sessions', JSON.stringify(sessions));
    } catch (e) {
      console.debug('replicate sessions failed', e);
    }
    return ok;
  }

  static deleteSession(sessionId: string): boolean {
    const ok = StorageService.adapter.deleteSession(sessionId);
    try {
      const sessions = StorageService.adapter.getSessions();
      StorageService.replicateKey('coin-counter-sessions', JSON.stringify(sessions));
    } catch (e) {
      console.debug('replicate sessions failed', e);
    }
    return ok;
  }

  static getSession(sessionId: string): CounterSession | null {
    return StorageService.adapter.getSession(sessionId);
  }

  // === MONEDAS PERSONALIZADAS ===
  static getCustomCurrencies(): Currency[] {
    return StorageService.adapter.getCustomCurrencies();
  }

  static saveCustomCurrency(currency: Currency): boolean {
    const ok = StorageService.adapter.saveCustomCurrency(currency);
    try {
      const data = JSON.stringify(StorageService.adapter.getCustomCurrencies());
      StorageService.replicateKey('coin-counter-currencies', data);
    } catch (e) {
      console.debug('replicate sessions failed', e);
    }
    return ok;
  }

  static deleteCustomCurrency(currencyCode: string): boolean {
    const ok = StorageService.adapter.deleteCustomCurrency(currencyCode);
    try {
      const data = JSON.stringify(StorageService.adapter.getCustomCurrencies());
      StorageService.replicateKey('coin-counter-currencies', data);
    } catch (e) {
      console.debug('replicate currencies failed', e);
    }
    return ok;
  }

  // === OVERRIDES DE MONEDAS PREDEFINIDAS ===
  static getPredefinedCurrencyOverrides(): Currency[] {
    return StorageService.adapter.getPredefinedCurrencyOverrides();
  }

  static savePredefinedCurrencyOverride(currency: Currency): boolean {
    const ok = StorageService.adapter.savePredefinedCurrencyOverride(currency);
    try {
      const data = JSON.stringify(StorageService.adapter.getPredefinedCurrencyOverrides());
      StorageService.replicateKey('coin-counter-currency-overrides', data);
    } catch (e) {
      console.debug('replicate currencies failed', e);
    }
    return ok;
  }

  static deletePredefinedCurrencyOverride(currencyCode: string): boolean {
    const ok = StorageService.adapter.deletePredefinedCurrencyOverride(currencyCode);
    try {
      const data = JSON.stringify(StorageService.adapter.getPredefinedCurrencyOverrides());
      StorageService.replicateKey('coin-counter-currency-overrides', data);
    } catch (e) {
      console.debug('replicate overrides failed', e);
    }
    return ok;
  }

  // === CONFIGURACIÓN ===
  static getSettings(): AppSettings {
    return StorageService.adapter.getSettings();
  }

  static saveSettings(settings: Partial<AppSettings>): boolean {
    const ok = StorageService.adapter.saveSettings(settings);
    try {
      const data = JSON.stringify(StorageService.adapter.getSettings());
      StorageService.replicateKey('coin-counter-settings', data);
    } catch (e) {
      console.debug('replicate overrides failed', e);
    }
    return ok;
  }

  // === UTILIDADES ===
  static clearAll(): boolean {
    const ok = StorageService.adapter.clearAll();
    try {
      StorageService.replicateKey('coin-counter-sessions', JSON.stringify([]));
      StorageService.replicateKey('coin-counter-currencies', JSON.stringify([]));
      StorageService.replicateKey('coin-counter-currency-overrides', JSON.stringify([]));
      StorageService.replicateKey('coin-counter-settings', JSON.stringify({}));
    } catch (e) {
      console.debug('replicate settings failed', e);
    }
    return ok;
  }

  static exportData(): string {
    return StorageService.adapter.exportData();
  }

  static importData(jsonData: string): boolean {
    const ok = StorageService.adapter.importData(jsonData);
    try {
      // replicate all keys
      StorageService.replicateKey('coin-counter-sessions', JSON.stringify(StorageService.adapter.getSessions()));
      StorageService.replicateKey('coin-counter-currencies', JSON.stringify(StorageService.adapter.getCustomCurrencies()));
      StorageService.replicateKey('coin-counter-settings', JSON.stringify(StorageService.adapter.getSettings()));
    } catch (e) {
      console.debug('replicate import failed', e);
    }
    return ok;
  }
}
