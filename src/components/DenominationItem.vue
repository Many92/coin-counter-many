<template>
  <q-card flat bordered class="denomination-item">
    <q-card-section class="compact-section">
      <!-- Todos los elementos en una sola fila -->
      <div class="denomination-single-row" style="display: flex; align-items: center; gap: 10px">
        <div class="denomination-badge-compact" :style="{ backgroundColor: denomination.color }">
          <q-icon
            :name="denomination.type === 'coin' ? 'paid' : 'account_balance_wallet'"
            size="xs"
            color="white"
          />
        </div>
        <div class="denomination-info-compact">
          <div class="text-body2 text-weight-medium">{{ formattedValue }}</div>
          <div class="text-caption text-grey-6">
            {{ denomination.type === 'coin' ? 'Moneda' : 'Billete' }}
          </div>
        </div>

        <!-- Controles de cantidad en la misma fila -->
        <div class="controls-inline" style="display: flex; align-items: center; gap: 4px">
          <q-btn
            round
            flat
            size="xs"
            icon="remove"
            color="negative"
            :disable="count === 0"
            @click="decrementCount"
            class="control-btn-compact"
          />

          <q-input
            v-model.number="localCount"
            type="number"
            min="0"
            dense
            borderless
            class="count-input-compact"
            input-style="text-align: center; font-weight: 500; font-size: 14px;"
            @update:model-value="updateCount"
          />

          <q-btn
            round
            flat
            size="xs"
            icon="add"
            color="positive"
            @click="incrementCount"
            class="control-btn-compact"
          />
        </div>

        <div class="total-compact text-right">
          <div class="text-body2 text-weight-medium text-primary">{{ formattedTotal }}</div>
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
  },
);
</script>

<style scoped>
.denomination-item {
  margin-bottom: 4px;
  transition: all 0.2s ease;
}

.denomination-item:hover {
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.compact-section {
  padding: 8px 12px;
}

.denomination-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.denomination-badge-compact {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  flex-shrink: 0;
}

.denomination-info-compact {
  flex: 1;
  margin-left: 8px;
  text-align: left;
}

.total-compact {
  flex-shrink: 0;
  min-width: 60px;
}

.controls-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(var(--q-primary-rgb), 0.03);
  border-radius: 20px;
  padding: 4px 8px;
}

.count-input-compact {
  width: 50px;
  background: white;
  border-radius: 8px;
}

.count-input-compact :deep(.q-field__control) {
  height: 24px;
  min-height: 24px;
}

.control-btn-compact {
  width: 24px;
  height: 24px;
  min-width: 24px;
}
</style>
