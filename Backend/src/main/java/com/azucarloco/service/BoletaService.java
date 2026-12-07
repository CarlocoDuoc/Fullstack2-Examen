package com.azucarloco.service;

import com.azucarloco.dto.Dtos.BoletaResponse;
import com.azucarloco.dto.Dtos.CompraRequest;
import com.azucarloco.dto.Dtos.DetalleResponse;
import com.azucarloco.dto.Dtos.ItemCompra;
import com.azucarloco.exception.ApiException;
import com.azucarloco.model.Boleta;
import com.azucarloco.model.DetalleBoleta;
import com.azucarloco.model.EstadoPago;
import com.azucarloco.model.Producto;
import com.azucarloco.model.Rol;
import com.azucarloco.model.Usuario;
import com.azucarloco.repository.BoletaRepository;
import com.azucarloco.repository.ProductoRepository;
import com.azucarloco.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class BoletaService {

    private final BoletaRepository boletaRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    public BoletaService(BoletaRepository boletaRepository, ProductoRepository productoRepository,
                         UsuarioRepository usuarioRepository) {
        this.boletaRepository = boletaRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    /**
     * Registra una compra. Si el pago es exitoso se descuenta el stock; si es rechazado la boleta queda
     * en estado RECHAZADO y el cliente puede reintentar el pago (ver {@link #pagar}).
     */
    @Transactional
    public BoletaResponse crearCompra(String correoUsuario, CompraRequest req) {
        Usuario usuario = buscarUsuario(correoUsuario);
        boolean pagoExitoso = !Boolean.FALSE.equals(req.pagoExitoso());

        Boleta boleta = new Boleta();
        boleta.setNumeroOrden("AZ-" + Long.toString(System.currentTimeMillis(), 36).toUpperCase());
        boleta.setFecha(LocalDateTime.now());
        boleta.setUsuario(usuario);
        boleta.setNombreCliente(req.nombre().trim());
        boleta.setApellidosCliente(req.apellidos().trim());
        boleta.setCorreoCliente(req.correo().trim().toLowerCase());
        boleta.setCalle(req.calle().trim());
        boleta.setDepartamento(req.departamento());
        boleta.setRegion(req.region());
        boleta.setComuna(req.comuna());
        boleta.setIndicaciones(req.indicaciones());

        BigDecimal total = BigDecimal.ZERO;
        for (ItemCompra item : req.items()) {
            Producto p = productoRepository.findById(item.productoId())
                    .orElseThrow(() -> ApiException.noEncontrado("Producto no encontrado: " + item.productoId()));
            verificarStock(p, item.cantidad());
            BigDecimal precio = p.precioFinal();
            BigDecimal subtotal = precio.multiply(BigDecimal.valueOf(item.cantidad()));
            DetalleBoleta d = new DetalleBoleta();
            d.setProducto(p);
            d.setCantidad(item.cantidad());
            d.setPrecioUnitario(precio);
            d.setSubtotal(subtotal);
            boleta.agregarDetalle(d);
            total = total.add(subtotal);
            if (pagoExitoso) {
                p.setStock(p.getStock() - item.cantidad());
            }
        }
        boleta.setTotal(total);
        boleta.setEstadoPago(pagoExitoso ? EstadoPago.PAGADO : EstadoPago.RECHAZADO);
        return aRespuesta(boletaRepository.save(boleta));
    }

    /** Reintenta el pago de una boleta rechazada. */
    @Transactional
    public BoletaResponse pagar(Long id, String correoUsuario) {
        Boleta b = buscar(id);
        if (!b.getUsuario().getCorreo().equals(correoUsuario)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Esta boleta pertenece a otro usuario");
        }
        if (b.getEstadoPago() == EstadoPago.PAGADO) {
            throw ApiException.conflicto("La boleta ya está pagada");
        }
        for (DetalleBoleta d : b.getDetalles()) {
            verificarStock(d.getProducto(), d.getCantidad());
        }
        for (DetalleBoleta d : b.getDetalles()) {
            Producto p = d.getProducto();
            p.setStock(p.getStock() - d.getCantidad());
        }
        b.setEstadoPago(EstadoPago.PAGADO);
        return aRespuesta(b);
    }

    @Transactional(readOnly = true)
    public List<BoletaResponse> listarTodas() {
        return boletaRepository.findAllByOrderByFechaDesc().stream().map(BoletaService::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public List<BoletaResponse> misCompras(String correoUsuario) {
        Usuario u = buscarUsuario(correoUsuario);
        return boletaRepository.findByUsuarioIdOrderByFechaDesc(u.getId()).stream()
                .map(BoletaService::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public List<BoletaResponse> porUsuario(Long usuarioId) {
        return boletaRepository.findByUsuarioIdOrderByFechaDesc(usuarioId).stream()
                .map(BoletaService::aRespuesta).toList();
    }

    /** Administrador y vendedor ven cualquier boleta; un cliente solo las suyas. */
    @Transactional(readOnly = true)
    public BoletaResponse obtener(Long id, String correoUsuario) {
        Boleta b = buscar(id);
        Usuario solicitante = buscarUsuario(correoUsuario);
        boolean esPersonal = solicitante.getRol() == Rol.ADMINISTRADOR || solicitante.getRol() == Rol.VENDEDOR;
        if (!esPersonal && !b.getUsuario().getId().equals(solicitante.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "No tienes permiso para ver esta boleta");
        }
        return aRespuesta(b);
    }

    private void verificarStock(Producto p, int cantidad) {
        if (p.getStock() < cantidad) {
            throw ApiException.conflicto("Stock insuficiente de " + p.getNombre()
                    + " (disponible: " + p.getStock() + ")");
        }
    }

    private Boleta buscar(Long id) {
        return boletaRepository.findById(id).orElseThrow(() -> ApiException.noEncontrado("Boleta no encontrada"));
    }

    private Usuario buscarUsuario(String correo) {
        return usuarioRepository.findByCorreo(correo)
                .orElseThrow(() -> ApiException.noEncontrado("Usuario no encontrado"));
    }

    static BoletaResponse aRespuesta(Boleta b) {
        List<DetalleResponse> detalles = b.getDetalles().stream()
                .map(d -> new DetalleResponse(d.getProducto().getId(), d.getProducto().getNombre(),
                        d.getProducto().getImagen(), d.getCantidad(), d.getPrecioUnitario(), d.getSubtotal()))
                .toList();
        return new BoletaResponse(b.getId(), b.getNumeroOrden(), b.getFecha(), b.getTotal(), b.getEstadoPago(),
                b.getNombreCliente(), b.getApellidosCliente(), b.getCorreoCliente(), b.getCalle(),
                b.getDepartamento(), b.getRegion(), b.getComuna(), b.getIndicaciones(),
                b.getUsuario().getId(), detalles);
    }
}
