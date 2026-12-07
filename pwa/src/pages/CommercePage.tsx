import {
ClipboardList,
Plus,
ShoppingBag,
Star,
Store,
Tag,
} from "lucide-react";
import type * as React from "react";
import ReportTable from "../components/reports/ReportTable";
import Badge from "../components/ui/Badge";
import Empty from "../components/ui/Empty";
import type { Cuenta,Datos,Tienda } from "../types";
import { date,title } from "../utils/presentation";

interface Props {
  storeId: number;
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  shops: Tienda[];
  cuenta: Cuenta;
  canWrite: boolean;
  openForm: (kind: string, id?: number) => void;
  currentShop: Tienda | undefined;
  d: Datos;
  shopName: (id: number) => string;
  busy: boolean;
  statusRequest: (id: number, estado: string) => Promise<void>;
}

export default function CommercePage({
  storeId,
  setStoreId,
  shops,
  cuenta,
  canWrite,
  openForm,
  currentShop,
  d,
  shopName,
  busy,
  statusRequest,
}: Props) {
  return (
    <>
      <div className="section-actions">
        <label className="store-picker">
          Mi establecimiento
          <select
            value={storeId}
            onChange={(e) => setStoreId(Number(e.target.value))}
          >
            {shops
              .filter((s) => cuenta.tiendaIds.includes(s.id))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
          </select>
        </label>
        <div className="button-group">
          <button
            className="secondary"
            disabled={!canWrite}
            onClick={() => openForm("precio")}
          >
            <Plus size={16} />
            Registrar precio
          </button>
          <button
            className="primary"
            disabled={!canWrite}
            onClick={() => openForm("oferta")}
          >
            <Tag size={16} />
            Publicar oferta
          </button>
        </div>
      </div>
      <div className="stat-grid">
        <div>
          <Store />
          <span>Establecimiento</span>
          <strong>{currentShop?.nombre ?? "Selecciona una tienda"}</strong>
        </div>
        <div>
          <Star />
          <span>Opiniones recibidas</span>
          <strong>
            {d.resenas.filter((r) => r.tiendaId === storeId).length}
          </strong>
        </div>
        <div>
          <ClipboardList />
          <span>Inconsistencias reportadas</span>
          <strong>
            {d.reportes.filter((r) => r.tiendaId === storeId).length}
          </strong>
        </div>
        <div>
          <ShoppingBag />
          <span>Solicitudes pendientes</span>
          <strong>
            {
              d.solicitudes.filter(
                (r) => r.tiendaId === storeId && r.estado !== "ATENDIDA",
              ).length
            }
          </strong>
        </div>
      </div>
      <section className="panel padded">
        <h2>Reportes de inconsistencias</h2>
        <ReportTable
          shopName={shopName}
          canWrite={canWrite}
          openForm={openForm}
          rows={d.reportes.filter((r) => r.tiendaId === storeId)}
        />
      </section>
      <div className="community-grid">
        <section className="panel padded">
          <h2>Solicitudes de tus clientes</h2>
          {d.solicitudes
            .filter((s) => s.tiendaId === storeId)
            .map((s) => (
              <article className="wish" key={s.id}>
                <p>{s.descripcion}</p>
                <div className="section-actions">
                  <Badge value={s.estado} />
                  <select
                    aria-label={`Estado solicitud ${s.id}`}
                    value={s.estado}
                    disabled={!canWrite || busy}
                    onChange={(e) => void statusRequest(s.id, e.target.value)}
                  >
                    {["PENDIENTE", "RECIBIDA", "ATENDIDA"].map((t) => (
                      <option key={t} value={t}>
                        {title(t)}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
          {!d.solicitudes.some((s) => s.tiendaId === storeId) && (
            <Empty title="Sin solicitudes pendientes" />
          )}
        </section>
        <section className="panel padded">
          <h2>Comentarios y calificaciones</h2>
          {d.resenas
            .filter((r) => r.tiendaId === storeId)
            .map((r) => (
              <article className="wish" key={r.id}>
                <span className="stars">
                  {"★".repeat(r.puntuacion)}
                  {"☆".repeat(5 - r.puntuacion)}
                </span>
                <p>{r.comentario}</p>
                <small>
                  {date(r.fecha)} · Consumidor #{r.consumidorId}
                </small>
              </article>
            ))}
          {!d.resenas.some((r) => r.tiendaId === storeId) && (
            <Empty title="Aún no hay opiniones" />
          )}
        </section>
      </div>
    </>
  );
}
