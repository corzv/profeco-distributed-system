import { useEffect,useState } from "react";
import { readNotifications,request,saveLocal } from "../api";
import { disablePush,enablePush,restorePush } from "../push";
import type { Aviso } from "../types";
import { err } from "../utils/presentation";
export function useNotifications(
  user: number,
  refresh: () => Promise<void>,
  setToast: (message: string) => void,
) {
  const [notices, setNotices] = useState<Aviso[]>(() =>
    readNotifications(user),
  );
  const [sse, setSse] = useState("Conectando");
  const [pushActive, setPushActive] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [noticePages, setNoticePages] = useState(1);
  const [moreNotices, setMoreNotices] = useState(false);
  useEffect(() => {
    let active = true;
    const history = async () => {
      try {
        const pages = await Promise.all(
          Array.from({ length: noticePages }, (_, page) =>
            request<Aviso[]>(`/notificaciones?pagina=${page}`),
          ),
        );
        if (!active) return;
        const rows = pages.flat();
        setMoreNotices(pages.at(-1)?.length === 100);
        setNotices((previous) => {
          const byId = new Map(previous.map((n) => [n.id, n]));
          rows.forEach((n) => byId.set(n.id, n));
          const next = [...byId.values()]
            .sort((a, b) => b.fecha.localeCompare(a.fecha))
            .slice(0, noticePages * 100);
          saveLocal(`profeco-avisos-v3-${user}`, next);
          return next;
        });
      } catch {
        if (active) setSse("Sin sincronizar");
      }
    };
    const source = new EventSource("/notificaciones/stream");
    source.onopen = () => {
      setSse("En vivo");
      void history();
    };
    source.onerror = () => setSse("Reconectando");
    source.onmessage = ({ data: payload }) => {
      try {
        const event: Aviso = JSON.parse(payload);
        if (
          typeof event.id !== "string" ||
          typeof event.mensaje !== "string" ||
          typeof event.fecha !== "string"
        )
          return;
        setNotices((previous) => {
          if (previous.some((n) => n.id === event.id)) return previous;
          const next = [event, ...previous].slice(0, noticePages * 100);
          saveLocal(`profeco-avisos-v3-${user}`, next);
          return next;
        });
        void refresh();
      } catch {
        /* El historial del servidor permite recuperar avisos tras reconectar. */
      }
    };
    void history();
    const timer = window.setInterval(() => void history(), 30000);
    return () => {
      active = false;
      source.close();
      clearInterval(timer);
    };
  }, [user, noticePages, refresh]);
  useEffect(() => {
    let active = true;
    void restorePush(user)
      .then((enabled) => {
        if (active) setPushActive(enabled);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);
  async function togglePush() {
    setPushBusy(true);
    try {
      if (pushActive) await disablePush();
      else await enablePush(user);
      setPushActive(!pushActive);
      setToast(
        pushActive
          ? "Notificaciones del dispositivo desactivadas"
          : "Notificaciones del dispositivo activadas",
      );
    } catch (e) {
      setToast(err(e));
    } finally {
      setPushBusy(false);
    }
  }

  async function markRead(all = true, id?: string) {
    try {
      await request(
        all ? "/notificaciones/leidas" : `/notificaciones/${id}/leida`,
        "PATCH",
      );
      setNotices((prev) => {
        const next = prev.map((n) =>
          all || n.id === id ? { ...n, leido: true } : n,
        );
        saveLocal(`profeco-avisos-v3-${user}`, next);
        return next;
      });
    } catch (e) {
      setToast(err(e));
    }
  }
  const unread = notices.filter((n) => !n.leido).length;
  const loadMore = () => setNoticePages((p) => p + 1);
  return {
    notices,
    sse,
    pushActive,
    pushBusy,
    moreNotices,
    unread,
    markRead,
    togglePush,
    loadMore,
  };
}
