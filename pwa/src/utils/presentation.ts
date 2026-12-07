const labels: Record<string, string> = {
  PRECIO_INCORRECTO: "Precio publicado incorrecto",
  PRECIO_NO_RESPETADO: "No respetaron el precio",
  OFERTA_FALSA: "Oferta no respetada",
  OTRO: "Otra inconsistencia",
  PENDIENTE: "Pendiente",
  EN_REVISION: "En revisión",
  RESUELTO: "Resuelto",
  DESCARTADO: "Descartado",
  IMPUESTA: "Impuesta",
  IMPUGNADA: "Impugnada",
  PAGADA: "Pagada",
  CANCELADA: "Cancelada",
  RECIBIDA: "Recibida",
  ATENDIDA: "Atendida",
  OFERTA_PUBLICADA: "Nueva oferta",
  REPORTE_CREADO: "Nuevo reporte",
  REPORTE_ACTUALIZADO: "Seguimiento de reporte",
  MULTA_APLICADA: "Multa aplicada",
  SUPERMERCADO: "Supermercado",
  MERCADO_POPULAR: "Mercado popular",
  MERCADO_SOBRE_RUEDAS: "Mercado sobre ruedas",
};
export const title = (s: string) => labels[s] ?? s;
export const date = (s: string) => {
  const d = new Date(s.length === 10 ? `${s}T12:00:00` : s);
  return Number.isNaN(d.getTime())
    ? s
    : d.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const err = (e: unknown) =>
  e instanceof Error ? e.message : "Ocurrió un error. Inténtalo nuevamente.";
