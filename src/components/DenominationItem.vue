<template>
  <q-card flat bordered class="denomination-item">
    <q-card-section class="row items-center no-wrap">
      <!-- Información de la denominación -->
      <div class="col-4">
        <div class="denomination-badge" :style="{ backgroundColor: denomination.color }">
          <q-icon
            :name="denomination.type === 'coin' ? 'paid' : 'account_balance_wallet'"
            size="sm"
            color="white"
          />
        </div>
        <div class="denomination-info">
          <div class="text-body2 text-weight-medium">
            {{ formattedValue }}
          </div>
          <div class="text-caption text-grey-6">
            {{ denomination.type === 'coin' ? 'Moneda' : 'Billete' }}
          </div>
        </div>
      </div>

      <!-- Controles de cantidad -->
      <div class="col-8 row items-center justify-end q-gutter-sm">
        <q-btn
          round
          flat
          size="sm"
          icon="remove"
          color="negative"
          :disable="count === 0"
          @click="decrementCount"
          class="control-btn"
        />

        <q-input
          v-model.number="localCount"
          type="number"
          min="0"
          dense
          outlined
          class="count-input"
          input-style="text-align: center; font-weight: 500;"
          @update:model-value="updateCount"
        />

        <q-btn
          round
          flat
          size="sm"
          icon="add"
          color="positive"
          @click="incrementCount"
          class="control-btn"
        />

        <!-- Total para esta denominación -->
        <div class="total-amount">
          <div class="text-caption text-grey-6">Total</div>
          <div class="text-body2 text-weight-medium">
            {{ formattedTotal }}
          </div>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Denomination } from '@/types/currency';

// Props
interface Props {
  denomination: Denomination;
  count: number;
  currencySymbol: string;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  'update:count': [count: number];
}>();

// Estado reactivo
const localCount = ref<number>(props.count);

// Computados
const formattedValue = computed(() => {
  return `${props.currencySymbol}${props.denomination.value.toFixed(2)}`;
});

const formattedTotal = computed(() => {
  const total = props.denomination.value * localCount.value;
  return `${props.currencySymbol}${total.toFixed(2)}`;
});

// Métodos
const updateCount = (value: string | number | null) => {
  const numValue = Number(value) || 0;
  if (numValue < 0) return;
  localCount.value = numValue;
  emit('update:count', numValue);
};

const incrementCount = () => {
  updateCount(localCount.value + 1);
};

const decrementCount = () => {
  if (localCount.value > 0) {
    updateCount(localCount.value - 1);
  }
};

// Watchers
watch(
  () => props.count,
  (newCount) => {
    localCount.value = newCount;
  }
);
</script>

<style scoped>
.denomination-item {
  margin-bottom: 8px;
  transition: all 0.2s ease;
}

.denomination-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.denomination-badge {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.denomination-info {
  text-align: center;
}

.count-input {
  width: 80px;
}

.count-input :deep(.q-field__control) {
  height: 36px;
}

.control-btn {
  width: 32px;
  height: 32px;
}

.total-amount {
  min-width: 80px;
  text-align: center;
  padding: 8px;
  background: rgba(var(--q-primary-rgb), 0.05);
  border-radius: 4px;
}

@media (max-width: 600px) {
  .denomination-item .row {
    flex-direction: column;
  }
  
  .col-4, .col-8 {
    width: 100%;
  }
  
  .col-4 {
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }
  
  .denomination-badge {
    margin-bottom: 0;
  }
}
</style>
