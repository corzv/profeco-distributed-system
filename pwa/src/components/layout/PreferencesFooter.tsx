import { RefreshCw,ShieldCheck } from "lucide-react";
import type { Perfil } from "../../types";

interface Props {
  openForm: (kind: string, id?: number) => void;
  dirty: boolean;
  canWrite: boolean;
  profile: Perfil;
}

export default function PreferencesFooter({
  openForm,
  dirty,
  canWrite,
  profile,
}: Props) {
  return (
    <footer className="page-footer">
      <span>
        <ShieldCheck size={16} />
        Información para decidir. Confianza para comprar.
      </span>
      <button
        onClick={() => openForm("sincronizar")}
        disabled={!dirty || !canWrite || profile !== "consumidor"}
      >
        {dirty
          ? "Preferencias pendientes de sincronizar"
          : "Preferencias guardadas"}
        <RefreshCw size={13} />
      </button>
    </footer>
  );
}
