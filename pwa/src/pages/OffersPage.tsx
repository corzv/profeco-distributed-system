import { Plus,Tag } from "lucide-react";
import ProductArt from "../components/products/ProductArt";
import Empty from "../components/ui/Empty";
import { money } from "../domain.mjs";
import type { Datos,Perfil } from "../types";
import { date } from "../utils/presentation";

interface Props {
  d: Datos;
  profile: Perfil;
  canWrite: boolean;
  openForm: (kind: string, id?: number) => void;
  addToList: (id: number) => void;
}

export default function OffersPage({
  d,
  profile,
  canWrite,
  openForm,
  addToList,
}: Props) {
  return (
    <>
      <div className="section-actions">
        <span className="badge green">{d.ofertas.length} ofertas vigentes</span>
        {profile === "comercio" && (
          <button
            className="primary"
            disabled={!canWrite}
            onClick={() => openForm("oferta")}
          >
            <Plus size={17} />
            Publicar oferta
          </button>
        )}
      </div>
      <div className="offers-grid">
        {d.ofertas.map((o) => (
          <article className="offer-card" key={o.id}>
            <div className="offer-art">
              <ProductArt product={o.producto} />
              <span className="offer-tag">
                <Tag size={14} />
                PRECIO ESPECIAL
              </span>
            </div>
            <div className="offer-info">
              <span className="eyebrow">{o.tienda.nombre}</span>
              <h3>{o.descripcion}</h3>
              <p>
                {o.producto.nombre} · {o.producto.presentacion}
              </p>
              <strong className="offer-price">{money(o.precioOferta)}</strong>
              <p className="muted">
                Del {date(o.fechaInicio)} al {date(o.fechaFin)}
              </p>
              <button
                className="secondary"
                disabled={profile !== "consumidor"}
                onClick={() => addToList(o.producto.id)}
              >
                <Plus size={17} />
                Agregar a mi lista
              </button>
            </div>
          </article>
        ))}
      </div>
      {!d.ofertas.length && (
        <Empty icon={<Tag />} title="Pronto habrá más ofertas">
          Los comercios pueden publicar nuevas ofertas. Aquí solo se muestran
          las vigentes.
        </Empty>
      )}
    </>
  );
}
