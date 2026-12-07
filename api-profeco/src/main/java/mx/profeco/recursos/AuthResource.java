package mx.profeco.recursos;

import io.quarkus.elytron.security.common.BcryptUtil;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.*;
import java.util.List;
import mx.profeco.entidades.*;
import mx.profeco.seguridad.*;

@Path("/auth") @Produces(MediaType.APPLICATION_JSON) @Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {
    public record Registro(String nombre, String correo, String contrasena, String ubicacion) {}
    public record Login(String correo, String contrasena) {}
    public record Perfil(String nombre, String correo, String ubicacion) {}
    public record Clave(String actual, String nueva) {}
    public record Cuenta(Long id, String nombre, String correo, String rol, String ubicacion, String puesto, String numeroEmpleado, List<Long> tiendaIds) {}
    @Inject Sesiones sesiones;
    @Inject UsuarioActual actual;
    public static Cuenta cuenta(Usuario u) {
        return new Cuenta(u.id, u.nombre, u.correo, u.rol(), u instanceof Consumidor c ? c.ubicacion : null,
                u instanceof AdminTienda a ? a.puesto : null, u instanceof AgenteProfeco a ? a.numeroEmpleado : null,
                u instanceof AdminTienda a ? a.tiendas.stream().map(Tienda::getId).sorted().toList() : List.of());
    }
    @POST @Path("registro") @Publico @Transactional
    public Response registro(Registro d) {
        if (d == null || !ComunidadResource.texto(d.nombre(), 100) || !Sesiones.correoValido(Sesiones.correo(d.correo()))
                || !Sesiones.claveValida(d.contrasena()) || (d.ubicacion() != null && d.ubicacion().length() > 200))
            return ComunidadResource.error(400, "Indica nombre, correo válido y contraseña de al menos 12 caracteres (máximo 72 bytes)");
        if (Usuario.count("correo", Sesiones.correo(d.correo())) > 0) return ComunidadResource.error(409, "Ese correo ya está registrado");
        Consumidor u = new Consumidor(); u.nombre = d.nombre().trim(); u.correo = Sesiones.correo(d.correo());
        u.contrasena = BcryptUtil.bcryptHash(d.contrasena(), 12); u.ubicacion = d.ubicacion(); u.persistAndFlush();
        return Response.status(201).cookie(sesiones.cookie(sesiones.crear(u), false)).entity(cuenta(u)).build();
    }
    @POST @Path("login") @Publico
    public Response login(Login d) {
        if (d == null || !Sesiones.correoValido(Sesiones.correo(d.correo())) || d.contrasena() == null || d.contrasena().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
            return ComunidadResource.error(401, "Correo o contraseña incorrectos");
        var resultado = sesiones.login(Sesiones.correo(d.correo()), d.contrasena());
        if (resultado.bloqueado()) return ComunidadResource.error(429, "Demasiados intentos. Espera cinco minutos e inténtalo de nuevo");
        if (resultado.usuario() == null) return ComunidadResource.error(401, "Correo o contraseña incorrectos");
        return Response.ok(cuenta(resultado.usuario())).cookie(sesiones.cookie(resultado.token(), false)).build();
    }
    @GET @Path("me") public Cuenta me() { return cuenta(actual.obtener()); }
    @GET @Path("verificar") @Produces(MediaType.WILDCARD) public Response verificar() { return Response.noContent().header("X-Profeco-User", actual.id()).build(); }
    @POST @Path("logout") @Publico
    public Response logout(@CookieParam(Sesiones.COOKIE) String token) {
        sesiones.cerrar(token); return Response.noContent().cookie(sesiones.cookie("", true)).build();
    }
    @PUT @Path("perfil") @Transactional
    public Response perfil(Perfil d) {
        if (d == null || !ComunidadResource.texto(d.nombre(), 100) || !Sesiones.correoValido(Sesiones.correo(d.correo()))
                || (d.ubicacion() != null && d.ubicacion().length() > 200)) return ComunidadResource.error(400, "Nombre, correo o ubicación inválidos");
        Usuario u = actual.obtener(); String correo = Sesiones.correo(d.correo());
        if (Usuario.count("correo = ?1 and id <> ?2", correo, u.id) > 0) return ComunidadResource.error(409, "Ese correo ya está registrado");
        u.nombre = d.nombre().trim(); u.correo = correo; if (u instanceof Consumidor c) c.ubicacion = d.ubicacion();
        return Response.ok(cuenta(u)).build();
    }
    @PUT @Path("contrasena") @Transactional
    public Response clave(Clave d) {
        if (d == null || !Sesiones.claveValida(d.nueva()) || d.actual() == null || d.actual().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
            return ComunidadResource.error(400, "La contraseña nueva debe tener al menos 12 caracteres (máximo 72 bytes)");
        Usuario u = actual.obtener();
        if (!BcryptUtil.matches(d.actual(), u.contrasena)) return ComunidadResource.error(400, "La contraseña actual no es correcta");
        u.contrasena = BcryptUtil.bcryptHash(d.nueva(), 12); SesionUsuario.delete("usuario", u);
        return Response.noContent().cookie(sesiones.cookie(sesiones.crear(u), false)).build();
    }
}
