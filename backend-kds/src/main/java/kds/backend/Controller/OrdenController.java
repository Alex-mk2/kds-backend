package kds.backend.Controller;
import kds.backend.Dtos.OrdenDto;
import kds.backend.Dtos.OrdenMapper;
import kds.backend.Entity.Orden;
import kds.backend.Services.OrdenService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;


@RestController
@RequestMapping("/api/v1/ordenes")
@CrossOrigin(origins = "*")
public class OrdenController {

    private final OrdenService ordenService;
    private final OrdenMapper mapper;

    public OrdenController(OrdenService ordenService, OrdenMapper mapper) {
        this.ordenService = ordenService;
        this.mapper = mapper;
    }

    @PostMapping
    public ResponseEntity<OrdenDto> crearOrden(@RequestBody OrdenDto ordenDto) {
        Orden orden = mapper.toEntity(ordenDto);
        if (orden.getEstado() == null || orden.getEstado().isEmpty()) {
            orden.setEstado("Pendiente");
        }
        Orden nuevaOrden = ordenService.crearOrden(orden);
        return new ResponseEntity<>(mapper.toDto(nuevaOrden), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<OrdenDto>> obtenerTodasLasOrdenes(){
        List<Orden> ordenes = ordenService.obtenerTodasLasOrdenes();
        List<OrdenDto> ordenesDto = ordenes.stream().map(mapper::toDto).toList();
        return new ResponseEntity<>(ordenesDto, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrdenDto> obtenerOrdenPorId(@PathVariable Long id) {
        Orden orden = ordenService.obtenerOrdenPorId(id);
        return new ResponseEntity<>(mapper.toDto(orden), HttpStatus.OK);
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity<OrdenDto> actualizarEstadoOrden(@PathVariable Long id, @RequestParam String nuevoEstado) {
        Orden ordenActualizada = ordenService.actualizarEstadoOrden(id, nuevoEstado);
        return new ResponseEntity<>(mapper.toDto(ordenActualizada), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarOrden(@PathVariable Long id) {
        ordenService.eliminarOrden(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}
