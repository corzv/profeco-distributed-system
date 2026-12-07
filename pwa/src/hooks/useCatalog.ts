import { useCallback,useEffect,useRef,useState } from "react";
import { loadData,readLocal,saveLocal } from "../api";
import type { Cuenta,Datos } from "../types";
import { err } from "../utils/presentation";
export function useCatalog(cuenta: Cuenta) {
  const user = cuenta.id;
  const [data, setData] = useState<Datos | null>(() =>
    readLocal("profeco-catalogo-v2-" + user, null),
  );
  const [updatedAt, setUpdatedAt] = useState(() =>
    readLocal<string>("profeco-catalogo-fecha-v2-" + user, ""),
  );
  const [cached, setCached] = useState(true);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState("");
  const [online, setOnline] = useState(navigator.onLine);
  const active = useRef(true);
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    const requestId = ++sequence.current;
    setLoading(true);
    setFailure("");
    try {
      const fresh = await loadData(cuenta);
      if (!active.current || requestId !== sequence.current) return;
      const stamp = new Date().toISOString();
      setData(fresh);
      setCached(false);
      setUpdatedAt(stamp);
      saveLocal("profeco-catalogo-v2-" + user, fresh);
      saveLocal("profeco-catalogo-fecha-v2-" + user, stamp);
    } catch (e) {
      if (active.current && requestId === sequence.current) {
        setFailure(err(e));
        setCached(true);
      }
    } finally {
      if (active.current && requestId === sequence.current) setLoading(false);
    }
  }, [cuenta, user]);
  useEffect(() => {
    active.current = true;
    void refresh();
    const up = () => {
      setOnline(true);
      void refresh();
    };
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      active.current = false;
      sequence.current++;
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, [refresh]);
  return {
    data,
    updatedAt,
    cached,
    loading,
    failure,
    online,
    refresh,
    canWrite: online && !cached && !!data,
  };
}
