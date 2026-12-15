package com.azucarloco.config;

import com.azucarloco.model.Categoria;
import com.azucarloco.model.Producto;
import com.azucarloco.model.Rol;
import com.azucarloco.model.Usuario;
import com.azucarloco.repository.CategoriaRepository;
import com.azucarloco.repository.ProductoRepository;
import com.azucarloco.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Carga datos iniciales (usuarios de prueba, categorías y 14 productos chilenos) solo si la base está vacía.
 *
 * Usuarios de prueba:
 *   admin     / 1234   (Administrador, correo admin@duoc.cl)
 *   vendedor  / 1234   (Vendedor, correo vendedor@duoc.cl)
 *   cliente   / 1234   (Cliente, correo cliente@gmail.com)
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarios;
    private final CategoriaRepository categorias;
    private final ProductoRepository productos;
    private final PasswordEncoder encoder;

    public DataInitializer(UsuarioRepository usuarios, CategoriaRepository categorias,
                           ProductoRepository productos, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.categorias = categorias;
        this.productos = productos;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        // La cuenta ADMIN se actualiza también cuando la base de datos ya tenía datos.
        Usuario admin = usuarios.findByCorreo("admin@duoc.cl").orElseGet(Usuario::new);
        admin.setRun("21306021K");
        admin.setNombre("Carlos");
        admin.setApellidos("Rivas Ramírez");
        admin.setCorreo("admin@duoc.cl");
        admin.setPassword(encoder.encode("1234"));
        admin.setFechaNacimiento(LocalDate.of(2003, 5, 29));
        admin.setRol(Rol.ADMINISTRADOR);
        if (admin.getRegion() == null) admin.setRegion("Región Metropolitana de Santiago");
        if (admin.getComuna() == null) admin.setComuna("Santiago");
        if (admin.getDireccion() == null) admin.setDireccion("Av. Libertador Bernardo O'Higgins 1000");
        usuarios.save(admin);

        // Se mantienen las cuentas de presentación vendedor y cliente.
        if (usuarios.findByCorreo("vendedor@duoc.cl").isEmpty()) {
            crearUsuario("123456785", "Matías", "Pérez Díaz", "vendedor@duoc.cl", "1234",
                    Rol.VENDEDOR, "Valparaíso", "Viña del Mar", "Calle Valparaíso 450");
        }
        if (usuarios.findByCorreo("cliente@gmail.com").isEmpty()) {
            crearUsuario("187654327", "Valentina", "Muñoz Vera", "cliente@gmail.com", "1234",
                    Rol.CLIENTE, "Biobío", "Concepción", "Calle Barros Arana 800");
        }
        if (categorias.count() == 0) {
            Categoria alfajores = categoria("Alfajores y manjar", "Alfajores artesanales y manjar casero", "/img/categorias/alfajores.jpg");
            Categoria tradicionales = categoria("Dulces tradicionales", "Cuchuflís, calzones rotos, chilenitos y más", "/img/categorias/tradicionales.jpg");
            Categoria chocolates = categoria("Chocolates", "Bombones y tabletas de chocolate", "/img/categorias/chocolates.jpg");
            Categoria galletas = categoria("Galletas y barquillos", "Barquillos y galletas rellenas", "/img/categorias/galletas.jpg");
            Categoria caramelos = categoria("Caramelos", "Caramelos y confites", "/img/categorias/caramelos.jpg");
            Categoria packs = categoria("Packs y regalos", "Cajas para regalar", "/img/categorias/packs.jpg");

            producto("AZ-001", "Alfajor de manjar bañado en chocolate", "Dos suaves galletas rellenas de manjar y cubiertas con chocolate semiamargo.", 1500, 40, 10, alfajores, "alfajor-chocolate", null);
            producto("AZ-002", "Alfajor de maicena con coco", "Alfajor de maicena relleno de manjar y rebozado en coco rallado.", 1200, 60, 15, alfajores, "alfajor-maicena", 990);
            producto("AZ-003", "Manjar casero 250 g", "Manjar de leche hecho de forma tradicional, ideal para untar o rellenar.", 3200, 25, 8, alfajores, "manjar", null);
            producto("AZ-004", "Cuchuflí relleno de manjar", "Barquillo crujiente enrollado y relleno de abundante manjar.", 900, 80, 20, tradicionales, "cuchufli", null);
            producto("AZ-005", "Calzones rotos (bolsa de 6)", "Masa frita y espolvoreada con azúcar flor, un clásico de la cocina chilena.", 2500, 30, 10, tradicionales, "calzones-rotos", 2100);
            producto("AZ-006", "Chilenito", "Alfajor chileno de dos galletas con manjar y cobertura de merengue.", 1300, 50, 12, tradicionales, "chilenito", null);
            producto("AZ-007", "Turrón de Doñihue (barra)", "Turrón artesanal de miel y frutos secos al estilo de Doñihue.", 2800, 20, 6, tradicionales, "turron", null);
            producto("AZ-008", "Bolitas de nuez", "Galletas de nuez cubiertas con azúcar flor, deshacen en la boca.", 2200, 35, 10, tradicionales, "bolitas-nuez", null);
            producto("AZ-009", "Dulce de membrillo 200 g", "Dulce de membrillo tradicional, perfecto con queso.", 2600, 22, 8, tradicionales, "membrillo", null);
            producto("AZ-010", "Bombones de chocolate con manjar (caja de 12)", "Doce bombones rellenos de manjar, en caja de regalo.", 6900, 15, 5, chocolates, "bombones", 5900);
            producto("AZ-011", "Tableta de chocolate con almendras", "Tableta de chocolate de leche con almendras tostadas.", 2900, 45, 10, chocolates, "tableta-chocolate", null);
            producto("AZ-012", "Barquillos rellenos (paquete)", "Paquete de barquillos rellenos con crema de vainilla.", 2000, 38, 10, galletas, "barquillos", null);
            producto("AZ-013", "Caramelos de miel y limón (bolsa)", "Bolsa de caramelos duros de miel y limón.", 1800, 55, 15, caramelos, "caramelos", null);
            producto("AZ-014", "Caja regalo Fiestas Patrias", "Selección de alfajores, calzones rotos y turrón en caja de regalo.", 12900, 4, 5, packs, "caja-regalo", 10900);
        }
    }

    private void crearUsuario(String run, String nombre, String apellidos, String correo, String clave, Rol rol,
                              String region, String comuna, String direccion) {
        Usuario u = new Usuario();
        u.setRun(run);
        u.setNombre(nombre);
        u.setApellidos(apellidos);
        u.setCorreo(correo);
        u.setPassword(encoder.encode(clave));
        u.setFechaNacimiento(LocalDate.of(1998, 5, 14));
        u.setRol(rol);
        u.setRegion(region);
        u.setComuna(comuna);
        u.setDireccion(direccion);
        usuarios.save(u);
    }

    private Categoria categoria(String nombre, String descripcion, String imagen) {
        Categoria c = new Categoria();
        c.setNombre(nombre);
        c.setDescripcion(descripcion);
        c.setImagen(imagen);
        return categorias.save(c);
    }

    private void producto(String codigo, String nombre, String descripcion, int precio, int stock, int critico,
                          Categoria categoria, String imagen, Integer precioOferta) {
        Producto p = new Producto();
        p.setCodigo(codigo);
        p.setNombre(nombre);
        p.setDescripcion(descripcion);
        p.setPrecio(BigDecimal.valueOf(precio));
        p.setStock(stock);
        p.setStockCritico(critico);
        p.setImagen("/img/productos/" + imagen + ".jpg");
        p.setCategoria(categoria);
        if (precioOferta != null) {
            p.setEnOferta(true);
            p.setPrecioOferta(BigDecimal.valueOf(precioOferta));
        }
        productos.save(p);
    }
}
