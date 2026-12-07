package mx.profeco.notificaciones;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import java.nio.charset.StandardCharsets;
import java.util.*;
@ApplicationScoped
public class Bandeja {
    @Transactional
    public List<Notificacion> guardar(EventoProfeco e) {
        if (EventoProcesado.findById(e.eventoId()) != null) return List.of();
        EventoProcesado procesado = new EventoProcesado(); procesado.id=e.eventoId(); procesado.persistAndFlush();
        List<Notificacion> nuevos = new ArrayList<>();
        for (Long usuario : e.destinatarios()) {
            Notificacion n = new Notificacion(); n.id=UUID.nameUUIDFromBytes((e.eventoId()+":"+usuario).getBytes(StandardCharsets.UTF_8)).toString();
            n.eventoId=e.eventoId(); n.usuarioId=usuario; n.tipo=e.tipo().name(); n.mensaje=e.mensaje(); n.fecha=e.fecha();
            n.tiendaId=e.tiendaId(); n.productoId=e.productoId(); n.persist(); nuevos.add(n);
            for (SuscripcionPush s : SuscripcionPush.<SuscripcionPush>list("usuarioId",usuario)) {
                EntregaPush trabajo = new EntregaPush(); trabajo.notificacionId=n.id; trabajo.suscripcionId=s.id; trabajo.usuarioId=usuario; trabajo.persist();
            }
        }
        return nuevos;
    }
}
