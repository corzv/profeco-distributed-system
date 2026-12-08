import type { Datos } from "../../../types";
import { title } from "../../../utils/presentation";

interface Props {
  reportId: number | undefined;
  d: Datos | null;
}

export default function ReportStatusFields({ reportId, d }: Props) {
  return (
    <>
      <p>Reporte REP-{String(reportId).padStart(4, "0")}</p>
      <label>
        Nuevo estado
        <select
          name="estado"
          defaultValue={d?.reportes.find((r) => r.id === reportId)?.estado}
        >
          {["PENDIENTE", "EN_REVISION", "RESUELTO", "DESCARTADO"].map((s) => (
            <option key={s} value={s}>
              {title(s)}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
