import { KeyRound } from "lucide-react";
import type { Cuenta,Perfil } from "../../../types";

interface Props {
  cuenta: Cuenta;
  profile: Perfil;
  openForm: (kind: string, id?: number) => void;
}

export default function ProfileFields({ cuenta, profile, openForm }: Props) {
  return (
    <>
      <div className="info-note">
        {cuenta.rol === "CONSUMIDOR"
          ? "Consumidor"
          : cuenta.rol === "ADMIN_TIENDA"
            ? "Administrador de tienda"
            : "Agente Profeco"}{" "}
        · Cuenta #{cuenta.id}
        {cuenta.numeroEmpleado ? " · Empleado " + cuenta.numeroEmpleado : ""}
      </div>
      <label>
        Nombre
        <input
          name="nombre"
          required
          maxLength={100}
          defaultValue={cuenta.nombre}
        />
      </label>
      <label>
        Correo electrónico
        <input
          name="correo"
          type="email"
          required
          maxLength={254}
          defaultValue={cuenta.correo}
        />
      </label>
      {profile === "consumidor" && (
        <label>
          Ubicación
          <input
            name="ubicacion"
            maxLength={200}
            defaultValue={cuenta.ubicacion ?? ""}
          />
        </label>
      )}
      <button
        type="button"
        className="secondary"
        onClick={() => openForm("clave")}
      >
        <KeyRound size={16} />
        Cambiar contraseña
      </button>
    </>
  );
}
