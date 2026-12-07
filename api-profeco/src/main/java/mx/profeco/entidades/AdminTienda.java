package mx.profeco.entidades;
import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Set;
@Entity @DiscriminatorValue("ADMIN_TIENDA")
public class AdminTienda extends Usuario {
    @Column(length = 100) public String puesto;
    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "administradores_tiendas", joinColumns = @JoinColumn(name = "usuario_id"), inverseJoinColumns = @JoinColumn(name = "tienda_id"))
    public Set<Tienda> tiendas = new HashSet<>();
    @Override public String rol() { return "ADMIN_TIENDA"; }
}
