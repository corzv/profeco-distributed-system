import type { Preferencias } from "../../../types";

interface Props {
  user: number;
  prefs: Preferencias;
}

export default function PreferencesSummary({ user, prefs }: Props) {
  return (
    <>
      <p>
        Guardaremos tus favoritos, lista de compras y búsquedas frecuentes en el
        servidor para el perfil <strong>#{user}</strong>.
      </p>
      <div className="info-note">
        Esta acción reemplaza las preferencias del servidor por las de este
        dispositivo. No modifica precios, ofertas ni reportes.
      </div>
      <p>
        {prefs.favoritosProductos.length} productos favoritos,{" "}
        {prefs.favoritosTiendas.length} tiendas y {prefs.lista.length} productos
        en tu lista.
      </p>
    </>
  );
}
