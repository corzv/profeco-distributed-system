import type { Producto } from "../../types";

interface Dependencies {
  products: Producto[];
}
type Props = { optional?: boolean } & Dependencies;

export default function ProductSelect({ optional = false, products }: Props) {
  return (
    <label>
      Producto {optional ? "(opcional)" : ""}
      <select name="producto" required={!optional} defaultValue="">
        <option value="">
          {optional ? "No aplica" : "Selecciona un producto"}
        </option>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nombre} ({p.presentacion})
          </option>
        ))}
      </select>
    </label>
  );
}
