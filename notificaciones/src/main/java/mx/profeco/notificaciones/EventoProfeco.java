package mx.profeco.notificaciones;
import java.time.LocalDateTime;
import java.util.*;
public record EventoProfeco(String eventoId, Tipo tipo, String mensaje, Long tiendaId, Long productoId,
                            LocalDateTime fecha, List<Long> destinatarios) {
    public enum Tipo { OFERTA_PUBLICADA, REPORTE_CREADO, REPORTE_ACTUALIZADO, MULTA_APLICADA }
    public EventoProfeco {
        UUID.fromString(Objects.requireNonNull(eventoId));
        if (tipo == null || mensaje == null || mensaje.isBlank() || mensaje.length() > 1000 || fecha == null
            || destinatarios == null || destinatarios.stream().anyMatch(id -> id == null || id <= 0))
            throw new IllegalArgumentException("Evento o destinatarios inválidos");
        destinatarios = destinatarios.stream().distinct().toList();
    }
}
