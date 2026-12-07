import { RefreshCw, ShoppingBag } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { request } from "./api";
import App from "./App";
import AuthPage from "./pages/AuthPage";
import { disablePush } from "./push";
import type { Cuenta } from "./types";

export default function Auth() {
  const [cuenta, setCuenta] = useState<Cuenta | null>(null);
  const [verificando, setVerificando] = useState(true);
  const [registro, setRegistro] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const aviso = (e: unknown) =>
    e instanceof Error ? e.message : "No fue posible completar la operación";
  function limpiar(id?: number) {
    try {
      for (const key of [
        "profeco-catalogo",
        "profeco-catalogo-fecha",
        "profeco-perfil",
        "profeco-usuario",
      ])
        localStorage.removeItem(key);
      if (id)
        for (const key of [
          "profeco-preferencias-v2-",
          "profeco-avisos-v2-",
          "profeco-avisos-v3-",
          "profeco-pendiente-v2-",
          "profeco-catalogo-v2-",
          "profeco-catalogo-fecha-v2-",
        ])
          localStorage.removeItem(key + id);
    } catch {
      /* El servidor sigue siendo la autoridad de la sesión. */
    }
  }
  useEffect(() => {
    let active = true;
    const revisar = () =>
      request<Cuenta>("/auth/me")
        .then((u) => {
          if (active) setCuenta(u);
        })
        .catch(() => {
          if (active) setCuenta(null);
        })
        .finally(() => {
          if (active) setVerificando(false);
        });
    void revisar();
    const expired = () => {
      setCuenta(null);
      setError("Tu sesión terminó. Inicia sesión nuevamente.");
    };
    const storage = (e: StorageEvent) => {
      if (e.key === "profeco-auth-cambio") void revisar();
    };
    window.addEventListener("auth-expired", expired);
    window.addEventListener("storage", storage);
    return () => {
      active = false;
      window.removeEventListener("auth-expired", expired);
      window.removeEventListener("storage", storage);
    };
  }, []);
  function anunciar() {
    try {
      localStorage.setItem("profeco-auth-cambio", String(Date.now()));
    } catch {}
  }
  async function ingresar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const data = new FormData(e.currentTarget);
    try {
      if (registro && data.get("contrasena") !== data.get("confirmacion"))
        throw new Error("Las contraseñas no coinciden");
      const u = await request<Cuenta>(
        registro ? "/auth/registro" : "/auth/login",
        "POST",
        {
          nombre: data.get("nombre"),
          correo: data.get("correo"),
          contrasena: data.get("contrasena"),
          ubicacion: data.get("ubicacion"),
        },
      );
      limpiar();
      setCuenta(u);
      anunciar();
      location.hash =
        u.rol === "ADMIN_TIENDA"
          ? "comercio"
          : u.rol === "AGENTE_PROFECO"
            ? "supervision"
            : "inicio";
    } catch (e) {
      setError(aviso(e));
    } finally {
      setBusy(false);
    }
  }
  async function salir() {
    await disablePush();
    await request("/auth/logout", "POST");
    limpiar(cuenta?.id);
    setCuenta(null);
    setError("");
    anunciar();
    location.hash = "inicio";
  }
  if (verificando)
    return (
      <div className="auth-loading">
        <ShoppingBag size={36} />
        <RefreshCw className="spin" size={20} />
        <p>Verificando tu sesión…</p>
      </div>
    );
  if (cuenta)
    return (
      <App
        key={cuenta.id}
        cuenta={cuenta}
        onLogout={salir}
        onAccount={setCuenta}
      />
    );
  return (
    <AuthPage
      registro={registro}
      ingresar={ingresar}
      error={error}
      busy={busy}
      setRegistro={setRegistro}
      setError={setError}
    />
  );
}
