import type * as React from "react";
import type { useActions } from "../hooks/useActions";
import type { useNotifications } from "../hooks/useNotifications";
import type { usePreferences } from "../hooks/usePreferences";
import type { useProductFilters } from "../hooks/useProductFilters";
import type { Cuenta, Datos, Perfil, Producto } from "../types";
import CatalogPage from "../pages/CatalogPage";
import CommercePage from "../pages/CommercePage";
import CommunityPage from "../pages/CommunityPage";
import FrequentProducts from "../components/home/FrequentProducts";
import HelpPage from "../pages/HelpPage";
import HomeHero from "../components/home/HomeHero";
import HomeHighlights from "../components/home/HomeHighlights";
import NotificationsPage from "../pages/NotificationsPage";
import OffersPage from "../pages/OffersPage";
import ReportsPage from "../pages/ReportsPage";
import ShoppingListPage from "../pages/ShoppingListPage";
import StoresPage from "../pages/StoresPage";
import SupervisionPage from "../pages/SupervisionPage";

interface Props {
  view: string;
  d: Datos;
  profile: Perfil;
  cuenta: Cuenta;
  preferences: ReturnType<typeof usePreferences>;
  filters: ReturnType<typeof useProductFilters>;
  actions: ReturnType<typeof useActions>;
  notifications: ReturnType<typeof useNotifications>;
  canWrite: boolean;
  storeId: number;
  setStoreId: React.Dispatch<React.SetStateAction<number>>;
  compare(product: Producto): void;
  go(view: string): void;
}
export default function ApplicationPages({
  view,
  d,
  profile,
  cuenta,
  preferences,
  filters,
  actions,
  notifications,
  canWrite,
  storeId,
  setStoreId,
  compare,
  go,
}: Props) {
  const { prefs, dirty, favorite, addToList, changePrefs } = preferences;
  const { query, setQuery, categories, setCategory, products, minPrice } =
    filters;
  const { openForm, busy, statusRequest } = actions;
  const { sse } = notifications;
  const user = cuenta.id,
    shops = d.tiendas;
  const shopName = (id: number) =>
    shops.find((s) => s.id === id)?.nombre ?? "Tienda #" + id;
  const currentShop = shops.find((s) => s.id === storeId);
  return (
    <>
      {view === "inicio" && (
        <HomeHero
          query={query}
          setQuery={setQuery}
          categories={categories}
          setCategory={setCategory}
        />
      )}
      {(view === "inicio" || view === "favoritos") && (
        <CatalogPage
          filters={filters}
          view={view}
          prefs={prefs}
          d={d}
          profile={profile}
          favorite={favorite}
          addToList={addToList}
          compare={compare}
        />
      )}
      {view === "inicio" && (
        <HomeHighlights
          openForm={openForm}
          canWrite={canWrite}
          profile={profile}
          sse={sse}
          go={go}
        />
      )}
      {view === "favoritos" && Object.keys(prefs.busquedas).length > 0 && (
        <FrequentProducts prefs={prefs} products={products} compare={compare} />
      )}
      {view === "ofertas" && (
        <OffersPage
          d={d}
          profile={profile}
          canWrite={canWrite}
          openForm={openForm}
          addToList={addToList}
        />
      )}
      {(view === "tiendas" || view === "favoritos") && (
        <StoresPage
          view={view}
          shops={shops}
          prefs={prefs}
          d={d}
          profile={profile}
          favorite={favorite}
          setStoreId={setStoreId}
          go={go}
        />
      )}
      {view === "lista" && (
        <ShoppingListPage
          prefs={prefs}
          go={go}
          products={products}
          minPrice={minPrice}
          changePrefs={changePrefs}
          d={d}
          openForm={openForm}
          canWrite={canWrite}
          dirty={dirty}
        />
      )}
      {view === "reportes" && (
        <ReportsPage
          d={d}
          user={user}
          openForm={openForm}
          canWrite={canWrite}
          shopName={shopName}
        />
      )}
      {view === "comunidad" && (
        <CommunityPage
          storeId={storeId}
          setStoreId={setStoreId}
          shops={shops}
          openForm={openForm}
          canWrite={canWrite}
          profile={profile}
          shopName={shopName}
          d={d}
        />
      )}
      {view === "avisos" && (
        <NotificationsPage notifications={notifications} shopName={shopName} />
      )}
      {view === "comercio" && profile === "comercio" && (
        <CommercePage
          storeId={storeId}
          setStoreId={setStoreId}
          shops={shops}
          cuenta={cuenta}
          canWrite={canWrite}
          openForm={openForm}
          currentShop={currentShop}
          d={d}
          shopName={shopName}
          busy={busy}
          statusRequest={statusRequest}
        />
      )}
      {view === "supervision" && profile === "profeco" && (
        <SupervisionPage
          storeId={storeId}
          setStoreId={setStoreId}
          shops={shops}
          canWrite={canWrite}
          openForm={openForm}
          d={d}
          shopName={shopName}
        />
      )}
      {view === "ayuda" && <HelpPage />}
    </>
  );
}
