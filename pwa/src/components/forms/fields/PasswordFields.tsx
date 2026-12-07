interface Props {}

export default function PasswordFields({}: Props) {
  return (
    <>
      <label>
        Contraseña actual
        <input
          name="actual"
          type="password"
          autoComplete="current-password"
          required
          maxLength={72}
        />
      </label>
      <label>
        Nueva contraseña
        <input
          name="nueva"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={72}
        />
      </label>
      <label>
        Confirmar nueva contraseña
        <input
          name="confirmacion"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={72}
        />
      </label>
      <small>Al guardar se cerrarán las otras sesiones de tu cuenta.</small>
    </>
  );
}
