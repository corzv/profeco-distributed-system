import { Check,X } from "lucide-react";
import type * as React from "react";

interface Props {
  toast: string;
  setToast: React.Dispatch<React.SetStateAction<string>>;
}

export default function Toast({ toast, setToast }: Props) {
  return (
    <div className="toast" role="status">
      <Check size={18} />
      <span>{toast}</span>
      <button aria-label="Cerrar aviso" onClick={() => setToast("")}>
        <X size={16} />
      </button>
    </div>
  );
}
