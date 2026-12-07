import { useState } from "react";
import { latestPrices,matchesProduct } from "../domain.mjs";
import type { Datos,Preferencias,Producto } from "../types";
export function useProductFilters(data: Datos | null, prefs: Preferencias) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("nombre");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const products = data?.productos ?? [];
  const minPrice = (product: Producto) =>
    latestPrices(data?.precios[product.id] ?? [])[0]?.monto;
  const categories = [...new Set(products.map((product) => product.categoria))];
  const filtered = products
    .filter(
      (p) =>
        matchesProduct(p, query, category) &&
        (!onlyFavorites || prefs.favoritosProductos.includes(p.id)),
    )
    .sort((a, b) =>
      sort === "precio"
        ? (minPrice(a) ?? Infinity) - (minPrice(b) ?? Infinity)
        : a.nombre.localeCompare(b.nombre, "es"),
    );
  return {
    query,
    setQuery,
    category,
    setCategory,
    sort,
    setSort,
    onlyFavorites,
    setOnlyFavorites,
    products,
    minPrice,
    categories,
    filtered,
  };
}
