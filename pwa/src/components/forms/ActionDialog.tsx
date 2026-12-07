import type * as React from "react";
import type { useActions } from "../../hooks/useActions";
import type { usePwa } from "../../hooks/usePwa";
import type { Cuenta,Datos,Perfil,Preferencias } from "../../types";
import Modal from "../ui/Modal";
import FineFields from "./fields/FineFields";
import InstallationFields from "./fields/InstallationFields";
import PasswordFields from "./fields/PasswordFields";
import PreferencesSummary from "./fields/PreferencesSummary";
import PriceOfferFields from "./fields/PriceOfferFields";
import ProfileFields from "./fields/ProfileFields";
import ReportFields from "./fields/ReportFields";
import ReportStatusFields from "./fields/ReportStatusFields";
import RequestFields from "./fields/RequestFields";
import ReviewFields from "./fields/ReviewFields";

interface Props {
  actions: ReturnType<typeof useActions>;
  pwa: ReturnType<typeof usePwa>;
  storeId: number;
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  d: Datos | null;
  cuenta: Cuenta;
  prefs: Preferencias;
  canWrite: boolean;
}
export default function ActionDialog({
  actions,
  pwa,
  storeId,
  setStoreId,
  d,
  cuenta,
  prefs,
  canWrite,
}: Props) {
  const { form, busy, setForm, submit, reportId, openForm, formError } =
    actions;
  const { installed, prompt } = pwa;
  const shops = d?.tiendas ?? [],
    products = d?.productos ?? [];
  const user = cuenta.id;
  const profile: Perfil =
    cuenta.rol === "ADMIN_TIENDA"
      ? "comercio"
      : cuenta.rol === "AGENTE_PROFECO"
        ? "profeco"
        : "consumidor";
  const shopName = (id: number) =>
    shops.find((s) => s.id === id)?.nombre ?? "Tienda #" + id;
  return (
    <Modal
      title={
        {
          reporte: "Reportar una inconsistencia",
          resena: "Tu opinión sobre la tienda",
          solicitud: "Pide un producto o servicio",
          precio: "Registrar precio",
          oferta: "Publicar una oferta",
          multa: "Registrar una multa",
          estado: "Dar seguimiento al reporte",
          perfil: "Mi cuenta",
          clave: "Cambiar contraseña",
          instalar: "Profeco, siempre a la mano",
          sincronizar: "Sincronizar tus preferencias",
        }[form] ?? "Guardar"
      }
      close={() => {
        if (!busy) setForm("");
      }}
    >
      <form className="form" onSubmit={submit}>
        {form === "reporte" && (
          <ReportFields
            setStoreId={setStoreId}
            shops={shops}
            storeId={storeId}
            products={products}
          />
        )}
        {form === "resena" && (
          <ReviewFields
            setStoreId={setStoreId}
            shops={shops}
            storeId={storeId}
            d={d}
            user={user}
          />
        )}
        {form === "solicitud" && (
          <RequestFields
            setStoreId={setStoreId}
            shops={shops}
            storeId={storeId}
          />
        )}
        {(form === "precio" || form === "oferta") && (
          <PriceOfferFields
            shopName={shopName}
            storeId={storeId}
            products={products}
            form={form}
          />
        )}
        {form === "multa" && (
          <FineFields
            setStoreId={setStoreId}
            shops={shops}
            storeId={storeId}
            d={d}
          />
        )}
        {form === "estado" && <ReportStatusFields reportId={reportId} d={d} />}
        {form === "perfil" && (
          <ProfileFields
            cuenta={cuenta}
            profile={profile}
            openForm={openForm}
          />
        )}
        {form === "clave" && <PasswordFields />}
        {form === "sincronizar" && (
          <PreferencesSummary user={user} prefs={prefs} />
        )}
        {form === "instalar" && (
          <InstallationFields installed={installed} prompt={prompt} />
        )}
        {formError && (
          <div className="error-banner" role="alert">
            {formError}
          </div>
        )}
        <div className="form-actions">
          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={() => setForm("")}
          >
            Cerrar
          </button>
          {(form !== "instalar" || prompt) && (
            <button
              className="primary"
              type="submit"
              disabled={busy || (form === "sincronizar" && !canWrite)}
            >
              {busy
                ? "Guardando…"
                : form === "instalar"
                  ? "Instalar aplicación"
                  : form === "sincronizar"
                    ? "Confirmar sincronización"
                    : "Guardar"}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
