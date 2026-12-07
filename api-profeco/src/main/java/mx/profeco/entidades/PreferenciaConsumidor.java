package mx.profeco.entidades;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;

@Entity
@Table(name = "preferencias_consumidores")
public class PreferenciaConsumidor extends PanacheEntityBase {
    @Id public Long consumidorId;
    @Column(nullable = false, length = 60000) public String datos;
}
