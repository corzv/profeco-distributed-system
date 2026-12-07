import { Bell,LogOut,MapPin,Menu,ShieldCheck } from "lucide-react";
import type * as React from "react";
import type { Cuenta,Perfil } from "../../types";
import { err } from "../../utils/presentation";

interface Props {
  setMobileMenu: React.Dispatch<React.SetStateAction<boolean>>;
  unread: number;
  go: (next: string) => void;
  profile: Perfil;
  openForm: (kind: string, id?: number) => void;
  cuenta: Cuenta;
  onLogout: () => Promise<void>;
  setToast: React.Dispatch<React.SetStateAction<string>>;
}

export default function Topbar({
  setMobileMenu,
  unread,
  go,
  profile,
  openForm,
  cuenta,
  onLogout,
  setToast,
}: Props) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="icon-button mobile-only"
          aria-label="Abrir menú"
          onClick={() => setMobileMenu(true)}
        >
          <Menu />
        </button>
        <span className="location">
          <MapPin size={17} />
          <span>Ciudad Obregón, Sonora</span>
        </span>
      </div>
      <div className="topbar-right">
        <button
          className="notice-button"
          aria-label={`Notificaciones, ${unread} sin leer`}
          onClick={() => go("avisos")}
        >
          <Bell size={20} />
          {unread > 0 && <span>{Math.min(unread, 99)}</span>}
        </button>
        <span className="top-divider" />
        <span className="account-role">
          {profile === "consumidor"
            ? "Consumidor"
            : profile === "comercio"
              ? "Administrador de tienda"
              : "Agente Profeco"}
        </span>
        <button
          className="avatar"
          aria-label="Mi cuenta"
          onClick={() => openForm("perfil")}
        >
          {profile === "profeco" ? (
            <ShieldCheck size={18} />
          ) : (
            cuenta.nombre
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()
          )}
        </button>
        <button
          className="icon-button"
          aria-label="Cerrar sesión"
          onClick={() => void onLogout().catch((e) => setToast(err(e)))}
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
