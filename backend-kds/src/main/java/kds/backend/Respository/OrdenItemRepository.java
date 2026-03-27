package kds.backend.Respository;
import kds.backend.Entity.OrdenItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface OrdenItemRepository extends JpaRepository<OrdenItem, Long> {

}
