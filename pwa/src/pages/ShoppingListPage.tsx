import { Minus,Plus,RefreshCw,ShoppingBasket,Trash2 } from "lucide-react";
import ProductArt from "../components/products/ProductArt";
import Empty from "../components/ui/Empty";
import { listTotal,money } from "../domain.mjs";
import type { Datos,Preferencias,Producto } from "../types";

interface Props {
  prefs: Preferencias;
  go: (next: string) => void;
  products: Producto[];
  minPrice: (p: Producto) => number;
  changePrefs: (next: Preferencias) => void;
  d: Datos;
  openForm: (kind: string, id?: number) => void;
  canWrite: boolean;
  dirty: boolean;
}

export default function ShoppingListPage({
  prefs,
  go,
  products,
  minPrice,
  changePrefs,
  d,
  openForm,
  canWrite,
  dirty,
}: Props) {
  return (
    <>
      <div className="section-actions">
        <p className="muted">
          {prefs.lista.filter((i) => i.comprado).length} de {prefs.lista.length}{" "}
          productos listos
        </p>
        <button className="secondary" onClick={() => go("inicio")}>
          <Plus size={17} />
          Agregar productos
        </button>
      </div>
      <div className="shopping-layout">
        <section className="panel">
          {prefs.lista.length ? (
            prefs.lista.map((item) => {
              const p = products.find((p) => p.id === item.productoId);
              const price = p ? minPrice(p) : undefined;
              return (
                <div
                  className={`list-item ${item.comprado ? "done" : ""}`}
                  key={item.productoId}
                >
                  <input
                    type="checkbox"
                    aria-label={`Comprado ${p?.nombre ?? item.productoId}`}
                    checked={item.comprado}
                    onChange={() =>
                      changePrefs({
                        ...prefs,
                        lista: prefs.lista.map((i) =>
                          i.productoId === item.productoId
                            ? { ...i, comprado: !i.comprado }
                            : i,
                        ),
                      })
                    }
                  />
                  <div className="list-art">
                    {p && <ProductArt product={p} />}
                  </div>
                  <div className="list-description">
                    <strong>
                      {p?.nombre ?? `Producto #${item.productoId}`}
                    </strong>
                    <small>
                      {p?.presentacion} ·{" "}
                      {price === undefined
                        ? "Sin precio disponible"
                        : `${money(price)} por unidad`}
                    </small>
                  </div>
                  <div className="quantity">
                    <button
                      aria-label={`Reducir cantidad ${p?.nombre}`}
                      disabled={item.cantidad <= 1}
                      onClick={() =>
                        changePrefs({
                          ...prefs,
                          lista: prefs.lista.map((i) =>
                            i.productoId === item.productoId
                              ? { ...i, cantidad: i.cantidad - 1 }
                              : i,
                          ),
                        })
                      }
                    >
                      <Minus size={13} />
                    </button>
                    <span>{item.cantidad}</span>
                    <button
                      aria-label={`Aumentar cantidad ${p?.nombre}`}
                      disabled={item.cantidad >= 999}
                      onClick={() =>
                        changePrefs({
                          ...prefs,
                          lista: prefs.lista.map((i) =>
                            i.productoId === item.productoId
                              ? { ...i, cantidad: i.cantidad + 1 }
                              : i,
                          ),
                        })
                      }
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <strong>
                    {price === undefined ? "—" : money(price * item.cantidad)}
                  </strong>
                  <button
                    className="icon-button"
                    aria-label={`Eliminar ${p?.nombre} de la lista`}
                    onClick={() =>
                      changePrefs({
                        ...prefs,
                        lista: prefs.lista.filter(
                          (i) => i.productoId !== item.productoId,
                        ),
                      })
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              );
            })
          ) : (
            <Empty
              icon={<ShoppingBasket />}
              title="Tu lista está lista para empezar"
            >
              Agrega productos desde Explorar. Tu lista también funciona sin
              conexión.
            </Empty>
          )}
        </section>
        <aside className="summary-card">
          <span className="eyebrow">COMPRA CON UN PLAN</span>
          <h3>Tu presupuesto estimado</h3>
          <strong className="total">
            {money(listTotal(prefs.lista, d.precios))}
          </strong>
          <p>
            Suma de los precios regulares más bajos por producto, en distintas
            tiendas. No incluye ofertas, traslados ni productos sin precio.
          </p>
          <button
            className="primary"
            onClick={() => openForm("sincronizar")}
            disabled={!canWrite || !dirty}
          >
            <RefreshCw size={16} />
            {dirty ? "Sincronizar mi lista" : "Lista sincronizada"}
          </button>
          <small>
            {dirty
              ? "Cambios guardados en este dispositivo."
              : "Tus preferencias están guardadas en el servidor."}
          </small>
        </aside>
      </div>
    </>
  );
}
