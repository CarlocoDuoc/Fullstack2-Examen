package com.azucarloco.service;

import com.azucarloco.dto.Dtos.CategoriaRequest;
import com.azucarloco.dto.Dtos.CategoriaResponse;
import com.azucarloco.exception.ApiException;
import com.azucarloco.model.Categoria;
import com.azucarloco.repository.CategoriaRepository;
import com.azucarloco.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;

    public CategoriaService(CategoriaRepository categoriaRepository, ProductoRepository productoRepository) {
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categoriaRepository.findAll().stream().map(CategoriaService::aRespuesta).toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse obtener(Long id) {
        return aRespuesta(buscar(id));
    }

    @Transactional
    public CategoriaResponse crear(CategoriaRequest req) {
        if (categoriaRepository.existsByNombreIgnoreCase(req.nombre().trim())) {
            throw ApiException.conflicto("Ya existe una categoría con ese nombre");
        }
        Categoria c = new Categoria();
        copiar(req, c);
        return aRespuesta(categoriaRepository.save(c));
    }

    @Transactional
    public CategoriaResponse actualizar(Long id, CategoriaRequest req) {
        Categoria c = buscar(id);
        if (!c.getNombre().equalsIgnoreCase(req.nombre().trim())
                && categoriaRepository.existsByNombreIgnoreCase(req.nombre().trim())) {
            throw ApiException.conflicto("Ya existe una categoría con ese nombre");
        }
        copiar(req, c);
        return aRespuesta(categoriaRepository.save(c));
    }

    @Transactional
    public void eliminar(Long id) {
        Categoria c = buscar(id);
        if (productoRepository.existsByCategoriaId(id)) {
            throw ApiException.conflicto("No se puede eliminar: la categoría tiene productos asociados");
        }
        categoriaRepository.delete(c);
    }

    Categoria buscar(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> ApiException.noEncontrado("Categoría no encontrada"));
    }

    private void copiar(CategoriaRequest req, Categoria c) {
        c.setNombre(req.nombre().trim());
        c.setDescripcion(req.descripcion());
        c.setImagen(req.imagen());
    }

    static CategoriaResponse aRespuesta(Categoria c) {
        return new CategoriaResponse(c.getId(), c.getNombre(), c.getDescripcion(), c.getImagen());
    }
}
