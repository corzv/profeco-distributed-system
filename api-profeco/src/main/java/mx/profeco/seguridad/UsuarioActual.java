package mx.profeco.seguridad;

import jakarta.enterprise.context.RequestScoped;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.*;
import java.util.Map;
import mx.profeco.entidades.*;

@RequestScoped
public class UsuarioActual {
    private Usuario usuario;
    public void establecer(Usuario usuario) { this.usuario = usuario; }
    public Usuario obtener() { if (usuario == null) throw error(401, "Inicia sesión para continuar"); Usuario vigente = Usuario.findById(usuario.id); if (vigente == null) throw error(401, "Tu cuenta ya no está disponible"); return vigente; }
    public long id() { return obtener().id; }
    public boolean es(String rol) { return obtener().rol().equals(rol); }
    public void consumidor(Long enviado) {
        if (!es("CONSUMIDOR")) throw error(403, "Esta operación requiere una cuenta de consumidor");
        if (enviado != null && enviado.longValue() != id()) throw error(403, "No puedes operar con el identificador de otra persona");
    }
    public void tienda(Long tiendaId) {
        if (!(obtener() instanceof AdminTienda admin) || tiendaId == null
                || admin.tiendas.stream().noneMatch(t -> t.getId().equals(tiendaId)))
            throw error(403, "Solo puedes administrar las tiendas asignadas a tu cuenta");
    }
    public java.util.List<Long> tiendas() {
        return obtener() instanceof AdminTienda a ? a.tiendas.stream().map(Tienda::getId).sorted().toList() : java.util.List.of();
    }
    public static WebApplicationException error(int status, String message) {
        return new WebApplicationException(Response.status(status).type(MediaType.APPLICATION_JSON).entity(Map.of("mensaje", message)).build());
    }
}
