package com.azucarloco.service;

import com.azucarloco.dto.Dtos.ProductoVendido;
import com.azucarloco.dto.Dtos.ReporteResponse;
import com.azucarloco.model.EstadoPago;
import com.azucarloco.repository.BoletaRepository;
import com.azucarloco.repository.DetalleBoletaRepository;
import com.azucarloco.repository.ProductoRepository;
import com.azucarloco.repository.UsuarioRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReporteService {

    private final BoletaRepository boletaRepository;
    private final DetalleBoletaRepository detalleRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    public ReporteService(BoletaRepository boletaRepository, DetalleBoletaRepository detalleRepository,
                          ProductoRepository productoRepository, UsuarioRepository usuarioRepository) {
        this.boletaRepository = boletaRepository;
        this.detalleRepository = detalleRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public ReporteResponse resumen() {
        List<ProductoVendido> masVendidos = detalleRepository
                .masVendidos(EstadoPago.PAGADO, PageRequest.of(0, 5)).stream()
                .map(fila -> new ProductoVendido((String) fila[0], ((Number) fila[1]).longValue()))
                .toList();
        return new ReporteResponse(
                boletaRepository.countByEstadoPago(EstadoPago.PAGADO),
                boletaRepository.totalPorEstado(EstadoPago.PAGADO),
                productoRepository.count(),
                usuarioRepository.count(),
                productoRepository.findCriticos().size(),
                masVendidos);
    }
}
