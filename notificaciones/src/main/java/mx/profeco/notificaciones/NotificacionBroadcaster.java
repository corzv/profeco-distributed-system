package mx.profeco.notificaciones;
import io.smallrye.mutiny.Multi;
import io.smallrye.mutiny.operators.multi.processors.BroadcastProcessor;
import jakarta.enterprise.context.ApplicationScoped;
@ApplicationScoped
public class NotificacionBroadcaster {
    private final BroadcastProcessor<Notificacion> eventos=BroadcastProcessor.create();
    public Multi<Notificacion.Aviso> stream(long usuario) { return eventos.select().where(n -> n.usuarioId==usuario).map(Notificacion::aviso); }
    public void publicar(Notificacion n) { eventos.onNext(n); }
}
