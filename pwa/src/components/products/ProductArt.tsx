import { ShoppingBasket } from "lucide-react";
import { useState } from "react";
import type { Producto } from "../../types";

export default function ProductArt({ product }: { product: Producto }) {
  const [failed, setFailed] = useState(false);
  const name = product.nombre.toLocaleLowerCase("es-MX");
  const kind = name.includes("huevo")
    ? "huevos"
    : name.includes("tortilla")
      ? "tortillas"
      : name.includes("leche")
        ? "leche"
        : null;
  if (!kind || failed)
    return (
      <div
        className="product-art product-photo-fallback"
        role="img"
        aria-label={`Sin fotografía de ${product.nombre}`}
      >
        <ShoppingBasket aria-hidden="true" />
        <span>Sin fotografía</span>
      </div>
    );
  return (
    <img
      className={`product-art product-photo photo-${kind}`}
      src={`/productos/${kind}.jpg`}
      alt={`Fotografía representativa de ${product.nombre}; no corresponde al empaque de la marca`}
      title="Fotografía ilustrativa del alimento; no representa el empaque de la marca."
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
