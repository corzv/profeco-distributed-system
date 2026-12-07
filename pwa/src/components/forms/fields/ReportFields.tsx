import type * as React from "react";
import type { Producto,Tienda } from "../../../types";
import { title } from "../../../utils/presentation";
import ProductSelect from "../ProductSelect";
import ShopSelect from "../ShopSelect";

interface Props {
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  shops: Tienda[];
  storeId: number;
  products: Producto[];
}

export default function ReportFields({
  setStoreId,
  shops,
  storeId,
  products,
}: Props) {
  return (
    <>
      <p>Cuéntanos qué ocurrió. Recibirás un folio al guardar el reporte.</p>
      <ShopSelect
        setStoreId={setStoreId}
        shops={shops}
        defaultValue={storeId}
      />
      <ProductSelect products={products} optional />
      <label>
        Motivo
        <select name="motivo" required>
          {[
            "PRECIO_INCORRECTO",
            "PRECIO_NO_RESPETADO",
            "OFERTA_FALSA",
            "OTRO",
          ].map((m) => (
            <option key={m} value={m}>
              {title(m)}
            </option>
          ))}
        </select>
      </label>
      <label>
        ¿Qué sucedió?
        <textarea
          name="descripcion"
          maxLength={500}
          required
          placeholder="Describe el precio publicado, el precio cobrado y lo que ocurrió."
        />
      </label>
    </>
  );
}
