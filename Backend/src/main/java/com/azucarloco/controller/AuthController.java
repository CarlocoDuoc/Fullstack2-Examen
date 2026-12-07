package com.azucarloco.controller;

import com.azucarloco.dto.Dtos.AuthResponse;
import com.azucarloco.dto.Dtos.LoginRequest;
import com.azucarloco.dto.Dtos.RefreshRequest;
import com.azucarloco.dto.Dtos.UsuarioRequest;
import com.azucarloco.dto.Dtos.UsuarioResponse;
import com.azucarloco.service.AuthService;
import com.azucarloco.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Autenticación", description = "Inicio de sesión, registro y renovación de tokens JWT")
public class AuthController {

    private final AuthService authService;
    private final UsuarioService usuarioService;

    public AuthController(AuthService authService, UsuarioService usuarioService) {
        this.authService = authService;
        this.usuarioService = usuarioService;
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión y obtener tokens JWT")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registrar un cliente nuevo")
    public AuthResponse register(@Valid @RequestBody UsuarioRequest req) {
        return authService.registrar(req);
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar el token de acceso con el token de renovación")
    public AuthResponse refresh(@Valid @RequestBody RefreshRequest req) {
        return authService.renovar(req.refreshToken());
    }

    @GetMapping("/me")
    @Operation(summary = "Datos del usuario con sesión iniciada")
    public UsuarioResponse me(Authentication auth) {
        return usuarioService.obtenerPorCorreo(auth.getName());
    }
}
