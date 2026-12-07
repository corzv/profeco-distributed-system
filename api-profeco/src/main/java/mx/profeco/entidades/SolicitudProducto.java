package mx.profeco.entidades;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "solicitudes_productos")
public class SolicitudProducto extends PanacheEntity {
    public enum Estado { PENDIENTE, RECIBIDA, ATENDIDA }
    @Column(nullable = false) public Long consumidorId;
    @Column(nullable = false) public Long tiendaId;
    @Column(nullable = false, length = 1000) public String descripcion;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false) public Estado estado;
    @Column(nullable = false) public LocalDateTime fecha;
}
