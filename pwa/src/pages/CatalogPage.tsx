import { Search,SlidersHorizontal } from "lucide-react";
import ProductCard from "../components/products/ProductCard";
import Empty from "../components/ui/Empty";
import type { useProductFilters } from "../hooks/useProductFilters";
import type { Datos,Perfil,Preferencias,Producto } from "../types";

interface Props {
  filters: ReturnType<typeof useProductFilters>;
  view: string;
  prefs: Preferencias;
  d: Datos | null;
  profile: Perfil;
  favorite(id: number, field: "favoritosProductos" | "favoritosTiendas"): void;
  addToList(id: number): void;
  compare(product: Producto): void;
}
export default function CatalogPage({
  filters,
  view,
  prefs,
  d,
  profile,
  favorite,
  addToList,
  compare,
}: Props) {
  const {
    filtered,
    category,
    setCategory,
    categories,
    sort,
    setSort,
    query,
    setQuery,
    onlyFavorites,
    setOnlyFavorites,
  } = filters;
  return (
    <section id="catalogo" className="catalog-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {view === "favoritos" ? "A TU GUSTO" : "DECIDE CON INFORMACIÓN"}
          </span>
          <h2>
            {view === "favoritos"
              ? "Tus productos favoritos"
              : "Lo que necesitas, al mejor precio"}
          </h2>
        </div>
        <span className="result-count">
          {
            (view === "favoritos"
              ? filtered.filter((p) => prefs.favoritosProductos.includes(p.id))
              : filtered
            ).length
          }{" "}
          productos
        </span>
      </div>
      <div className="catalog-controls">
        <div className="category-tabs">
          <button
            className={!category ? "active" : ""}
            onClick={() => setCategory("")}
          >
            Todos
          </button>
          {categories.map((c) => (
            <button
              key={c}
              className={category === c ? "active" : ""}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="sort-label">
          <SlidersHorizontal size={15} />
          <select
            aria-label="Ordenar productos"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="nombre">Nombre</option>
            <option value="precio">Menor precio</option>
          </select>
        </label>
      </div>
      {view === "favoritos" && (
        <label className="inline-search">
          <Search size={17} />
          <input
            placeholder="Buscar en favoritos"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      )}
      <div className="product-grid">
        {(view === "favoritos"
          ? filtered.filter((p) => prefs.favoritosProductos.includes(p.id))
          : filtered
        ).map((p) => (
          <ProductCard
            d={d}
            prefs={prefs}
            profile={profile}
            favorite={favorite}
            addToList={addToList}
            compare={compare}
            key={p.id}
            product={p}
          />
        ))}
      </div>
      {!(
        view === "favoritos"
          ? filtered.filter((p) => prefs.favoritosProductos.includes(p.id))
          : filtered
      ).length && (
        <Empty icon={<Search />} title="No encontramos productos">
          Prueba otra búsqueda o guarda un producto con el corazón.
        </Empty>
      )}
      {view === "inicio" && (
        <label className="favorite-filter">
          <input
            type="checkbox"
            checked={onlyFavorites}
            onChange={(e) => setOnlyFavorites(e.target.checked)}
          />{" "}
          Mostrar solo mis favoritos
        </label>
      )}
    </section>
  );
}
