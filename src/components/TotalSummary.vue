<template>
  <q-card flat bordered>
    <q-card-section>
      <div class="summary">
        <div class="text-h6 text-primary">Resumen</div>

        <div class="summary-info">
          <div>Total de {{ currency.name }}:</div>
          <div class="summary-value">{{ formattedTotal }}</div>
        </div>

        <div class="summary-info">
          <div>Artículos Totales:</div>
          <div class="summary-value">{{ countSummary.totalItems }}</div>
        </div>

        <div v-if="countSummary.billTotal > 0" class="summary-info">
          <div>Total en Billetes:</div>
          <div class="summary-value">{{ formattedBillTotal }}</div>
        </div>

        <div v-if="countSummary.coinTotal > 0" class="summary-info">
          <div>Total en Monedas:</div>
          <div class="summary-value">{{ formattedCoinTotal }}</div>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Currency } from '@/types/currency';

// Props
interface Props {
  currency: Currency;
  total: number;
  countSummary: {
    billTotal: number;
    coinTotal: number;
    totalItems: number;
  };
}

const props = defineProps<Props>();

// Computed
const formattedTotal = computed(() => {
  return `${props.currency.symbol}${props.total.toFixed(2)}`;
});

const formattedBillTotal = computed(() => {
  return `${props.currency.symbol}${props.countSummary.billTotal.toFixed(2)}`;
});

const formattedCoinTotal = computed(() => {
  return `${props.currency.symbol}${props.countSummary.coinTotal.toFixed(2)}`;
});
</script>

<style scoped>
.summary {
  max-width: 400px;
  margin: 0 auto;
  text-align: center;
  padding: 16px;
}

.summary-info {
  display: flex;
  justify-content: space-between;
  margin: 8px 0;
}

.summary-value {
  font-weight: bold;
  color: var(--q-primary);
}
</style>

