/**
 * Tipos para el sistema de monedas del contador
 */

export interface Currency {
  /** Código de la moneda (USD, EUR, MXN, etc.) */
  code: string;
  /** Nombre completo de la moneda */
  name: string;
  /** Símbolo de la moneda ($, €, etc.) */
  symbol: string;
  /** Denominaciones disponibles de esta moneda */
  denominations: Denomination[];
  /** Si es la moneda base para conversiones */
  isBase?: boolean;
}

export interface Denomination {
  /** Valor de la denominación */
  value: number;
  /** Tipo: bill (billete) o coin (moneda) */
  type: 'bill' | 'coin';
  /** URL de la imagen (opcional) */
  imageUrl?: string;
  /** Color representativo */
  color?: string;
}

export interface CoinCount {
  /** ID único de la denominación (valor + tipo) */
  denominationId: string;
  /** Valor de la denominación */
  denominationValue: number;
  /** Tipo de denominación */
  denominationType: 'bill' | 'coin';
  /** Cantidad de esta denominación */
  count: number;
}

export interface CurrencyTotal {
  /** Código de la moneda */
  currencyCode: string;
  /** Conteos por denominación */
  counts: CoinCount[];
  /** Total en esta moneda */
  total: number;
}

export interface ExchangeRate {
  /** Moneda de origen */
  from: string;
  /** Moneda de destino */
  to: string;
  /** Tasa de cambio */
  rate: number;
  /** Última actualización */
  lastUpdated: Date;
}

export interface CounterSession {
  /** ID único de la sesión */
  id: string;
  /** Nombre de la sesión */
  name: string;
  /** Totales por moneda */
  totals: CurrencyTotal[];
  /** Fecha de creación */
  createdAt: Date;
  /** Última actualización */
  updatedAt: Date;
}
