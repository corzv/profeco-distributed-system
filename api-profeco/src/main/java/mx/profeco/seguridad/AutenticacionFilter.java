package mx.profeco.seguridad;

import jakarta.annotation.Priority;
import jakarta.inject.Inject;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.container.*;
import jakarta.ws.rs.core.*;
import jakarta.ws.rs.ext.Provider;
import java.util.Arrays;

// Los recursos de la API son síncronos: el filtro y JDBC se ejecutan en worker threads.
@Provider @Priority(Priorities.AUTHENTICATION)
public class AutenticacionFilter implements ContainerRequestFilter, ContainerResponseFilter {
    @Context ResourceInfo info;
    @Inject Sesiones sesiones;
    @Inject UsuarioActual actual;
    @Override public void filter(ContainerRequestContext ctx) {
        if (!java.util.Set.of("GET", "HEAD", "OPTIONS").contains(ctx.getMethod())) {
            if (!"1".equals(ctx.getHeaderString("X-Profeco-Request")) || "cross-site".equals(ctx.getHeaderString("Sec-Fetch-Site")))
                throw UsuarioActual.error(403, "La solicitud no tiene la protección de origen requerida");
        }
        boolean publico = info.getResourceMethod().isAnnotationPresent(Publico.class) || info.getResourceClass().isAnnotationPresent(Publico.class);
        if (publico) return;
        Cookie cookie = ctx.getCookies().get(Sesiones.COOKIE);
        var usuario = sesiones.autenticar(cookie == null ? null : cookie.getValue());
        if (usuario == null) throw UsuarioActual.error(401, "Tu sesión terminó. Inicia sesión nuevamente");
        actual.establecer(usuario);
        Acceso acceso = info.getResourceMethod().getAnnotation(Acceso.class);
        if (acceso == null) acceso = info.getResourceClass().getAnnotation(Acceso.class);
        if (acceso != null && !Arrays.asList(acceso.value()).contains(usuario.rol())) throw UsuarioActual.error(403, "Tu cuenta no tiene permiso para realizar esta operación");
    }
    @Override public void filter(ContainerRequestContext request, ContainerResponseContext response) {
        response.getHeaders().putSingle("Cache-Control", "no-store");
    }
}
