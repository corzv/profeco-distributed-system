package mx.profeco.notificaciones;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
@Entity @Table(name="eventos_procesados")
public class EventoProcesado extends PanacheEntityBase { @Id @Column(length=36) public String id; }
