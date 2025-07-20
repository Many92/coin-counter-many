import type { Denomination } from '@/types/currency';

/**
 * Genera un ID único para una denominación basado en valor y tipo
 */
export function generateDenominationId(value: number, type: 'bill' | 'coin'): string {
  return `${type}-${value}`;
}

/**
 * Obtiene el ID único de una denominación
 */
export function getDenominationId(denomination: Denomination): string {
  return generateDenominationId(denomination.value, denomination.type);
}

/**
 * Parsea un ID de denominación para obtener valor y tipo
 */
export function parseDenominationId(denominationId: string): {
  value: number;
  type: 'bill' | 'coin';
} {
  const [type, valueStr] = denominationId.split('-');
  return {
    type: type as 'bill' | 'coin',
    value: parseFloat(valueStr as string),
  };
}
