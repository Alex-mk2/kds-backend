package kds.backend.Dtos;

import kds.backend.Entity.Orden;
import kds.backend.Entity.OrdenItem;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class OrdenMapper {

    private final OrdenItemMapper ordenItemMapper;

    public OrdenMapper(OrdenItemMapper ordenItemMapper) {
        this.ordenItemMapper = ordenItemMapper;
    }

    public OrdenDto toDto(Orden orden) {
        if (orden == null) {
            return null;
        }
        OrdenDto dto = new OrdenDto();
        dto.setId(orden.getId());
        dto.setNumeroTicket(orden.getNumeroTicket());
        dto.setNombreCliente(orden.getNombreCliente());
        dto.setEstado(orden.getEstado());
        dto.setOrigen(orden.getOrigen());
        dto.setFechaCreacion(orden.getFechaCreacion());
        dto.setDestino(orden.getDestino());

        if(orden.getItems() != null) {
            dto.setItems(ordenItemMapper.toDtoList(orden.getItems()));
        }else{
            dto.setItems(new ArrayList<>());
        }
        return dto;
    }

    public Orden toEntity(OrdenDto ordenDto) {
        if (ordenDto == null) {
            return null;
        }
        Orden entity = new Orden();
        entity.setId(ordenDto.getId());
        entity.setNumeroTicket(ordenDto.getNumeroTicket());
        entity.setNombreCliente(ordenDto.getNombreCliente());
        entity.setEstado(ordenDto.getEstado());
        entity.setOrigen(ordenDto.getOrigen());
        entity.setDestino(ordenDto.getDestino());
        entity.setFechaCreacion(ordenDto.getFechaCreacion());
        if(ordenDto.getItems() != null){
            List<OrdenItem> items = ordenDto.getItems().stream()
                    .map(ordenItemMapper::toEntity)
                    .toList();

            items.forEach(item -> item.setOrden(entity));
            entity.setItems(items);
        }else{
            entity.setItems(new ArrayList<>());
        }
        return entity;
    }
}
