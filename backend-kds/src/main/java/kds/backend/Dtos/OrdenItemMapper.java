package kds.backend.Dtos;


import kds.backend.Entity.OrdenItem;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class OrdenItemMapper {

    public OrdenItemDto toDto(OrdenItem ordenItem) {
        if (ordenItem == null) {
            return null;
        }
        OrdenItemDto dto = new OrdenItemDto();
        dto.setId(ordenItem.getId());
        dto.setNombreProducto(ordenItem.getNombreProducto());
        dto.setCantidad(ordenItem.getCantidad());
        dto.setPrecioUnitario(ordenItem.getPrecioUnitario());
        return dto;
    }

    public OrdenItem toEntity(OrdenItemDto ordenItemDto) {
        if (ordenItemDto == null) {
            return null;
        }
        OrdenItem entity = new OrdenItem();
        entity.setId(ordenItemDto.getId());
        entity.setNombreProducto(ordenItemDto.getNombreProducto());
        entity.setCantidad(ordenItemDto.getCantidad());
        entity.setPrecioUnitario(ordenItemDto.getPrecioUnitario());
        return entity;
    }

    public List<OrdenItemDto> toDtoList(List<OrdenItem> ordenItems) {
        return ordenItems.stream().map(this::toDto).toList();
    }
}
