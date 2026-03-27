package kds.backend.Services;
import kds.backend.Entity.Orden;
import kds.backend.Entity.OrdenItem;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrdenItemService {

    private final OrdenService ordenService;

    public OrdenItemService(OrdenService ordenService) {
        this.ordenService = ordenService;
     }

     public OrdenItem agregarItem(Long ordenId, OrdenItem ordenItem) {
        Orden orden = ordenService.obtenerOrdenPorId(ordenId);
        validarOrdenModificable(orden);
        ordenItem.setOrden(orden);
        orden.getItems().add(ordenItem);

        Orden ordenGuardada = ordenService.crearOrden(orden);
        List<OrdenItem> items = ordenGuardada.getItems();
        return items.get(items.size() - 1);
     }

    public void eliminarOrdenItem(Long ordenId, Long itemId) {
        var orden = ordenService.obtenerOrdenPorId(ordenId);

        validarOrdenModificable(orden);

        boolean removido = orden.getItems().removeIf(item -> item.getId().equals(itemId));
        if (!removido){
            throw new RuntimeException("El item no existe en esta orden");
        }
        ordenService.crearOrden(orden);
    }

     private void validarOrdenModificable(Orden orden){
        if(orden.getEstado() != null && !orden.getEstado().equalsIgnoreCase("PENDIENTE")){
            throw new RuntimeException("No se pueden modificar los items de una orden que no está en estado Pendiente");
        }
     }

     public OrdenItem actualizarOrdenItem(Long ordenId, Long itemId, OrdenItem ordenItem) {
        Orden orden = ordenService.obtenerOrdenPorId(ordenId);
        validarOrdenModificable(orden);
        OrdenItem itemExistente = orden.getItems().stream()
                .filter(item -> item.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Item no encontrado en la orden"));
        itemExistente.setNombreProducto(ordenItem.getNombreProducto());
        itemExistente.setCantidad(ordenItem.getCantidad());
        itemExistente.setPrecioUnitario(ordenItem.getPrecioUnitario());
        ordenService.crearOrden(orden);
        return itemExistente;
     }

     public OrdenItem obtenerOrdenItem(Long ordenId, Long itemId) {
        Orden orden = ordenService.obtenerOrdenPorId(ordenId);
        return orden.getItems().stream()
                .filter(item -> item.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Item no encontrado en la orden"));
     }

     public List<OrdenItem> obtenerItemsPorOrdenId(Long ordenId) {
        Orden orden = ordenService.obtenerOrdenPorId(ordenId);
        return orden.getItems();
     }
}
