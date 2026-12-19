package kds.backend.config;
import kds.backend.Entity.Producto;
import kds.backend.Respository.ProductoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(ProductoRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                Producto p1 = new Producto(); p1.setNombre("Hamburguesa Clásica"); p1.setPrecio(5990); p1.setCategoria("Hamburguesas");
                Producto p2 = new Producto(); p2.setNombre("Hamburguesa Veggie"); p2.setPrecio(6490); p2.setCategoria("Hamburguesas");
                Producto p3 = new Producto(); p3.setNombre("Papas Fritas Grandes"); p3.setPrecio(2500); p3.setCategoria("Acompañamientos");
                Producto p4 = new Producto(); p4.setNombre("Aros de Cebolla"); p4.setPrecio(2800); p4.setCategoria("Acompañamientos");
                Producto p5 = new Producto(); p5.setNombre("Bebida Coca-Cola"); p5.setPrecio(1900); p5.setCategoria("Bebidas");
                repository.saveAll(List.of(p1, p2, p3, p4, p5));
                System.out.println("Menú base cargado exitosamente en la base de datos.");
            }
        };
    }
}