import { test } from 'node:test';
import assert from 'node:assert/strict';
import { latestPrices, listTotal, matchesProduct, validPreferences, eventKey } from '../src/domain.mjs';

test('la comparación conserva el precio más reciente por tienda, no un precio histórico barato', () => {
  const prices = [
    { id: 1, tienda: { id: 1 }, monto: 10, fechaRegistro: '2026-01-01' },
    { id: 2, tienda: { id: 1 }, monto: 30, fechaRegistro: '2026-01-02' },
    { id: 3, tienda: { id: 2 }, monto: 20, fechaRegistro: '2026-01-02' },
    { id: 4, tienda: { id: 2 }, monto: 21, fechaRegistro: '2026-01-02' },
  ];
  assert.deepEqual(latestPrices(prices).map(p => p.monto), [21, 30]);
  assert.equal(listTotal([{ productoId: 1, cantidad: 3 }, { productoId: 99, cantidad: 1 }], { 1: prices }), 63);
});
test('búsqueda insensible a acentos, por nombre, marca o código de barras', () => {
  const p = { nombre: 'Tortilla de maíz', marca: 'Local', categoria: 'Tortillería', codigoBarras: '1234567' };
  assert.ok(matchesProduct(p, 'MAIZ', ''));
  assert.ok(matchesProduct(p, 'local', 'Tortillería'));
  assert.ok(matchesProduct(p, '1234567', ''));
  assert.equal(matchesProduct(p, 'maíz', 'Lácteos'), false);
});
test('las preferencias locales dañadas no se aceptan como datos válidos', () => {
  const p = { favoritosProductos: [1], favoritosTiendas: [2], lista: [{ productoId: 1, cantidad: 2, comprado: false }], busquedas: { Leche: 3 } };
  assert.ok(validPreferences(p));
  assert.equal(validPreferences({ ...p, lista: [{ productoId: 1, cantidad: -1, comprado: false }] }), false);
  assert.equal(validPreferences({ ...p, favoritosProductos: ['1'] }), false);
  assert.equal(validPreferences({ ...p, busquedas: [] }), false);
  assert.equal(validPreferences(null), false);
});
test('los eventos repetidos conservan la misma clave y los distintos no se mezclan', () => {
  const event = { tipo: 'OFERTA_PUBLICADA', fecha: '2026-12-06T10:00:00', tiendaId: 1, mensaje: 'Oferta' };
  assert.equal(eventKey(event), eventKey({ ...event }));
  assert.notEqual(eventKey(event), eventKey({ ...event, tiendaId: 2 }));
});
