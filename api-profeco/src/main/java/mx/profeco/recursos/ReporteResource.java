package mx.profeco.recursos;
import mx.profeco.seguridad.Acceso;
import mx.profeco.seguridad.UsuarioActual;

import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PATCH;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;
import java.util.Map;
import mx.profeco.dto.EstadoReporteRequest;
import mx.profeco.dto.ReporteRequest;
import mx.profeco.entidades.Reporte;
import mx.profeco.mensajeria.EventoProfeco;
import mx.profeco.mensajeria.EventoPublisher;

@Path("/reportes")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ReporteResource {
    @Inject
    EventoPublisher publisher;
    @Inject UsuarioActual actual;

    @GET
    public List<Reporte> listar(@QueryParam("tiendaId") Long tiendaId) {
        if (actual.es("CONSUMIDOR")) return tiendaId == null ? Reporte.list("consumidorId", actual.id())
                : Reporte.list("consumidorId = ?1 and tiendaId = ?2", actual.id(), tiendaId);
        if (actual.es("ADMIN_TIENDA")) {
            if (tiendaId != null) { actual.tienda(tiendaId); return Reporte.list("tiendaId", tiendaId); }
            return actual.tiendas().isEmpty() ? List.of() : Reporte.list("tiendaId in ?1", actual.tiendas());
        }
        return tiendaId == null ? Reporte.listAll() : Reporte.list("tiendaId", tiendaId);
    }

    @POST
    @Acceso("CONSUMIDOR")
    @Transactional
    public Response crear(ReporteRequest datos) {
        if (datos == null || datos.motivo == null) {
            return error(Response.Status.BAD_REQUEST, "Envía el motivo del reporte");
        }
        actual.consumidor(datos.consumidorId);
        if (datos.tiendaId == null || datos.tiendaId <= 0) {
            return error(Response.Status.BAD_REQUEST, "Envía consumidorId y tiendaId");
        }

        if (mx.profeco.entidades.Tienda.findById(datos.tiendaId) == null) return error(Response.Status.NOT_FOUND, "La tienda no existe");
        if (datos.productoId != null && mx.profeco.entidades.Producto.findById(datos.productoId) == null) return error(Response.Status.NOT_FOUND, "El producto no existe");
        if (datos.descripcion != null && datos.descripcion.length() > 500) return error(Response.Status.BAD_REQUEST, "La descripción admite hasta 500 caracteres");
        Reporte reporte = new Reporte(datos.motivo, datos.descripcion,
                actual.id(), datos.tiendaId, datos.productoId);
        reporte.persist();

        String mensaje = "Nuevo reporte de inconsistencia contra tienda " + datos.tiendaId;
        EventoProfeco evento = new EventoProfeco(EventoProfeco.REPORTE_CREADO, mensaje,
                datos.tiendaId, datos.productoId);
        publisher.publicar(evento.paraConsumidor(actual.id()));

        return Response.status(Response.Status.CREATED).entity(reporte).build();
    }

    @PATCH
    @Acceso("AGENTE_PROFECO")
    @Path("/{id}/estado")
    @Transactional
    public Response actualizarEstado(@PathParam("id") Long id, EstadoReporteRequest datos) {
        if (datos == null || datos.estado == null) {
            return error(Response.Status.BAD_REQUEST, "Envía el nuevo estado");
        }

        Reporte reporte = Reporte.findById(id);
        if (reporte == null) {
            return error(Response.Status.NOT_FOUND, "No existe el reporte " + id);
        }

        if (datos.agenteId != null && datos.agenteId.longValue() != actual.id()) throw UsuarioActual.error(403, "No puedes suplantar a otro agente");
        reporte.setEstado(datos.estado);
        reporte.setAgenteId(actual.id());
        publisher.publicar(new EventoProfeco("REPORTE_ACTUALIZADO", "El reporte #" + id + " cambió a " + datos.estado,
                reporte.getTiendaId(), reporte.getProductoId()).paraConsumidor(reporte.getConsumidorId()));

        return Response.ok(reporte).build();
    }

    private Response error(Response.Status status, String mensaje) {
        return Response.status(status).entity(Map.of("mensaje", mensaje)).build();
    }
}
