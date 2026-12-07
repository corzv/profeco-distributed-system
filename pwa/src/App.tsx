import { RefreshCw,ShieldCheck,WifiOff } from "lucide-react";
import { useEffect,useState } from "react";
import ActionDialog from "./components/forms/ActionDialog";
import ConnectionBanner from "./components/layout/ConnectionBanner";
import PageHeading from "./components/layout/PageHeading";
import PreferencesFooter from "./components/layout/PreferencesFooter";
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import UpdateBanner from "./components/layout/UpdateBanner";
import ComparisonDialog from "./components/products/ComparisonDialog";
import Empty from "./components/ui/Empty";
import Toast from "./components/ui/Toast";
import { useProductFilters } from "./hooks/useProductFilters";
import ApplicationPages from "./routing/ApplicationPages";
import type { Cuenta,Perfil,Producto } from "./types";

import { useActions } from "./hooks/useActions";
import { useCatalog } from "./hooks/useCatalog";
import { useNavigation } from "./hooks/useNavigation";
import { useNotifications } from "./hooks/useNotifications";
import { usePreferences } from "./hooks/usePreferences";
import { usePwa } from "./hooks/usePwa";
export default function App({
  cuenta,
  onLogout,
  onAccount,
}: {
  cuenta: Cuenta;
  onLogout(): Promise<void>;
  onAccount(cuenta: Cuenta): void;
}) {
  const user = cuenta.id;
  const profile: Perfil =
    cuenta.rol === "ADMIN_TIENDA"
      ? "comercio"
      : cuenta.rol === "AGENTE_PROFECO"
        ? "profeco"
        : "consumidor";
  const [toast, setToast] = useState("");
  const {
    data: d,
    updatedAt,
    cached,
    loading,
    failure,
    online,
    refresh,
    canWrite,
  } = useCatalog(cuenta);
  const preferences = usePreferences(user, profile, setToast);
  const { prefs, dirty, addToList, recordSearch, synchronize } = preferences;
  const pwa = usePwa(setToast);
  const { update, install, applyUpdate } = pwa;
  const { view, mobileMenu, setMobileMenu, go, heading, subtitle, nav } =
    useNavigation(profile);
  const notifications = useNotifications(user, refresh, setToast);
  const { unread } = notifications;
  const [storeId, setStoreId] = useState(cuenta.tiendaIds[0] ?? 1);
  const actions = useActions({
    cuenta,
    storeId,
    canWrite,
    synchronize,
    install,
    refresh,
    onAccount,
    setToast,
  });
  const { form, openForm } = actions;
  const [selected, setSelected] = useState<Producto | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 5500);
    return () => clearTimeout(timer);
  }, [toast]);
  const filters = useProductFilters(d, prefs);
  const compare = (product: Producto) => {
    setSelected(product);
    recordSearch(product);
  };
  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#contenido"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("contenido")?.focus();
        }}
      >
        Ir al contenido
      </a>
      {mobileMenu && (
        <button
          className="nav-scrim"
          aria-label="Cerrar menú"
          onClick={() => setMobileMenu(false)}
        />
      )}
      <Sidebar
        mobileMenu={mobileMenu}
        go={go}
        nav={nav}
        view={view}
        prefs={prefs}
      />
      <div className="main-shell">
        <Topbar
          setMobileMenu={setMobileMenu}
          unread={unread}
          go={go}
          profile={profile}
          openForm={openForm}
          cuenta={cuenta}
          onLogout={onLogout}
          setToast={setToast}
        />
        <main id="contenido" tabIndex={-1}>
          <PageHeading
            heading={heading}
            subtitle={subtitle}
            refresh={refresh}
            loading={loading}
          />
          {(!online || cached) && (
            <ConnectionBanner
              online={online}
              loading={loading}
              updatedAt={updatedAt}
            />
          )}
          {update && <UpdateBanner applyUpdate={applyUpdate} />}
          {failure && (
            <div className="error-banner" role="alert">
              {failure}
              <button onClick={() => void refresh()}>Reintentar</button>
            </div>
          )}
          {profile !== "consumidor" && (
            <div className="demo-note">
              <ShieldCheck size={17} />
              {profile === "comercio"
                ? "Solo puedes gestionar los establecimientos asignados a tu cuenta."
                : "Acceso de agente: revisa reportes y registra sanciones con tu identidad."}
            </div>
          )}
          {loading && !d ? (
            <div className="loading">
              <RefreshCw className="spin" />
              <p>Consultando productos y establecimientos…</p>
            </div>
          ) : !d ? (
            <Empty icon={<WifiOff />} title="Conectemos con tus tiendas">
              Inicia los servicios del proyecto y pulsa Actualizar. Cuando
              consultes el catálogo, podrás volver a verlo sin conexión.
            </Empty>
          ) : (
            <ApplicationPages
              view={view}
              d={d}
              profile={profile}
              cuenta={cuenta}
              preferences={preferences}
              filters={filters}
              actions={actions}
              notifications={notifications}
              canWrite={canWrite}
              storeId={storeId}
              setStoreId={setStoreId}
              compare={compare}
              go={go}
            />
          )}
          <PreferencesFooter
            openForm={openForm}
            dirty={dirty}
            canWrite={canWrite}
            profile={profile}
          />
        </main>
      </div>
      {toast && <Toast toast={toast} setToast={setToast} />}
      {selected && (
        <ComparisonDialog
          setSelected={setSelected}
          selected={selected}
          d={d}
          profile={profile}
          addToList={addToList}
        />
      )}
      {form && (
        <ActionDialog
          actions={actions}
          pwa={pwa}
          storeId={storeId}
          setStoreId={setStoreId}
          d={d}
          cuenta={cuenta}
          prefs={prefs}
          canWrite={canWrite}
        />
      )}
    </div>
  );
}
