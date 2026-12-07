import { Plus } from "lucide-react";
import { useState } from "react";
import ReportTable from "../components/reports/ReportTable";
import type { Datos } from "../types";
import { title } from "../utils/presentation";

interface Props {
  d: Datos;
  user: number;
  openForm: (kind: string, id?: number) => void;
  canWrite: boolean;
  shopName: (id: number) => string;
}

export default function ReportsPage({
  d,
  user,
  openForm,
  canWrite,
  shopName,
}: Props) {
  const [reportStatus, setReportStatus] = useState("");
  return (
    <>
      <div className="section-actions">
        <div className="inline-controls">
          <span className="badge sand">
            {d.reportes.filter((r) => r.consumidorId === user).length} reportes
            de tu perfil
          </span>
          <select
            aria-label="Filtrar estado de reporte"
            value={reportStatus}
            onChange={(e) => setReportStatus(e.target.value)}
          >
            <option value="">Todos los estados</option>
            {["PENDIENTE", "EN_REVISION", "RESUELTO", "DESCARTADO"].map((s) => (
              <option key={s} value={s}>
                {title(s)}
              </option>
            ))}
          </select>
        </div>
        <button
          className="primary"
          onClick={() => openForm("reporte")}
          disabled={!canWrite}
        >
          <Plus size={17} />
          Crear reporte
        </button>
      </div>
      <section className="panel">
        <ReportTable
          shopName={shopName}
          canWrite={canWrite}
          openForm={openForm}
          rows={d.reportes.filter(
            (r) =>
              r.consumidorId === user &&
              (!reportStatus || r.estado === reportStatus),
          )}
        />
      </section>
    </>
  );
}
