import type { LucideIcon } from "lucide-react";
import { CircleHelp, ShoppingBag } from "lucide-react";
import type { Preferencias } from "../../types";

interface Props {
  mobileMenu: boolean;
  go: (next: string) => void;
  nav: { id: string; label: string; icon: LucideIcon }[];
  view: string;
  prefs: Preferencias;
}

export default function Sidebar({
  mobileMenu,
  go,
  nav,
  view,
  prefs,
}: Props) {
  return (
    <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
      <a className="brand" href="#inicio" onClick={() => go("inicio")}>
        <span className="brand-mark">
          <ShoppingBag size={25} />
        </span>
        <span>
          profeco<span className="brand-sub">DE TU LADO, SIEMPRE.</span>
        </span>
      </a>
      <div className="workspace-label">TU ESPACIO DE CONSUMO</div>
      <nav aria-label="Navegación principal">
        {nav.map((n) => (
          <button
            key={n.id}
            className={`nav-item ${view === n.id ? "selected" : ""}`}
            onClick={() => go(n.id)}
          >
            <n.icon size={19} />
            {n.label}
            {n.id === "lista" && prefs.lista.length > 0 && (
              <span className="nav-count">{prefs.lista.length}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button
          className={`nav-item ${view === "ayuda" ? "selected" : ""}`}
          onClick={() => go("ayuda")}
        >
          <CircleHelp size={19} />
          Ayuda y orientación
        </button>
        <div className="academic">
          Proyecto académico · Sistemas Distribuidos
        </div>
      </div>
    </aside>
  );
}
