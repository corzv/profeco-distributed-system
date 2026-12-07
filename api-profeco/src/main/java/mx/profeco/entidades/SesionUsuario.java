package mx.profeco.entidades;
import com.fasterxml.jackson.annotation.JsonIgnore;
import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name = "sesiones_usuarios")
public class SesionUsuario extends PanacheEntity {
    @JsonIgnore @Column(nullable = false, unique = true, length = 64) public String tokenHash;
    @ManyToOne(optional = false, fetch = FetchType.EAGER) public Usuario usuario;
    @Column(nullable = false) public Instant expira;
}
