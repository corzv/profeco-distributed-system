import {
Bell,
Check,
CheckCheck,
ClipboardList,
ShieldCheck,
Tag,
} from "lucide-react";
import { useState } from "react";
import Empty from "../components/ui/Empty";
import type { useNotifications } from "../hooks/useNotifications";
import { pushBlockedReason } from "../push";
import { date,title } from "../utils/presentation";

interface Props {
  notifications: ReturnType<typeof useNotifications>;
  shopName(id: number): string;
}
export default function NotificationsPage({ notifications, shopName }: Props) {
  const [noticeType, setNoticeType] = useState("");
  const {
    sse,
    unread,
    markRead,
    pushBusy,
    togglePush,
    pushActive,
    notices,
    moreNotices,
    loadMore,
  } = notifications;
  return (
    <>
      <div className="section-actions">
        <div className="inline-controls">
          <span className="badge green">{sse}</span>
          <select
            aria-label="Filtrar notificaciones"
            value={noticeType}
            onChange={(e) => setNoticeType(e.target.value)}
          >
            <option value="">Todos los avisos</option>
            {[
              "OFERTA_PUBLICADA",
              "REPORTE_CREADO",
              "REPORTE_ACTUALIZADO",
              "MULTA_APLICADA",
            ].map((t) => (
              <option key={t} value={t}>
                {title(t)}
              </option>
            ))}
          </select>
        </div>
        <button
          className="secondary"
          disabled={!unread}
          onClick={() => markRead()}
        >
          <CheckCheck size={17} />
          Marcar todo como leído
        </button>
      </div>
      <div className="info-note">
        Tus avisos se guardan en el servidor, incluidos los que llegan mientras
        estás desconectado. La lectura se sincroniza entre tus dispositivos.
      </div>
      <div className="section-actions">
        <p>
          {pushBlockedReason() ?? "Recibe avisos en este dispositivo aunque la app esté cerrada."}
        </p>
        <button
          className="secondary"
          disabled={pushBusy || (!pushActive && pushBlockedReason() !== null)}
          onClick={() => void togglePush()}
        >
          <Bell size={17} />
          {pushBusy
            ? "Configurando…"
            : pushActive
              ? "Desactivar notificaciones"
              : "Activar notificaciones"}
        </button>
      </div>
      <section className="panel">
        {notices
          .filter((n) => !noticeType || n.tipo === noticeType)
          .map((n) => (
            <article
              className={`notice-row ${n.leido ? "" : "unread"}`}
              key={n.id}
            >
              <span className="icon-disc">
                {n.tipo === "OFERTA_PUBLICADA" ? (
                  <Tag size={21} />
                ) : n.tipo === "MULTA_APLICADA" ? (
                  <ShieldCheck size={21} />
                ) : (
                  <ClipboardList size={21} />
                )}
              </span>
              <div>
                <span className="eyebrow">{title(n.tipo)}</span>
                <h3>{n.mensaje}</h3>
                <small>
                  {date(n.fecha)}
                  {n.tiendaId ? ` en ${shopName(n.tiendaId)}` : ""}
                </small>
              </div>
              <button
                className="icon-button"
                disabled={n.leido}
                aria-label="Marcar aviso como leído"
                onClick={() => markRead(false, n.id)}
              >
                <Check size={18} />
              </button>
            </article>
          ))}
        {moreNotices && (
          <button className="secondary" onClick={loadMore}>
            Cargar avisos anteriores
          </button>
        )}
        {!notices.filter((n) => !noticeType || n.tipo === noticeType)
          .length && (
          <Empty icon={<Bell />} title="Estás al día">
            Aquí aparecerán las notificaciones dirigidas a tu cuenta.
          </Empty>
        )}
      </section>
    </>
  );
}
