// Ejecutar exclusivamente contra un despliegue local de prueba: crea registros.
import assert from 'node:assert/strict';
const origin = new URL(process.argv[2] ?? 'http://localhost:18000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname), 'Usa un entorno local de prueba.');
const run = Date.now();
const password = process.env.TEST_PASSWORD;
assert.ok(password, 'Define TEST_PASSWORD con la clave de las cuentas de la base aislada.');
let cookie = '';
async function iniciar(correo) {
  const r = await fetch(new URL('/api/auth/login', origin), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Profeco-Request': '1' }, body: JSON.stringify({ correo, contrasena: password }) });
  assert.equal(r.status, 200, 'No fue posible iniciar sesión con la cuenta de prueba ' + correo);
  return { cuenta: await r.json(), cookie: r.headers.get('set-cookie').split(';')[0] };
}
const registro = await fetch(new URL('/api/auth/registro', origin), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Profeco-Request': '1' }, body: JSON.stringify({ nombre: 'Consumidor integración', correo: 'integracion-' + run + '@prueba.local', contrasena: password }) });
assert.equal(registro.status, 201);
const cuenta = await registro.json(); const user = cuenta.id;
assert.equal(cuenta.rol, 'CONSUMIDOR');
cookie = registro.headers.get('set-cookie').split(';')[0];
const admin = await iniciar('comercio@profeco.local');
const agente = await iniciar('agente@profeco.local');
async function api(path, method = 'GET', body, expected = 200, session = cookie) {
  const response = await fetch(new URL(`/api${path}`, origin), { method, headers: { 'Content-Type': 'application/json', 'X-Profeco-Request': '1', ...(session ? { Cookie: session } : {}) }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  const data = response.status === 204 ? null : await response.json();
  assert.equal(response.status, expected, JSON.stringify(data));
  return data;
}
const shops = await api('/tiendas');
const products = await api('/productos');
assert.ok(shops.length && products.length, 'La base de pruebas debe contener tiendas y productos.');
const store = admin.cuenta.tiendaIds[0];
assert.ok(store);
await api('/tiendas', 'GET', undefined, 401, '');
await api('/preferencias/' + (user + 999), 'GET', undefined, 403);
const product = products[0].id;
const preferences = { favoritosProductos: [product], favoritosTiendas: [store], lista: [{ productoId: product, cantidad: 2, comprado: false }], busquedas: { [products[0].nombre]: 2 } };
await api(`/preferencias/${user}`, 'PUT', preferences);
assert.deepEqual(await api(`/preferencias/${user}`), preferences);
await api(`/preferencias/${user}`, 'PUT', { ...preferences, lista: [{ productoId: product, cantidad: -1, comprado: false }] }, 400);
const review = { consumidorId: user, tiendaId: store, puntuacion: 4, comentario: `Verificación PWA ${user}` };
await api('/resenas', 'POST', review, 201);
await api('/resenas', 'POST', { ...review, puntuacion: 5 }, 200);
const wish = await api('/solicitudes', 'POST', { consumidorId: user, tiendaId: store, descripcion: `Solicitud de prueba ${user}` }, 201);
await api(`/solicitudes/${wish.id}/estado`, 'PATCH', { estado: 'RECIBIDA' }, 200, admin.cookie);
assert.equal((await api(`/solicitudes?tiendaId=${store}`)).find(s => s.id === wish.id).estado, 'RECIBIDA');
await api('/precios', 'POST', { tiendaId: store, productoId: product, monto: 49.87 }, 201, admin.cookie);
assert.ok((await api(`/productos/${product}/precios`)).some(p => p.tienda.id === store && p.monto === 49.87));

async function inbox(session, method = 'GET', path = '', body, extraHeaders = {}) {
  const response = await fetch(new URL('/notificaciones' + path, origin), {
    method, headers: { Cookie: session, Accept: 'application/json', 'X-Profeco-Request': '1', ...extraHeaders,
      ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(10000),
  });
  return { response, data: response.status === 204 ? null : await response.json() };
}
const other = await iniciar('consumidor@profeco.local');
const beforeOther = (await inbox(other.cookie)).data;
const controller = new AbortController();
const deadline = setTimeout(() => controller.abort(), 25000);
const events = [];
let streamFailure;
const stream = (async () => {
  try {
    const response = await fetch(new URL('/notificaciones/stream', origin), { signal: controller.signal, headers: { Cookie: cookie, Accept: 'text/event-stream' } });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/event-stream/);
    const reader = response.body.getReader(); const decoder = new TextDecoder(); let pending = '';
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      pending += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
      let index;
      while ((index = pending.indexOf('\n\n')) >= 0) {
        const frame = pending.slice(0, index); pending = pending.slice(index + 2);
        const payload = frame.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trimStart()).join('\n');
        if (payload) events.push(JSON.parse(payload));
      }
    }
  } catch (e) { if (!controller.signal.aborted) streamFailure = e; }
})();
try {
  // Dar tiempo a establecer la suscripción SSE antes de publicar los eventos.
  await new Promise(resolve => setTimeout(resolve, 800));
  const now = new Date(); const end = new Date(now); end.setDate(end.getDate() + 5);
  await api('/ofertas', 'POST', { tiendaId: store, productoId: product, descripcion: `Oferta de prueba ${user}`, precioOferta: 43.21, fechaInicio: now.toISOString().slice(0, 10), fechaFin: end.toISOString().slice(0, 10) }, 201, admin.cookie);
  const report = await api('/reportes', 'POST', { consumidorId: user, tiendaId: store, productoId: product, motivo: 'PRECIO_INCORRECTO', descripcion: `Reporte de prueba ${user}` }, 201);
  await api(`/reportes/${report.id}/estado`, 'PATCH', { estado: 'EN_REVISION' }, 200, agente.cookie);
  await api('/multas', 'POST', { tiendaId: store, reporteId: report.id, monto: 123.45, motivo: `Multa académica de prueba ${user}` }, 201, agente.cookie);
  assert.equal((await api(`/reportes?tiendaId=${store}`)).find(r => r.id === report.id).estado, 'RESUELTO');
  for (let i = 0; i < 100 && !['OFERTA_PUBLICADA', 'REPORTE_CREADO', 'REPORTE_ACTUALIZADO'].every(t => events.some(e => e.tipo === t)); i++) {
    if (streamFailure) throw streamFailure;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  for (const type of ['OFERTA_PUBLICADA', 'REPORTE_CREADO', 'REPORTE_ACTUALIZADO']) assert.ok(events.some(e => e.tipo === type), `No llegó ${type} por RabbitMQ → SSE → Gateway`);
  const own = (await inbox(cookie)).data;
  assert.ok(own.some(n => n.tipo === 'REPORTE_CREADO'));
  assert.ok(!own.some(n => n.tipo === 'MULTA_APLICADA'), 'El consumidor no debe recibir multas privadas');
  const otherInbox = (await inbox(other.cookie)).data;
  assert.equal(otherInbox.filter(n => n.tipo !== 'OFERTA_PUBLICADA').length, beforeOther.filter(n => n.tipo !== 'OFERTA_PUBLICADA').length);
  const adminInbox = (await inbox(admin.cookie)).data;
  assert.ok(adminInbox.some(n => n.tipo === 'MULTA_APLICADA'));
  const target = own.find(n => n.tipo === 'REPORTE_CREADO');
  assert.equal((await inbox(other.cookie, 'PATCH', '/' + target.id + '/leida')).response.status, 404);
  assert.equal((await inbox(cookie, 'PATCH', '/' + target.id + '/leida')).response.status, 204);
  assert.ok((await inbox(cookie)).data.find(n => n.id === target.id).leido);
  const spoofed = await inbox(cookie, 'GET', '', undefined, { 'X-Profeco-User': String(other.cuenta.id) });
  assert.ok(spoofed.data.some(n => n.id === target.id), 'El Gateway debe ignorar identidades enviadas por el navegador');
  const withoutSession = await fetch(new URL('/notificaciones', origin), { headers: { 'X-Profeco-User': String(user) } });
  assert.equal(withoutSession.status, 401);
  if (process.env.TEST_RESTART_NOTIFICATIONS === '1') {
    const publicBefore = (await inbox(cookie, 'GET', '/push/clave')).data.publicKey;
    const { execFileSync } = await import('node:child_process');
    execFileSync('docker', ['compose', '-p', 'profeco-auth-verificacion', '--env-file', '.tools/auth-test.env', '-f', 'docker-compose.yml', '-f', '.tools/compose-auth.yml', 'restart', 'notificaciones'], { cwd: new URL('../../', import.meta.url), stdio: 'pipe' });
    let restored;
    for (let i = 0; i < 60; i++) {
      try { const result = await inbox(cookie); if (result.response.ok) { restored = result.data; break; } } catch {}
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    assert.ok(restored?.find(n => n.id === target.id)?.leido, 'Historial y lectura deben sobrevivir al reinicio');
    assert.equal((await inbox(cookie, 'GET', '/push/clave')).data.publicKey, publicBefore, 'Las claves VAPID deben sobrevivir al reinicio');
  }
  await api('/auth/logout', 'POST', undefined, 204);
  await api('/auth/me', 'GET', undefined, 401);
  console.log('OK: flujos por rol, RabbitMQ/SSE, bandeja privada, lectura persistente, protección ante identidades suplantadas y reinicio de Notificaciones.');
  console.log(`Consumidor de prueba: ${user}. Los registros permanecen en la base local de prueba.`);
} finally { clearTimeout(deadline); controller.abort(); await stream; }
