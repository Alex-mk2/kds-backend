package kds.backend.Dtos;

import com.fasterxml.jackson.annotation.JsonFormat;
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

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime fechaCreacion;

    List<OrdenItemDto> items;
}
