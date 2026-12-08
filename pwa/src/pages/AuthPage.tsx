import { Leaf, LockKeyhole, ShieldCheck, ShoppingBag } from "lucide-react";
import type * as React from "react";
import type { FormEvent } from "react";

interface Props {
  registro: boolean;
  ingresar: (e: FormEvent<HTMLFormElement>) => Promise<void>;
  error: string;
  busy: boolean;
  setRegistro: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string>>;
}

export default function AuthPage({
  registro,
  ingresar,
  error,
  busy,
  setRegistro,
  setError,
}: Props) {
  return (
    <div className="auth-layout">
      <section className="auth-story">
        <a className="auth-brand" href="#inicio">
          <ShoppingBag size={33} />
          <strong>profeco</strong>
        </a>
        <div className="auth-story-copy">
          <span className="eyebrow">De tu lado, siempre</span>
          <h1>
            Una buena compra
            <br />
            empieza contigo.
          </h1>
          <p>
            Compara precios, descubre ofertas y haz que tu voz cuente. Tu
            comunidad de consumo, en un solo lugar.
          </p>
          <div className="auth-benefits">
            <span>
              <ShieldCheck size={19} />
              Información para decidir
            </span>
            <span>
              <Leaf size={19} />
              Más valor en cada compra
            </span>
          </div>
        </div>
        <small>Proyecto académico de Sistemas Distribuidos</small>
      </section>
      <section className="auth-content">
        <div className="auth-form-card">
          <span className="icon-disc">
            <LockKeyhole size={21} />
          </span>
          <h2>{registro ? "Crea tu cuenta" : "Qué gusto tenerte aquí"}</h2>
          <p>
            {registro
              ? "Regístrate como consumidor y empieza a comprar con confianza."
              : "Inicia sesión para entrar a tu espacio Profeco."}
          </p>
          <form className="form" onSubmit={ingresar}>
            {registro && (
              <label>
                Nombre completo
                <input
                  name="nombre"
                  autoComplete="name"
                  required
                  maxLength={100}
                />
              </label>
            )}
            <label>
              Correo electrónico
              <input
                name="correo"
                type="email"
                autoComplete="username"
                required
                maxLength={254}
                placeholder="tu@correo.com"
              />
            </label>
            <label>
              Contraseña
              <input
                name="contrasena"
                type="password"
                autoComplete={registro ? "new-password" : "current-password"}
                required
                minLength={registro ? 12 : undefined}
                maxLength={72}
              />
            </label>
            {registro && (
              <>
                <label>
                  Confirma tu contraseña
                  <input
                    name="confirmacion"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={12}
                    maxLength={72}
                  />
                </label>
                <label>
                  Ubicación (opcional)
                  <input
                    name="ubicacion"
                    maxLength={200}
                    autoComplete="address-level2"
                    placeholder="Ciudad Obregón, Sonora"
                  />
                </label>
                <small>
                  Usa al menos 12 caracteres. Las cuentas de comercios y agentes
                  se asignan desde el servidor.
                </small>
              </>
            )}
            {error && (
              <div className="error-banner" role="alert">
                {error}
              </div>
            )}
            <button className="primary full" disabled={busy}>
              {busy
                ? "Verificando…"
                : registro
                  ? "Crear cuenta"
                  : "Iniciar sesión"}
            </button>
          </form>
          <p className="auth-switch">
            {registro ? "¿Ya tienes una cuenta?" : "¿Es tu primera visita?"}{" "}
            <button
              onClick={() => {
                setRegistro(!registro);
                setError("");
              }}
            >
              {registro ? "Inicia sesión" : "Crea tu cuenta"}
            </button>
          </p>
          <div className="auth-security">
            <ShieldCheck size={15} />
            <span>
              Tu sesión se protege con una cookie HttpOnly. Tu contraseña no se
              guarda en el navegador.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
