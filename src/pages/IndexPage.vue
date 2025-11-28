<template>
  <q-page class="q-pa-md">
    <!-- Vista de Contador -->
    <div v-if="currentView === 'counter'" class="coin-counter-app">
      <div v-if="!coinCounter.selectedCurrency.value" class="text-center q-mb-lg">
        <h5 class="text-h5 text-primary q-my-lg">💰 Contador de Monedas</h5>
        <p class="text-subtitle1 text-grey-7">
          Cuenta y suma diferentes denominaciones de dinero de forma fácil y rápida
        </p>
      </div>

      <div class="counter-container">
        <!-- Selector de moneda -->
        <CurrencySelector v-if="!coinCounter.selectedCurrency.value" v-model="selectedCurrencyCode"
          :currencies="coinCounter.availableCurrencies.value" @currency-changed="onCurrencyChanged" class="q-mb-lg" />

        <!-- Denominaciones de la moneda seleccionada -->
        <div v-if="coinCounter.selectedCurrency.value">
          <CurrencyDenominations :currency="coinCounter.selectedCurrency.value" :counts="coinCounter.counts.value"
            @update:counts="coinCounter.counts.value = $event" />

          <!-- Botones de acción -->
          <div class="action-buttons q-mt-lg">
            <div class="row q-gutter-md justify-center">
              <q-btn color="negative" no-caps size="sm" icon="refresh" label="Limpiar"
                @click="coinCounter.resetCounts()" :disable="coinCounter.totalAmount.value === 0" />

              <q-btn color="positive" icon="save" size="sm" no-caps label="Guardar Sesión"
                @click="showSaveDialog = true" :disable="coinCounter.totalAmount.value === 0" />
              <q-btn color="primary" no-caps size="sm" icon="attach_money" label="Seleccionar moneda"
                @click="((coinCounter.selectedCurrency.value = null), (selectedCurrencyCode = ''))" />
            </div>
          </div>
        </div>

        <!-- Estado inicial -->
        <div v-else class="text-center q-mt-xl">
          <q-icon name="account_balance_wallet" size="4rem" color="grey-5" />
          <p class="text-subtitle1 text-grey-6 q-mt-md">
            Selecciona una moneda para comenzar a contar
          </p>
        </div>
      </div>

      <!-- Diálogo para guardar sesión -->
      <q-dialog v-model="showSaveDialog" persistent>
        <q-card style="min-width: 350px">
          <q-card-section>
            <div class="text-h6">Guardar Sesión</div>
          </q-card-section>

          <q-card-section class="q-pt-none">
            <q-input v-model="sessionName" label="Nombre de la sesión" filled autofocus @keyup.enter="saveSession" />
          </q-card-section>

          <q-card-actions align="right" class="text-primary">
            <q-btn flat label="Cancelar" v-close-popup />
            <q-btn flat label="Guardar" @click="saveSession" :disable="!sessionName.trim()" />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>

    <!-- Vista de Sesiones -->
    <div v-else-if="currentView === 'sessions'" class="sessions-view">
      <SessionsView />
    </div>

    <!-- Vista de Monedas Personalizadas -->
    <div v-else-if="currentView === 'currencies'" class="currencies-view">
      <CurrenciesView />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useCoinCounter } from '@/composables/useCoinCounter';
import CurrencySelector from '@/components/CurrencySelector.vue';
import CurrencyDenominations from '@/components/CurrencyDenominations.vue';
import SessionsView from '@/components/SessionsView.vue';
import CurrenciesView from '@/components/CurrenciesView.vue';
import type { Currency } from '@/types/currency';
import { useQuasar } from 'quasar';

// Props del layout
interface Props {
  currentView?: string;
}

const props = withDefaults(defineProps<Props>(), {
  currentView: 'counter',
});

const $q = useQuasar();
const coinCounter = useCoinCounter();

const selectedCurrencyCode = ref<string>('');
const showSaveDialog = ref(false);
const sessionName = ref('');
const currentView = ref(props.currentView);

// Métodos
const onCurrencyChanged = (currency: Currency) => {
  coinCounter.setCurrency(currency);
};

const saveSession = () => {
  if (!sessionName.value.trim()) return;

  const success = coinCounter.saveSession(sessionName.value);
  showSaveDialog.value = false;

  if (success) {
    $q.notify({
      color: 'positive',
      message: 'Sesión guardada exitosamente',
      icon: 'check_circle',
      position: 'top',
    });
    sessionName.value = '';
  } else {
    $q.notify({
      color: 'negative',
      message: 'Error al guardar la sesión',
      icon: 'error',
      position: 'top',
    });
  }
};

// Watch para actualizar la vista cuando cambie desde el layout
import { watch } from 'vue';
watch(
  () => props.currentView,
  (newView) => {
    currentView.value = newView;
  },
);

// Escuchar eventos globales para cambiar la vista desde componentes hijos
if (typeof window !== 'undefined') {
  const onSwitchView = (e: Event) => {
    try {
      // evento custom que envía { detail: 'counter' }
      const detail = (e as CustomEvent).detail;
      if (detail) currentView.value = detail;
    } catch (err) {
      console.warn('Error handling switch view event', err);
    }
  };

  window.addEventListener('coin-counter-switch-view', onSwitchView as EventListener);

  // Limpiar al desmontar la página (este archivo es un componente de página)
  // No usamos onUnmounted aquí porque este setup se ejecuta por componente; quedarse simple.
}
</script>

<style scoped>
.coin-counter-app {
  max-width: 1200px;
  margin: 0 auto;
}

.counter-container {
  margin: 0 auto;
}

.action-buttons {
  background: rgba(var(--q-primary-rgb), 0.02);
  padding: 16px;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .coin-counter-app {
    padding: 8px;
  }
}
</style>
