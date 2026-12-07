package mx.profeco.notificaciones;
import io.smallrye.mutiny.Multi;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.*;
import java.time.Duration;
import java.util.*;
import org.jboss.resteasy.reactive.RestStreamElementType;
@Path("/notificaciones") @Produces(MediaType.APPLICATION_JSON) @Consumes(MediaType.APPLICATION_JSON)
public class NotificacionResource {
    @Inject NotificacionBroadcaster broadcaster;
    @GET public List<Notificacion.Aviso> listar(@HeaderParam("X-Profeco-User") String user,@QueryParam("pagina") @DefaultValue("0") int pagina) {
        if(pagina<0) throw new BadRequestException();
        return Notificacion.<Notificacion>find("usuarioId = ?1 order by fecha desc, id desc",Identidad.usuario(user)).page(pagina,100).list().stream().map(Notificacion::aviso).toList();
    }
    @PATCH @Path("/{id}/leida") @Transactional
    public Response leida(@HeaderParam("X-Profeco-User") String user,@PathParam("id") String id) {
        Notificacion n=Notificacion.find("id = ?1 and usuarioId = ?2",id,Identidad.usuario(user)).firstResult();
        if(n==null) throw new NotFoundException(); n.leido=true; return Response.noContent().build();
    }
    @PATCH @Path("/leidas") @Transactional
    public Response todas(@HeaderParam("X-Profeco-User") String user) {
        Notificacion.update("leido = true where usuarioId = ?1",Identidad.usuario(user));return Response.noContent().build();
    }
    @GET @Path("/stream") @Produces(MediaType.SERVER_SENT_EVENTS) @RestStreamElementType(MediaType.APPLICATION_JSON)
    public Multi<Notificacion.Aviso> stream(@HeaderParam("X-Profeco-User") String user) {
        // Revalidate the session at the Gateway at least once per minute.
        return broadcaster.stream(Identidad.usuario(user)).select().first(Duration.ofSeconds(60));
    }
}
