import { useCallback,useEffect,useState } from "react";
import {
allowedView,
headings,
navigation,
safeView,
} from "../config/navigation";
import type { Perfil } from "../types";
export function useNavigation(profile: Perfil) {
  const [view, setView] = useState(safeView);
  const [mobileMenu, setMobileMenu] = useState(false);
  const go = useCallback((next: string) => {
    setView(next);
    location.hash = next;
    setMobileMenu(false);
    window.scrollTo({ top: 0 });
  }, []);
  useEffect(() => {
    const change = () => setView(safeView());
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (!allowedView(view, profile)) go("inicio");
  }, [view, profile, go]);
  const [heading, subtitle] = headings[view] ?? headings.inicio;
  return {
    view,
    mobileMenu,
    setMobileMenu,
    go,
    heading,
    subtitle,
    nav: navigation(profile),
  };
}
