package mx.profeco.notificaciones;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
@Entity @Table(name="vapid_claves")
public class VapidClave extends PanacheEntityBase {
    @Id public Long id;
    @Column(nullable=false,length=128) public String publica;
    @Column(nullable=false,length=64) public String privada;
}
