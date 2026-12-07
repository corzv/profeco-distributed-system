import type { ListaItem,Precio,Preferencias,Producto } from './types';
export function money(value: number): string;
export function latestPrices(prices: Precio[]): Precio[];
export function listTotal(items: ListaItem[], prices: Record<number, Precio[]>): number;
export function matchesProduct(product: Producto, term: string, category: string): boolean;
export function eventKey(event: { tipo: string; fecha: string; tiendaId?: number; productoId?: number; mensaje: string; eventoId?: string }): string;
export function validPreferences(value: unknown): value is Preferencias;
