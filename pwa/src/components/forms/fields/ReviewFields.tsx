import type * as React from "react";
import type { Datos,Tienda } from "../../../types";
import ShopSelect from "../ShopSelect";

interface Props {
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  shops: Tienda[];
  storeId: number;
  d: Datos | null;
  user: number;
}

export default function ReviewFields({
  setStoreId,
  shops,
  storeId,
  d,
  user,
}: Props) {
  return (
    <>
      <ShopSelect
        setStoreId={setStoreId}
        shops={shops}
        defaultValue={storeId}
      />
      <label>
        Calificación
        <select name="puntuacion" required defaultValue="5">
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {"★".repeat(n)} ({n} de 5)
            </option>
          ))}
        </select>
      </label>
      <label>
        Tu experiencia
        <textarea
          name="comentario"
          maxLength={1000}
          required
          placeholder="¿Qué te gustó y qué podría mejorar?"
          defaultValue={
            d?.resenas.find(
              (r) => r.tiendaId === storeId && r.consumidorId === user,
            )?.comentario
          }
        />
      </label>
      <small>
        Tu nueva opinión actualiza la calificación anterior para esa tienda.
      </small>
    </>
  );
}
