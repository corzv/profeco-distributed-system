import { request } from './api';
export const pushSupported = () => window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function registration() {
  const r = await navigator.serviceWorker.getRegistration('/');
  if (!r?.active) throw new Error('Espera a que termine la actualización de la PWA y vuelve a intentarlo.');
  return r;
}
export async function restorePush(user: number) {
  if (!pushSupported()) return false;
  const r = await navigator.serviceWorker.getRegistration('/');
  const s = await r?.pushManager.getSubscription();
  if (!s) return false;
  if (localStorage.getItem('profeco-push-owner') !== String(user)) { await s.unsubscribe(); return false; }
  await request('/notificaciones/push/suscripciones', 'POST', s.toJSON());
  return true;
}
export async function enablePush(user: number) {
  if (!pushSupported()) throw new Error('Web Push requiere un navegador compatible y HTTPS o localhost. En iPhone, instala primero la PWA.');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('No se concedió permiso. Puedes cambiarlo en la configuración del navegador.');
  const r = await registration();
  const { publicKey } = await request<{ publicKey: string }>('/notificaciones/push/clave');
  const bytes = Uint8Array.from(atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const existing = await r.pushManager.getSubscription();
  const subscription = existing ?? await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes });
  try { await request('/notificaciones/push/suscripciones', 'POST', subscription.toJSON()); }
  catch (e) { if (!existing) await subscription.unsubscribe(); throw e; }
  localStorage.setItem('profeco-push-owner', String(user));
}
export async function disablePush() {
  if (!pushSupported()) return;
  const r = await navigator.serviceWorker.getRegistration('/');
  const s = await r?.pushManager.getSubscription();
  if (s) {
    await request('/notificaciones/push/baja', 'POST', { endpoint: s.endpoint });
    await s.unsubscribe();
  }
  localStorage.removeItem('profeco-push-owner');
}
