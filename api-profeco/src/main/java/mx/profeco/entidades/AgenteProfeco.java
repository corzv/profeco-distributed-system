package mx.profeco.entidades;
import jakarta.persistence.*;
@Entity @DiscriminatorValue("AGENTE_PROFECO")
public class AgenteProfeco extends Usuario {
    @Column(unique = true, length = 50) public String numeroEmpleado;
    @Override public String rol() { return "AGENTE_PROFECO"; }
}
