package mx.profeco.mensajeria;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class EventoProfeco {
    public static final String OFERTA_PUBLICADA = "OFERTA_PUBLICADA";
    public static final String REPORTE_CREADO = "REPORTE_CREADO";
    public static final String MULTA_APLICADA = "MULTA_APLICADA";

    private String eventoId = java.util.UUID.randomUUID().toString();
    private java.util.List<Long> destinatarios = java.util.List.of();
    private Long consumidorId;
    private String tipo;
    private String mensaje;
    private Long tiendaId;
    private Long productoId;
    private String fecha;

    public EventoProfeco() {
    }

    public EventoProfeco(String tipo, String mensaje, Long tiendaId, Long productoId) {
        this.tipo = tipo;
        this.mensaje = mensaje;
        this.tiendaId = tiendaId;
        this.productoId = productoId;
        DateTimeFormatter formato = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");
        this.fecha = LocalDateTime.now().format(formato);
    }

    public String getEventoId() { return eventoId; }
    public java.util.List<Long> getDestinatarios() { return destinatarios; }
    public void setDestinatarios(java.util.List<Long> ids) { destinatarios = java.util.List.copyOf(ids); }
    @com.fasterxml.jackson.annotation.JsonIgnore public Long getConsumidorId() { return consumidorId; }
    public EventoProfeco paraConsumidor(Long id) { consumidorId = id; return this; }

    public String getTipo() {
        return tipo;
    }

    public String getMensaje() {
        return mensaje;
    }

    public Long getTiendaId() {
        return tiendaId;
    }

    public Long getProductoId() {
        return productoId;
    }

    public String getFecha() {
        return fecha;
    }
}
