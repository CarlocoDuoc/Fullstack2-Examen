package com.azucarloco.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Prueba de integración (base H2 en memoria) de login, JWT y restricciones por rol. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class SeguridadApiTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String token(String correo, String clave) throws Exception {
        String cuerpo = "{\"correo\":\"" + correo + "\",\"password\":\"" + clave + "\"}";
        String respuesta = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode nodo = json.readTree(respuesta);
        return nodo.get("token").asText();
    }

    @Test
    void catalogoEsPublico() throws Exception {
        mvc.perform(get("/api/v1/productos")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(14));
    }

    @Test
    void loginConClaveIncorrectaDevuelve401() throws Exception {
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correo\":\"admin@duoc.cl\",\"password\":\"mala\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginConCorreoDeDominioNoPermitidoDevuelve400() throws Exception {
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correo\":\"alguien@hotmail.com\",\"password\":\"1234\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void tambienSePuedeIniciarSesionConElCorreoCompleto() throws Exception {
        token("admin@duoc.cl", "1234");
    }

    @Test
    void sinTokenNoSePuedeListarUsuarios() throws Exception {
        mvc.perform(get("/api/v1/usuarios")).andExpect(status().isUnauthorized());
    }

    @Test
    void administradorPuedeListarUsuarios() throws Exception {
        mvc.perform(get("/api/v1/usuarios").header("Authorization", "Bearer " + token("admin", "1234")))
                .andExpect(status().isOk());
    }

    @Test
    void clienteNoPuedeListarUsuariosNiOrdenes() throws Exception {
        String t = token("cliente", "1234");
        mvc.perform(get("/api/v1/usuarios").header("Authorization", "Bearer " + t)).andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/boletas").header("Authorization", "Bearer " + t)).andExpect(status().isForbidden());
    }

    @Test
    void vendedorVeOrdenesPeroNoUsuarios() throws Exception {
        String t = token("vendedor", "1234");
        mvc.perform(get("/api/v1/boletas").header("Authorization", "Bearer " + t)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/usuarios").header("Authorization", "Bearer " + t)).andExpect(status().isForbidden());
    }
}
