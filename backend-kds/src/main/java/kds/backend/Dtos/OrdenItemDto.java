package kds.backend.Dtos;


import lombok.Data;

@Data
public class OrdenItemDto{
    private Long id;
    private String nombreProducto;
    private Integer cantidad;
    private Double precioUnitario;
}
