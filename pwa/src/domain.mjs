export function money(value) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
}
export function latestPrices(prices) {
  const byStore = new Map();
  for (const price of prices) {
    const existing = byStore.get(price.tienda.id);
    if (!existing || price.fechaRegistro > existing.fechaRegistro ||
      (price.fechaRegistro === existing.fechaRegistro && price.id > existing.id)) byStore.set(price.tienda.id, price);
  }
  return [...byStore.values()].sort((a, b) => a.monto - b.monto);
}
export function listTotal(items, prices) {
  return items.reduce((total, item) => {
    const minimum = latestPrices(prices[item.productoId] ?? [])[0];
    return total + (minimum ? minimum.monto * item.cantidad : 0);
  }, 0);
}
export function matchesProduct(product, term, category) {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return (!category || product.categoria === category) && normalize(`${product.nombre} ${product.marca} ${product.codigoBarras ?? ''}`).includes(normalize(term.trim()));
}
export function eventKey(event) {
  return event.eventoId ?? JSON.stringify([event.tipo, event.fecha, event.tiendaId, event.productoId, event.mensaje]);
}
export function validPreferences(value) {
  const positiveId = id => Number.isSafeInteger(id) && id > 0;
  if (!value || typeof value !== 'object') return false;
  return ['favoritosProductos', 'favoritosTiendas'].every(k => Array.isArray(value[k]) && value[k].every(positiveId))
    && Array.isArray(value.lista) && value.lista.every(i => i && positiveId(i.productoId) && positiveId(i.cantidad) && i.cantidad <= 999 && typeof i.comprado === 'boolean')
    && value.busquedas && typeof value.busquedas === 'object' && !Array.isArray(value.busquedas)
    && Object.values(value.busquedas).every(n => Number.isSafeInteger(n) && n >= 0);
}
