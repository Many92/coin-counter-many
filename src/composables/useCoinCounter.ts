import { ref, computed, watch } from 'vue';
import type { Currency, CoinCount } from '@/types/currency';
import { useCounterStore } from '@/stores/counter-store';
import { parseDenominationId } from '@/utils/denomination-utils';
import type { CounterSession } from '@/types/currency';

/**
 * Composable para manejar la lógica del contador de monedas
 */
export function useCoinCounter() {
  const store = useCounterStore();

  // Inicializar datos si no están cargados
  if (store.currencies.length === 0) {
    store.loadStoredData();
  }

  // Estado reactivo
  const selectedCurrency = ref<Currency | null>(null);
  const counts = ref<Record<string, number>>({});

  // Getters computados
  const availableCurrencies = computed(() => store.currencies);

  const currentCounts = computed((): CoinCount[] => {
    if (!selectedCurrency.value) return [];

    return Object.entries(counts.value)
      .filter(([, count]) => count > 0)
      .map(([denominationId, count]) => {
        const { value, type } = parseDenominationId(denominationId);
        return {
          denominationId,
          denominationValue: value,
          denominationType: type,
          count,
        };
      });
  });

  const totalAmount = computed(() => {
    return currentCounts.value.reduce(
      (sum, coinCount) => sum + coinCount.denominationValue * coinCount.count,
      0,
    );
  });

  const formattedTotal = computed(() => {
    if (!selectedCurrency.value) return '';
    return `${selectedCurrency.value.symbol} ${totalAmount.value.toFixed(2)}`;
  });

  // Métodos
  const setCurrency = (currency: Currency) => {
    selectedCurrency.value = currency;
    resetCounts();
  };

  // Aplicar una sesión cargada a la UI (selecciona la primera moneda encontrada o la indicada)
  const applySessionToUI = (session: CounterSession | null, currencyCode?: string) => {
    if (!session) return;

    // Si no hay totales, no hacer nada
    if (!session.totals || session.totals.length === 0) return;
    // Buscar el total que coincida con currencyCode si fue provisto
    let primary = session.totals[0];
    if (currencyCode) {
      const found = session.totals.find((t) => t.currencyCode === currencyCode);
      if (found) primary = found;
    }

    const currency = store.getCurrencyByCode(primary?.currencyCode as string);
    if (!currency) return;

    // Seleccionar moneda y poblar counts
    selectedCurrency.value = currency;
    const newCounts: Record<string, number> = {};
    primary?.counts.forEach((c) => {
      newCounts[c.denominationId] = c.count;
    });
    counts.value = newCounts;
  };

  // Vigilar cambios en la sesión actual de la store y aplicar automáticamente
  watch(
    () => store.currentSession,
    (sess) => {
      applySessionToUI(sess);
    },
    { immediate: true },
  );

  // Escuchar eventos globales para aplicar una sesión específica (desde SessionsView)
  if (typeof window !== 'undefined') {
    const onApplyEvent = (e: Event) => {
      try {
        const detail = (e as CustomEvent).detail || {};
        const sessionId = detail.sessionId as string | undefined;
        const currencyCode = detail.currencyCode as string | undefined;

        if (!sessionId) return;

        // Intentar encontrar la sesión en la store primero
        let session = store.savedSessions.find((s) => s.id === sessionId) || null;
        if (!session) {
          // Forzar recarga de sesiones desde storage y volver a intentar
          store.loadStoredData();
          session = store.savedSessions.find((s) => s.id === sessionId) || null;
        }
        if (session) {
          applySessionToUI(session, currencyCode);
        }
      } catch (err) {
        console.debug('apply session event handler error', err);
      }
    };

    window.addEventListener('coin-counter-apply-session', onApplyEvent as EventListener);
  }

  const updateCount = (denominationId: string, count: number) => {
    if (count < 0) return;

    if (count === 0) {
      delete counts.value[denominationId];
    } else {
      counts.value[denominationId] = count;
    }
  };

  const incrementCount = (denominationId: string) => {
    const currentCount = counts.value[denominationId] || 0;
    updateCount(denominationId, currentCount + 1);
  };

  const decrementCount = (denominationId: string) => {
    const currentCount = counts.value[denominationId] || 0;
    if (currentCount > 0) {
      updateCount(denominationId, currentCount - 1);
    }
  };

  const resetCounts = () => {
    counts.value = {};
  };

  const getCountForDenomination = (denominationId: string) => {
    return counts.value[denominationId] || 0;
  };

  const saveSession = (sessionName: string): boolean => {
    if (!selectedCurrency.value) return false;

    store.createNewSession(sessionName);
    store.addCurrencyTotal(selectedCurrency.value.code, currentCounts.value);

    const success = store.saveCurrentSession();
    return success;
  };

  const convertToOtherCurrency = (targetCurrencyCode: string) => {
    if (!selectedCurrency.value) return 0;

    const rate = store.getExchangeRate(selectedCurrency.value.code, targetCurrencyCode);
    return totalAmount.value * rate;
  };

  return {
    // Estado reactivo
    selectedCurrency,
    counts,

    // Computados
    availableCurrencies,
    currentCounts,
    totalAmount,
    formattedTotal,

    // Métodos
    setCurrency,
    updateCount,
    incrementCount,
    decrementCount,
    resetCounts,
    getCountForDenomination,
    saveSession,
    convertToOtherCurrency,
  };
}
