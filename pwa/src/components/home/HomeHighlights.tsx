import { Bell,ChevronRight,ShieldCheck } from "lucide-react";
import type { Perfil } from "../../types";

interface Props {
  openForm: (kind: string, id?: number) => void;
  canWrite: boolean;
  profile: Perfil;
  sse: string;
  go: (next: string) => void;
}

export default function HomeHighlights({
  openForm,
  canWrite,
  profile,
  sse,
  go,
}: Props) {
  return (
    <div className="bottom-grid">
      <section className="rights-card">
        <ShieldCheck size={30} />
        <div>
          <span className="eyebrow">TU VOZ IMPORTA</span>
          <h3>¿El precio no coincide?</h3>
          <p>Reporta inconsistencias y ayúdanos a cuidar a más consumidores.</p>
          <button
            className="text-button"
            onClick={() => openForm("reporte")}
            disabled={!canWrite || profile !== "consumidor"}
          >
            Reportar una inconsistencia <ChevronRight size={16} />
          </button>
        </div>
      </section>
      <section className="live-card">
        <div className="live-heading">
          <span className="icon-disc">
            <Bell size={21} />
          </span>
          <span className="live-label">
            <span className={sse === "En vivo" ? "live-dot" : "muted-dot"} />
            {sse}
          </span>
        </div>
        <h3>No te pierdas una buena oferta</h3>
        <p>Consulta los avisos de tus establecimientos en tiempo real.</p>
        <button className="text-button" onClick={() => go("avisos")}>
          Ver notificaciones <ChevronRight size={16} />
        </button>
      </section>
    </div>
  );
}
