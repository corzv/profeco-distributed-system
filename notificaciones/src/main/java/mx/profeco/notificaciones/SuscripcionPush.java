package mx.profeco.notificaciones;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
@Entity @Table(name="suscripciones_push")
public class SuscripcionPush extends PanacheEntityBase {
    @Id @Column(length=64) public String id;
    @Column(nullable=false) public Long usuarioId;
    @Column(nullable=false,length=4096) public String endpoint;
    @Column(nullable=false,length=128) public String p256dh;
    @Column(nullable=false,length=32) public String auth;
    @Column(nullable=false) public java.time.Instant actualizada = java.time.Instant.now();
}
