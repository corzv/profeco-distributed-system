# PWA Profeco

React + TypeScript + Vite, sin dependencias de servicios externos para imágenes, tipografías o recursos de la interfaz. Los iconos y las ilustraciones se incluyen en el proyecto.

## Desarrollo

Requiere Node.js 22.12 o posterior. Desde esta carpeta:

```powershell
npm ci
npm run dev
```

Abrir http://localhost:5173. Vite reenvía `/api` y `/notificaciones` al Gateway en `localhost:8000`; iniciar primero el despliegue de la raíz. En producción el Dockerfile del Gateway compila la PWA y sirve `dist/`. El service worker se registra únicamente en la compilación de producción, para evitar caché obsoleta durante el desarrollo.

```powershell
npm run build
npm test
```

El build ejecuta TypeScript, Vite y la generación del service worker. El nombre de la caché depende del contenido de los archivos, incluidos iconos y manifest. Las actualizaciones muestran un aviso en la interfaz; el usuario puede aplicarlas sin borrar sus preferencias.

## Cobertura del caso de estudio

| Requisito de Profeco (página 1 del PDF) | Pantalla / implementación |
| --- | --- |
| Verificar ofertas | Ofertas: solo las vigentes según la API |
| Buscar productos y comparar precios por tienda | Explorar, buscador y ventana de comparación |
| Productos más buscados | Mis favoritos → productos más consultados; registra comparaciones |
| Tiendas favoritas | Corazón de cada tienda; sección Mis favoritos |
| Lista de supermercado | Mi lista: cantidades, comprados y suma de mínimos regulares |
| Reportar inconsistencias | Reportes: formulario, folio y seguimiento |
| Calificar y comentar tiendas | Comunidad: puntuación de 1 a 5 y comentario persistidos |
| Wishlist hacia comercios | Comunidad: solicitudes de productos o servicios |
| Comercio obtiene reportes de opiniones | Mi establecimiento: comentarios, calificaciones y conteo |
| Comercio obtiene inconsistencias y wishlist | Mi establecimiento: reportes y solicitudes, con estado |
| Comercio sube precios | Registrar precio |
| Comercio publica ofertas y notifica | Publicar oferta → API → RabbitMQ → Notificaciones → SSE |
| Profeco contempla multas | Supervisión: revisión de reportes y registro de multa |

## Endpoints consumidos

Todas las rutas requieren una sesión y se solicitan con prefijo `/api` a través del Gateway.

| Ruta | Métodos | Uso |
| --- | --- | --- |
| `/productos`, `/productos/{id}/precios` | GET | Catálogo y comparación existentes |
| `/ofertas` | GET, POST | Ofertas existentes |
| `/precios` | POST | Registro existente |
| `/reportes`, `/reportes/{id}/estado` | GET/POST, PATCH | Reportes y seguimiento existentes |
| `/multas` | GET, POST | Sanciones existentes |
| `/tiendas` | GET | Catálogo agregado para los selectores y favoritos |
| `/preferencias/{consumidorId}` | GET, PUT | Preferencias, lista y consultas persistidas con Panache |
| `/resenas` | GET, POST | Opiniones; POST actualiza la opinión del mismo consumidor/tienda |
| `/solicitudes`, `/solicitudes/{id}/estado` | GET/POST, PATCH | Wishlist y seguimiento del comercio |

La bandeja y Web Push usan `/notificaciones/*`, sin prefijo `/api`. El Gateway valida la sesión y fija el identificador de usuario sin aceptar el enviado por el cliente. El stream SSE filtra por destinatario y se reconecta cada minuto para revalidar la sesión. Web Push solicita permiso únicamente al pulsar su botón. Ver [notificaciones](../docs/notificaciones.md).

## Sin conexión y almacenamiento

- El service worker precarga el shell, manifest, scripts, estilos e iconos. No intercepta API, SSE ni escrituras.
- La última consulta satisfactoria y su fecha se guardan en el navegador. Si la API falla, se muestra claramente que la información está guardada y las operaciones de envío quedan deshabilitadas.
- Favoritos, lista y consultas tienen copia local por identificador autenticado de consumidor. Se permite editarlos sin conexión. Su sincronización es manual y reemplaza el documento del servidor; el servidor verifica que el identificador sea el de la sesión activa.
- Los formularios de precios, ofertas, reseñas, solicitudes, reportes y multas requieren respuesta real de la API. No se encolan ni reenvían automáticamente, para evitar operaciones duplicadas.
- Los avisos y su lectura se guardan en PostgreSQL y se consultan en páginas de 100. La PWA mantiene copia local por usuario y sincroniza al reconectar y cada 30 segundos. Marcar como leído requiere conexión.
- La estimación de la lista suma mínimos regulares de distintas tiendas. No incluye ofertas ni productos sin precio y no garantiza un total en un solo comercio.

## Pruebas

`npm test` comprueba el cálculo con historial de precios, cantidades, búsqueda por acentos/marca/código, validación de preferencias dañadas y deduplicación de eventos.

Las pruebas HTTP de los nuevos endpoints están en `api-profeco/src/test/java/mx/profeco/recursos/PwaResourceTest.java`. Ejecutar `mvn test` desde `api-profeco` con JDK 21. Usan H2 en memoria y mensajería en memoria; no necesitan modificar la base PostgreSQL del despliegue.

Para comprobar la integración real, **usar un despliegue local de prueba**, con catálogo cargado. Esta prueba crea registros:

```powershell
node --env-file=../.tools/integracion.env tests/integration.mjs http://localhost:18000
```

El archivo de entorno de pruebas debe definir TEST_PASSWORD para las cuentas de personal existentes en la base aislada. Verifica preferencias, reseñas, solicitudes, precios, ofertas, reportes, multas y llegada de los eventos permitidos al consumidor a través de RabbitMQ y SSE. Los registros quedan en esa base de prueba, identificados por el consumidor que imprime el script.

Revisión manual recomendada: buscar leche, comparar tiendas, agregar a la lista y modificar cantidades; guardar preferencias, recargar y comprobarlas; cerrar sesión e iniciar con otra cuenta; publicar una oferta con una segunda pestaña abierta y observar el aviso; probar a 390 px de ancho; detener temporalmente los servicios, recargar una PWA ya visitada y comprobar la lectura local; volver a iniciar y sincronizar.

## Alcance de entrega

La PWA conserva la arquitectura de microservicios del repositorio. No implementa los demás casos del PDF ni genera los documentos y diagramas enumerados como entregables académicos. Los roles se verifican en el servidor; el registro público solo crea consumidores. Las cookies son HttpOnly, no se almacenan tokens en localStorage. Se requiere conexión para validar la sesión al abrir o recargar la PWA. La bandeja persistente y Web Push están implementados en el microservicio Notificaciones.

## Autenticación

Ver [guía de cuentas y permisos](../docs/autenticacion.md). Usa una ventana normal y otra privada si necesitas dos roles simultáneos: las pestañas del mismo navegador comparten cookie y cambiar de cuenta se refleja entre ellas. No se migran automáticamente preferencias del antiguo selector de perfiles a cuentas reales; la copia local autenticada usa un espacio de almacenamiento nuevo.

## Organización del frontend

- `App.tsx`: compone las funcionalidades y la estructura de la aplicación; no contiene las pantallas ni llamadas a la API.
- `Auth.tsx`: coordina la sesión; `pages/AuthPage.tsx` contiene la presentación de acceso y registro.
- `routing/ApplicationPages.tsx`: selecciona las pantallas según la vista y el rol. Los permisos definitivos siguen verificándose en el servidor.
- `pages/`: catálogo, ofertas, tiendas, lista, reportes, comunidad, avisos, comercio, supervisión y ayuda.
- `components/`: estructura, mensajes, productos, tabla de reportes, campos compartidos y formularios divididos por función.
- `hooks/`: catálogo y conectividad, filtros, preferencias, acciones de formularios, navegación, instalación/actualización PWA y notificaciones.
- `config/` y `utils/`: navegación por rol y formatos de presentación. `api.ts`, `push.ts` y `domain.mjs` conservan los contratos HTTP, Web Push y cálculos de dominio.

Los componentes se declaran en módulos estables; no se crean dentro de App. Así los cambios de estado y eventos SSE no remontan los campos ni borran lo que se está escribiendo. Los hooks limpian sus listeners, conexiones y temporizadores al desmontarse. El catálogo ignora respuestas obsoletas y la sincronización de preferencias no borra cambios locales posteriores al envío.

TypeScript verifica tipos estrictos y rechaza variables, parámetros e importaciones sin usar. `npm test` ejecuta los cálculos de dominio y pruebas de interfaz con React/JSDOM: pantallas por rol, acceso y registro, continuidad de los formularios durante SSE y envío del reporte conservando el establecimiento seleccionado. Estas pruebas usan respuestas simuladas y no escriben en PostgreSQL. JSDOM es una dependencia de desarrollo; no se incluye en la PWA.
