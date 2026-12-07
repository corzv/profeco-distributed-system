package mx.profeco.notificaciones;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.*;
import jakarta.ws.rs.ext.*;
import java.util.Map;
@Provider
public class Errores implements ExceptionMapper<WebApplicationException> {
    public Response toResponse(WebApplicationException e) {
        return Response.status(e.getResponse().getStatus()).type(MediaType.APPLICATION_JSON)
            .header("Cache-Control","no-store").entity(Map.of("mensaje",e.getMessage()==null?"No se pudo completar la operación":e.getMessage())).build();
    }
}
