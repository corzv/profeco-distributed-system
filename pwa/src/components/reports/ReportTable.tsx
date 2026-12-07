import { ClipboardList } from "lucide-react";
import type { Reporte } from "../../types";
import { date,title } from "../../utils/presentation";
import Badge from "../ui/Badge";
import Empty from "../ui/Empty";

interface Dependencies {
  shopName: (id: number) => string;
  canWrite: boolean;
  openForm: (kind: string, id?: number) => void;
}
type Props = { rows: Reporte[]; manage?: boolean } & Dependencies;

export default function ReportTable({
  rows,
  manage = false,
  shopName,
  canWrite,
  openForm,
}: Props) {
  return rows.length ? (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Folio / fecha</th>
            <th>Establecimiento</th>
            <th>Inconsistencia</th>
            <th>Estado</th>
            {manage && <th>Seguimiento</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>
                <strong>REP-{String(r.id).padStart(4, "0")}</strong>
                <small>{date(r.fecha)}</small>
              </td>
              <td>{shopName(r.tiendaId)}</td>
              <td>
                <strong>{title(r.motivo)}</strong>
                <small>{r.descripcion || "Sin descripción adicional"}</small>
              </td>
              <td>
                <Badge value={r.estado} />
              </td>
              {manage && (
                <td>
                  <button
                    className="text-button"
                    disabled={!canWrite}
                    onClick={() => openForm("estado", r.id)}
                  >
                    Revisar
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty icon={<ClipboardList />} title="Sin reportes por aquí">
      Los reportes registrados aparecerán en esta sección.
    </Empty>
  );
}
