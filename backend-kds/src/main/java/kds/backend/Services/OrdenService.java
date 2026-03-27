package kds.backend.Services;
import kds.backend.Entity.Orden;
import kds.backend.Respository.OrdenRepository;
import org.springframework.stereotype.Service;
import java.util.List;


@Service
public class OrdenService{

    private final OrdenRepository ordenRepository;

    public OrdenService(OrdenRepository ordenRepository) {
        this.ordenRepository = ordenRepository;
    }

    public Orden obtenerOrdenPorId(Long id) {
        return ordenRepository.findById(id).orElseThrow(() -> new RuntimeException("Orden no encontrada"));
    }

    public List<Orden> obtenerTodasLasOrdenes(){
        return ordenRepository.findAll();
    }

    public Orden crearOrden(Orden orden) {
        return ordenRepository.save(orden);
    }

    public void eliminarOrden(Long id) {
        ordenRepository.deleteById(id);
    }

    public Orden actualizarEstadoOrden(Long id, String nuevoEstado){
        Orden orden = obtenerOrdenPorId(id);
        orden.setEstado(nuevoEstado);
        return ordenRepository.save(orden);
    }
}
