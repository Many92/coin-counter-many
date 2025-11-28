<template>
  <div class="sessions-view">
    <div class="text-center q-mb-lg">
      <h2 class="text-h4 text-primary">📋 Sesiones Guardadas</h2>
      <p class="text-subtitle1 text-grey-7">Gestiona y revisa tus sesiones de conteo anteriores</p>
    </div>

    <!-- Estadísticas rápidas -->
    <div class="row q-gutter-md q-mb-lg">
      <q-card flat bordered class="col-12 col-sm-4">
        <q-card-section class="text-center">
          <q-icon name="history" size="2rem" color="primary" />
          <div class="text-h6 q-mt-sm">{{ store.savedSessions.length }}</div>
          <div class="text-caption text-grey-6">Total Sesiones</div>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="col-12 col-sm-4">
        <q-card-section class="text-center">
          <q-icon name="today" size="2rem" color="positive" />
          <div class="text-h6 q-mt-sm">{{ todaySessions }}</div>
          <div class="text-caption text-grey-6">Hoy</div>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="col-12 col-sm-4">
        <q-card-section class="text-center">
          <q-icon name="attach_money" size="2rem" color="amber" />
          <div class="text-h6 q-mt-sm">{{ uniqueCurrencies }}</div>
          <div class="text-caption text-grey-6">Monedas Usadas</div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Lista de sesiones -->
    <q-card flat bordered v-if="store.savedSessions.length > 0">
      <q-card-section>
        <div class="row items-center">
          <div class="text-h6">Sesiones Recientes</div>
          <q-space />
          <q-input v-model="searchQuery" placeholder="Buscar sesión..." outlined dense class="q-mr-md"
            style="width: 200px">
            <template v-slot:prepend>
              <q-icon name="search" />
            </template>
          </q-input>
          <q-btn flat icon="refresh" @click="refreshSessions" tooltip="Actualizar" />
        </div>
      </q-card-section>

      <q-separator />

      <q-list>
        <q-item v-for="session in filteredSessions" :key="session.id" class="q-pa-md">
          <q-item-section avatar>
            <q-avatar color="primary" text-color="white" icon="account_balance_wallet" />
          </q-item-section>

          <q-item-section>
            <q-item-label class="text-weight-medium">{{ session.name }}</q-item-label>
            <q-item-label caption>
              {{ formatDate(session.createdAt) }} • {{ session.totals.length }} monedas
            </q-item-label>
            <q-item-label caption class="q-mt-xs">
              <q-chip v-for="total in session.totals" :key="total.currencyCode" size="sm" color="primary"
                text-color="white" class="q-mr-xs">
                {{ total.currencyCode }}: {{ formatCurrency(total.total, total.currencyCode) }}
              </q-chip>
            </q-item-label>
          </q-item-section>

          <q-item-section side>
            <div class="row q-gutter-xs">
              <q-btn flat round dense icon="visibility" color="primary" @click="viewSession(session)"
                tooltip="Ver detalles" />
              <q-btn flat round dense icon="edit" color="amber"
                @click="loadSession(session, session.totals?.[0]?.currencyCode)" tooltip="Cargar sesión" />
              <q-btn flat round dense icon="delete" color="negative" @click="confirmDelete(session)"
                tooltip="Eliminar" />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>

    <!-- Estado vacío -->
    <div v-else class="text-center q-mt-xl">
      <q-icon name="history_edu" size="4rem" color="grey-5" />
      <p class="text-h6 text-grey-6 q-mt-md">No hay sesiones guardadas</p>
      <p class="text-subtitle2 text-grey-6">Crea tu primera sesión desde el contador</p>
    </div>

    <!-- Diálogo de detalles de sesión -->
    <q-dialog v-model="showDetails" class="session-details-dialog">
      <q-card style="max-width: 800px">
        <q-card-section class="row items-center">
          <q-icon name="account_balance_wallet" size="md" class="q-mr-md" />
          <div>
            <div class="text-h6">{{ selectedSession?.name }}</div>
            <div class="text-caption text-grey-6">
              Creada: {{ selectedSession && formatDate(selectedSession.createdAt) }}
            </div>
          </div>
          <q-space />
          <div style="min-width:200px">
            <q-select v-model="selectedCurrencyForApply"
              :options="(selectedSession?.totals || []).map(t => ({ label: t.currencyCode, value: t.currencyCode }))"
              dense outlined label="Moneda a aplicar" />
          </div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-separator />

        <q-card-section>
          <div v-if="selectedSession" class="session-details">
            <div v-for="total in selectedSession.totals" :key="total.currencyCode" class="q-mb-lg">
              <h6 class="text-subtitle1 text-weight-medium q-mb-sm">
                {{ getCurrencyName(total.currencyCode) }} ({{ total.currencyCode }})
              </h6>

              <q-list dense bordered class="rounded-borders">
                <q-item v-for="count in total.counts" :key="count.denominationValue">
                  <q-item-section avatar>
                    <q-icon :name="getDenominationType(total.currencyCode, count.denominationValue) === 'bill'
                      ? 'account_balance_wallet'
                      : 'paid'
                      " :color="getDenominationType(total.currencyCode, count.denominationValue) === 'bill'
                        ? 'green'
                        : 'amber'
                        " />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>{{
                      formatCurrency(count.denominationValue, total.currencyCode)
                    }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-item-label>× {{ count.count }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-item-label class="text-weight-bold">
                      {{
                        formatCurrency(count.denominationValue * count.count, total.currencyCode)
                      }}
                    </q-item-label>
                  </q-item-section>
                </q-item>

                <q-separator />

                <q-item class="bg-grey-1">
                  <q-item-section>
                    <q-item-label class="text-weight-bold">Total {{ total.currencyCode }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-item-label class="text-h6 text-primary">
                      {{ formatCurrency(total.total, total.currencyCode) }}
                    </q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cerrar" color="grey" v-close-popup />
          <q-btn flat label="Cargar Sesión" color="primary" @click="loadSession(selectedSession)" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Diálogo de confirmación de eliminar -->
    <q-dialog v-model="showDeleteConfirm" persistent>
      <q-card>
        <q-card-section class="row items-center">
          <q-avatar icon="delete" color="negative" text-color="white" />
          <span class="q-ml-sm">¿Eliminar la sesión "{{ sessionToDelete?.name }}"?</span>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
          <q-btn flat label="Eliminar" color="negative" @click="deleteSession" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useCounterStore } from '@/stores/counter-store';
import type { CounterSession } from '@/types/currency';
import { useQuasar } from 'quasar';

const $q = useQuasar();
const store = useCounterStore();

// Estado reactivo
const searchQuery = ref('');
const showDetails = ref(false);
const showDeleteConfirm = ref(false);
const selectedSession = ref<CounterSession | null>(null);
const sessionToDelete = ref<CounterSession | null>(null);
const selectedCurrencyForApply = ref<string | null>(null);

// Computados
const filteredSessions = computed(() => {
  if (!searchQuery.value) return store.savedSessions;

  return store.savedSessions.filter((session) =>
    session.name.toLowerCase().includes(searchQuery.value.toLowerCase()),
  );
});

const todaySessions = computed(() => {
  const today = new Date();
  return store.savedSessions.filter((session) => {
    const sessionDate = new Date(session.createdAt);
    return sessionDate.toDateString() === today.toDateString();
  }).length;
});

const uniqueCurrencies = computed(() => {
  const currencies = new Set();
  store.savedSessions.forEach((session) => {
    session.totals.forEach((total) => {
      currencies.add(total.currencyCode);
    });
  });
  return currencies.size;
});

// Métodos
const refreshSessions = () => {
  store.loadStoredData();
  $q.notify({
    color: 'positive',
    message: 'Sesiones actualizadas',
    icon: 'refresh',
  });
};

const viewSession = (session: CounterSession) => {
  selectedSession.value = session;
  // Default to first total's currency if available
  selectedCurrencyForApply.value = session?.totals?.[0]?.currencyCode ?? null;
  showDetails.value = true;
};

const loadSession = (session: CounterSession | null, currencyCode?: string | null) => {
  if (!session) return;

  const success = store.loadSession(session.id);
  if (success) {
    showDetails.value = false;
    $q.notify({
      color: 'positive',
      message: `Sesión "${session.name}" cargada`,
      icon: 'check_circle',
    });
    // Solicitar al layout/página principal que muestre la vista del contador
    try {
      window.dispatchEvent(new CustomEvent('coin-counter-switch-view', { detail: 'counter' }));
      // Indicar también que se aplique la sesión; si se pasa currencyCode lo aplicará
      window.dispatchEvent(
        new CustomEvent('coin-counter-apply-session', {
          detail: { sessionId: session.id, currencyCode: currencyCode ?? null },
        }),
      );
    } catch (e) {
      // no crítico si falla en entornos de test
      console.warn('No se pudo enviar evento de cambio de vista', e);
    }
  } else {
    $q.notify({
      color: 'negative',
      message: 'Error al cargar la sesión',
      icon: 'error',
    });
  }
};

const confirmDelete = (session: CounterSession) => {
  sessionToDelete.value = session;
  showDeleteConfirm.value = true;
};

const deleteSession = () => {
  if (!sessionToDelete.value) return;

  const success = store.deleteSession(sessionToDelete.value.id);
  if (success) {
    $q.notify({
      color: 'positive',
      message: 'Sesión eliminada',
      icon: 'delete',
    });
  } else {
    $q.notify({
      color: 'negative',
      message: 'Error al eliminar la sesión',
      icon: 'error',
    });
  }

  showDeleteConfirm.value = false;
  sessionToDelete.value = null;
};

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

const formatCurrency = (amount: number, currencyCode: string) => {
  const currency = store.getCurrencyByCode(currencyCode);
  const symbol = currency?.symbol || '$';
  return `${symbol}${amount.toFixed(2)}`;
};

const getCurrencyName = (currencyCode: string) => {
  const currency = store.getCurrencyByCode(currencyCode);
  return currency?.name || currencyCode;
};

const getDenominationType = (currencyCode: string, value: number) => {
  const currency = store.getCurrencyByCode(currencyCode);
  const denomination = currency?.denominations.find((d) => d.value === value);
  return denomination?.type || 'coin';
};

// Lifecycle
onMounted(() => {
  store.loadStoredData();
});
</script>

<style scoped>
.sessions-view {
  max-width: 1200px;
  margin: 0 auto;
}

.session-details-dialog .q-dialog__inner {
  padding: 16px;
}

@media (max-width: 768px) {
  .sessions-view {
    padding: 8px;
  }
}
</style>
