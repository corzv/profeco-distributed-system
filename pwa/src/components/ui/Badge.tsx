import { title } from "../../utils/presentation";

export default function Badge({ value }: { value: string }) {
  return (
    <span
      className={`badge ${["RESUELTO", "ATENDIDA", "PAGADA"].includes(value) ? "green" : "sand"}`}
    >
      {title(value)}
    </span>
  );
}
