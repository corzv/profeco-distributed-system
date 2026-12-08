import type * as React from "react";
import type { Datos,Tienda } from "../../../types";
import { title } from "../../../utils/presentation";
import ShopSelect from "../ShopSelect";

interface Props {
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  shops: Tienda[];
  storeId: number;
  d: Datos | null;
}

export default function FineFields({ setStoreId, shops, storeId, d }: Props) {
  return (
    <>
      <ShopSelect
        setStoreId={setStoreId}
        shops={shops}
        defaultValue={storeId}
      />
      <label>
        Reporte relacionado (opcional)
        <select name="reporte" defaultValue="">
          <option value="">Sin reporte relacionado</option>
          {d?.reportes
            .filter((r) => r.tiendaId === storeId && r.estado !== "RESUELTO")
            .map((r) => (
              <option key={r.id} value={r.id}>
                REP-{String(r.id).padStart(4, "0")}: {title(r.motivo)}
              </option>
            ))}
        </select>
      </label>
      <label>
        Monto de la multa (MXN)
        <input name="monto" type="number" min="0.01" step="0.01" required />
      </label>
      <label>
        Motivo
        <textarea name="motivo" required maxLength={500} />
      </label>
      <div className="info-note">
        Si relacionas un reporte, la API lo marcará como resuelto al registrar
        la multa.
      </div>
    </>
  );
}
