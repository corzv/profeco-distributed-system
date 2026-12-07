import { ChevronRight,RefreshCw } from "lucide-react";

interface Props {
  heading: string;
  subtitle: string;
  refresh: () => Promise<void>;
  loading: boolean;
}

export default function PageHeading({
  heading,
  subtitle,
  refresh,
  loading,
}: Props) {
  return (
    <div className="page-heading">
      <div>
        <div className="breadcrumb">
          Mi espacio <ChevronRight size={12} /> {heading}
        </div>
        <h1>{heading}</h1>
        <p>{subtitle}</p>
      </div>
      <button
        className="refresh-button"
        onClick={() => void refresh()}
        disabled={loading}
      >
        <RefreshCw size={16} className={loading ? "spin" : ""} />
        <span>Actualizar</span>
      </button>
    </div>
  );
}
