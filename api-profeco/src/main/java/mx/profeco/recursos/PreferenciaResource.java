package mx.profeco.recursos;
import mx.profeco.seguridad.Acceso;
import mx.profeco.seguridad.UsuarioActual;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.*;
import java.util.List;
import java.util.Map;
import mx.profeco.entidades.PreferenciaConsumidor;
import mx.profeco.entidades.Producto;
import mx.profeco.entidades.Tienda;

@Path("preferencias/{consumidorId}")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@Acceso("CONSUMIDOR")
public class PreferenciaResource {
    @Inject UsuarioActual actual;
    public record Item(Long productoId, Integer cantidad, Boolean comprado) {}
    public record Preferencias(List<Long> favoritosProductos, List<Long> favoritosTiendas, List<Item> lista, Map<String, Integer> busquedas) {}
    @Inject ObjectMapper mapper;

    @GET
    public Response obtener(@PathParam("consumidorId") Long id) throws JsonProcessingException {
        actual.consumidor(id);
        if (!ComunidadResource.positivo(id)) return ComunidadResource.error(400, "Consumidor inválido");
        PreferenciaConsumidor p = PreferenciaConsumidor.findById(id);
        return Response.ok(p == null ? new Preferencias(List.of(), List.of(), List.of(), Map.of())
                : mapper.readValue(p.datos, Preferencias.class)).build();
    }

    @PUT @Transactional
    public Response guardar(@PathParam("consumidorId") Long id, Preferencias d) throws JsonProcessingException {
        actual.consumidor(id);
        if (!ComunidadResource.positivo(id) || d == null || d.favoritosProductos() == null || d.favoritosTiendas() == null
                || d.lista() == null || d.busquedas() == null || d.favoritosProductos().size() > 500
                || d.favoritosTiendas().size() > 500 || d.lista().size() > 500 || d.busquedas().size() > 200)
            return ComunidadResource.error(400, "Preferencias inválidas o demasiado grandes");
        if (d.favoritosProductos().stream().anyMatch(v -> !ComunidadResource.positivo(v) || Producto.findById(v) == null)
                || d.favoritosTiendas().stream().anyMatch(v -> !ComunidadResource.positivo(v) || Tienda.findById(v) == null)
                || d.lista().stream().anyMatch(v -> v == null || !ComunidadResource.positivo(v.productoId())
                    || Producto.findById(v.productoId()) == null || v.cantidad() == null || v.cantidad() < 1
                    || v.cantidad() > 999 || v.comprado() == null)
                || d.busquedas().entrySet().stream().anyMatch(v -> v.getKey() == null || v.getKey().isBlank()
                    || v.getKey().length() > 100 || v.getValue() == null || v.getValue() < 0))
            return ComunidadResource.error(400, "Revisa los productos, tiendas, cantidades y búsquedas de tus preferencias");
        PreferenciaConsumidor p = PreferenciaConsumidor.findById(id);
        boolean nueva = p == null;
        if (nueva) { p = new PreferenciaConsumidor(); p.consumidorId = id; }
        String datos = mapper.writeValueAsString(d);
        if (datos.length() > 60000) return ComunidadResource.error(400, "Preferencias demasiado grandes");
        p.datos = datos;
        if (nueva) p.persist();
        return Response.ok(d).build();
    }
}
