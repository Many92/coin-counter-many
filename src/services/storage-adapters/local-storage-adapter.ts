/* eslint-disable @typescript-eslint/no-explicit-any */
import type { CounterSession, Currency } from '@/types/currency';

/**
 * LocalStorageAdapter: encapsula la lógica de persistencia basada en localStorage.
 * Esta implementación reproduce la API usada por `StorageService` y es síncrona.
 */
export class LocalStorageAdapter {
  private static readonly SESSIONS_KEY = 'coin-counter-sessions';
  private static readonly CURRENCIES_KEY = 'coin-counter-currencies';
  private static readonly CURRENCY_OVERRIDES_KEY = 'coin-counter-currency-overrides';
  private static readonly SETTINGS_KEY = 'coin-counter-settings';

  static getSessions(): CounterSession[] {
    try {
      const data = localStorage.getItem(this.SESSIONS_KEY);
      if (!data) return [];

      const sessions = JSON.parse(data);
      return sessions.map((session: CounterSession) => ({
        ...session,
        createdAt: new Date(session.createdAt),
        updatedAt: new Date(session.updatedAt),
      }));
    } catch (error) {
      console.error('Error loading sessions from localStorage:', error);
      return [];
    }
  }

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
      console.error('Error saving session to localStorage:', error);
      return false;
    }
  }

  static deleteSession(sessionId: string): boolean {
    try {
      const sessions = this.getSessions();
      const filteredSessions = sessions.filter((s) => s.id !== sessionId);
      localStorage.setItem(this.SESSIONS_KEY, JSON.stringify(filteredSessions));
      return true;
    } catch (error) {
      console.error('Error deleting session from localStorage:', error);
      return false;
    }
  }

  static getSession(sessionId: string): CounterSession | null {
    const sessions = this.getSessions();
    return sessions.find((s) => s.id === sessionId) || null;
  }

  static getCustomCurrencies(): Currency[] {
    try {
      const data = localStorage.getItem(this.CURRENCIES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading custom currencies from localStorage:', error);
      return [];
    }
  }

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
      console.error('Error saving custom currency to localStorage:', error);
      return false;
    }
  }

  static deleteCustomCurrency(currencyCode: string): boolean {
    try {
      const currencies = this.getCustomCurrencies();
      const filteredCurrencies = currencies.filter((c) => c.code !== currencyCode);
      localStorage.setItem(this.CURRENCIES_KEY, JSON.stringify(filteredCurrencies));
      return true;
    } catch (error) {
      console.error('Error deleting custom currency from localStorage:', error);
      return false;
    }
  }

  static getPredefinedCurrencyOverrides(): Currency[] {
    try {
      const data = localStorage.getItem(this.CURRENCY_OVERRIDES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading currency overrides from localStorage:', error);
      return [];
    }
  }

  static savePredefinedCurrencyOverride(currency: Currency): boolean {
    try {
      const overrides = this.getPredefinedCurrencyOverrides();
      const existingIndex = overrides.findIndex((c) => c.code === currency.code);

      if (existingIndex !== -1) {
        overrides[existingIndex] = currency;
      } else {
        overrides.push(currency);
      }

      localStorage.setItem(this.CURRENCY_OVERRIDES_KEY, JSON.stringify(overrides));
      return true;
    } catch (error) {
      console.error('Error saving currency override to localStorage:', error);
      return false;
    }
  }

  static deletePredefinedCurrencyOverride(currencyCode: string): boolean {
    try {
      const overrides = this.getPredefinedCurrencyOverrides();
      const filteredOverrides = overrides.filter((c) => c.code !== currencyCode);
      localStorage.setItem(this.CURRENCY_OVERRIDES_KEY, JSON.stringify(filteredOverrides));
      return true;
    } catch (error) {
      console.error('Error deleting currency override from localStorage:', error);
      return false;
    }
  }

  static getSettings(): any {
    try {
      const data = localStorage.getItem(this.SETTINGS_KEY);
      const defaultSettings = {
        theme: 'auto',
        autoSave: true,
        showTutorial: true,
      };

      return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
    } catch (error) {
      console.error('Error loading settings from localStorage:', error);
      return { theme: 'auto', autoSave: true, showTutorial: true };
    }
  }

  static saveSettings(settings: Partial<any>): boolean {
    try {
      const currentSettings = this.getSettings();
      const newSettings = { ...currentSettings, ...settings };
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(newSettings));
      return true;
    } catch (error) {
      console.error('Error saving settings to localStorage:', error);
      return false;
    }
  }

  static clearAll(): boolean {
    try {
      localStorage.removeItem(this.SESSIONS_KEY);
      localStorage.removeItem(this.CURRENCIES_KEY);
      localStorage.removeItem(this.CURRENCY_OVERRIDES_KEY);
      localStorage.removeItem(this.SETTINGS_KEY);
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }

  static exportData(): string {
    return JSON.stringify({
      sessions: this.getSessions(),
      currencies: this.getCustomCurrencies(),
      settings: this.getSettings(),
      exportedAt: new Date().toISOString(),
    });
  }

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
      console.error('Error importing data to localStorage:', error);
      return false;
    }
  }
}

export default LocalStorageAdapter;
