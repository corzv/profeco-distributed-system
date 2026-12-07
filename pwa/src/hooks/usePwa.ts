import { useCallback,useEffect,useState } from "react";
import type { InstallPrompt } from "../types";
export function usePwa(notify: (message: string) => void) {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(
    window.matchMedia("(display-mode: standalone)").matches,
  );
  const [update, setUpdate] = useState<ServiceWorkerRegistration | null>(null);
  useEffect(() => {
    const install = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    const done = () => {
      setInstalled(true);
      setPrompt(null);
    };
    const ready = (e: Event) =>
      setUpdate((e as CustomEvent<ServiceWorkerRegistration>).detail);
    const error = () =>
      notify(
        "No se pudo activar el modo sin conexión. Puedes seguir usando la aplicación.",
      );
    window.addEventListener("beforeinstallprompt", install);
    window.addEventListener("appinstalled", done);
    window.addEventListener("pwa-update", ready);
    window.addEventListener("pwa-error", error);
    return () => {
      window.removeEventListener("beforeinstallprompt", install);
      window.removeEventListener("appinstalled", done);
      window.removeEventListener("pwa-update", ready);
      window.removeEventListener("pwa-error", error);
    };
  }, [notify]);
  const install = useCallback(async () => {
    if (!prompt) return;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") setPrompt(null);
  }, [prompt]);
  function applyUpdate() {
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      () => location.reload(),
      { once: true },
    );
    update?.waiting?.postMessage("SKIP_WAITING");
  }
  return { prompt, installed, update, install, applyUpdate };
}
