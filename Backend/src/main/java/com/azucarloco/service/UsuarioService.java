package com.azucarloco.service;

import com.azucarloco.dto.Dtos.UsuarioRequest;
import com.azucarloco.dto.Dtos.UsuarioResponse;
import com.azucarloco.exception.ApiException;
import com.azucarloco.model.Rol;
import com.azucarloco.model.Usuario;
import com.azucarloco.repository.UsuarioRepository;
import com.azucarloco.util.RunValidator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll().stream().map(UsuarioService::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Long id) {
        return aRespuesta(buscar(id));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtenerPorCorreo(String correo) {
        return aRespuesta(usuarioRepository.findByCorreo(correo)
                .orElseThrow(() -> ApiException.noEncontrado("Usuario no encontrado")));
    }

    /** Creación desde el panel de administración: el administrador elige el rol. */
    @Transactional
    public UsuarioResponse crear(UsuarioRequest req) {
        return guardarNuevo(req, req.rol() == null ? Rol.CLIENTE : req.rol());
    }

    /** Registro público desde la tienda: siempre crea un cliente. */
    @Transactional
    public UsuarioResponse registrar(UsuarioRequest req) {
        return guardarNuevo(req, Rol.CLIENTE);
    }

    @Transactional
    public UsuarioResponse actualizar(Long id, UsuarioRequest req) {
        Usuario u = buscar(id);
        validarRun(req.run());
        String correo = req.correo().trim().toLowerCase();
        String run = req.run().toUpperCase();
        if (!u.getRun().equals(run) && usuarioRepository.existsByRun(run)) {
            throw ApiException.conflicto("Ya existe un usuario con ese RUN");
        }
        if (!u.getCorreo().equals(correo) && usuarioRepository.existsByCorreo(correo)) {
            throw ApiException.conflicto("Ya existe un usuario con ese correo");
        }
        copiar(req, u);
        if (req.rol() != null) {
            u.setRol(req.rol());
        }
        if (req.password() != null && !req.password().isBlank()) {
            u.setPassword(passwordEncoder.encode(req.password()));
        }
        return aRespuesta(usuarioRepository.save(u));
    }

    @Transactional
    public void eliminar(Long id) {
        usuarioRepository.delete(buscar(id));
    }

    private UsuarioResponse guardarNuevo(UsuarioRequest req, Rol rol) {
        validarRun(req.run());
        if (req.password() == null || req.password().isBlank()) {
            throw ApiException.invalido("La contraseña es obligatoria");
        }
        if (usuarioRepository.existsByRun(req.run().toUpperCase())) {
            throw ApiException.conflicto("Ya existe un usuario con ese RUN");
        }
        if (usuarioRepository.existsByCorreo(req.correo().trim().toLowerCase())) {
            throw ApiException.conflicto("Ya existe un usuario con ese correo");
        }
        Usuario u = new Usuario();
        copiar(req, u);
        u.setRol(rol);
        u.setPassword(passwordEncoder.encode(req.password()));
        return aRespuesta(usuarioRepository.save(u));
    }

    private void validarRun(String run) {
        if (!RunValidator.esValido(run)) {
            throw ApiException.invalido("El RUN ingresado no es válido (revisa el dígito verificador)");
        }
    }

    private void copiar(UsuarioRequest req, Usuario u) {
        u.setRun(req.run().toUpperCase());
        u.setNombre(req.nombre().trim());
        u.setApellidos(req.apellidos().trim());
        u.setCorreo(req.correo().trim().toLowerCase());
        u.setFechaNacimiento(req.fechaNacimiento());
        u.setRegion(req.region());
        u.setComuna(req.comuna());
        u.setDireccion(req.direccion().trim());
    }

    Usuario buscar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> ApiException.noEncontrado("Usuario no encontrado"));
    }

    public static UsuarioResponse aRespuesta(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getRun(), u.getNombre(), u.getApellidos(), u.getCorreo(),
                u.getFechaNacimiento(), u.getRol(), u.getRegion(), u.getComuna(), u.getDireccion());
    }
}
