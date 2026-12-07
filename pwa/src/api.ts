import { validPreferences } from './domain.mjs';
import type { Aviso,Cuenta,Datos,Preferencias } from './types';

export const emptyPreferences = (): Preferencias => ({ favoritosProductos: [], favoritosTiendas: [], lista: [], busquedas: {} });
export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; } catch { return fallback; }
}
export function saveLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
export function readPreferences(id: number) {
  const value = readLocal<unknown>(`profeco-preferencias-v2-${id}`, null);
  return validPreferences(value) ? value : emptyPreferences();
}
export function readNotifications(id: number): Aviso[] {
  const value = readLocal<unknown>(`profeco-avisos-v3-${id}`, []);
  return Array.isArray(value) ? value.filter((v): v is Aviso => v && typeof v.id === 'string' && typeof v.tipo === 'string' && typeof v.mensaje === 'string' && typeof v.fecha === 'string' && typeof v.leido === 'boolean').slice(0, 100) : [];
}
export async function request<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(path.startsWith('/notificaciones') ? path.replace(/^\/notificaciones(?=\?|$)/, '/notificaciones/') : `/api${path}`, { method, credentials: 'same-origin', headers: { 'X-Profeco-Request': '1', Accept: 'application/json', ...(data === undefined ? {} : { 'Content-Type': 'application/json' }) }, body: data === undefined ? undefined : JSON.stringify(data), signal: controller.signal });
    const text = await response.text();
    let body;
    try { body = text ? JSON.parse(text) : undefined; } catch { throw new Error('El Gateway no devolvió una respuesta válida de la API.'); }
    if (response.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('auth-expired'));
    if (!response.ok) throw new Error(body?.mensaje ?? `No se pudo completar la operación (${response.status}).`);
    return body as T;
  } catch (error) {
    if (error instanceof TypeError || error instanceof DOMException) throw new Error('No fue posible conectar con la API. Revisa tu conexión y que el Gateway esté disponible.');
    throw error;
  } finally { clearTimeout(timer); }
}
export async function loadData(cuenta: Cuenta): Promise<Datos> {
  const [productos, tiendas, ofertas, reportes, multas, resenas, solicitudes] = await Promise.all([
    request<Datos['productos']>('/productos'), request<Datos['tiendas']>('/tiendas'), request<Datos['ofertas']>('/ofertas'),
    request<Datos['reportes']>('/reportes'), cuenta.rol === 'CONSUMIDOR' ? Promise.resolve([]) : request<Datos['multas']>('/multas'), request<Datos['resenas']>('/resenas'), cuenta.rol === 'AGENTE_PROFECO' ? Promise.resolve([]) : request<Datos['solicitudes']>('/solicitudes'),
  ]);
  const entries = await Promise.all(productos.map(async p => [p.id, await request<Datos['precios'][number]>(`/productos/${p.id}/precios`)] as const));
  return { productos, tiendas, ofertas, reportes, multas, resenas, solicitudes, precios: Object.fromEntries(entries) };
}
