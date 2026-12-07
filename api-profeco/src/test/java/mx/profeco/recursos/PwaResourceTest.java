package mx.profeco.recursos;

import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.elytron.security.common.BcryptUtil;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.*;
import io.restassured.RestAssured;
import io.restassured.specification.RequestSpecification;
import java.time.Instant;
import java.util.*;
import mx.profeco.entidades.*;
import mx.profeco.seguridad.Sesiones;
import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;

@QuarkusTest @TestInstance(TestInstance.Lifecycle.PER_CLASS)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class PwaResourceTest {
    @Inject Sesiones sesiones;
    Long tienda, otraTienda, producto, consumidor, otroConsumidor, agente;
    String token, otroToken, adminToken, agenteToken;
    static final String CLAVE = "Clave-Pruebas-2026";
    RequestSpecification req(String cookie) {
        var r = RestAssured.given().contentType("application/json").header("X-Profeco-Request", "1");
        return cookie == null ? r : r.cookie(Sesiones.COOKIE, cookie);
    }
    void cuenta(Usuario u, String email, String hash) { u.nombre = "Cuenta de prueba"; u.correo = email; u.contrasena = hash; u.persistAndFlush(); }
    @BeforeAll @Transactional
    void preparar() {
        Tienda t = new Tienda("Tienda de prueba", "Obregón", "Local", TipoEstablecimiento.MERCADO_POPULAR); t.persistAndFlush(); tienda = t.getId();
        Tienda otra = new Tienda("Otra tienda", "Obregón", "Local", TipoEstablecimiento.SUPERMERCADO); otra.persistAndFlush(); otraTienda = otra.getId();
        Producto p = new Producto("Leche", "Prueba", "Lácteos", "1 L", "TEST123"); p.persistAndFlush(); producto = p.getId();
        String hash = BcryptUtil.bcryptHash(CLAVE, 12);
        Consumidor a = new Consumidor(); cuenta(a, "uno@prueba.local", hash); consumidor = a.id; token = sesiones.crear(a);
        Consumidor b = new Consumidor(); cuenta(b, "dos@prueba.local", hash); otroConsumidor = b.id; otroToken = sesiones.crear(b);
        AdminTienda admin = new AdminTienda(); admin.tiendas.add(t); admin.puesto = "Encargado"; cuenta(admin, "comercio@prueba.local", hash); adminToken = sesiones.crear(admin);
        AgenteProfeco ag = new AgenteProfeco(); ag.numeroEmpleado = "PRUEBA-001"; cuenta(ag, "agente@prueba.local", hash); agente = ag.id; agenteToken = sesiones.crear(ag);
    }
    @Test @Order(1)
    void requiereSesionYProteccionCsrf() {
        req(null).get("/tiendas").then().statusCode(401);
        RestAssured.given().contentType("application/json").cookie(Sesiones.COOKIE, token).body("{}").post("/auth/logout").then().statusCode(403);
        req(token).header("Sec-Fetch-Site", "cross-site").body("{}").post("/auth/logout").then().statusCode(403);
        req(token).get("/tiendas").then().statusCode(200).body("find { it.id == " + tienda + " }.tipoEstablecimiento", equalTo("MERCADO_POPULAR"));
    }
    @Test @Order(2)
    void registroSiempreCreaConsumidorYLaCookieEsHttpOnly() {
        var response = req(null).body(Map.of("nombre", "Nueva persona", "correo", "NUEVA@prueba.local", "contrasena", CLAVE, "rol", "AGENTE_PROFECO"))
                .post("/auth/registro").then().statusCode(201).body("rol", equalTo("CONSUMIDOR")).body("correo", equalTo("nueva@prueba.local"))
                .body("contrasena", nullValue()).header("Set-Cookie", allOf(containsString("HttpOnly"), containsString("SameSite=Lax"))).extract().response();
        String session = response.cookie(Sesiones.COOKIE);
        QuarkusTransaction.requiringNew().run(() -> {
            Usuario u = Usuario.find("correo", "nueva@prueba.local").firstResult();
            assertTrue(BcryptUtil.matches(CLAVE, u.contrasena)); assertNotEquals(CLAVE, u.contrasena);
            SesionUsuario stored = SesionUsuario.find("tokenHash", Sesiones.hash(session)).firstResult(); assertNotNull(stored); assertNotEquals(session, stored.tokenHash);
        });
        req(session).get("/auth/me").then().statusCode(200).body("rol", equalTo("CONSUMIDOR"));
        req(null).body(Map.of("nombre", "Duplicado", "correo", "nueva@prueba.local", "contrasena", CLAVE)).post("/auth/registro").then().statusCode(409);
        req(null).body(Map.of("nombre", "Débil", "correo", "debil@prueba.local", "contrasena", "123")).post("/auth/registro").then().statusCode(400);
    }
    @Test @Order(3)
    void loginVerificaClaveYNormalizaCorreo() {
        req(null).body(Map.of("correo", "uno@prueba.local", "contrasena", "incorrecta")).post("/auth/login").then().statusCode(401);
        req(null).body(Map.of("correo", " UNO@PRUEBA.LOCAL ", "contrasena", CLAVE)).post("/auth/login").then().statusCode(200).body("id", equalTo(consumidor.intValue()));
    }
    @Test @Order(4)
    void guardaPreferenciasSinPermitirSuplantacion() {
        var datos = Map.of("favoritosProductos", List.of(producto), "favoritosTiendas", List.of(tienda), "lista", List.of(Map.of("productoId", producto, "cantidad", 2, "comprado", false)), "busquedas", Map.of("Leche", 3));
        req(token).body(datos).put("/preferencias/" + consumidor).then().statusCode(200);
        req(token).get("/preferencias/" + consumidor).then().body("lista[0].cantidad", equalTo(2));
        req(otroToken).get("/preferencias/" + consumidor).then().statusCode(403);
        req(token).body(datos).put("/preferencias/" + otroConsumidor).then().statusCode(403);
        req(adminToken).get("/preferencias/" + consumidor).then().statusCode(403);
        req(token).body(Map.of("favoritosProductos", List.of(), "favoritosTiendas", List.of(), "lista", List.of(Map.of("productoId", producto, "cantidad", 0, "comprado", false)), "busquedas", Map.of())).put("/preferencias/" + consumidor).then().statusCode(400);
    }
    @Test @Order(5)
    void resenasYSolicitudesRespetanPropietarioYTienda() {
        var r = Map.of("tiendaId", tienda, "puntuacion", 4, "comentario", "Buen servicio");
        req(token).body(r).post("/resenas").then().statusCode(201).body("consumidorId", equalTo(consumidor.intValue()));
        req(token).body(r).post("/resenas").then().statusCode(200);
        req(token).get("/resenas?tiendaId=" + tienda).then().body("size()", equalTo(1));
        req(token).body(Map.of("consumidorId", otroConsumidor, "tiendaId", tienda, "puntuacion", 5, "comentario", "Suplantación")).post("/resenas").then().statusCode(403);
        long id = req(token).body(Map.of("tiendaId", tienda, "descripcion", "Más productos sin lactosa")).post("/solicitudes").then().statusCode(201).extract().jsonPath().getLong("id");
        req(otroToken).get("/solicitudes").then().body("size()", equalTo(0));
        req(token).body(Map.of("estado", "ATENDIDA")).patch("/solicitudes/" + id + "/estado").then().statusCode(403);
        req(adminToken).body(Map.of("estado", "ATENDIDA")).patch("/solicitudes/" + id + "/estado").then().statusCode(200);
    }
    @Test @Order(6)
    void soloElAdministradorAsignadoPuedePublicarPreciosYOfertas() {
        var precio = Map.of("tiendaId", tienda, "productoId", producto, "monto", 25.0);
        req(token).body(precio).post("/precios").then().statusCode(403);
        req(agenteToken).body(precio).post("/precios").then().statusCode(403);
        req(adminToken).body(Map.of("tiendaId", otraTienda, "productoId", producto, "monto", 25.0)).post("/precios").then().statusCode(403);
        req(adminToken).body(precio).post("/precios").then().statusCode(201);
        String fecha = java.time.LocalDate.now().toString();
        var oferta = Map.of("tiendaId", tienda, "productoId", producto, "precioOferta", 20.0, "descripcion", "Oferta prueba", "fechaInicio", fecha, "fechaFin", fecha);
        req(token).body(oferta).post("/ofertas").then().statusCode(403);
        req(adminToken).body(oferta).post("/ofertas").then().statusCode(201);
    }
    @Test @Order(7)
    void reportesYMultasUsanIdentidadRealYTiendasCompatibles() {
        req(token).body(Map.of("consumidorId", otroConsumidor, "tiendaId", tienda, "motivo", "OTRO")).post("/reportes").then().statusCode(403);
        long id = req(token).body(Map.of("tiendaId", tienda, "motivo", "PRECIO_INCORRECTO", "descripcion", "Prueba")).post("/reportes").then().statusCode(201).body("consumidorId", equalTo(consumidor.intValue())).extract().jsonPath().getLong("id");
        req(otroToken).get("/reportes").then().body("size()", equalTo(0));
        req(adminToken).get("/reportes?tiendaId=" + otraTienda).then().statusCode(403);
        req(token).body(Map.of("estado", "RESUELTO")).patch("/reportes/" + id + "/estado").then().statusCode(403);
        req(agenteToken).body(Map.of("estado", "EN_REVISION")).patch("/reportes/" + id + "/estado").then().statusCode(200).body("agenteId", equalTo(agente.intValue()));
        var multa = Map.of("tiendaId", tienda, "reporteId", id, "monto", 123.45, "motivo", "Inconsistencia verificada");
        req(token).body(multa).post("/multas").then().statusCode(403);
        req(adminToken).body(multa).post("/multas").then().statusCode(403);
        req(agenteToken).body(Map.of("tiendaId", otraTienda, "reporteId", id, "monto", 123.45, "motivo", "No corresponde")).post("/multas").then().statusCode(400);
        req(agenteToken).body(multa).post("/multas").then().statusCode(201).body("agenteId", equalTo(agente.intValue()));
        req(token).get("/reportes").then().body("[0].estado", equalTo("RESUELTO"));
        req(token).get("/multas").then().statusCode(403);
    }
    @Test @Order(7)
    void losDestinatariosSeResuelvenEnElServidor() {
        var report=new mx.profeco.mensajeria.EventoProfeco("REPORTE_CREADO","Prueba",tienda,null).paraConsumidor(consumidor);
        io.quarkus.narayana.jta.QuarkusTransaction.requiringNew().run(() -> {
            io.quarkus.arc.Arc.container().instance(mx.profeco.mensajeria.EventoPublisher.class).get().publicar(report);
        });
        assertTrue(report.getDestinatarios().contains(consumidor));assertTrue(report.getDestinatarios().contains(agente));
        assertFalse(report.getDestinatarios().contains(otroConsumidor));assertEquals(3,report.getDestinatarios().size());
        var offer=new mx.profeco.mensajeria.EventoProfeco("OFERTA_PUBLICADA","Oferta",tienda,producto);
        io.quarkus.narayana.jta.QuarkusTransaction.requiringNew().run(() -> {
            io.quarkus.arc.Arc.container().instance(mx.profeco.mensajeria.EventoPublisher.class).get().publicar(offer);
        });
        assertTrue(offer.getDestinatarios().containsAll(List.of(consumidor,otroConsumidor)));
        assertFalse(offer.getDestinatarios().contains(agente));
    }
    @Test @Order(8)
    void perfilSeActualizaSinCambiarElRol() {
        req(token).body(Map.of("nombre", "Nombre actualizado", "correo", "uno@prueba.local", "ubicacion", "Sonora", "rol", "AGENTE_PROFECO")).put("/auth/perfil").then().statusCode(200).body("rol", equalTo("CONSUMIDOR"));
        req(token).get("/auth/me").then().body("nombre", equalTo("Nombre actualizado"));
    }
    @Test @Order(9)
    void cambioDeClaveRevocaOtrasSesionesYLogoutRevocaLaActual() {
        String segundo = req(null).body(Map.of("correo", "dos@prueba.local", "contrasena", CLAVE)).post("/auth/login").then().statusCode(200).extract().cookie(Sesiones.COOKIE);
        String nueva = req(otroToken).body(Map.of("actual", CLAVE, "nueva", "Clave-Nueva-Pruebas-2026")).put("/auth/contrasena").then().statusCode(204).extract().cookie(Sesiones.COOKIE);
        req(segundo).get("/auth/me").then().statusCode(401);
        req(otroToken).get("/auth/me").then().statusCode(401);
        req(nueva).get("/auth/me").then().statusCode(200);
        req(nueva).post("/auth/logout").then().statusCode(204);
        req(nueva).get("/auth/me").then().statusCode(401);
    }
    @Test @Order(10)
    void sesionExpiradaNoDaAcceso() {
        String temporal = req(null).body(Map.of("correo", "uno@prueba.local", "contrasena", CLAVE)).post("/auth/login").then().statusCode(200).extract().cookie(Sesiones.COOKIE);
        QuarkusTransaction.requiringNew().run(() -> { SesionUsuario s = SesionUsuario.find("tokenHash", Sesiones.hash(temporal)).firstResult(); s.expira = Instant.now().minusSeconds(1); });
        req(temporal).get("/auth/me").then().statusCode(401);
    }

    @Test @Order(11)
    void bloqueaTemporalmenteLosIntentosRepetidos() {
        req(null).body(Map.of("nombre", "Cuenta bloqueo", "correo", "bloqueo@prueba.local", "contrasena", CLAVE)).post("/auth/registro").then().statusCode(201);
        for (int i = 0; i < 6; i++) req(null).body(Map.of("correo", "bloqueo@prueba.local", "contrasena", "incorrecta")).post("/auth/login").then().statusCode(401);
        req(null).body(Map.of("correo", "bloqueo@prueba.local", "contrasena", CLAVE)).post("/auth/login").then().statusCode(429);
    }

    @Test @Order(12)
    void verificacionDeSesionAceptaLaCabeceraDelNavegadorSse() {
        req(token).accept("text/event-stream").get("/auth/verificar").then().statusCode(204).header("X-Profeco-User", equalTo(String.valueOf(consumidor)));
        req(null).accept("text/event-stream").get("/auth/verificar").then().statusCode(401);
    }
}
