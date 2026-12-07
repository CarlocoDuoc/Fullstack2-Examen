package com.azucarloco.repository;

import com.azucarloco.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    boolean existsByCodigoIgnoreCase(String codigo);

    boolean existsByCategoriaId(Long categoriaId);

    /** Productos cuyo stock es igual o inferior a su stock crítico. */
    @Query("select p from Producto p where p.stockCritico is not null and p.stock <= p.stockCritico order by p.stock asc")
    List<Producto> findCriticos();
}
