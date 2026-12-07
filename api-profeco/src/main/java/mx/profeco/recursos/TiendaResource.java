package mx.profeco.recursos;

import io.quarkus.panache.common.Sort;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;
import mx.profeco.entidades.Tienda;

@Path("/tiendas")
@Produces(MediaType.APPLICATION_JSON)
public class TiendaResource {
    @GET
    public List<Tienda> listar() { return Tienda.listAll(Sort.by("nombre")); }
}
