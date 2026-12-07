import { RefreshCw } from "lucide-react";

interface Props {
  applyUpdate: () => void;
}

export default function UpdateBanner({ applyUpdate }: Props) {
  return (
    <div className="connection-banner" role="status">
      <RefreshCw size={17} />
      <span>Hay una nueva versión de Profeco disponible.</span>
      <button
        className="text-button"
        onClick={() => {
          applyUpdate();
        }}
      >
        Actualizar aplicación
      </button>
    </div>
  );
}
