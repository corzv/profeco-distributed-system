package mx.profeco.entidades;
import jakarta.persistence.*;
@Entity @DiscriminatorValue("CONSUMIDOR")
public class Consumidor extends Usuario {
    @Column(length = 200) public String ubicacion;
    @Override public String rol() { return "CONSUMIDOR"; }
}
