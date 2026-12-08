import type { Preferencias,Producto } from "../../types";

interface Props {
  prefs: Preferencias;
  products: Producto[];
  compare: (p: Producto) => void;
}

export default function FrequentProducts({ prefs, products, compare }: Props) {
  return (
    <section className="panel padded frequent">
      <h2>Tus productos más consultados</h2>
      <p className="muted">
        Las comparaciones que haces nos ayudan a mantener lo importante a la
        mano.
      </p>
      <div className="category-tabs">
        {Object.entries(prefs.busquedas)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([name, count]) => (
            <button
              key={name}
              onClick={() => {
                const p = products.find((p) => p.nombre === name);
                if (p) compare(p);
              }}
            >
              {name} ({count} consultas)
            </button>
          ))}
      </div>
    </section>
  );
}
