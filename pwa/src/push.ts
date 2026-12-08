import { request } from './api';
export const pushSupported = () => window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
/** Motivo legible por el que este dispositivo no puede activar notificaciones, o null si puede. */
export function pushBlockedReason(): string | null {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const instalada = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
  if (!window.isSecureContext) return 'Las notificaciones requieren abrir Profeco desde una dirección HTTPS (o localhost).';
  if (ios && !instalada) return 'En iPhone, agrega Profeco a la pantalla de inicio (Compartir > Agregar a inicio) y ábrelo desde ahí para activar las notificaciones.';
  if (!pushSupported()) return 'Este navegador no admite notificaciones push.';
  if (Notification.permission === 'denied') return 'Bloqueaste las notificaciones para este sitio. Permítelas en la configuración del navegador y vuelve aquí.';
  return null;
}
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
  if (!pushSupported()) throw new Error(pushBlockedReason() ?? 'Este navegador no admite notificaciones push.');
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
