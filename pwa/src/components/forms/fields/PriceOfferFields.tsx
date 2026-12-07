import type { Producto } from "../../../types";
import { today } from "../../../utils/presentation";
import ProductSelect from "../ProductSelect";

interface Props {
  shopName: (id: number) => string;
  storeId: number;
  products: Producto[];
  form: "precio" | "oferta";
}

export default function PriceOfferFields({
  shopName,
  storeId,
  products,
  form,
}: Props) {
  return (
    <>
      <p>
        Establecimiento: <strong>{shopName(storeId)}</strong>
      </p>
      <ProductSelect products={products} />
      <label>
        {form === "precio" ? "Precio regular (MXN)" : "Precio de oferta (MXN)"}
        <input
          name="monto"
          type="number"
          step="0.01"
          min="0.01"
          required
          placeholder="0.00"
        />
      </label>
      {form === "oferta" && (
        <>
          <label>
            Descripción de la oferta
            <textarea name="descripcion" required maxLength={200} />
          </label>
          <div className="form-columns">
            <label>
              Válida desde
              <input
                name="inicio"
                type="date"
                defaultValue={today()}
                required
              />
            </label>
            <label>
              Válida hasta
              <input name="fin" type="date" min={today()} required />
            </label>
          </div>
        </>
      )}
    </>
  );
}
