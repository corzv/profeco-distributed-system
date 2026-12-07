import type * as React from "react";
import type { Tienda } from "../../../types";
import ShopSelect from "../ShopSelect";

interface Props {
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  shops: Tienda[];
  storeId: number;
}

export default function RequestFields({ setStoreId, shops, storeId }: Props) {
  return (
    <>
      <ShopSelect
        setStoreId={setStoreId}
        shops={shops}
        defaultValue={storeId}
      />
      <label>
        ¿Qué te gustaría encontrar?
        <textarea
          name="descripcion"
          required
          maxLength={1000}
          placeholder="Describe el producto o servicio que te gustaría que ofrecieran."
        />
      </label>
    </>
  );
}
