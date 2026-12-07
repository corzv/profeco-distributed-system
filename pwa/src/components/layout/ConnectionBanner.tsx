import { WifiOff } from "lucide-react";
import { date } from "../../utils/presentation";

interface Props {
  online: boolean;
  loading: boolean;
  updatedAt: string;
}

export default function ConnectionBanner({
  online,
  loading,
  updatedAt,
}: Props) {
  return (
    <div className="connection-banner" role="status">
      <WifiOff size={17} />
      <span>
        {!online
          ? "Estás sin conexión."
          : loading
            ? "Conectando con los servicios…"
            : "Mostrando la última consulta disponible."}{" "}
        {updatedAt && `Guardada el ${date(updatedAt)}.`} Las operaciones de
        envío requieren conexión.
      </span>
    </div>
  );
}
