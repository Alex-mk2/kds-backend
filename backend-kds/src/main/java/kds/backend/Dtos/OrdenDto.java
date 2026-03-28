package kds.backend.Dtos;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data

public class OrdenDto {
    private Long id;
    private Integer numeroTicket;
    private String nombreCliente;
    private String estado;
    private String origen;
    private String destino;
    private LocalDateTime fechaCreacion;
    List<OrdenItemDto> items;
}
