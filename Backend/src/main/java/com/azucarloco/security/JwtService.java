package com.azucarloco.security;

import com.azucarloco.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/** Genera, verifica y renueva los tokens JWT (token de acceso y token de renovación). */
@Service
public class JwtService {

    public static final String TIPO_ACCESO = "access";
    public static final String TIPO_RENOVACION = "refresh";

    private final SecretKey clave;
    private final long expiracionMs;
    private final long expiracionRenovacionMs;

    public JwtService(@Value("${azucarloco.jwt.secret}") String secreto,
                      @Value("${azucarloco.jwt.expiration-ms}") long expiracionMs,
                      @Value("${azucarloco.jwt.refresh-expiration-ms}") long expiracionRenovacionMs) {
        this.clave = Keys.hmacShaKeyFor(secreto.getBytes(StandardCharsets.UTF_8));
        this.expiracionMs = expiracionMs;
        this.expiracionRenovacionMs = expiracionRenovacionMs;
    }

    public String generarToken(Usuario usuario) {
        return construir(usuario, expiracionMs, TIPO_ACCESO);
    }

    public String generarTokenRenovacion(Usuario usuario) {
        return construir(usuario, expiracionRenovacionMs, TIPO_RENOVACION);
    }

    private String construir(Usuario usuario, long duracionMs, String tipo) {
        Date ahora = new Date();
        return Jwts.builder()
                .subject(usuario.getCorreo())
                .claim("rol", usuario.getRol().name())
                .claim("tipo", tipo)
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + duracionMs))
                .signWith(clave)
                .compact();
    }

    /** Lanza JwtException si el token está vencido, alterado o mal formado. */
    public Claims leer(String token) {
        return Jwts.parser().verifyWith(clave).build().parseSignedClaims(token).getPayload();
    }

    public boolean esValido(String token, String tipoEsperado) {
        try {
            return tipoEsperado.equals(leer(token).get("tipo", String.class));
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public String extraerCorreo(String token) {
        return leer(token).getSubject();
    }
}
