package com.azucarloco.dto;

import com.azucarloco.model.EstadoPago;
import com.azucarloco.model.Rol;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/** Objetos de entrada y salida de la API. Las reglas de validación replican las del frontend. */
public final class Dtos {

    private Dtos() {
    }

    public static final String CORREO_REGEX = "^[A-Za-z0-9._%+-]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com)$";
    /** Para iniciar sesión también se aceptan los alias de las cuentas de prueba: admin, vendedor y cliente. */
    public static final String LOGIN_REGEX = "^(admin|vendedor|cliente|[A-Za-z0-9._%+-]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com))$";
    public static final String LOGIN_MSG = "Escribe admin, vendedor, cliente o un correo @duoc.cl, @profesor.duoc.cl o @gmail.com";
    public static final String CORREO_MSG = "Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com";
    public static final String RUN_REGEX = "^\\d{6,8}[0-9kK]$";
    public static final String RUN_MSG = "El RUN debe tener entre 7 y 9 caracteres, sin puntos ni guion (ej. 19011022K)";

    // ---------- Autenticación ----------
    public record LoginRequest(
            @NotBlank(message = "El correo es obligatorio")
            @Size(max = 100, message = "Máximo 100 caracteres")
            @Pattern(regexp = LOGIN_REGEX, message = LOGIN_MSG) String correo,
            @NotBlank(message = "La contraseña es obligatoria")
            @Size(min = 4, max = 10, message = "La contraseña debe tener entre 4 y 10 caracteres") String password) {
    }

    public record RefreshRequest(@NotBlank(message = "El refresh token es obligatorio") String refreshToken) {
    }

    public record AuthResponse(String token, String refreshToken, UsuarioResponse usuario) {
    }

    // ---------- Usuarios ----------
    public record UsuarioRequest(
            @NotBlank(message = "El RUN es obligatorio")
            @Pattern(regexp = RUN_REGEX, message = RUN_MSG) String run,
            @NotBlank(message = "El nombre es obligatorio")
            @Size(max = 50, message = "Máximo 50 caracteres") String nombre,
            @NotBlank(message = "Los apellidos son obligatorios")
            @Size(max = 100, message = "Máximo 100 caracteres") String apellidos,
            @NotBlank(message = "El correo es obligatorio")
            @Size(max = 100, message = "Máximo 100 caracteres")
            @Pattern(regexp = CORREO_REGEX, message = CORREO_MSG) String correo,
            @Size(min = 4, max = 10, message = "La contraseña debe tener entre 4 y 10 caracteres") String password,
            @Past(message = "La fecha de nacimiento debe ser anterior a hoy") LocalDate fechaNacimiento,
            Rol rol,
            @NotBlank(message = "La región es obligatoria") String region,
            @NotBlank(message = "La comuna es obligatoria") String comuna,
            @NotBlank(message = "La dirección es obligatoria")
            @Size(max = 300, message = "Máximo 300 caracteres") String direccion) {
    }

    public record UsuarioResponse(Long id, String run, String nombre, String apellidos, String correo,
                                  LocalDate fechaNacimiento, Rol rol, String region, String comuna,
                                  String direccion) {
    }

    // ---------- Categorías ----------
    public record CategoriaRequest(
            @NotBlank(message = "El nombre es obligatorio")
            @Size(max = 100, message = "Máximo 100 caracteres") String nombre,
            @Size(max = 300, message = "Máximo 300 caracteres") String descripcion,
            @Size(max = 500, message = "Máximo 500 caracteres") String imagen) {
    }

    public record CategoriaResponse(Long id, String nombre, String descripcion, String imagen) {
    }

    // ---------- Productos ----------
    public record ProductoRequest(
            @NotBlank(message = "El código es obligatorio")
            @Size(min = 3, max = 50, message = "El código debe tener al menos 3 caracteres") String codigo,
            @NotBlank(message = "El nombre es obligatorio")
            @Size(max = 100, message = "Máximo 100 caracteres") String nombre,
            @Size(max = 500, message = "Máximo 500 caracteres") String descripcion,
            @NotNull(message = "El precio es obligatorio")
            @DecimalMin(value = "0", message = "El precio no puede ser negativo") BigDecimal precio,
            @NotNull(message = "El stock es obligatorio")
            @Min(value = 0, message = "El stock no puede ser negativo") Integer stock,
            @Min(value = 0, message = "El stock crítico no puede ser negativo") Integer stockCritico,
            @NotNull(message = "La categoría es obligatoria") Long categoriaId,
            @Size(max = 500, message = "Máximo 500 caracteres") String imagen,
            Boolean enOferta,
            @DecimalMin(value = "0", message = "El precio de oferta no puede ser negativo") BigDecimal precioOferta) {
    }

    public record ProductoResponse(Long id, String codigo, String nombre, String descripcion, BigDecimal precio,
                                   Integer stock, Integer stockCritico, String imagen, boolean enOferta,
                                   BigDecimal precioOferta, BigDecimal precioFinal, Long categoriaId,
                                   String categoriaNombre) {
    }

    // ---------- Compras / boletas ----------
    public record ItemCompra(
            @NotNull(message = "El producto es obligatorio") Long productoId,
            @NotNull(message = "La cantidad es obligatoria")
            @Min(value = 1, message = "La cantidad mínima es 1") Integer cantidad) {
    }

    public record CompraRequest(
            @NotEmpty(message = "El carrito está vacío") @Valid List<ItemCompra> items,
            @NotBlank(message = "El nombre es obligatorio")
            @Size(max = 50, message = "Máximo 50 caracteres") String nombre,
            @NotBlank(message = "Los apellidos son obligatorios")
            @Size(max = 100, message = "Máximo 100 caracteres") String apellidos,
            @NotBlank(message = "El correo es obligatorio")
            @Size(max = 100, message = "Máximo 100 caracteres")
            @Pattern(regexp = CORREO_REGEX, message = CORREO_MSG) String correo,
            @NotBlank(message = "La calle es obligatoria")
            @Size(max = 150, message = "Máximo 150 caracteres") String calle,
            @Size(max = 50, message = "Máximo 50 caracteres") String departamento,
            @NotBlank(message = "La región es obligatoria") String region,
            @NotBlank(message = "La comuna es obligatoria") String comuna,
            @Size(max = 300, message = "Máximo 300 caracteres") String indicaciones,
            Boolean pagoExitoso) {
    }

    public record DetalleResponse(Long productoId, String nombreProducto, String imagen, Integer cantidad,
                                  BigDecimal precioUnitario, BigDecimal subtotal) {
    }

    public record BoletaResponse(Long id, String numeroOrden, LocalDateTime fecha, BigDecimal total,
                                 EstadoPago estadoPago, String nombre, String apellidos, String correo,
                                 String calle, String departamento, String region, String comuna,
                                 String indicaciones, Long usuarioId, List<DetalleResponse> detalles) {
    }

    // ---------- Contacto ----------
    public record ContactoRequest(
            @NotBlank(message = "El nombre es obligatorio")
            @Size(max = 100, message = "Máximo 100 caracteres") String nombre,
            @Size(max = 100, message = "Máximo 100 caracteres")
            @Pattern(regexp = CORREO_REGEX, message = CORREO_MSG) String correo,
            @NotBlank(message = "El comentario es obligatorio")
            @Size(max = 500, message = "Máximo 500 caracteres") String comentario) {
    }

    public record ContactoResponse(Long id, String nombre, String correo, String comentario, LocalDateTime fecha) {
    }

    // ---------- Reportes ----------
    public record ProductoVendido(String nombre, long cantidad) {
    }

    public record ReporteResponse(long totalBoletas, BigDecimal totalVentas, long totalProductos,
                                  long totalUsuarios, long productosCriticos, List<ProductoVendido> masVendidos) {
    }
}
