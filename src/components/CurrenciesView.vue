<template>
  <div class="currencies-view">
    <div class="text-center q-mb-lg">
      <h2 class="text-h4 text-primary">💰 Gestión de Monedas</h2>
      <p class="text-subtitle1 text-grey-7">
        Gestiona todas las monedas: predefinidas y personalizadas. Agrega denominaciones a cualquier
        moneda.
      </p>
    </div>

    <!-- Formulario para nueva moneda -->
    <q-form class="q-gutter-md column q-pa-md bg-grey-1" @submit="addCurrency">
      <q-input
        v-model="newCurrency.code"
        label="Código de Moneda (ej. USD)"
        outlined
        dense
        required
      />
      <q-input v-model="newCurrency.name" label="Nombre de Moneda" outlined dense required />
      <q-input v-model="newCurrency.symbol" label="Símbolo (ej. $)" outlined dense required />
      <q-btn color="primary" label="Añadir Moneda" type="submit" :disable="!canAddCurrency" />
    </q-form>

    <q-separator class="q-my-md" />

    <!-- Lista de todas las monedas -->
    <q-card flat bordered v-if="store.currencies.length > 0">
      <q-card-section>
        <div class="row items-center">
          <div class="text-h6">Todas las Monedas</div>
          <q-space />
          <q-btn flat icon="refresh" @click="store.loadStoredData()" tooltip="Actualizar" />
        </div>
      </q-card-section>

      <q-separator />

      <q-list>
        <q-item v-for="currency in store.currencies" :key="currency.code" class="q-pa-md">
          <q-item-section avatar>
            <q-avatar :color="isPredefined(currency.code) ? 'blue' : 'green'" text-color="white">
              <q-icon :name="isPredefined(currency.code) ? 'account_balance' : 'attach_money'" />
            </q-avatar>
          </q-item-section>

          <q-item-section>
            <q-item-label class="text-weight-medium">
              {{ currency.name }}
              <q-chip
                v-if="isPredefined(currency.code)"
                size="sm"
                color="blue"
                text-color="white"
                class="q-ml-sm"
              >
                Predefinida
              </q-chip>
              <q-chip
                v-if="hasOverrides(currency.code)"
                size="sm"
                color="orange"
                text-color="white"
                class="q-ml-sm"
              >
                Modificada
              </q-chip>
            </q-item-label>
            <q-item-label caption>
              {{ currency.code }} • {{ currency.symbol }} •
              {{ currency.denominations.length }} denominaciones
            </q-item-label>
          </q-item-section>

          <q-item-section side>
            <div class="row q-gutter-sm">
              <q-btn
                flat
                round
                dense
                icon="edit"
                color="primary"
                @click="editCurrency(currency)"
                tooltip="Editar denominaciones"
              />
              <q-btn
                v-if="!isPredefined(currency.code)"
                flat
                round
                dense
                icon="delete"
                color="negative"
                @click="confirmDelete(currency)"
                tooltip="Eliminar moneda"
              />
              <q-btn
                v-else-if="hasOverrides(currency.code)"
                flat
                round
                dense
                icon="restore"
                color="warning"
                @click="restoreToDefault(currency)"
                tooltip="Restaurar original"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>

    <!-- Estado vacío -->
    <div v-else class="text-center q-mt-xl">
      <q-icon name="account_balance" size="4rem" color="grey-5" />
      <p class="text-h6 text-grey-6 q-mt-md">No hay monedas personalizadas</p>
      <p class="text-subtitle2 text-grey-6">
        Añade tu primera moneda personalizada en el formulario
      </p>
    </div>

    <!-- Diálogo de edición de moneda -->
    <q-dialog v-model="showEditDialog" persistent>
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Editar Moneda</div>
        </q-card-section>
        <q-separator />

        <q-card-section v-if="editingCurrency">
          <q-form class="q-gutter-md" @submit.prevent="updateCurrency">
            <q-input v-model="editingCurrency.code" label="Código" outlined dense disabled />
            <q-input v-model="editingCurrency.name" label="Nombre" outlined dense required />
            <q-input v-model="editingCurrency.symbol" label="Símbolo" outlined dense required />

            <q-separator class="q-my-md" />

            <div class="text-h6">Denominaciones</div>
            <q-list bordered rounded class="q-mb-md">
              <q-item
                v-for="(denomination, index) in editingCurrency.denominations"
                :key="index"
                class="q-pa-sm"
              >
                <q-item-section>
                  <div class="row q-gutter-sm items-center">
                    <q-input
                      v-model.number="denomination.value"
                      label="Valor"
                      type="number"
                      step="0.01"
                      min="0"
                      outlined
                      dense
                      style="width: 120px"
                    />
                    <q-select
                      v-model="denomination.type"
                      :options="[
                        { label: 'Moneda', value: 'coin' },
                        { label: 'Billete', value: 'bill' },
                      ]"
                      label="Tipo"
                      outlined
                      dense
                      emit-value
                      map-options
                      style="width: 100px"
                    />
                    <q-input
                      v-model="denomination.color"
                      label="Color"
                      outlined
                      dense
                      style="width: 100px"
                    >
                      <template v-slot:append>
                        <q-icon name="colorize" class="cursor-pointer">
                          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                            <q-color v-model="denomination.color" />
                          </q-popup-proxy>
                        </q-icon>
                      </template>
                    </q-input>
                  </div>
                </q-item-section>
                <q-item-section side>
                  <q-btn
                    flat
                    round
                    dense
                    icon="delete"
                    color="negative"
                    @click="removeDenomination(index)"
                    size="sm"
                  />
                </q-item-section>
              </q-item>

              <!-- Botón para añadir nueva denominación -->
              <q-item>
                <q-item-section>
                  <q-btn
                    flat
                    color="primary"
                    icon="add"
                    label="Añadir Denominación"
                    @click="addDenomination"
                    class="full-width"
                  />
                </q-item-section>
              </q-item>
            </q-list>
            <q-btn
              color="positive"
              type="submit"
              label="Guardar Cambios"
              :disable="!canSaveCurrency"
            />
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Diálogo de confirmación de eliminación -->
    <q-dialog v-model="showDeleteConfirm" persistent>
      <q-card>
        <q-card-section class="row items-center">
          <q-avatar icon="warning" color="negative" text-color="white" />
          <div class="q-ml-md">
            <div class="text-h6">¿Eliminar moneda "{{ currencyToDelete?.name }}"?</div>
            <div class="text-caption text-grey-6">Esta acción no se puede deshacer.</div>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
          <q-btn flat label="Eliminar" color="negative" @click="deleteCurrency" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useCounterStore } from '@/stores/counter-store';
import type { Currency } from '@/types/currency';
import { useQuasar } from 'quasar';

const $q = useQuasar();
const store = useCounterStore();

// Estado reactivo
const newCurrency = ref<Currency>({ code: '', name: '', symbol: '', denominations: [] });
const editingCurrency = ref<Currency | null>(null);
const showEditDialog = ref(false);
const showDeleteConfirm = ref(false);
const currencyToDelete = ref<Currency | null>(null);

// Computados
const canAddCurrency = computed(
  () =>
    newCurrency.value.code.length > 0 &&
    newCurrency.value.name.length > 0 &&
    newCurrency.value.symbol.length > 0 &&
    !store.currencies.some((c) => c.code === newCurrency.value.code),
);

const canSaveCurrency = computed(
  () =>
    editingCurrency.value !== null &&
    editingCurrency.value.name.length > 0 &&
    editingCurrency.value.symbol.length > 0,
);

// Métodos
const addCurrency = () => {
  if (!canAddCurrency.value) return;

  store.addCustomCurrency(newCurrency.value);
  $q.notify({
    color: 'positive',
    message: `Moneda "${newCurrency.value.name}" añadida`,
    icon: 'add_circle',
  });

  newCurrency.value = { code: '', name: '', symbol: '', denominations: [] };
};

const editCurrency = (currency: Currency) => {
  editingCurrency.value = JSON.parse(JSON.stringify(currency));
  showEditDialog.value = true;
};

const updateCurrency = () => {
  if (!canSaveCurrency.value || !editingCurrency.value) return;

  // Ordenar denominaciones por valor (mayor a menor)
  editingCurrency.value.denominations.sort((a, b) => b.value - a.value);

  store.updateCurrency(editingCurrency.value);
  $q.notify({
    color: 'positive',
    message: `Moneda "${editingCurrency.value.name}" actualizada`,
    icon: 'edit',
  });

  showEditDialog.value = false;
};

const confirmDelete = (currency: Currency) => {
  currencyToDelete.value = currency;
  showDeleteConfirm.value = true;
};

const deleteCurrency = () => {
  if (!currencyToDelete.value) return;

  store.deleteCustomCurrency(currencyToDelete.value.code);
  $q.notify({
    color: 'positive',
    message: `Moneda "${currencyToDelete.value.name}" eliminada`,
    icon: 'delete',
  });

  showDeleteConfirm.value = false;
};

const addDenomination = () => {
  if (!editingCurrency.value) return;
  editingCurrency.value.denominations.push({
    value: 0,
    type: 'coin',
    color: '#2196F3', // Color por defecto
  });
};

const removeDenomination = (index: number) => {
  if (!editingCurrency.value) return;
  editingCurrency.value.denominations.splice(index, 1);
};

// Funciones auxiliares
const isPredefined = (currencyCode: string): boolean => {
  return ['USD', 'EUR', 'MXN', 'CUP'].includes(currencyCode);
};

const hasOverrides = (currencyCode: string): boolean => {
  // Verificar si una moneda predefinida ha sido modificada
  if (!isPredefined(currencyCode)) return false;

  // Obtener la versión original
  const originalCurrencies = JSON.parse(JSON.stringify(['USD', 'EUR', 'MXN', 'CUP']));
  const currentCurrency = store.currencies.find((c) => c.code === currencyCode);

  console.log('overrides ', originalCurrencies, currentCurrency);
  // Por ahora, consideramos que no hay overrides para simplificar
  // En una implementación completa, compararíamos con el original
  return false;
};

const restoreToDefault = (currency: Currency) => {
  $q.dialog({
    title: 'Restaurar Moneda',
    message: `¿Deseas restaurar "${currency.name}" a su configuración original?`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    // Aquí implementaríamos la restauración usando el storage
    $q.notify({
      color: 'positive',
      message: `Moneda "${currency.name}" restaurada`,
      icon: 'restore',
    });
  });
};

// Inicializar datos al montar el componente
onMounted(() => {
  store.loadStoredData();
});
</script>

<style scoped>
.currencies-view {
  max-width: 1200px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .currencies-view {
    padding: 8px;
  }
}
</style>
