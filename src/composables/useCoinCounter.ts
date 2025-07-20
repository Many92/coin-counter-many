import { ref, computed } from 'vue';
import type { Currency, CoinCount } from '@/types/currency';
import { useCounterStore } from '@/stores/counter-store';
import { parseDenominationId } from '@/utils/denomination-utils';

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
