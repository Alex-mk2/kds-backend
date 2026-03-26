package proyecto.kds_backend.Entities;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;


@Entity
@Table(name = "ordenes")
@Data

public class Orden{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "numero_ticket")
    private Integer numeroTicket;

    @Column(name = "nombre_cliente")
    private String nombreCliente;

    @Column(name = "estado")
    private String estado;

    @Column(name = "origen")
    private String origen;

    @Column(name = "fecha_creacion")
    private LocalDateTime fechaCreacion = LocalDateTime.now();


}
