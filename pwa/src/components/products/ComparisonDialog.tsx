import { Plus,Store } from "lucide-react";
import type * as React from "react";
import { latestPrices,money } from "../../domain.mjs";
import type { Datos,Perfil,Producto } from "../../types";
import { date } from "../../utils/presentation";
import Empty from "../ui/Empty";
import Modal from "../ui/Modal";
import ProductArt from "./ProductArt";

interface Props {
  setSelected: React.Dispatch<React.SetStateAction<Producto | null>>;
  selected: Producto;
  d: Datos | null;
  profile: Perfil;
  addToList: (id: number) => void;
}

export default function ComparisonDialog({
  setSelected,
  selected,
  d,
  profile,
  addToList,
}: Props) {
  return (
    <Modal title="Compara y elige mejor" close={() => setSelected(null)}>
      <div className="comparison-product">
        <ProductArt product={selected} />
        <div>
          <span className="eyebrow">
            {selected.marca} · {selected.presentacion}
          </span>
          <h3>{selected.nombre}</h3>
          <p>Último precio registrado por establecimiento.</p>
        </div>
      </div>
      <div className="price-comparison">
        {latestPrices(d?.precios[selected.id] ?? []).map((p, i) => (
          <div key={p.tienda.id}>
            <span className="store-icon">
              <Store size={19} />
            </span>
            <div>
              <strong>{p.tienda.nombre}</strong>
              <small>{date(p.fechaRegistro)}</small>
              {i === 0 && (
                <span className="best-price">Mejor precio registrado</span>
              )}
            </div>
            <strong>{money(p.monto)}</strong>
          </div>
        ))}
        {!d?.precios[selected.id]?.length && (
          <Empty title="Este producto aún no tiene precios" />
        )}
      </div>
      <p className="info-note">
        Los precios pueden cambiar. Las ofertas vigentes se consultan por
        separado.
      </p>
      <button
        disabled={profile !== "consumidor"}
        className="primary full"
        onClick={() => {
          addToList(selected.id);
          setSelected(null);
        }}
      >
        <Plus size={17} />
        Agregar a mi lista
      </button>
    </Modal>
  );
}
