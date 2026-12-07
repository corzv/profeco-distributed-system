import type * as React from "react";
import type { Tienda } from "../../types";

interface Dependencies {
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  shops: Tienda[];
}
type Props = { optional?: boolean; defaultValue?: number } & Dependencies;

export default function ShopSelect({
  optional = false,
  defaultValue,
  setStoreId,
  shops,
}: Props) {
  return (
    <label>
      Establecimiento
      <select
        name="tienda"
        required={!optional}
        defaultValue={defaultValue ?? ""}
        onChange={(e) => setStoreId(Number(e.target.value))}
      >
        <option value="">Selecciona una tienda</option>
        {shops.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nombre}
          </option>
        ))}
      </select>
    </label>
  );
}
