package proyecto.kds_backend.Entities;
import jakarta.persistence.*;
import lombok.Data;


@Entity
@Data
@Table(name = "orden_items")


public class OrdenItem{
    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nombre_producto")
    private String nombreProducto;

    @Column(name = "cantidad")
    private Integer cantidad;

    @Column(name = "precio_unitario")
    private Double precioUnitario;
}
