package mx.profeco.notificaciones;
import jakarta.annotation.Priority;
import jakarta.ws.rs.*;
import jakarta.ws.rs.container.*;
import jakarta.ws.rs.core.*;
import jakarta.ws.rs.ext.Provider;
import java.util.*;
@Provider @Priority(1000)
public class Identidad implements ContainerRequestFilter,ContainerResponseFilter {
    public static long usuario(String valor) {
        try { long id=Long.parseLong(valor); if(id>0) return id; } catch(Exception ignored) {}
        throw new NotAuthorizedException("Sesión requerida");
    }
    public void filter(ContainerRequestContext c) {
        usuario(c.getHeaderString("X-Profeco-User"));
        if(!Set.of("GET","HEAD","OPTIONS").contains(c.getMethod()) &&
           (!"1".equals(c.getHeaderString("X-Profeco-Request")) || "cross-site".equals(c.getHeaderString("Sec-Fetch-Site"))))
            throw new ForbiddenException("Origen no permitido");
    }
    public void filter(ContainerRequestContext c,ContainerResponseContext r) { r.getHeaders().putSingle("Cache-Control","no-store"); }
}
