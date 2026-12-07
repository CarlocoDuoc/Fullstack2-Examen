package com.azucarloco.controller;

import com.azucarloco.dto.Dtos.BoletaResponse;
import com.azucarloco.dto.Dtos.CompraRequest;
import com.azucarloco.service.BoletaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/boletas")
@Tag(name = "Boletas y compras", description = "Compras de la tienda y órdenes")
public class BoletaController {

    private final BoletaService boletaService;

    public BoletaController(BoletaService boletaService) {
        this.boletaService = boletaService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Realizar una compra (genera la boleta)")
    public BoletaResponse comprar(Authentication auth, @Valid @RequestBody CompraRequest req) {
        return boletaService.crearCompra(auth.getName(), req);
    }

    @PostMapping("/{id}/pagar")
    @Operation(summary = "Reintentar el pago de una boleta rechazada")
    public BoletaResponse pagar(Authentication auth, @PathVariable Long id) {
        return boletaService.pagar(id, auth.getName());
    }

    @GetMapping
    @Operation(summary = "Listar todas las órdenes (administrador y vendedor)")
    public List<BoletaResponse> listar() {
        return boletaService.listarTodas();
    }

    @GetMapping("/mis-compras")
    @Operation(summary = "Compras del usuario con sesión iniciada")
    public List<BoletaResponse> misCompras(Authentication auth) {
        return boletaService.misCompras(auth.getName());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalle de una boleta")
    public BoletaResponse obtener(Authentication auth, @PathVariable Long id) {
        return boletaService.obtener(id, auth.getName());
    }
}
