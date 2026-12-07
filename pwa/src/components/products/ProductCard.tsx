import { ArrowDownUp,ChevronRight,Heart,Plus } from "lucide-react";
import { latestPrices,money } from "../../domain.mjs";
import type { Datos,Perfil,Preferencias,Producto } from "../../types";
import ProductArt from "./ProductArt";

interface Dependencies {
  d: Datos | null;
  prefs: Preferencias;
  profile: Perfil;
  favorite: (
    id: number,
    field: "favoritosProductos" | "favoritosTiendas",
  ) => void;
  addToList: (id: number) => void;
  compare: (p: Producto) => void;
}
type Props = { product: Producto } & Dependencies;

export default function ProductCard({
  product: p,
  d,
  prefs,
  profile,
  favorite,
  addToList,
  compare,
}: Props) {
  const prices = latestPrices(d?.precios[p.id] ?? []);
  const favoriteProduct = prefs.favoritosProductos.includes(p.id);
  return (
    <article className="product-card">
      <div className="product-image">
        <span className="category-label">{p.categoria}</span>
        <button
          disabled={profile !== "consumidor"}
          className={`favorite ${favoriteProduct ? "active" : ""}`}
          aria-label={`${favoriteProduct ? "Quitar" : "Guardar"} ${p.nombre} de favoritos`}
          aria-pressed={favoriteProduct}
          onClick={() => favorite(p.id, "favoritosProductos")}
        >
          <Heart size={18} fill={favoriteProduct ? "currentColor" : "none"} />
        </button>
        <ProductArt product={p} />
      </div>
      <div className="product-info">
        <p className="eyebrow">
          {p.marca} · {p.presentacion}
        </p>
        <h3>{p.nombre}</h3>
        <div className="price-line">
          <div>
            <small>Desde</small>
            <strong>
              {prices.length ? money(prices[0].monto) : "Sin precio"}
            </strong>
          </div>
          <button
            disabled={profile !== "consumidor"}
            className="icon-button add-button"
            aria-label={`Agregar ${p.nombre} a mi lista`}
            onClick={() => addToList(p.id)}
          >
            <Plus size={19} />
          </button>
        </div>
        <button className="compare-button" onClick={() => compare(p)}>
          <ArrowDownUp size={15} /> Comparar{" "}
          {prices.length
            ? `${prices.length} ${prices.length === 1 ? "tienda" : "tiendas"}`
            : "precios"}
          <ChevronRight size={16} />
        </button>
      </div>
    </article>
  );
}
