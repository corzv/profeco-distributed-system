package mx.profeco.notificaciones;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.vertx.core.json.JsonObject;
import io.smallrye.reactive.messaging.annotations.Blocking;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import java.util.concurrent.CompletionStage;
import org.eclipse.microprofile.reactive.messaging.*;
import org.jboss.logging.Logger;
@ApplicationScoped
public class EventoConsumer {
    private static final Logger LOG=Logger.getLogger(EventoConsumer.class);
    @Inject ObjectMapper mapper;
    @Inject Bandeja bandeja;
    @Inject NotificacionBroadcaster broadcaster;
    @Incoming("eventos") @Blocking
    public CompletionStage<Void> consumir(Message<JsonObject> message) {
        try {
            EventoProfeco e=mapper.readValue(message.getPayload().encode(),EventoProfeco.class);
            // The transaction commits before ACK and before publishing to live clients.
            for(Notificacion n:bandeja.guardar(e)) broadcaster.publicar(n);
            return message.ack();
        } catch(Exception error) {
            LOG.warn("No se pudo persistir el evento; se rechaza a la DLQ",error);
            return message.nack(error);
        }
    }
}
