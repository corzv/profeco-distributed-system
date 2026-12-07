import { ShoppingBasket } from "lucide-react";
import type { ReactNode } from "react";

export default function Empty({
  icon,
  title: heading,
  children,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      {icon ?? <ShoppingBasket size={32} />}
      <h3>{heading}</h3>
      <p>{children}</p>
    </div>
  );
}
