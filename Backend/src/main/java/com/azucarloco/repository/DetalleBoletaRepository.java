package com.azucarloco.repository;

import com.azucarloco.model.DetalleBoleta;
import com.azucarloco.model.EstadoPago;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DetalleBoletaRepository extends JpaRepository<DetalleBoleta, Long> {

    /** Cada fila: [nombre del producto, unidades vendidas]. */
    @Query("select d.producto.nombre, sum(d.cantidad) from DetalleBoleta d "
            + "where d.boleta.estadoPago = :estado "
            + "group by d.producto.nombre order by sum(d.cantidad) desc")
    List<Object[]> masVendidos(@Param("estado") EstadoPago estado, Pageable pageable);
}
