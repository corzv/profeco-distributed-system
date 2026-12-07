package mx.profeco.entidades;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resenas", uniqueConstraints = @UniqueConstraint(columnNames = {"consumidorId", "tiendaId"}))
public class Resena extends PanacheEntity {
    @Column(nullable = false) public Long consumidorId;
    @Column(nullable = false) public Long tiendaId;
    @Column(nullable = false) public Integer puntuacion;
    @Column(nullable = false, length = 1000) public String comentario;
    @Column(nullable = false) public LocalDateTime fecha;
}
