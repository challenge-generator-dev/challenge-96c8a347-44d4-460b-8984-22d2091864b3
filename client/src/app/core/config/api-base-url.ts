/**
 * Punto único de configuración HTTP del navegador.
 * La URL es pública y no contiene credenciales, configuración de Kafka ni secretos.
 */
export const API_BASE_URL = 'http://localhost:3000/api' as const;
export const ORDERS_API_PATH = '/orders';
export const ORDER_UPDATES_STREAM_PATH = '/orders/stream';

export function buildApiUrl(path: string): string {
  const baseUrl = API_BASE_URL.replace(/\/+$/, '');
  const normalizedPath = path.trim();

  if (normalizedPath.length === 0 || normalizedPath === '/') {
    return baseUrl;
  }

  return baseUrl + (normalizedPath.startsWith('/') ? normalizedPath : '/' + normalizedPath);
}

export function buildOrderApiUrl(orderId: string): string {
  const normalizedOrderId = orderId.trim();

  if (normalizedOrderId.length === 0) {
    throw new Error('orderId must not be empty when building an order URL.');
  }

  return ORDERS_API_URL + '/' + encodeURIComponent(normalizedOrderId);
}

export const ORDERS_API_URL = buildApiUrl(ORDERS_API_PATH);
export const ORDER_UPDATES_STREAM_URL = buildApiUrl(ORDER_UPDATES_STREAM_PATH);