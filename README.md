# Profeco · Sistema distribuido con PWA

Proyecto académico basado únicamente en el caso **Profeco**, página 1 de “Casos de estudio_Sistemas Distribuidos.pdf”. La PWA atiende consumidores, establecimientos y supervisión Profeco, con API Quarkus/Panache, PostgreSQL y notificaciones RabbitMQ/SSE. No es un servicio oficial de la institución.

## Ejecutar todo con Docker

Requiere Docker Desktop iniciado, con contenedores Linux.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Edita .env: credenciales de PostgreSQL, RabbitMQ.
docker compose up --build -d
```

Abrir **http://localhost:8000**. La primera compilación descarga dependencias de Java y Node. No se crean cuentas ni catálogos automáticamente. Se conservan las cuentas y los datos existentes. `docker-compose.demo.yml` es un archivo vacío de compatibilidad con comandos anteriores.

| Componente | Dirección local |
| --- | --- |
| PWA y Gateway | http://localhost:8000 |
| API Profeco directa | http://localhost:8080 |
| Notificaciones | Interno, puerto 8082; acceso por el Gateway con sesión |
| Administración RabbitMQ | http://localhost:15672 |
| PostgreSQL | localhost:5432 |

Los datos permanecen en el volumen PostgreSQL `pgdata`. La API usa `update` y no ejecuta `import.sql` al arrancar. Para detener sin borrar los datos:

```powershell
docker compose stop
```

## Qué contiene

- **Consumidor:** búsqueda por nombre, marca o código de barras; comparación del último precio por tienda; ofertas vigentes; favoritos; productos más consultados; lista con cantidades, productos comprados y presupuesto; reportes; reseñas y calificaciones; solicitudes a establecimientos.
- **Comercio:** registro de precios y ofertas, consulta de opiniones y calificaciones, inconsistencias y solicitudes; actualización del estado de las solicitudes.
- **Profeco:** seguimiento de reportes, conteo de inconsistencias y registro de multas, con resolución del reporte relacionado.
- **PWA:** instalación, diseño adaptable, manifest e iconos, service worker con caché versionada, consulta del último catálogo sin conexión y edición local de la lista, favoritos y consultas.
- **Tiempo real:** los eventos dirigidos al usuario llegan a la PWA pasando por RabbitMQ → Notificaciones → SSE → Gateway. La bandeja y la lectura se guardan en PostgreSQL; el navegador conserva una copia de los últimos avisos consultados.

## Arquitectura y límites

El navegador solo usa `/api/*` y `/notificaciones/stream` en el mismo origen. Nginx sirve la PWA compilada y enruta a los dos proyectos Quarkus. La PWA no accede a PostgreSQL ni RabbitMQ directamente. Los nuevos endpoints de comunidad y preferencias pertenecen a API Profeco; no se creó un backend paralelo en el frontend.

La PWA usa cuentas reales persistidas: Usuario es la base de Consumidor, AdminTienda y AgenteProfeco, siguiendo el diagrama de clases. El registro público solo permite consumidores. El servidor determina el rol y verifica propiedad de preferencias/reportes y las tiendas asignadas al administrador. No existe un selector para cambiar de rol ni un identificador editable.

Las contraseñas se guardan con bcrypt (coste 12). Las sesiones duran ocho horas, se almacenan como hashes de tokens aleatorios en PostgreSQL y viajan en cookies HttpOnly/SameSite=Lax. Cerrar sesión revoca la sesión; cambiar contraseña revoca las anteriores. Tras seis intentos incorrectos, la cuenta se bloquea cinco minutos. Las escrituras requieren la cabecera X-Profeco-Request y se rechazan solicitudes marcadas como cross-site.

Se conservan las tres cuentas existentes: consumidor@profeco.local, comercio@profeco.local y agente@profeco.local, con sus contraseñas actuales. El registro público solo crea consumidores; las cuentas de personal se asignan desde el servidor. Consulta [docs/autenticacion.md](docs/autenticacion.md).

Las notificaciones se guardan con Panache en un esquema PostgreSQL independiente llamado `notificaciones`. Cada aviso tiene destinatario y estado de lectura persistentes. El historial es paginado y se recupera al reconectar. RabbitMQ confirma el evento después del commit y las reentregas se deduplican por UUID.

Web Push usa VAPID, suscripciones por usuario y dispositivo y una cola de envíos persistente con reintentos. Las claves se generan una sola vez en PostgreSQL y sobreviven a reinicios. En Avisos, pulsar **Activar notificaciones** y autorizar en el navegador. Configurar `VAPID_SUBJECT` con un correo de contacto del equipo. Consulta [docs/notificaciones.md](docs/notificaciones.md) para destinatarios, pruebas y límites.

El publicador de la API continúa enviando después del commit; Transactional Outbox sigue pendiente. Un error anterior a la publicación puede impedir que el evento llegue al microservicio.

La operación sin conexión nunca confirma un reporte, precio, oferta o multa que no haya sido aceptado por la API. Mientras una sesión ya está abierta, los favoritos y lista sí se guardan localmente; **Sincronizar** reemplaza explícitamente las preferencias de ese perfil en el servidor. No hay sincronización automática de operaciones sensibles ni resolución de conflictos entre dispositivos. Después de cerrar o recargar la aplicación se necesita conexión para validar la sesión; una identidad almacenada en el navegador no sustituye la autenticación.

La instalación y el service worker requieren **HTTPS** fuera de `localhost`. La configuración incluye el despliegue HTTP local para la práctica; configurar TLS y AUTH_COOKIE_SECURE=true en el entorno real. `update` sirve para la práctica; un despliegue de producción requiere migraciones controladas.

## Desarrollo y pruebas

Consultar [pwa/README.md](pwa/README.md) para desarrollo frontend, contrato de endpoints, cobertura del caso y pruebas. No se ejecutan automáticamente las pruebas dentro de las imágenes Docker; ejecutarlas antes de entregar.
