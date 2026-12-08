import { CircleHelp } from "lucide-react";

interface Props {}

export default function HelpPage({}: Props) {
  return (
    <div className="help-grid">
      {[
        [
          "Compara con información",
          "Busca por nombre, marca o código de barras. La comparación muestra el precio más reciente registrado en cada establecimiento; confirma disponibilidad y precio en la tienda.",
        ],
        [
          "Tu lista viaja contigo",
          "Guarda productos, cantidades y favoritos. Puedes editar tu lista sin conexión y sincronizarla manualmente cuando vuelva la conexión. El presupuesto suma precios regulares mínimos de distintas tiendas.",
        ],
        [
          "Haz que tu voz cuente",
          "Reporta inconsistencias, califica tu experiencia y envía solicitudes de nuevos productos o servicios. Los comercios consultan esas opiniones y Profeco revisa los reportes.",
        ],
        [
          "Avisos también fuera de la aplicación",
          "Tu bandeja privada y la lectura se guardan en el servidor. Pulsa Activar notificaciones en Avisos para recibir notificaciones con la PWA cerrada; requiere permiso del navegador.",
        ],
        [
          "Tu cuenta, tu espacio",
          "El servidor identifica tu cuenta y verifica sus permisos. Los consumidores gestionan sus datos; los administradores solo sus tiendas; los agentes atienden reportes y multas. Cierra sesión si compartes el dispositivo.",
        ],
        [
          "Instala la aplicación",
          "Usa Instalar aplicación o el menú del navegador. En iPhone o iPad: Compartir y Agregar a inicio. Fuera de localhost, la instalación y el modo sin conexión requieren HTTPS.",
        ],
      ].map(([h, p]) => (
        <article className="panel padded" key={h}>
          <span className="icon-disc">
            <CircleHelp size={21} />
          </span>
          <h3>{h}</h3>
          <p>{p}</p>
        </article>
      ))}
    </div>
  );
}
