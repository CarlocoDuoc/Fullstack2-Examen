package com.azucarloco.repository;

import com.azucarloco.model.Boleta;
import com.azucarloco.model.EstadoPago;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface BoletaRepository extends JpaRepository<Boleta, Long> {

    List<Boleta> findAllByOrderByFechaDesc();

    List<Boleta> findByUsuarioIdOrderByFechaDesc(Long usuarioId);

    long countByEstadoPago(EstadoPago estadoPago);

    @Query("select coalesce(sum(b.total), 0) from Boleta b where b.estadoPago = :estado")
    BigDecimal totalPorEstado(@Param("estado") EstadoPago estado);
}
