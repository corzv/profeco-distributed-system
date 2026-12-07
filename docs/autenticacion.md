# Autenticación Profeco

Las cuentas y sesiones usan PostgreSQL y Panache. El registro público crea consumidores; nunca acepta un rol elegido por el navegador. Los administradores operan únicamente sus tiendas asignadas y los agentes atienden reportes y multas.

Se conservan una cuenta de cada rol y los datos que ya existían. Se retiró la carga automática de demostración. No se cambió ninguna contraseña. Las tres cuentas existentes son consumidor@profeco.local, comercio@profeco.local y agente@profeco.local.

Las contraseñas usan bcrypt; las cookies de sesión son HttpOnly y SameSite=Lax. La sesión dura ocho horas, se almacena como hash y se revoca al cerrar sesión. Las escrituras requieren X-Profeco-Request y rechazan solicitudes cross-site. Fuera de localhost, usar HTTPS y AUTH_COOKIE_SECURE=true.

El Gateway valida la cookie para todas las rutas /notificaciones, obtiene X-Profeco-User del verificador interno y sobrescribe cualquier identificador proporcionado por el navegador. El puerto 8082 no se publica. La conexión SSE termina cada minuto para revalidar la sesión. Los avisos dejan de ser públicos entre usuarios autenticados.

Al cerrar sesión desde la PWA, se elimina la suscripción Web Push de ese navegador y se limpia su copia local. Cerrar la ventana mantiene la suscripción activa. En un navegador compartido, cerrar sesión para desactivar los avisos de esa cuenta. Los avisos del sistema son genéricos y requieren iniciar sesión para leer su contenido.

Para probar roles simultáneamente, usar ventanas de perfiles distintos o una ventana privada. Las pestañas del mismo perfil comparten cookie.

Pruebas de API: ejecutar mvn test con Java 21 en api-profeco. Pruebas de bandeja, aislamiento, idempotencia, suscripciones y cifrado: mvn test en notificaciones. Ambas usan H2 y mensajería en memoria. Pruebas de la PWA: npm test y npm run build desde pwa.

Ver [notificaciones](notificaciones.md) para activar Web Push. La recuperación de contraseña por correo, verificación de correo, MFA y la gestión de altas de personal no están implementadas.
