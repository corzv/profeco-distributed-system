package mx.profeco.notificaciones;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="notificaciones", indexes=@Index(name="inbox_usuario_fecha", columnList="usuarioId,fecha"),
 uniqueConstraints=@UniqueConstraint(columnNames={"eventoId","usuarioId"}))
public class Notificacion extends PanacheEntityBase {
    @Id @Column(length=36) public String id;
    @Column(nullable=false,length=36) public String eventoId;
    @Column(nullable=false) public Long usuarioId;
    @Column(nullable=false) public String tipo;
    @Column(nullable=false,length=1000) public String mensaje;
    public Long tiendaId;
    public Long productoId;
    @Column(nullable=false) public LocalDateTime fecha;
    @Column(nullable=false) public boolean leido;
    public Aviso aviso() { return new Aviso(id,tipo,mensaje,tiendaId,productoId,fecha,leido); }
    public record Aviso(String id,String tipo,String mensaje,Long tiendaId,Long productoId,LocalDateTime fecha,boolean leido) {}
}
