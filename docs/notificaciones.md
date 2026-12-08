# Notificaciones persistentes y Web Push

API Profeco decide destinatarios; Notificaciones no consulta las tablas privadas de la API. Ambos proyectos son independientes: API en 8080, Notificaciones en 8082. PostgreSQL contiene el esquema public de la API y el esquema notificaciones administrado por el segundo servicio con Panache.

| Evento | Destinatarios |
| --- | --- |
| OFERTA_PUBLICADA | Consumidores existentes al publicar |
| REPORTE_CREADO | Autor, agentes y administradores de la tienda involucrada |
| REPORTE_ACTUALIZADO | Autor, agentes y administradores de esa tienda |
| MULTA_APLICADA | Agentes y administradores de la tienda sancionada |

Al resolver un reporte mediante una multa, el consumidor recibe el cambio de estado del reporte. El detalle de la multa no se difunde a consumidores ni a comercios ajenos.

Cada evento lleva UUID y destinatarios. Una transacción guarda su recibo de procesamiento, avisos por usuario y trabajos Web Push antes del ACK. Las reentregas del mismo UUID no duplican avisos. Los eventos inválidos o cuya persistencia falla van a la DLQ de RabbitMQ para revisión y reproceso. No se migran los antiguos avisos públicos del navegador al historial privado.

Las claves VAPID se generan una vez y se guardan en la tabla vapid_claves. No borrar esa tabla para conservar suscripciones válidas. VAPID_SUBJECT configura el correo de contacto. Los endpoints de push solo aceptan HTTPS y proveedores conocidos de Chrome/Edge, Firefox y Apple. No se siguen redirecciones. Las suscripciones pertenecen a un usuario; no pueden consultarse ni borrarse por otro usuario.

El trabajador revisa la cola cada cinco segundos. Reintenta fallos de red, HTTP 429 y errores de servidor hasta ocho intentos con espera creciente. HTTP 404/410 retira la suscripción vencida. Otras respuestas 4xx se registran como fallo definitivo. estadoHttp e intentos permiten revisar entregas. La notificación de la bandeja se conserva incluso si push falla. Puede haber entrega repetida si el proveedor acepta un envío y el proceso cae antes de registrar el resultado; el navegador agrupa los avisos por tag.

## Probar personalmente

1. Ejecutar docker compose up --build -d desde la raíz. No se borran los datos existentes ni se cargan demos.
2. Abrir http://localhost:8000 y aplicar la actualización de la PWA si aparece.
3. Iniciar sesión como consumidor, abrir Avisos y pulsar Activar notificaciones. Aceptar el permiso del navegador. Si se deniega, cambiarlo desde los permisos del sitio y volver a activar.
4. Cerrar la pestaña de la PWA. Mantener habilitado el funcionamiento del navegador en segundo plano.
5. En otro perfil de navegador, iniciar como comercio y publicar una oferta vigente. Debe aparecer un aviso del sistema. Al pulsarlo se abre la bandeja; si la sesión venció, requiere autenticación.
6. Pulsar Desactivar notificaciones y repetir: la bandeja sigue recibiendo avisos, pero ese dispositivo ya no recibe push.
7. Crear un reporte como consumidor. Su autor, los agentes y el comercio involucrado reciben el aviso; otros consumidores no.
8. Marcar un aviso como leído, recargar y consultar con la misma cuenta desde otro dispositivo: se conserva la lectura. Reiniciar Notificaciones: el historial se conserva.

HTTPS es obligatorio fuera de localhost. En iPhone/iPad compatibles, instalar la aplicación en la pantalla de inicio y activar desde la PWA instalada. El sistema operativo y el navegador pueden retrasar o impedir avisos si están detenidos o restringidos. Activar notificaciones requiere una acción y permiso del usuario; el código no concede ese permiso automáticamente.

## Contrato

GET /notificaciones?pagina=0: historial propio, 100 por página.
PATCH /notificaciones/{id}/leida: lectura propia.
PATCH /notificaciones/leidas: marcar la bandeja propia.
GET /notificaciones/stream: SSE privado, duración máxima de un minuto.
GET /notificaciones/push/clave: clave pública VAPID.
POST /notificaciones/push/suscripciones: alta o renovación de la suscripción propia.
POST /notificaciones/push/baja: baja del endpoint propio.

Todas las rutas pasan por el Gateway con sesión. Las escrituras requieren X-Profeco-Request: 1. No publicar 8082 directamente: la identidad del servicio se confía únicamente al Gateway interno.

La API todavía publica después del commit sin Transactional Outbox. El despliegue incluye una instancia de Notificaciones; escalar réplicas requiere distribución SSE y coordinación de trabajos. Las pruebas automatizadas validan firma y cifrado sin enviar a terceros; la entrega real requiere suscribirse con un navegador y ejecutar los pasos anteriores.

## Verificación realizada

Se ejecutaron 13 pruebas de API, 6 de Notificaciones y 4 de dominio de la PWA, además de compilar las imágenes Docker. La integración contra PostgreSQL y RabbitMQ separados comprobó los flujos por rol, SSE, historial privado, rechazo del acceso a avisos ajenos, sobrescritura de identidades falsas por el Gateway, lectura persistente y conservación de historial y claves VAPID después de reiniciar Notificaciones. No se enviaron mensajes a proveedores push externos ni se otorgaron permisos en el navegador del usuario.
