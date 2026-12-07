import { Heart,MapPin,MessageSquare,Star,Store } from "lucide-react";
import type * as React from "react";
import type { Datos,Perfil,Preferencias,Tienda } from "../types";
import { title } from "../utils/presentation";

interface Props {
  view: "tiendas" | "favoritos";
  shops: Tienda[];
  prefs: Preferencias;
  d: Datos;
  profile: Perfil;
  favorite: (
    id: number,
    field: "favoritosProductos" | "favoritosTiendas",
  ) => void;
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  go: (next: string) => void;
}

export default function StoresPage({
  view,
  shops,
  prefs,
  d,
  profile,
  favorite,
  setStoreId,
  go,
}: Props) {
  return (
    <section className="stores-section">
      <div className="section-heading">
        <h2>
          {view === "favoritos"
            ? "Tus tiendas favoritas"
            : "Establecimientos de la comunidad"}
        </h2>
        <span className="result-count">
          {
            shops.filter(
              (s) =>
                view !== "favoritos" || prefs.favoritosTiendas.includes(s.id),
            ).length
          }{" "}
          tiendas
        </span>
      </div>
      <div className="stores-grid">
        {shops
          .filter(
            (s) =>
              view !== "favoritos" || prefs.favoritosTiendas.includes(s.id),
          )
          .map((s) => {
            const reviews = d.resenas.filter((r) => r.tiendaId === s.id);
            const avg = reviews.length
              ? reviews.reduce((sum, r) => sum + r.puntuacion, 0) /
                reviews.length
              : null;
            return (
              <article className="store-card" key={s.id}>
                <div className="store-top">
                  <span className="store-icon">
                    <Store />
                  </span>
                  <button
                    className={`icon-button ${prefs.favoritosTiendas.includes(s.id) ? "liked" : ""}`}
                    disabled={profile !== "consumidor"}
                    aria-label={`Favorito ${s.nombre}`}
                    aria-pressed={prefs.favoritosTiendas.includes(s.id)}
                    onClick={() => favorite(s.id, "favoritosTiendas")}
                  >
                    <Heart
                      size={19}
                      fill={
                        prefs.favoritosTiendas.includes(s.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>
                </div>
                <span className="eyebrow">{title(s.tipoEstablecimiento)}</span>
                <h3>{s.nombre}</h3>
                <p>
                  <MapPin size={14} />
                  {s.direccion}
                </p>
                <div className="store-rating">
                  <Star size={16} fill="#d6ae58" stroke="#d6ae58" />
                  <strong>{avg ? avg.toFixed(1) : "Sin calificaciones"}</strong>
                  <span>({reviews.length} opiniones)</span>
                </div>
                <button
                  className="secondary"
                  onClick={() => {
                    setStoreId(s.id);
                    go("comunidad");
                  }}
                >
                  Ver comunidad <MessageSquare size={15} />
                </button>
              </article>
            );
          })}
      </div>
    </section>
  );
}
