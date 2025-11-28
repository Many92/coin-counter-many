<template>
  <div class="currency-denominations">
    <q-card flat bordered>
      <q-card-section class="q-pa-sm">
        <div class="text-h6 text-primary q-mb-sm">{{ currency.name }} ({{ currency.code }})</div>

        <!-- Separar billetes y monedas -->
        <div class="denomination-sections">
          <!-- Billetes -->
          <div v-if="bills.length > 0" class="denomination-section">
            <div class="section-header">
              <q-icon name="account_balance_wallet" size="sm" color="primary" />
              <span class="text-subtitle1 text-weight-medium q-ml-sm">Billetes</span>
            </div>

            <div class="denomination-list">
              <DenominationItem
                v-for="denomination in bills"
                :key="getDenominationId(denomination)"
                :denomination="denomination"
                :count="getCount(getDenominationId(denomination))"
                :currency-symbol="currency.symbol"
                @update:count="(count) => updateCount(getDenominationId(denomination), count)"
              />
            </div>
          </div>

          <!-- Monedas -->
          <div v-if="coins.length > 0" class="denomination-section">
            <div class="section-header">
              <q-icon name="paid" size="sm" color="primary" />
              <span class="text-subtitle1 text-weight-medium q-ml-sm">Monedas</span>
            </div>

            <div class="denomination-list">
              <DenominationItem
                v-for="denomination in coins"
                :key="getDenominationId(denomination)"
                :denomination="denomination"
                :count="getCount(getDenominationId(denomination))"
                :currency-symbol="currency.symbol"
                @update:count="(count) => updateCount(getDenominationId(denomination), count)"
              />
            </div>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Resumen de totales -->
    <TotalSummary
      :currency="currency"
      :total="totalAmount"
      :count-summary="countSummary"
      class="q-mt-sm"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Currency } from '@/types/currency';
import DenominationItem from './DenominationItem.vue';
import TotalSummary from './TotalSummary.vue';
import { getDenominationId } from '@/utils/denomination-utils';

// Props
interface Props {
  currency: Currency;
  counts: Record<string, number>;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  'update:counts': [counts: Record<string, number>];
}>();

// Computados
const bills = computed(
  () =>
    props.currency.denominations.filter((d) => d.type === 'bill').sort((a, b) => b.value - a.value), // Mayor a menor
);

const coins = computed(
  () =>
    props.currency.denominations.filter((d) => d.type === 'coin').sort((a, b) => b.value - a.value), // Mayor a menor
);

const totalAmount = computed(() => {
  return Object.entries(props.counts).reduce((total, [denominationId, count]) => {
    const denomination = props.currency.denominations.find(
      (d) => getDenominationId(d) === denominationId,
    );
    return total + (denomination ? denomination.value * count : 0);
  }, 0);
});

const countSummary = computed(() => {
  const billTotal = Object.entries(props.counts)
    .filter(([denominationId]) => {
      const denomination = props.currency.denominations.find(
        (d) => getDenominationId(d) === denominationId,
      );
      return denomination?.type === 'bill';
    })
    .reduce((total, [denominationId, count]) => {
      const denomination = props.currency.denominations.find(
        (d) => getDenominationId(d) === denominationId,
      );
      return total + (denomination ? denomination.value * count : 0);
    }, 0);

  const coinTotal = Object.entries(props.counts)
    .filter(([denominationId]) => {
      const denomination = props.currency.denominations.find(
        (d) => getDenominationId(d) === denominationId,
      );
      return denomination?.type === 'coin';
    })
    .reduce((total, [denominationId, count]) => {
      const denomination = props.currency.denominations.find(
        (d) => getDenominationId(d) === denominationId,
      );
      return total + (denomination ? denomination.value * count : 0);
    }, 0);

  const totalItems = Object.values(props.counts).reduce((sum, count) => sum + count, 0);

  return {
    billTotal,
    coinTotal,
    totalItems,
  };
});

// Métodos
const getCount = (denominationId: string) => {
  return props.counts[denominationId] || 0;
};

const updateCount = (denominationId: string, count: number) => {
  const newCounts = { ...props.counts };

  if (count === 0) {
    delete newCounts[denominationId];
  } else {
    newCounts[denominationId] = count;
  }

  emit('update:counts', newCounts);
};
</script>

<style scoped>
.currency-denominations {
  max-width: 800px;
  margin: 0 auto;
}

.denomination-sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.denomination-section {
  border: 1px solid var(--q-separator-color);
  border-radius: 8px;
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  padding: 16px;
  background: rgba(var(--q-primary-rgb), 0.05);
  border-bottom: 1px solid var(--q-separator-color);
}

.denomination-list {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

@media (max-width: 768px) {
  .denomination-sections {
    gap: 14px;
  }

  .section-header {
    padding: 10px;
  }

  .denomination-list {
    padding: 10px;
  }
}
</style>
