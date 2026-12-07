package mx.profeco.mensajeria;

import io.smallrye.reactive.messaging.rabbitmq.OutgoingRabbitMQMetadata;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Event;
import jakarta.enterprise.event.Observes;
import jakarta.enterprise.event.TransactionPhase;
import jakarta.inject.Inject;
import org.eclipse.microprofile.reactive.messaging.Channel;
import org.eclipse.microprofile.reactive.messaging.Emitter;
import org.eclipse.microprofile.reactive.messaging.Message;
import org.eclipse.microprofile.reactive.messaging.Metadata;
import org.jboss.logging.Logger;

@ApplicationScoped
public class EventoPublisher {
    private static final Logger LOG = Logger.getLogger(EventoPublisher.class);

    @Inject
    @Channel("eventos")
    Emitter<EventoProfeco> emitter;

    @Inject
    Event<EventoProfeco> eventoConfirmado;

    public void publicar(EventoProfeco evento) {
        java.util.Set<Long> ids = new java.util.TreeSet<>();
        if (EventoProfeco.OFERTA_PUBLICADA.equals(evento.getTipo())) {
            mx.profeco.entidades.Consumidor.<mx.profeco.entidades.Consumidor>listAll().forEach(u -> ids.add(u.id));
        } else {
            mx.profeco.entidades.AgenteProfeco.<mx.profeco.entidades.AgenteProfeco>listAll().forEach(u -> ids.add(u.id));
            mx.profeco.entidades.AdminTienda.<mx.profeco.entidades.AdminTienda>listAll().stream()
                .filter(u -> u.tiendas.stream().anyMatch(t -> t.getId().equals(evento.getTiendaId())))
                .forEach(u -> ids.add(u.id));
            if (evento.getConsumidorId() != null) ids.add(evento.getConsumidorId());
        }
        evento.setDestinatarios(java.util.List.copyOf(ids));
        eventoConfirmado.fire(evento);
    }

    void enviarTrasCommit(@Observes(during = TransactionPhase.AFTER_SUCCESS) EventoProfeco evento) {
        OutgoingRabbitMQMetadata metadata = OutgoingRabbitMQMetadata.builder()
                .withRoutingKey(evento.getTipo())
                .withContentType("application/json")
                .withDeliveryMode(2)
                .build();

        emitter.send(Message.of(evento, Metadata.of(metadata)));
        LOG.infof("Evento %s enviado a RabbitMQ: %s", evento.getTipo(), evento.getMensaje());
    }
}
