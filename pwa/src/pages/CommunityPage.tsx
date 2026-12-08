import { ShoppingBag,Star } from "lucide-react";
import type * as React from "react";
import Badge from "../components/ui/Badge";
import Empty from "../components/ui/Empty";
import type { Datos,Perfil,Tienda } from "../types";
import { date } from "../utils/presentation";

interface Props {
  storeId: number;
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  shops: Tienda[];
  openForm: (kind: string, id?: number) => void;
  canWrite: boolean;
  profile: Perfil;
  shopName: (id: number) => string;
  d: Datos;
}

export default function CommunityPage({
  storeId,
  setStoreId,
  shops,
  openForm,
  canWrite,
  profile,
  shopName,
  d,
}: Props) {
  return (
    <>
      <div className="section-actions">
        <label className="store-picker">
          Establecimiento
          <select
            value={storeId}
            onChange={(e) => setStoreId(Number(e.target.value))}
          >
            {shops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </label>
        <div className="button-group">
          <button
            className="secondary"
            onClick={() => openForm("solicitud")}
            disabled={!canWrite || profile !== "consumidor"}
          >
            <ShoppingBag size={16} />
            Solicitar un producto
          </button>
          <button
            className="primary"
            onClick={() => openForm("resena")}
            disabled={!canWrite || profile !== "consumidor"}
          >
            <Star size={16} />
            Escribir opinión
          </button>
        </div>
      </div>
      <div className="community-grid">
        <section className="panel padded">
          <h2>Lo que dice la comunidad</h2>
          <p className="muted">{shopName(storeId)}</p>
          {d.resenas
            .filter((r) => r.tiendaId === storeId)
            .map((r) => (
              <article className="review" key={r.id}>
                <div>
                  <span className="mini-avatar" aria-hidden="true">C</span>
                  <strong>Consumidor #{r.consumidorId}</strong>
                  <small>{date(r.fecha)}</small>
                </div>
                <div
                  className="stars"
                  aria-label={`${r.puntuacion} de 5 estrellas`}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={15}
                      fill={n <= r.puntuacion ? "currentColor" : "none"}
                    />
                  ))}
                </div>
                <p>{r.comentario}</p>
              </article>
            ))}
          {!d.resenas.some((r) => r.tiendaId === storeId) && (
            <Empty icon={<Star />} title="Sé la primera opinión">
              Cuenta cómo fue tu experiencia en esta tienda.
            </Empty>
          )}
        </section>
        <section className="panel padded">
          <h2>Lo que nos gustaría encontrar</h2>
          <p className="muted">
            Solicitudes de productos y servicios para esta tienda.
          </p>
          {d.solicitudes
            .filter((s) => s.tiendaId === storeId)
            .map((s) => (
              <article className="wish" key={s.id}>
                <Badge value={s.estado} />
                <p>{s.descripcion}</p>
                <small>
                  Consumidor #{s.consumidorId}, {date(s.fecha)}
                </small>
              </article>
            ))}
          {!d.solicitudes.some((s) => s.tiendaId === storeId) && (
            <Empty
              icon={<ShoppingBag />}
              title="Una idea puede empezar contigo"
            >
              Pide un producto o servicio que te gustaría encontrar.
            </Empty>
          )}
        </section>
      </div>
    </>
  );
}
