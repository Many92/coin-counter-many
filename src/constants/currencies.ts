import type { Currency } from '@/types/currency';

/**
 * Monedas predefinidas con sus denominaciones
 */
export const PREDEFINED_CURRENCIES: Currency[] = [
  {
    code: 'USD',
    name: 'Dólar Estadounidense',
    symbol: '$',

    denominations: [
      // Billetes
      { value: 100, type: 'bill', color: '#4CAF50' },
      { value: 50, type: 'bill', color: '#FF9800' },
      { value: 20, type: 'bill', color: '#8BC34A' },
      { value: 10, type: 'bill', color: '#FFC107' },
      { value: 5, type: 'bill', color: '#9C27B0' },
      { value: 1, type: 'bill', color: '#607D8B' },
      // Monedas
      { value: 0.25, type: 'coin', color: '#E91E63' },
      { value: 0.1, type: 'coin', color: '#2196F3' },
      { value: 0.05, type: 'coin', color: '#FF5722' },
      { value: 0.01, type: 'coin', color: '#795548' },
    ],
  },
  {
    code: 'MXN',
    name: 'Peso Mexicano',
    symbol: '$',
    denominations: [
      // Billetes
      { value: 1000, type: 'bill', color: '#E91E63' },
      { value: 500, type: 'bill', color: '#9C27B0' },
      { value: 200, type: 'bill', color: '#4CAF50' },
      { value: 100, type: 'bill', color: '#F44336' },
      { value: 50, type: 'bill', color: '#FF9800' },
      { value: 20, type: 'bill', color: '#2196F3' },
      // Monedas
      { value: 20, type: 'coin', color: '#FFD700' },
      { value: 10, type: 'coin', color: '#C0C0C0' },
      { value: 5, type: 'coin', color: '#CD7F32' },
      { value: 2, type: 'coin', color: '#FFD700' },
      { value: 1, type: 'coin', color: '#C0C0C0' },
      { value: 0.5, type: 'coin', color: '#CD7F32' },
    ],
  },
  {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    denominations: [
      // Billetes
      { value: 500, type: 'bill', color: '#9C27B0' },
      { value: 200, type: 'bill', color: '#FFC107' },
      { value: 100, type: 'bill', color: '#4CAF50' },
      { value: 50, type: 'bill', color: '#FF9800' },
      { value: 20, type: 'bill', color: '#2196F3' },
      { value: 10, type: 'bill', color: '#F44336' },
      { value: 5, type: 'bill', color: '#607D8B' },
      // Monedas
      { value: 2, type: 'coin', color: '#FFD700' },
      { value: 1, type: 'coin', color: '#FFD700' },
      { value: 0.5, type: 'coin', color: '#FFD700' },
      { value: 0.2, type: 'coin', color: '#FFD700' },
      { value: 0.1, type: 'coin', color: '#FFD700' },
      { value: 0.05, type: 'coin', color: '#CD7F32' },
      { value: 0.02, type: 'coin', color: '#CD7F32' },
      { value: 0.01, type: 'coin', color: '#CD7F32' },
    ],
  },
  {
    code: 'CUP',
    name: 'Peso Cubano',
    isBase: true,
    symbol: '$',
    denominations: [
      // Billetes
      { value: 1000, type: 'bill', color: '#4CAF50' },
      { value: 500, type: 'bill', color: '#FF9800' },
      { value: 200, type: 'bill', color: '#E91E63' },
      { value: 100, type: 'bill', color: '#9C27B0' },
      { value: 50, type: 'bill', color: '#2196F3' },
      { value: 20, type: 'bill', color: '#8BC34A' },
      { value: 10, type: 'bill', color: '#FFC107' },
      { value: 5, type: 'bill', color: '#FF5722' },
      { value: 3, type: 'bill', color: '#607D8B' },
      { value: 1, type: 'bill', color: '#795548' },
      // Monedas
      { value: 1, type: 'coin', color: '#CD7F32' },
      { value: 3, type: 'coin', color: '#FFD700' },
      { value: 5, type: 'coin', color: '#C0C0C8' },
    ],
  },
];

/**
 * Tasas de cambio por defecto (se pueden actualizar desde una API)
 */
export const DEFAULT_EXCHANGE_RATES = {
  'USD-MXN': 17.5,
  'USD-EUR': 0.85,
  'USD-CUP': 24.0,
  'MXN-EUR': 0.049,
  'MXN-CUP': 1.37,
  'EUR-CUP': 28.0,
};
