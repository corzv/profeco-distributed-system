import { useEffect,useRef,useState } from "react";
import { readLocal,readPreferences,request,saveLocal } from "../api";
import { validPreferences } from "../domain.mjs";
import type { Perfil,Preferencias,Producto } from "../types";
export function usePreferences(
  user: number,
  profile: Perfil,
  notify: (message: string) => void,
) {
  const [prefs, setPrefs] = useState<Preferencias>(() => readPreferences(user));
  const [dirty, setDirty] = useState(() =>
    readLocal(`profeco-pendiente-v2-${user}`, false),
  );
  const dirtyRef = useRef(dirty);
  const revision = useRef(0);
  useEffect(() => {
    let active = true;
    if (profile !== "consumidor") return;
    request<Preferencias>(`/preferencias/${user}`)
      .then((remote) => {
        if (active && validPreferences(remote) && !dirtyRef.current) {
          setPrefs(remote);
          saveLocal(`profeco-preferencias-v2-${user}`, remote);
        }
      })
      .catch(() => {
        /* La copia local sigue disponible si no hay conexión. */
      });
    return () => {
      active = false;
    };
  }, [user, profile]);
  function changePrefs(next: Preferencias) {
    if (profile !== "consumidor") return;
    revision.current++;
    setPrefs(next);
    setDirty(true);
    dirtyRef.current = true;
    if (!saveLocal(`profeco-preferencias-v2-${user}`, next))
      notify(
        "El navegador no pudo guardar tus cambios. Sincronízalos antes de cerrar.",
      );
    saveLocal(`profeco-pendiente-v2-${user}`, true);
  }
  function favorite(
    id: number,
    field: "favoritosProductos" | "favoritosTiendas",
  ) {
    const values = prefs[field];
    changePrefs({
      ...prefs,
      [field]: values.includes(id)
        ? values.filter((v) => v !== id)
        : [...values, id],
    });
  }
  function addToList(id: number) {
    const existing = prefs.lista.find((i) => i.productoId === id);
    changePrefs({
      ...prefs,
      lista: existing
        ? prefs.lista.map((i) =>
            i.productoId === id
              ? { ...i, cantidad: Math.min(999, i.cantidad + 1) }
              : i,
          )
        : [...prefs.lista, { productoId: id, cantidad: 1, comprado: false }],
    });
    notify("Producto agregado a tu lista de compras");
  }
  function recordSearch(p: Producto) {
    if (profile !== "consumidor") return;
    const history = {
      ...prefs.busquedas,
      [p.nombre]: (prefs.busquedas[p.nombre] ?? 0) + 1,
    };
    changePrefs({
      ...prefs,
      busquedas: Object.fromEntries(
        Object.entries(history)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 200),
      ),
    });
  }
  async function synchronize() {
    const version = revision.current;
    const saved = await request<Preferencias>(
      `/preferencias/${user}`,
      "PUT",
      prefs,
    );
    if (version === revision.current) {
      setPrefs(saved);
      setDirty(false);
      dirtyRef.current = false;
      saveLocal(`profeco-preferencias-v2-${user}`, saved);
      saveLocal(`profeco-pendiente-v2-${user}`, false);
    }
  }
  return {
    prefs,
    dirty,
    changePrefs,
    favorite,
    addToList,
    recordSearch,
    synchronize,
  };
}
