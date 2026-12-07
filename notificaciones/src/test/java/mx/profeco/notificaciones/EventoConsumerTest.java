package mx.profeco.notificaciones;
import static org.junit.jupiter.api.Assertions.*;
import static org.hamcrest.Matchers.*;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.restassured.RestAssured;
import io.vertx.core.json.JsonObject;
import jakarta.inject.Inject;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import org.eclipse.microprofile.reactive.messaging.Message;
import org.junit.jupiter.api.*;
@QuarkusTest
class EventoConsumerTest {
    @Inject EventoConsumer consumer;
    @Inject Bandeja bandeja;
    @Inject NotificacionBroadcaster broadcaster;
    @Inject WebPush webPush;
    EventoProfeco evento() {return new EventoProfeco(UUID.randomUUID().toString(),EventoProfeco.Tipo.REPORTE_CREADO,"Reporte privado",1L,2L,LocalDateTime.now(),List.of(11L,22L));}
    @BeforeEach void limpiar() {QuarkusTransaction.requiringNew().run(() -> {EntregaPush.deleteAll();SuscripcionPush.deleteAll();Notificacion.deleteAll();EventoProcesado.deleteAll();});}
    @Test void guardaAntesDelAckYNoDuplicaReentregas() throws Exception {
        var e=evento(); var mapper=new com.fasterxml.jackson.databind.ObjectMapper().findAndRegisterModules();
        var ack=new AtomicBoolean(); var json=new JsonObject(mapper.writeValueAsString(e));
        consumer.consumir(Message.of(json,()->{assertEquals(2,Notificacion.count());ack.set(true);return CompletableFuture.completedFuture(null);})).toCompletableFuture().join();
        assertTrue(ack.get());consumer.consumir(Message.of(json)).toCompletableFuture().join();assertEquals(2,Notificacion.count());
    }
    @Test void historialYLecturaNoPermitenAccederAOtroUsuario() {
        var notices=bandeja.guardar(evento());var id=notices.stream().filter(n->n.usuarioId==11).findFirst().orElseThrow().id;
        RestAssured.given().header("X-Profeco-User","11").get("/notificaciones").then().statusCode(200).body("size()",is(1)).body("[0].leido",is(false));
        RestAssured.given().header("X-Profeco-User","33").get("/notificaciones").then().statusCode(200).body("size()",is(0));
        RestAssured.given().header("X-Profeco-User","22").header("X-Profeco-Request","1").patch("/notificaciones/"+id+"/leida").then().statusCode(404);
        RestAssured.given().header("X-Profeco-User","11").patch("/notificaciones/"+id+"/leida").then().statusCode(403);
        RestAssured.given().header("X-Profeco-User","11").header("X-Profeco-Request","1").patch("/notificaciones/"+id+"/leida").then().statusCode(204);
        RestAssured.given().header("X-Profeco-User","11").get("/notificaciones").then().body("[0].leido",is(true));
        RestAssured.given().get("/notificaciones").then().statusCode(401);
    }
    @Test void sseFiltraPorDestinatario() {
        var uno=new ArrayList<Notificacion.Aviso>();var otro=new ArrayList<Notificacion.Aviso>();
        var a=broadcaster.stream(11).subscribe().with(uno::add);var b=broadcaster.stream(33).subscribe().with(otro::add);
        try {bandeja.guardar(evento()).forEach(broadcaster::publicar);assertEquals(1,uno.size());assertTrue(otro.isEmpty());}finally{a.cancel();b.cancel();}
    }
    @Test void rechazaEventosSinDestinatariosYNoConfirma() {
        var nack=new AtomicBoolean();consumer.consumir(Message.of(new JsonObject().put("tipo","MULTA_APLICADA"),
            ()->CompletableFuture.failedFuture(new AssertionError("No debe confirmar")),
            error->{nack.set(true);return CompletableFuture.completedFuture(null);})).toCompletableFuture().join();
        assertTrue(nack.get());assertEquals(0,Notificacion.count());
    }
    @Test void clavesVapidPersistenYSePuedeCifrarUnPush() throws Exception {
        String antes=webPush.publica();webPush.iniciar(null);assertEquals(antes,webPush.publica());
        var pair=java.security.KeyPairGenerator.getInstance("EC","BC");pair.initialize(new java.security.spec.ECGenParameterSpec("secp256r1"));
        String p=Base64.getUrlEncoder().withoutPadding().encodeToString(((org.bouncycastle.jce.interfaces.ECPublicKey)pair.generateKeyPair().getPublic()).getQ().getEncoded(false));
        String auth=Base64.getUrlEncoder().withoutPadding().encodeToString(new byte[16]);
        var clave=(VapidClave)VapidClave.findById(1L);
        var notification=new nl.martijndwars.webpush.Notification("https://fcm.googleapis.com/fcm/send/prueba",p,auth,"Aviso");
        var req=new PushSigner(clave.publica,clave.privada,"mailto:test@example.org").preparar(notification);
        assertTrue(req.getBody().length>5);assertTrue(req.getHeaders().containsKey("Authorization"));
        RestAssured.given().header("X-Profeco-User","11").header("X-Profeco-Request","1").contentType("application/json")
            .body(Map.of("endpoint","https://fcm.googleapis.com/fcm/send/prueba","keys",Map.of("p256dh",p,"auth",auth)))
            .post("/notificaciones/push/suscripciones").then().statusCode(204);
        bandeja.guardar(evento());assertEquals(1,EntregaPush.count());
        RestAssured.given().header("X-Profeco-User","22").header("X-Profeco-Request","1").contentType("application/json")
            .body(Map.of("endpoint","https://fcm.googleapis.com/fcm/send/prueba","keys",Map.of("p256dh",p,"auth",auth)))
            .post("/notificaciones/push/suscripciones").then().statusCode(409);
        assertFalse(WebPush.endpointValido("https://localhost/admin"));assertFalse(WebPush.endpointValido("https://fcm.googleapis.com.evil.test/a"));
    }
    @Test void reintentaFallosYRetiraSuscripcionesVencidasSinPerderLaBandeja() {
        QuarkusTransaction.requiringNew().run(()->{
            var sub=new SuscripcionPush();sub.id="sub-prueba";sub.usuarioId=11L;sub.endpoint="https://fcm.googleapis.com/a";sub.p256dh="test";sub.auth="test";sub.persist();
        });
        bandeja.guardar(evento());
        WebPush fallo=new WebPush(){@Override protected int enviar(SuscripcionPush s,VapidClave c){return 503;}};
        QuarkusTransaction.requiringNew().run(fallo::enviarPendientes);
        var intento=(EntregaPush)EntregaPush.findAll().firstResult();assertEquals(1,intento.intentos);assertFalse(intento.terminada);assertTrue(intento.siguiente.isAfter(java.time.Instant.now()));
        QuarkusTransaction.requiringNew().run(()->EntregaPush.update("siguiente = ?1",java.time.Instant.now().minusSeconds(1)));
        WebPush vencida=new WebPush(){@Override protected int enviar(SuscripcionPush s,VapidClave c){return 410;}};
        QuarkusTransaction.requiringNew().run(vencida::enviarPendientes);
        assertEquals(0,SuscripcionPush.count());assertEquals(2,Notificacion.count());
        assertTrue(QuarkusTransaction.requiringNew().call(()->((EntregaPush)EntregaPush.findAll().firstResult()).terminada));
    }

}
