<template>
  <q-card flat bordered class="currency-selector">
    <q-card-section>
      <div class="text-h6 text-primary">Seleccionar Moneda</div>
      <div class="text-caption text-grey-7">
        Elige la moneda que vas a contar
      </div>
    </q-card-section>

    <q-card-section>
      <q-select
        v-model="selectedCurrency"
        :options="currencyOptions"
        option-label="label"
        option-value="value"
        label="Moneda"
        filled
        emit-value
        map-options
        class="q-mb-md"
        @update:model-value="onCurrencyChange"
      >
        <template v-slot:option="{ itemProps, opt }">
          <q-item v-bind="itemProps">
            <q-item-section avatar>
              <div class="currency-symbol">{{ opt.symbol }}</div>
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ opt.name }}</q-item-label>
              <q-item-label caption>{{ opt.code }}</q-item-label>
            </q-item-section>
          </q-item>
        </template>

        <template v-slot:selected>
          <div v-if="selectedCurrencyData" class="selected-currency">
            <span class="currency-symbol q-mr-sm">{{ selectedCurrencyData.symbol }}</span>
            <span class="text-body1">{{ selectedCurrencyData.name }}</span>
            <span class="text-caption text-grey-7 q-ml-sm">({{ selectedCurrencyData.code }})</span>
          </div>
        </template>
      </q-select>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Currency } from '@/types/currency';

// Props
interface Props {
  currencies: Currency[];
  modelValue?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
});

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: string];
  'currency-changed': [currency: Currency];
}>();

// Estado reactivo
const selectedCurrency = ref<string>(props.modelValue);

// Computados
const currencyOptions = computed(() =>
  props.currencies.map(currency => ({
    label: `${currency.symbol} ${currency.name} (${currency.code})`,
    value: currency.code,
    code: currency.code,
    name: currency.name,
    symbol: currency.symbol,
  }))
);

const selectedCurrencyData = computed(() =>
  props.currencies.find(currency => currency.code === selectedCurrency.value)
);

// Métodos
const onCurrencyChange = (currencyCode: string) => {
  const currency = props.currencies.find(c => c.code === currencyCode);
  if (currency) {
    emit('update:modelValue', currencyCode);
    emit('currency-changed', currency);
  }
};

// Watchers
watch(
  () => props.modelValue,
  (newValue) => {
    selectedCurrency.value = newValue;
  }
);
</script>

<style scoped>
.currency-selector {
  max-width: 400px;
  margin: 0 auto;
}

.currency-symbol {
  font-size: 1.2em;
  font-weight: bold;
  color: var(--q-primary);
  background: rgba(var(--q-primary-rgb), 0.1);
  padding: 4px 8px;
  border-radius: 4px;
  min-width: 32px;
  text-align: center;
}

.selected-currency {
  display: flex;
  align-items: center;
}
</style>
