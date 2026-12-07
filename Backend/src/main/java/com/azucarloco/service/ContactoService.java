package com.azucarloco.service;

import com.azucarloco.dto.Dtos.ContactoRequest;
import com.azucarloco.dto.Dtos.ContactoResponse;
import com.azucarloco.model.MensajeContacto;
import com.azucarloco.repository.MensajeContactoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ContactoService {

    private final MensajeContactoRepository repository;

    public ContactoService(MensajeContactoRepository repository) {
        this.repository = repository;
    }

    public ContactoResponse guardar(ContactoRequest req) {
        MensajeContacto m = new MensajeContacto();
        m.setNombre(req.nombre().trim());
        m.setCorreo(req.correo() == null || req.correo().isBlank() ? null : req.correo().trim());
        m.setComentario(req.comentario().trim());
        return aRespuesta(repository.save(m));
    }

    public List<ContactoResponse> listar() {
        return repository.findAllByOrderByFechaDesc().stream().map(ContactoService::aRespuesta).toList();
    }

    private static ContactoResponse aRespuesta(MensajeContacto m) {
        return new ContactoResponse(m.getId(), m.getNombre(), m.getCorreo(), m.getComentario(), m.getFecha());
    }
}
