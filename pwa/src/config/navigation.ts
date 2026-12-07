import {
ClipboardList,
Heart,
LayoutGrid,
ListChecks,
MessageSquare,
ShieldCheck,
Store,
Tag,
} from "lucide-react";
import type { Perfil } from "../types";
export const headings: Record<string, [string, string]> = {
  inicio: ["Explorar", "Una buena compra empieza con información."],
  ofertas: [
    "Ofertas para aprovechar",
    "Precios especiales, fechas claras y comercios cercanos.",
  ],
  tiendas: [
    "Conoce tus tiendas",
    "Supermercados, mercados populares y sobre ruedas.",
  ],
  lista: [
    "Tu próxima compra, organizada",
    "Todo lo que necesitas, en una sola lista.",
  ],
  favoritos: [
    "Lo que más te gusta",
    "Tus productos y establecimientos favoritos.",
  ],
  reportes: [
    "Hagamos que el precio se respete",
    "Registra y consulta inconsistencias en los establecimientos.",
  ],
  comunidad: [
    "Tu opinión hace la diferencia",
    "Comparte tu experiencia y pide lo que te gustaría encontrar.",
  ],
  avisos: [
    "Entérate en tiempo real",
    "Avisos dirigidos a tu cuenta y seguimiento de tus operaciones.",
  ],
  comercio: [
    "Tu establecimiento",
    "Gestiona precios, ofertas y la voz de tus clientes.",
  ],
  supervision: [
    "Supervisión Profeco",
    "Da seguimiento a los reportes y registra sanciones.",
  ],
  ayuda: ["Compra con confianza", "Una guía para aprovechar tu aplicación."],
};
export function navigation(profile: Perfil) {
  let nav = [
    { id: "inicio", label: "Explorar", icon: LayoutGrid },
    { id: "ofertas", label: "Ofertas", icon: Tag },
    { id: "tiendas", label: "Tiendas", icon: Store },
    { id: "lista", label: "Mi lista de compras", icon: ListChecks },
    { id: "favoritos", label: "Mis favoritos", icon: Heart },
    { id: "reportes", label: "Reportes", icon: ClipboardList },
    { id: "comunidad", label: "Comunidad", icon: MessageSquare },
  ];
  if (profile !== "consumidor")
    nav = nav.filter((n) => !["lista", "favoritos", "reportes"].includes(n.id));
  if (profile === "profeco") nav = nav.filter((n) => n.id !== "comunidad");
  if (profile === "comercio")
    nav.push({ id: "comercio", label: "Mi establecimiento", icon: Store });
  if (profile === "profeco")
    nav.push({ id: "supervision", label: "Supervisión", icon: ShieldCheck });
  return nav;
}
export function safeView() {
  const value = location.hash.slice(1);
  return Object.hasOwn(headings, value) ? value : "inicio";
}
export function allowedView(view: string, profile: Perfil) {
  if (view === "comercio") return profile === "comercio";
  if (view === "supervision") return profile === "profeco";
  if (["lista", "favoritos", "reportes"].includes(view))
    return profile === "consumidor";
  if (view === "comunidad") return profile !== "profeco";
  return true;
}
