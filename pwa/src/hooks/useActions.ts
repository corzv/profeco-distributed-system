import type { FormEvent } from "react";
import { useState } from "react";
import { request } from "../api";
import type { Cuenta } from "../types";
import { err } from "../utils/presentation";
interface Options {
  cuenta: Cuenta;
  storeId: number;
  canWrite: boolean;
  synchronize(): Promise<void>;
  install(): Promise<void>;
  refresh(): Promise<void>;
  onAccount(cuenta: Cuenta): void;
  setToast(message: string): void;
}
export function useActions({
  cuenta,
  storeId,
  canWrite,
  synchronize,
  install,
  refresh,
  onAccount,
  setToast,
}: Options) {
  const user = cuenta.id;
  const [form, setForm] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reportId, setReportId] = useState<number | undefined>();
  function openForm(kind: string, id?: number) {
    setForm(kind);
    setReportId(id);
    setFormError("");
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fields = new FormData(e.currentTarget);
    const str = (k: string) => String(fields.get(k) ?? "").trim();
    const secret = (k: string) => String(fields.get(k) ?? "");
    const num = (k: string) => (str(k) ? Number(str(k)) : undefined);
    setBusy(true);
    setFormError("");
    try {
      if (form === "sincronizar") {
        if (!canWrite) throw new Error("Necesitas conexión para sincronizar.");
        await synchronize();
      } else if (form === "perfil") {
        const updated = await request<Cuenta>("/auth/perfil", "PUT", {
          nombre: str("nombre"),
          correo: str("correo"),
          ubicacion: str("ubicacion"),
        });
        onAccount(updated);
      } else if (form === "clave") {
        if (secret("nueva") !== secret("confirmacion"))
          throw new Error("Las contraseñas no coinciden");
        await request("/auth/contrasena", "PUT", {
          actual: secret("actual"),
          nueva: secret("nueva"),
        });
      } else if (form === "instalar") {
        await install();
      } else {
        if (!canWrite)
          throw new Error(
            "Necesitas una conexión activa con la API para enviar esta operación.",
          );
        if (form === "reporte")
          await request("/reportes", "POST", {
            consumidorId: user,
            tiendaId: num("tienda"),
            productoId: num("producto"),
            motivo: str("motivo"),
            descripcion: str("descripcion"),
          });
        if (form === "resena")
          await request("/resenas", "POST", {
            consumidorId: user,
            tiendaId: num("tienda"),
            puntuacion: num("puntuacion"),
            comentario: str("comentario"),
          });
        if (form === "solicitud")
          await request("/solicitudes", "POST", {
            consumidorId: user,
            tiendaId: num("tienda"),
            descripcion: str("descripcion"),
          });
        if (form === "precio")
          await request("/precios", "POST", {
            tiendaId: storeId,
            productoId: num("producto"),
            monto: num("monto"),
          });
        if (form === "oferta")
          await request("/ofertas", "POST", {
            tiendaId: storeId,
            productoId: num("producto"),
            descripcion: str("descripcion"),
            precioOferta: num("monto"),
            fechaInicio: str("inicio"),
            fechaFin: str("fin"),
          });
        if (form === "multa")
          await request("/multas", "POST", {
            tiendaId: num("tienda"),
            agenteId: user,
            reporteId: num("reporte"),
            monto: num("monto"),
            motivo: str("motivo"),
          });
        if (form === "estado")
          await request(`/reportes/${reportId}/estado`, "PATCH", {
            estado: str("estado"),
            agenteId: user,
          });
        await refresh();
      }
      setForm("");
      if (form !== "instalar")
        setToast(
          form === "perfil"
            ? "Perfil actualizado"
            : "Cambios guardados correctamente",
        );
    } catch (e) {
      setFormError(err(e));
    } finally {
      setBusy(false);
    }
  }
  async function statusRequest(id: number, estado: string) {
    if (!canWrite || busy) return;
    setBusy(true);
    try {
      await request(`/solicitudes/${id}/estado`, "PATCH", { estado });
      await refresh();
      setToast("Estado de la solicitud actualizado");
    } catch (e) {
      setToast(err(e));
    } finally {
      setBusy(false);
    }
  }

  return {
    form,
    setForm,
    formError,
    busy,
    reportId,
    openForm,
    submit,
    statusRequest,
  };
}
