import type { InstallPrompt } from "../../../types";

interface Props {
  installed: boolean;
  prompt: InstallPrompt | null;
}

export default function InstallationFields({ installed, prompt }: Props) {
  return (
    <>
      <div className="install-preview">
        <img src="/icons/icon.svg" alt="Profeco" />
        <div>
          <h3>Profeco</h3>
          <p>Compra con confianza.</p>
        </div>
      </div>
      <p>
        {installed
          ? "Ya estás usando la aplicación instalada."
          : "Abre Profeco desde tu pantalla de inicio y consulta tu última información incluso sin conexión."}
      </p>
      {!prompt && !installed && (
        <div className="info-note">
          En Chrome o Edge usa el menú del navegador y selecciona Instalar
          aplicación. En iPhone o iPad usa Compartir → Agregar a inicio. La
          instalación requiere HTTPS o localhost.
        </div>
      )}
    </>
  );
}
