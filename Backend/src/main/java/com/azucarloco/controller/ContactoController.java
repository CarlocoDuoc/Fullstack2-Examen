package com.azucarloco.controller;

import com.azucarloco.dto.Dtos.ContactoRequest;
import com.azucarloco.dto.Dtos.ContactoResponse;
import com.azucarloco.service.ContactoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/contacto")
@Tag(name = "Contacto", description = "Mensajes enviados desde el formulario de contacto")
public class ContactoController {

    private final ContactoService contactoService;

    public ContactoController(ContactoService contactoService) {
        this.contactoService = contactoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Enviar un mensaje de contacto")
    public ContactoResponse enviar(@Valid @RequestBody ContactoRequest req) {
        return contactoService.guardar(req);
    }

    @GetMapping
    @Operation(summary = "Listar mensajes recibidos (administrador)")
    public List<ContactoResponse> listar() {
        return contactoService.listar();
    }
}
