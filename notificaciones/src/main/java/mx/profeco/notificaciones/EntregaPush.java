package mx.profeco.notificaciones;
import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="entregas_push", uniqueConstraints=@UniqueConstraint(columnNames={"notificacionId","suscripcionId"}))
public class EntregaPush extends PanacheEntity {
    @Column(nullable=false,length=36) public String notificacionId;
    @Column(nullable=false,length=64) public String suscripcionId;
    @Column(nullable=false) public Long usuarioId;
    public int intentos;
    public Instant siguiente = Instant.now();
    public boolean terminada;
    public Integer estadoHttp;
}
