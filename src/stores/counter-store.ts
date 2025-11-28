import { defineStore } from 'pinia';
import { PREDEFINED_CURRENCIES, DEFAULT_EXCHANGE_RATES } from '@/constants/currencies';
import { StorageService } from '@/services/storage';
import type { CoinCount, CounterSession, Currency } from '@/types/currency';

export const useCounterStore = defineStore('counter', {
  state: () => ({
    currencies: [] as Currency[], // Se inicializa vacío y se llena en loadStoredData
    exchangeRates: DEFAULT_EXCHANGE_RATES as Record<string, number>,
    currentSession: null as CounterSession | null,
    savedSessions: [] as CounterSession[],
    nameSession: '',
  }),

  getters: {
    getCurrencyByCode: (state) => (code: string) =>
      state.currencies.find((cur) => cur.code === code),
    getExchangeRate: (state) => (from: string, to: string) => {
      if (from === to) return 1;
      const rateKey = `${from}-${to}`;
      return state.exchangeRates[rateKey] || 1;
    },
    currencyTotal: () => (currencyCode: string, counts: CoinCount[]) => {
      const total = counts.reduce((acc, count) => acc + count.denominationValue * count.count, 0);
      return { currencyCode, counts, total };
    },
  },

  actions: {
    // === INICIALIZACIÓN ===
    loadStoredData() {
      this.savedSessions = StorageService.getSessions();
      this.currencies = this.getMergedCurrencies();
      this.nameSession = localStorage.getItem('nameSession') || '';
    },

    // === SESIONES ===
    createNewSession(sessionName: string) {
      this.currentSession = {
        id: `session-${Date.now()}`,
        name: sessionName,
        totals: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    },

    saveCurrentSession(): boolean {
      if (!this.currentSession) return false;

      const success = StorageService.saveSession(this.currentSession);
      if (success) {
        this.savedSessions = StorageService.getSessions();
        return true;
      }
      return false;
    },
    saveNameSession(name: string): boolean {
      // if (!this.nameSession) return false;

      this.nameSession = name;
      localStorage.setItem('nameSession', this.nameSession);

      return true;
    },

    loadSession(sessionId: string): boolean {
      const session = StorageService.getSession(sessionId);
      if (session) {
        console.log('Loaded session:', session);
        this.currentSession = { ...session };
        return true;
      }
      return false;
    },

    deleteSession(sessionId: string): boolean {
      const success = StorageService.deleteSession(sessionId);
      if (success) {
        this.savedSessions = StorageService.getSessions();
        if (this.currentSession?.id === sessionId) {
          this.currentSession = null;
        }
        return true;
      }
      return false;
    },

    addCurrencyTotal(currencyCode: string, counts: CoinCount[]) {
      if (!this.currentSession) return;

      const session = this.currentSession;
      const totalsIndex = session.totals.findIndex((total) => total.currencyCode === currencyCode);
      const totalValue = counts.reduce(
        (acc, count) => acc + count.denominationValue * count.count,
        0,
      );

      if (totalsIndex !== -1 && session.totals[totalsIndex]) {
        session.totals[totalsIndex].counts = counts;
        session.totals[totalsIndex].total = totalValue;
      } else {
        session.totals.push({
          currencyCode,
          counts,
          total: totalValue,
        });
      }
      session.updatedAt = new Date();
    },

    // === MONEDAS PERSONALIZADAS ===
    addCustomCurrency(currency: Currency): boolean {
      const success = StorageService.saveCustomCurrency(currency);
      if (success) {
        this.currencies = [...PREDEFINED_CURRENCIES, ...StorageService.getCustomCurrencies()];
        return true;
      }
      return false;
    },

    updateCurrency(currency: Currency): boolean {
      // Verificar si es una moneda predefinida que se está modificando
      const isPredefined = PREDEFINED_CURRENCIES.some((c) => c.code === currency.code);

      if (isPredefined) {
        // Guardar las modificaciones de monedas predefinidas como overrides
        const success = StorageService.savePredefinedCurrencyOverride(currency);
        if (success) {
          this.currencies = this.getMergedCurrencies();
          return true;
        }
      } else {
        // Actualizar moneda personalizada
        const success = StorageService.saveCustomCurrency(currency);
        if (success) {
          this.currencies = this.getMergedCurrencies();
          return true;
        }
      }
      return false;
    },

    updateCustomCurrency(currency: Currency): boolean {
      return this.updateCurrency(currency);
    },

    deleteCustomCurrency(currencyCode: string): boolean {
      const success = StorageService.deleteCustomCurrency(currencyCode);
      if (success) {
        this.currencies = this.getMergedCurrencies();
        return true;
      }
      return false;
    },

    // Obtener monedas combinando predefinidas + overrides + personalizadas
    getMergedCurrencies(): Currency[] {
      const overrides = StorageService.getPredefinedCurrencyOverrides();
      const custom = StorageService.getCustomCurrencies();

      // Aplicar overrides a monedas predefinidas
      const mergedPredefined = PREDEFINED_CURRENCIES.map((currency) => {
        const override = overrides.find((o) => o.code === currency.code);
        return override ? { ...currency, ...override } : currency;
      });

      return [...mergedPredefined, ...custom];
    },

    // === TIPOS DE CAMBIO ===
    updateExchangeRate(from: string, to: string, rate: number) {
      const rateKey = `${from}-${to}`;
      this.exchangeRates[rateKey] = rate;
    },
  },
});
