package mx.profeco.entidades;

import com.fasterxml.jackson.annotation.JsonIgnore;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "usuarios")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "tipo_usuario")
public abstract class Usuario extends PanacheEntityBase {
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "usuarios_ids")
    @SequenceGenerator(name = "usuarios_ids", sequenceName = "usuarios_ids", initialValue = 1000000, allocationSize = 1)
    public Long id;
    @Column(nullable = false, length = 100) public String nombre;
    @Column(nullable = false, unique = true, length = 254) public String correo;
    @JsonIgnore @Column(nullable = false, length = 100) public String contrasena;
    @Column(nullable = false) public Instant fechaRegistro = Instant.now();
    @JsonIgnore public int fallosLogin;
    @JsonIgnore public Instant bloqueadoHasta;
    public abstract String rol();
}
