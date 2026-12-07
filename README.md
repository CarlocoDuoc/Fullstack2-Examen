# Azucarloco 🍬 — Tienda online de dulces chilenos

Proyecto de **DSY1104 Desarrollo Fullstack II**. Un solo repositorio con:

```
azucarloco/                 ← carpeta principal: frontend React (Vite)
├── src/                    componentes, páginas, contextos, validaciones y pruebas
├── public/img/             fotos de productos (ver LEEME.txt)
├── karma.conf.cjs          pruebas Jasmine + Karma
├── package.json
└── Backend/                ← backend Spring Boot (Maven)
    ├── pom.xml
    └── src/main/java/com/azucarloco/
        ├── controller/     API REST  /api/v1/...
        ├── service/        lógica de negocio
        ├── repository/     Spring Data JPA
        ├── model/          entidades (Usuario, Categoria, Producto, Boleta, DetalleBoleta, MensajeContacto)
        ├── security/       JWT + Spring Security
        └── config/         seguridad, Swagger, datos iniciales
```

## Cómo ejecutarlo

Requisitos: **Java 17+**, **Maven 3.9+**, **Node 18+**. MySQL es opcional (hay un modo sin instalar nada).

### 1. Backend (puerto 8080)

**Opción A: sin instalar base de datos (H2 en memoria)**
```bash
cd Backend
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

**Opción B: con MySQL** (la base `azucarloco` se crea sola)
```bash
cd Backend
# Windows (PowerShell):  $env:DB_USER="root"; $env:DB_PASSWORD="tu_clave"
# Linux/Mac:             export DB_USER=root DB_PASSWORD=tu_clave
mvn spring-boot:run
```

Al iniciar se cargan 3 usuarios, 6 categorías y 14 productos chilenos de prueba.
Documentación Swagger: <http://localhost:8080/swagger-ui.html>

### 2. Frontend (puerto 5173)
```bash
npm install
npm run dev
```
Abre <http://localhost:5173>. Si el backend usa otro puerto, cambia `src/config.js`.

### 3. Pruebas
```bash
npm test                 # Jasmine + Karma (requiere Chrome). Informe de cobertura en /coverage
cd Backend && mvn test   # pruebas JUnit del backend
```

## Cuentas de prueba

En el login se escribe solo el usuario (también funciona el correo completo). Las tres cuentas usan la contraseña `1234`.

| Rol | Usuario | Correo equivalente | Qué puede hacer |
|---|---|---|---|
| Administrador | `admin` | admin@duoc.cl | Todo el panel |
| Vendedor | `vendedor` | vendedor@duoc.cl | Solo ver productos y órdenes (lista y detalle) |
| Cliente | `cliente` | cliente@gmail.com | Solo la tienda |

## Qué incluye (según la pauta)

**Tienda:** Home con carrusel y destacados · Productos (buscador y filtro) · Detalle con relacionados · Categorías · Ofertas · Carrito guardado en `localStorage` · Checkout con región/comuna dependientes · Pago correcto y pago con error (con reintento) · Boleta imprimible · Registro e inicio de sesión · Nosotros · Blogs (2 detalles) · Contacto · Mis compras · Perfil.

**Panel (menú lateral):** Dashboard · Productos (listar, crear, editar, eliminar, alerta de stock crítico) · Categorías · Usuarios (CRUD + historial de compras) · Órdenes y detalle · Productos críticos · Reportes.

**Validaciones** (frontend en tiempo real y backend): correo solo `@duoc.cl`, `@profesor.duoc.cl` y `@gmail.com` (máx. 100) · contraseña de 4 a 10 caracteres · RUN sin puntos ni guion (7 a 9 caracteres) con dígito verificador · nombre máx. 50 · apellidos máx. 100 · dirección máx. 300 · contacto: nombre máx. 100 y comentario máx. 500 · producto: código mín. 3, nombre máx. 100, descripción máx. 500, precio ≥ 0 con decimales, stock entero ≥ 0, stock crítico opcional, categoría requerida.

**Backend:** Spring Boot + JPA · API REST versionada `/api/v1` con CRUD · Swagger · Spring Security con **JWT** (token de acceso y de renovación; la sesión se mantiene al recargar) · roles Administrador / Vendedor / Cliente aplicados en la API y en las rutas del frontend · pruebas JUnit.

## Endpoints principales

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/v1/auth/login`, `/register`, `/refresh` | Público |
| GET | `/api/v1/productos`, `/productos/{id}`, `/categorias` | Público |
| POST/PUT/DELETE | `/api/v1/productos`, `/categorias` | Administrador |
| GET | `/api/v1/productos/criticos`, `/reportes/resumen`, `/contacto` | Administrador |
| CRUD | `/api/v1/usuarios` (y `/{id}/boletas`) | Administrador |
| GET | `/api/v1/boletas` | Administrador y Vendedor |
| POST | `/api/v1/boletas`, `/boletas/{id}/pagar` | Con sesión |
| GET | `/api/v1/boletas/mis-compras`, `/boletas/{id}` | Con sesión (cliente: solo las suyas) |
| POST | `/api/v1/contacto` | Público |

## Pendientes antes de entregar

1. Agregar las fotos en `public/img/productos/` (ver `LEEME.txt`; mientras tanto se ve una ilustración de reemplazo).
2. Subir todo a **un** repositorio público de GitHub y comprimir `Backend` y el frontend según pida tu docente.
3. Generar con la app corriendo los documentos que pide la pauta (ERS, manual de usuario con pantallazos, cobertura, APIs e integración).
