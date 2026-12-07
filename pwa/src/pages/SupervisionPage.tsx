import {
BookOpen,
ClipboardList,
ShieldCheck,
TrendingDown,
} from "lucide-react";
import type * as React from "react";
import ReportTable from "../components/reports/ReportTable";
import Badge from "../components/ui/Badge";
import Empty from "../components/ui/Empty";
import { money } from "../domain.mjs";
import type { Datos,Tienda } from "../types";
import { date } from "../utils/presentation";

interface Props {
  storeId: number;
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  shops: Tienda[];
  canWrite: boolean;
  openForm: (kind: string, id?: number) => void;
  d: Datos;
  shopName: (id: number) => string;
}

export default function SupervisionPage({
  storeId,
  setStoreId,
  shops,
  canWrite,
  openForm,
  d,
  shopName,
}: Props) {
  return (
    <>
      <div className="section-actions">
        <label className="store-picker">
          Establecimiento
          <select
            value={storeId}
            onChange={(e) => setStoreId(Number(e.target.value))}
          >
            {shops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </label>
        <button
          className="primary"
          disabled={!canWrite}
          onClick={() => openForm("multa")}
        >
          <ShieldCheck size={17} />
          Registrar multa
        </button>
      </div>
      <div className="stat-grid">
        <div>
          <ClipboardList />
          <span>Reportes recibidos</span>
          <strong>
            {d.reportes.filter((r) => r.tiendaId === storeId).length}
          </strong>
        </div>
        <div>
          <BookOpen />
          <span>Pendientes de resolver</span>
          <strong>
            {
              d.reportes.filter(
                (r) =>
                  r.tiendaId === storeId &&
                  ["PENDIENTE", "EN_REVISION"].includes(r.estado),
              ).length
            }
          </strong>
        </div>
        <div>
          <ShieldCheck />
          <span>Multas registradas</span>
          <strong>
            {d.multas.filter((m) => m.tiendaId === storeId).length}
          </strong>
        </div>
        <div>
          <TrendingDown />
          <span>Monto acumulado de multas</span>
          <strong>
            {money(
              d.multas
                .filter((m) => m.tiendaId === storeId)
                .reduce((sum, m) => sum + m.monto, 0),
            )}
          </strong>
        </div>
      </div>
      <section className="panel padded">
        <h2>Seguimiento de reportes</h2>
        <ReportTable
          shopName={shopName}
          canWrite={canWrite}
          openForm={openForm}
          rows={d.reportes.filter((r) => r.tiendaId === storeId)}
          manage
        />
      </section>
      <section className="panel padded">
        <h2>Multas del establecimiento</h2>
        {d.multas.some((m) => m.tiendaId === storeId) ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>Motivo</th>
                  <th>Monto</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {d.multas
                  .filter((m) => m.tiendaId === storeId)
                  .map((m) => (
                    <tr key={m.id}>
                      <td>
                        MUL-{m.id}
                        <small>{date(m.fecha)}</small>
                      </td>
                      <td>{m.motivo}</td>
                      <td>{money(m.monto)}</td>
                      <td>
                        <Badge value={m.estado} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty icon={<ShieldCheck />} title="Sin multas registradas" />
        )}
      </section>
    </>
  );
}
