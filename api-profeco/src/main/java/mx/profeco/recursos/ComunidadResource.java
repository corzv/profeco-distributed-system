package mx.profeco.recursos;
import mx.profeco.seguridad.Acceso;
import mx.profeco.seguridad.UsuarioActual;

import io.quarkus.panache.common.Sort;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import mx.profeco.entidades.*;

// La identidad del consumidor y las tiendas administradas se verifican en el servidor.
@Path("/")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ComunidadResource {
    @jakarta.inject.Inject UsuarioActual actual;
    public record ResenaRequest(Long consumidorId, Long tiendaId, Integer puntuacion, String comentario) {}
    public record SolicitudRequest(Long consumidorId, Long tiendaId, String descripcion) {}
    public record EstadoSolicitudRequest(SolicitudProducto.Estado estado) {}

    @GET @Path("resenas")
    public List<Resena> resenas(@QueryParam("tiendaId") Long tiendaId) {
        return tiendaId == null ? Resena.listAll(Sort.descending("fecha")) : Resena.list("tiendaId", Sort.descending("fecha"), tiendaId);
    }

    @POST @Path("resenas") @Transactional @Acceso("CONSUMIDOR")
    public Response resenar(ResenaRequest d) {
        if (d == null) return error(400, "Envía los datos de la opinión");
        actual.consumidor(d.consumidorId());
        if (!positivo(d.tiendaId()) || d.puntuacion() == null
                || d.puntuacion() < 1 || d.puntuacion() > 5 || !texto(d.comentario(), 1000))
            return error(400, "Indica consumidor, tienda, calificación de 1 a 5 y comentario de hasta 1000 caracteres");
        if (Tienda.findById(d.tiendaId()) == null) return error(404, "La tienda no existe");
        Resena r = Resena.find("consumidorId = ?1 and tiendaId = ?2", actual.id(), d.tiendaId()).firstResult();
        boolean nueva = r == null;
        if (nueva) r = new Resena();
        r.consumidorId = actual.id(); r.tiendaId = d.tiendaId();
        r.puntuacion = d.puntuacion(); r.comentario = d.comentario().trim(); r.fecha = LocalDateTime.now();
        if (nueva) r.persist();
        return Response.status(nueva ? 201 : 200).entity(r).build();
    }

    @GET @Path("solicitudes") @Acceso({"CONSUMIDOR", "ADMIN_TIENDA"})
    public List<SolicitudProducto> solicitudes(@QueryParam("tiendaId") Long tiendaId) {
        if (actual.es("CONSUMIDOR")) return tiendaId == null
                ? SolicitudProducto.list("consumidorId", Sort.descending("fecha"), actual.id())
                : SolicitudProducto.list("consumidorId = ?1 and tiendaId = ?2", Sort.descending("fecha"), actual.id(), tiendaId);
        if (tiendaId != null) { actual.tienda(tiendaId); return SolicitudProducto.list("tiendaId", Sort.descending("fecha"), tiendaId); }
        return actual.tiendas().isEmpty() ? List.of() : SolicitudProducto.list("tiendaId in ?1", Sort.descending("fecha"), actual.tiendas());
    }

    @POST @Path("solicitudes") @Transactional @Acceso("CONSUMIDOR")
    public Response solicitar(SolicitudRequest d) {
        if (d == null) return error(400, "Envía los datos de la solicitud");
        actual.consumidor(d.consumidorId());
        if (!positivo(d.tiendaId()) || !texto(d.descripcion(), 1000))
            return error(400, "Indica consumidor, tienda y una solicitud de hasta 1000 caracteres");
        if (Tienda.findById(d.tiendaId()) == null) return error(404, "La tienda no existe");
        SolicitudProducto s = new SolicitudProducto();
        s.consumidorId = actual.id(); s.tiendaId = d.tiendaId(); s.descripcion = d.descripcion().trim();
        s.estado = SolicitudProducto.Estado.PENDIENTE; s.fecha = LocalDateTime.now(); s.persist();
        return Response.status(201).entity(s).build();
    }

    @PATCH @Path("solicitudes/{id}/estado") @Transactional @Acceso("ADMIN_TIENDA")
    public Response actualizar(@PathParam("id") Long id, EstadoSolicitudRequest d) {
        if (d == null || d.estado() == null) return error(400, "Indica el estado de la solicitud");
        SolicitudProducto s = SolicitudProducto.findById(id);
        if (s == null) return error(404, "La solicitud no existe");
        actual.tienda(s.tiendaId);
        s.estado = d.estado();
        return Response.ok(s).build();
    }

    static boolean positivo(Long id) { return id != null && id > 0; }
    static boolean texto(String s, int max) { return s != null && !s.isBlank() && s.length() <= max; }
    static Response error(int status, String mensaje) { return Response.status(status).entity(Map.of("mensaje", mensaje)).build(); }
}
