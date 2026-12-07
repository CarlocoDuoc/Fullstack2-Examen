package com.azucarloco.config;

import com.azucarloco.security.JwtAuthFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private static final String ADMIN = "ADMINISTRADOR";
    private static final String VENDEDOR = "VENDEDOR";

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthFilter jwtAuthFilter) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .authorizeHttpRequests(auth -> auth
                        // Públicos: autenticación, documentación y consulta del catálogo
                        .requestMatchers("/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/refresh").permitAll()
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/contacto").permitAll()
                        // Solo administrador
                        .requestMatchers(HttpMethod.GET, "/api/v1/productos/criticos").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.GET, "/api/v1/productos", "/api/v1/productos/*",
                                "/api/v1/categorias", "/api/v1/categorias/*").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/productos", "/api/v1/categorias").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.PUT, "/api/v1/productos/*", "/api/v1/categorias/*").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/productos/*", "/api/v1/categorias/*").hasRole(ADMIN)
                        .requestMatchers("/api/v1/usuarios", "/api/v1/usuarios/**").hasRole(ADMIN)
                        .requestMatchers("/api/v1/reportes/**").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.GET, "/api/v1/contacto").hasRole(ADMIN)
                        // Administrador y vendedor: listado de órdenes
                        .requestMatchers(HttpMethod.GET, "/api/v1/boletas").hasAnyRole(ADMIN, VENDEDOR)
                        // Cualquier usuario con sesión: comprar, ver sus compras, su perfil
                        .anyRequest().authenticated())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource(@Value("${azucarloco.cors.origins}") String origenes) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(origenes.split(",")));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource fuente = new UrlBasedCorsConfigurationSource();
        fuente.registerCorsConfiguration("/**", config);
        return fuente;
    }
}
