import type { CounterSession, Currency } from '@/types/currency';

interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  defaultCurrency?: string;
  autoSave: boolean;
  showTutorial: boolean;
}

/**
 * Servicio de persistencia usando LocalStorage
 * Diseñado para ser fácilmente reemplazable por SQLite u otra DB
 */
export class StorageService {
  private static readonly SESSIONS_KEY = 'coin-counter-sessions';
  private static readonly CURRENCIES_KEY = 'coin-counter-currencies';
  private static readonly CURRENCY_OVERRIDES_KEY = 'coin-counter-currency-overrides';
  private static readonly SETTINGS_KEY = 'coin-counter-settings';

  // === SESIONES ===

  /**
   * Obtener todas las sesiones guardadas
   */
  static getSessions(): CounterSession[] {
    try {
      const data = localStorage.getItem(this.SESSIONS_KEY);
      if (!data) return [];

      const sessions = JSON.parse(data);
      // Convertir strings de fecha de vuelta a Date objects
      return sessions.map((session: CounterSession) => ({
        ...session,
        createdAt: new Date(session.createdAt),
        updatedAt: new Date(session.updatedAt),
      }));
    } catch (error) {
      console.error('Error loading sessions:', error);
      return [];
    }
  }

  /**
   * Guardar una sesión
   */
  static saveSession(session: CounterSession): boolean {
    try {
      const sessions = this.getSessions();
      const existingIndex = sessions.findIndex((s) => s.id === session.id);

      if (existingIndex !== -1) {
        sessions[existingIndex] = session;
      } else {
        sessions.push(session);
      }

      localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(sessions));
      return true;
    } catch (error) {
      console.error('Error saving session:', error);
      return false;
    }
  }

  /**
   * Eliminar una sesión
   */
  static deleteSession(sessionId: string): boolean {
    try {
      const sessions = this.getSessions();
      const filteredSessions = sessions.filter((s) => s.id !== sessionId);
      localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(filteredSessions));
      return true;
    } catch (error) {
      console.error('Error deleting session:', error);
      return false;
    }
  }

  /**
   * Obtener una sesión específica
   */
  static getSession(sessionId: string): CounterSession | null {
    const sessions = this.getSessions();
    return sessions.find((s) => s.id === sessionId) || null;
  }

  // === MONEDAS PERSONALIZADAS ===

  /**
   * Obtener monedas personalizadas del usuario
   */
  static getCustomCurrencies(): Currency[] {
    try {
      const data = localStorage.getItem(this.CURRENCIES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading custom currencies:', error);
      return [];
    }
  }

  /**
   * Guardar una moneda personalizada
   */
  static saveCustomCurrency(currency: Currency): boolean {
    try {
      const currencies = this.getCustomCurrencies();
      const existingIndex = currencies.findIndex((c) => c.code === currency.code);

      if (existingIndex !== -1) {
        currencies[existingIndex] = currency;
      } else {
        currencies.push(currency);
      }

      localStorage.setItem(this.CURRENCIES_KEY, JSON.stringify(currencies));
      return true;
    } catch (error) {
      console.error('Error saving custom currency:', error);
      return false;
    }
  }

  /**
   * Eliminar una moneda personalizada
   */
  static deleteCustomCurrency(currencyCode: string): boolean {
    try {
      const currencies = this.getCustomCurrencies();
      const filteredCurrencies = currencies.filter((c) => c.code !== currencyCode);
      localStorage.setItem(this.CURRENCIES_KEY, JSON.stringify(filteredCurrencies));
      return true;
    } catch (error) {
      console.error('Error deleting custom currency:', error);
      return false;
    }
  }

  // === OVERRIDES DE MONEDAS PREDEFINIDAS ===
  
  /**
   * Obtener overrides de monedas predefinidas
   */
  static getPredefinedCurrencyOverrides(): Currency[] {
    try {
      const data = localStorage.getItem(this.CURRENCY_OVERRIDES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading currency overrides:', error);
      return [];
    }
  }

  /**
   * Guardar override de una moneda predefinida
   */
  static savePredefinedCurrencyOverride(currency: Currency): boolean {
    try {
      const overrides = this.getPredefinedCurrencyOverrides();
      const existingIndex = overrides.findIndex(c => c.code === currency.code);
      
      if (existingIndex !== -1) {
        overrides[existingIndex] = currency;
      } else {
        overrides.push(currency);
      }
      
      localStorage.setItem(this.CURRENCY_OVERRIDES_KEY, JSON.stringify(overrides));
      return true;
    } catch (error) {
      console.error('Error saving currency override:', error);
      return false;
    }
  }

  /**
   * Eliminar override de una moneda predefinida (volver al original)
   */
  static deletePredefinedCurrencyOverride(currencyCode: string): boolean {
    try {
      const overrides = this.getPredefinedCurrencyOverrides();
      const filteredOverrides = overrides.filter(c => c.code !== currencyCode);
      localStorage.setItem(this.CURRENCY_OVERRIDES_KEY, JSON.stringify(filteredOverrides));
      return true;
    } catch (error) {
      console.error('Error deleting currency override:', error);
      return false;
    }
  }

  // === CONFIGURACIÓN ===

  /**
   * Obtener configuración de la aplicación
   */
  static getSettings(): AppSettings {
    try {
      const data = localStorage.getItem(this.SETTINGS_KEY);
      const defaultSettings: AppSettings = {
        theme: 'auto',
        autoSave: true,
        showTutorial: true,
      };

      return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
    } catch (error) {
      console.error('Error loading settings:', error);
      return {
        theme: 'auto',
        autoSave: true,
        showTutorial: true,
      };
    }
  }

  /**
   * Guardar configuración
   */
  static saveSettings(settings: Partial<AppSettings>): boolean {
    try {
      const currentSettings = this.getSettings();
      const newSettings = { ...currentSettings, ...settings };
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(newSettings));
      return true;
    } catch (error) {
      console.error('Error saving settings:', error);
      return false;
    }
  }

  // === UTILIDADES ===

  /**
   * Limpiar todos los datos (útil para reset/debugging)
   */
  static clearAll(): boolean {
    try {
      localStorage.removeItem(this.SESSIONS_KEY);
      localStorage.removeItem(this.CURRENCIES_KEY);
      localStorage.removeItem(this.CURRENCY_OVERRIDES_KEY);
      localStorage.removeItem(this.SETTINGS_KEY);
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  }

  /**
   * Exportar datos para backup
   */
  static exportData(): string {
    return JSON.stringify({
      sessions: this.getSessions(),
      currencies: this.getCustomCurrencies(),
      settings: this.getSettings(),
      exportedAt: new Date().toISOString(),
    });
  }

  /**
   * Importar datos desde backup
   */
  static importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);

      if (data.sessions) {
        localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(data.sessions));
      }

      if (data.currencies) {
        localStorage.setItem(this.CURRENCIES_KEY, JSON.stringify(data.currencies));
      }

      if (data.settings) {
        localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(data.settings));
      }

      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }
}
