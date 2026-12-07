package com.azucarloco.service;

import com.azucarloco.dto.Dtos.AuthResponse;
import com.azucarloco.dto.Dtos.LoginRequest;
import com.azucarloco.dto.Dtos.UsuarioRequest;
import com.azucarloco.exception.ApiException;
import com.azucarloco.model.Usuario;
import com.azucarloco.repository.UsuarioRepository;
import com.azucarloco.security.JwtService;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UsuarioService usuarioService;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, UsuarioService usuarioService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.usuarioService = usuarioService;
    }

    /** Alias de inicio de sesión de las cuentas de prueba: "admin" equivale a admin@duoc.cl, etc. */
    private static final java.util.Map<String, String> ALIAS = java.util.Map.of(
            "admin", "admin@duoc.cl",
            "vendedor", "vendedor@duoc.cl",
            "cliente", "cliente@gmail.com");

    private static String resolverCorreo(String entrada) {
        String limpio = entrada.trim().toLowerCase();
        return ALIAS.getOrDefault(limpio, limpio);
    }

    public AuthResponse login(LoginRequest req) {
        Usuario u = usuarioRepository.findByCorreo(resolverCorreo(req.correo()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos"));
        if (!passwordEncoder.matches(req.password(), u.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos");
        }
        return respuesta(u);
    }

    public AuthResponse registrar(UsuarioRequest req) {
        usuarioService.registrar(req);
        Usuario u = usuarioRepository.findByCorreo(req.correo().trim().toLowerCase())
                .orElseThrow(() -> ApiException.noEncontrado("Usuario no encontrado"));
        return respuesta(u);
    }

    /** Renueva el token de acceso a partir de un token de renovación válido. */
    public AuthResponse renovar(String refreshToken) {
        try {
            if (!jwtService.esValido(refreshToken, JwtService.TIPO_RENOVACION)) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "El token de renovación no es válido");
            }
            Usuario u = usuarioRepository.findByCorreo(jwtService.extraerCorreo(refreshToken))
                    .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
            return respuesta(u);
        } catch (JwtException e) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "El token de renovación venció o es inválido");
        }
    }

    private AuthResponse respuesta(Usuario u) {
        return new AuthResponse(jwtService.generarToken(u), jwtService.generarTokenRenovacion(u),
                UsuarioService.aRespuesta(u));
    }
}
