package kds.backend.Controller;


import kds.backend.Dtos.OrdenItemDto;
import kds.backend.Dtos.OrdenItemMapper;
import kds.backend.Entity.OrdenItem;
import kds.backend.Services.OrdenItemService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ordenes/{ordenId}/items")
@CrossOrigin(origins = "*")
public class OrdenItemController{

    private final OrdenItemService ordenItemService;
    private final OrdenItemMapper mapper;

    public OrdenItemController(OrdenItemService ordenItemService, OrdenItemMapper mapper){
        this.ordenItemService = ordenItemService;
        this.mapper = mapper;
    }

    @PostMapping
    public ResponseEntity<OrdenItemDto> agregarItem(@PathVariable Long ordenId, @RequestBody OrdenItemDto ordenItemDto) {
        OrdenItem nuevoItem = mapper.toEntity(ordenItemDto);
        OrdenItem itemCreado = ordenItemService.agregarItem(ordenId, nuevoItem);
        return new ResponseEntity<>(mapper.toDto(itemCreado), HttpStatus.CREATED);

    }

    @GetMapping("/{itemId}")
    public ResponseEntity<OrdenItemDto> obtenerItem(@PathVariable Long ordenId, @PathVariable Long itemId) {
        OrdenItem item = ordenItemService.obtenerOrdenItem(ordenId, itemId);
        return ResponseEntity.ok(mapper.toDto(item));
    }

    @PutMapping("/{itemId}")
    public ResponseEntity<OrdenItemDto> actualizarItem(@PathVariable Long ordenId, @PathVariable Long itemId, @RequestBody OrdenItemDto dto) {
        OrdenItem itemActualizado = ordenItemService.actualizarOrdenItem(ordenId, itemId, mapper.toEntity(dto));
        return ResponseEntity.ok(mapper.toDto(itemActualizado));
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<Void> eliminarItem(@PathVariable Long ordenId, @PathVariable Long itemId) {
        ordenItemService.eliminarOrdenItem(ordenId, itemId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<OrdenItemDto>> obtenerTodosLosItems(@PathVariable Long ordenId) {
        List<OrdenItem> items = ordenItemService.obtenerItemsPorOrdenId(ordenId);
        return ResponseEntity.ok(mapper.toDtoList(items));
    }
}
