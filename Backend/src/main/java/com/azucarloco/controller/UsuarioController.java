package com.azucarloco.controller;

import com.azucarloco.dto.Dtos.BoletaResponse;
import com.azucarloco.dto.Dtos.UsuarioRequest;
import com.azucarloco.dto.Dtos.UsuarioResponse;
import com.azucarloco.service.BoletaService;
import com.azucarloco.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/usuarios")
@Tag(name = "Usuarios", description = "Mantenedor de usuarios (solo administrador)")
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final BoletaService boletaService;

    public UsuarioController(UsuarioService usuarioService, BoletaService boletaService) {
        this.usuarioService = usuarioService;
        this.boletaService = boletaService;
    }

    @GetMapping
    @Operation(summary = "Listar usuarios")
    public List<UsuarioResponse> listar() {
        return usuarioService.listar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener un usuario")
    public UsuarioResponse obtener(@PathVariable Long id) {
        return usuarioService.obtener(id);
    }

    @GetMapping("/{id}/boletas")
    @Operation(summary = "Historial de compras de un usuario")
    public List<BoletaResponse> historial(@PathVariable Long id) {
        return boletaService.porUsuario(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear un usuario con el rol indicado")
    public UsuarioResponse crear(@Valid @RequestBody UsuarioRequest req) {
        return usuarioService.crear(req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar un usuario")
    public UsuarioResponse actualizar(@PathVariable Long id, @Valid @RequestBody UsuarioRequest req) {
        return usuarioService.actualizar(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Eliminar un usuario")
    public void eliminar(@PathVariable Long id) {
        usuarioService.eliminar(id);
    }
}
