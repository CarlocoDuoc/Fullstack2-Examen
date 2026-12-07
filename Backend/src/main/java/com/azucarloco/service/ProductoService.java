package com.azucarloco.service;

import com.azucarloco.dto.Dtos.ProductoRequest;
import com.azucarloco.dto.Dtos.ProductoResponse;
import com.azucarloco.exception.ApiException;
import com.azucarloco.model.Categoria;
import com.azucarloco.model.Producto;
import com.azucarloco.repository.CategoriaRepository;
import com.azucarloco.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProductoService(ProductoRepository productoRepository, CategoriaRepository categoriaRepository) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    /** Lista productos con filtros opcionales: categoría, solo ofertas y texto de búsqueda. */
    @Transactional(readOnly = true)
    public List<ProductoResponse> listar(Long categoriaId, Boolean soloOfertas, String texto) {
        String busqueda = (texto == null) ? "" : texto.trim().toLowerCase();
        return productoRepository.findAll().stream()
                .filter(p -> categoriaId == null || p.getCategoria().getId().equals(categoriaId))
                .filter(p -> !Boolean.TRUE.equals(soloOfertas) || p.isEnOferta())
                .filter(p -> busqueda.isEmpty() || p.getNombre().toLowerCase().contains(busqueda))
                .map(ProductoService::aRespuesta)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtener(Long id) {
        return aRespuesta(buscar(id));
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> criticos() {
        return productoRepository.findCriticos().stream().map(ProductoService::aRespuesta).toList();
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest req) {
        if (productoRepository.existsByCodigoIgnoreCase(req.codigo().trim())) {
            throw ApiException.conflicto("Ya existe un producto con ese código");
        }
        Producto p = new Producto();
        copiar(req, p);
        return aRespuesta(productoRepository.save(p));
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest req) {
        Producto p = buscar(id);
        if (!p.getCodigo().equalsIgnoreCase(req.codigo().trim())
                && productoRepository.existsByCodigoIgnoreCase(req.codigo().trim())) {
            throw ApiException.conflicto("Ya existe un producto con ese código");
        }
        copiar(req, p);
        return aRespuesta(productoRepository.save(p));
    }

    @Transactional
    public void eliminar(Long id) {
        productoRepository.delete(buscar(id));
    }

    Producto buscar(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> ApiException.noEncontrado("Producto no encontrado"));
    }

    private void copiar(ProductoRequest req, Producto p) {
        Categoria categoria = categoriaRepository.findById(req.categoriaId())
                .orElseThrow(() -> ApiException.invalido("La categoría indicada no existe"));
        boolean oferta = Boolean.TRUE.equals(req.enOferta());
        if (oferta && req.precioOferta() == null) {
            throw ApiException.invalido("Debes indicar el precio de oferta");
        }
        p.setCodigo(req.codigo().trim());
        p.setNombre(req.nombre().trim());
        p.setDescripcion(req.descripcion());
        p.setPrecio(req.precio());
        p.setStock(req.stock());
        p.setStockCritico(req.stockCritico());
        p.setImagen(req.imagen());
        p.setEnOferta(oferta);
        p.setPrecioOferta(oferta ? req.precioOferta() : null);
        p.setCategoria(categoria);
    }

    static ProductoResponse aRespuesta(Producto p) {
        return new ProductoResponse(p.getId(), p.getCodigo(), p.getNombre(), p.getDescripcion(), p.getPrecio(),
                p.getStock(), p.getStockCritico(), p.getImagen(), p.isEnOferta(), p.getPrecioOferta(),
                p.precioFinal(), p.getCategoria().getId(), p.getCategoria().getNombre());
    }
}
