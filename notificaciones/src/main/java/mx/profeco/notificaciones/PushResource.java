package mx.profeco.notificaciones;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import nl.martijndwars.webpush.Notification;
@Path("/notificaciones/push") @Produces(MediaType.APPLICATION_JSON) @Consumes(MediaType.APPLICATION_JSON)
public class PushResource {
    @Inject WebPush push;
    public record Keys(String p256dh,String auth) {}
    public record Suscripcion(String endpoint,Keys keys) {}
    public record Baja(String endpoint) {}
    static String hash(String endpoint) {
        try {return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(endpoint.getBytes(StandardCharsets.UTF_8)));}
        catch(Exception e){throw new IllegalStateException(e);}
    }
    @GET @Path("/clave") public Map<String,String> clave() {return Map.of("publicKey",push.publica());}
    @POST @Path("/suscripciones") @Transactional
    public Response suscribir(@HeaderParam("X-Profeco-User") String user,Suscripcion body) {
        long id=Identidad.usuario(user);
        if(body==null||body.endpoint()==null||body.endpoint().length()>4096||!WebPush.endpointValido(body.endpoint())||body.keys()==null)
            throw new BadRequestException("Suscripción inválida");
        try {
            if(Base64.getUrlDecoder().decode(body.keys().p256dh()).length!=65 || Base64.getUrlDecoder().decode(body.keys().auth()).length!=16) throw new IllegalArgumentException();
            new Notification(body.endpoint(),body.keys().p256dh(),body.keys().auth(),new byte[0]);
        } catch(Exception e){throw new BadRequestException("Claves de suscripción inválidas");}
        String key=hash(body.endpoint()); SuscripcionPush s=SuscripcionPush.findById(key);
        if(s!=null && s.usuarioId!=id) throw new ClientErrorException("Desactiva la suscripción de la cuenta anterior en este navegador",409);
        if(s==null){s=new SuscripcionPush();s.id=key;s.usuarioId=id;}
        s.endpoint=body.endpoint();s.p256dh=body.keys().p256dh();s.auth=body.keys().auth();s.actualizada=java.time.Instant.now();s.persist();
        return Response.noContent().build();
    }
    @POST @Path("/baja") @Transactional
    public Response baja(@HeaderParam("X-Profeco-User") String user,Baja body) {
        if(body==null||body.endpoint()==null||body.endpoint().length()>4096)throw new BadRequestException();
        SuscripcionPush.delete("id = ?1 and usuarioId = ?2",hash(body.endpoint()),Identidad.usuario(user));
        return Response.noContent().build();
    }
}
