package com.azucarloco.service;

import com.azucarloco.dto.Dtos.BoletaResponse;
import com.azucarloco.dto.Dtos.CompraRequest;
import com.azucarloco.dto.Dtos.ItemCompra;
import com.azucarloco.exception.ApiException;
import com.azucarloco.model.Boleta;
import com.azucarloco.model.Categoria;
import com.azucarloco.model.EstadoPago;
import com.azucarloco.model.Producto;
import com.azucarloco.model.Rol;
import com.azucarloco.model.Usuario;
import com.azucarloco.repository.BoletaRepository;
import com.azucarloco.repository.ProductoRepository;
import com.azucarloco.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BoletaServiceTest {

    @Mock BoletaRepository boletaRepository;
    @Mock ProductoRepository productoRepository;
    @Mock UsuarioRepository usuarioRepository;

    BoletaService service;
    Usuario cliente;
    Producto alfajor;

    @BeforeEach
    void preparar() {
        service = new BoletaService(boletaRepository, productoRepository, usuarioRepository);

        cliente = new Usuario();
        cliente.setId(1L);
        cliente.setCorreo("cliente@gmail.com");
        cliente.setRol(Rol.CLIENTE);

        Categoria categoria = new Categoria();
        categoria.setId(1L);
        categoria.setNombre("Alfajores");

        alfajor = new Producto();
        alfajor.setId(10L);
        alfajor.setNombre("Alfajor");
        alfajor.setPrecio(BigDecimal.valueOf(1500));
        alfajor.setStock(10);
        alfajor.setCategoria(categoria);

        when(usuarioRepository.findByCorreo("cliente@gmail.com")).thenReturn(Optional.of(cliente));
    }

    private CompraRequest compra(int cantidad, Boolean pagoExitoso) {
        return new CompraRequest(List.of(new ItemCompra(10L, cantidad)), "Valentina", "Muñoz", "cliente@gmail.com",
                "Calle 123", null, "Biobío", "Concepción", null, pagoExitoso);
    }

    @Test
    void compraExitosaDescuentaStockYCalculaTotal() {
        when(productoRepository.findById(10L)).thenReturn(Optional.of(alfajor));
        when(boletaRepository.save(any(Boleta.class))).thenAnswer(inv -> inv.getArgument(0));

        BoletaResponse respuesta = service.crearCompra("cliente@gmail.com", compra(3, true));

        assertEquals(EstadoPago.PAGADO, respuesta.estadoPago());
        assertEquals(0, BigDecimal.valueOf(4500).compareTo(respuesta.total()));
        assertEquals(7, alfajor.getStock());
    }

    @Test
    void pagoRechazadoNoDescuentaStock() {
        when(productoRepository.findById(10L)).thenReturn(Optional.of(alfajor));
        when(boletaRepository.save(any(Boleta.class))).thenAnswer(inv -> inv.getArgument(0));

        BoletaResponse respuesta = service.crearCompra("cliente@gmail.com", compra(2, false));

        assertEquals(EstadoPago.RECHAZADO, respuesta.estadoPago());
        assertEquals(10, alfajor.getStock());
    }

    @Test
    void rechazaCompraSiNoHayStockSuficiente() {
        when(productoRepository.findById(10L)).thenReturn(Optional.of(alfajor));

        assertThrows(ApiException.class, () -> service.crearCompra("cliente@gmail.com", compra(11, true)));
    }

    @Test
    void usaPrecioDeOfertaCuandoCorresponde() {
        alfajor.setEnOferta(true);
        alfajor.setPrecioOferta(BigDecimal.valueOf(1000));
        when(productoRepository.findById(10L)).thenReturn(Optional.of(alfajor));
        when(boletaRepository.save(any(Boleta.class))).thenAnswer(inv -> inv.getArgument(0));

        BoletaResponse respuesta = service.crearCompra("cliente@gmail.com", compra(2, true));

        assertEquals(0, BigDecimal.valueOf(2000).compareTo(respuesta.total()));
    }
}
