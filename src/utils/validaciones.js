// Validaciones del formulario. Cada función devuelve un texto de error o '' si el dato es válido.
// Las mismas reglas están implementadas en el backend (Dtos.java), así la API nunca confía solo en el frontend.

export const DOMINIOS_PERMITIDOS = ['duocuc.cl', 'gmail.com'];
const REGEX_CORREO = /^[A-Za-z0-9._%+-]+@(duocuc\.cl|gmail\.com)$/;
const CORREO_ADMIN_DEMO = 'admin@duoc.cl';

const vacio = (v) => v === undefined || v === null || String(v).trim() === '';

export function validarRequerido(valor, etiqueta = 'Este campo') {
  return vacio(valor) ? `${etiqueta} es obligatorio` : '';
}

export function validarLargoMaximo(valor, max) {
  return !vacio(valor) && String(valor).length > max ? `Máximo ${max} caracteres` : '';
}

/** Correo obligatorio, máx. 100 caracteres y solo @duocuc.cl o @gmail.com. */
export function validarCorreo(correo, { obligatorio = true } = {}) {
  if (vacio(correo)) return obligatorio ? 'El correo es obligatorio' : '';
  if (String(correo).length > 100) return 'Máximo 100 caracteres';
  if (!REGEX_CORREO.test(String(correo).trim())) {
    return 'Solo se permiten correos @duocuc.cl o @gmail.com';
  }
  return '';
}

/** Contraseña de inicio de sesión: entre 4 y 10 caracteres. */
export function validarPassword(password, { obligatorio = true } = {}) {
  if (vacio(password)) return obligatorio ? 'La contraseña es obligatoria' : '';
  if (password.length < 4 || password.length > 10) return 'La contraseña debe tener entre 4 y 10 caracteres';
  return '';
}

/** Calcula el dígito verificador de un RUN (módulo 11). Ej.: "12345678" -> "5". */
export function calcularDv(cuerpo) {
  let suma = 0;
  let multiplicador = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return '0';
  if (resto === 10) return 'K';
  return String(resto);
}

/** RUN sin puntos ni guion (7 a 9 caracteres, ej. 123456785) con dígito verificador válido. */
export function validarRun(run) {
  if (vacio(run)) return 'El RUN es obligatorio';
  if (!/^\d+[0-9kK]$/.test(run)) return 'El RUN debe ir sin puntos ni guion (ej. 123456785)';
  if (run.length < 7 || run.length > 9) return 'El RUN debe tener entre 7 y 9 caracteres';
  const cuerpo = run.slice(0, -1);
  const dv = run.slice(-1).toUpperCase();
  if (calcularDv(cuerpo) !== dv) return 'El RUN no es válido: revisa el dígito verificador';
  return '';
}

export function validarFechaNacimiento(fecha) {
  if (vacio(fecha)) return '';
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return 'La fecha no es válida';
  if (d >= new Date()) return 'La fecha de nacimiento debe ser anterior a hoy';
  return '';
}

// ---------- Validadores por formulario (devuelven un objeto { campo: mensaje }) ----------

function limpiar(errores) {
  return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje));
}

/** Usuario del login: un correo con dominio permitido o uno de los alias de prueba (admin, vendedor, cliente). */
export const ALIAS_LOGIN = ['admin', 'vendedor', 'cliente'];

export function validarUsuarioLogin(valor) {
  if (vacio(valor)) return 'El usuario o correo es obligatorio';
  const usuario = String(valor).trim().toLowerCase();
  if (ALIAS_LOGIN.includes(usuario) || usuario === CORREO_ADMIN_DEMO) return '';
  return validarCorreo(valor);
}

export function validarLogin({ correo, password }) {
  return limpiar({ correo: validarUsuarioLogin(correo), password: validarPassword(password) });
}

export function validarContacto({ nombre, correo, comentario }) {
  return limpiar({
    nombre: validarRequerido(nombre, 'El nombre') || validarLargoMaximo(nombre, 100),
    correo: validarCorreo(correo, { obligatorio: false }),
    comentario: validarRequerido(comentario, 'El comentario') || validarLargoMaximo(comentario, 500),
  });
}

/**
 * Usuario. `conTipo` muestra el campo "tipo de usuario" (solo en el panel de administración).
 * `passwordObligatoria` es false al editar (se deja en blanco para no cambiarla).
 */
export function validarUsuario(v, { conTipo = false, passwordObligatoria = true, confirmar = false } = {}) {
  const errores = {
    run: validarRun(v.run),
    nombre: validarRequerido(v.nombre, 'El nombre') || validarLargoMaximo(v.nombre, 50),
    apellidos: validarRequerido(v.apellidos, 'Los apellidos') || validarLargoMaximo(v.apellidos, 100),
    correo: validarCorreo(v.correo),
    password: validarPassword(v.password, { obligatorio: passwordObligatoria }),
    fechaNacimiento: validarFechaNacimiento(v.fechaNacimiento),
    region: validarRequerido(v.region, 'La región'),
    comuna: validarRequerido(v.comuna, 'La comuna'),
    direccion: validarRequerido(v.direccion, 'La dirección') || validarLargoMaximo(v.direccion, 300),
  };
  if (conTipo) errores.rol = validarRequerido(v.rol, 'El tipo de usuario');
  if (confirmar && (passwordObligatoria || v.password)) {
    errores.confirmar = v.password !== v.confirmar ? 'Las contraseñas no coinciden' : '';
  }
  return limpiar(errores);
}

export function validarProducto(v) {
  const errores = {
    codigo: validarRequerido(v.codigo, 'El código') ||
      (String(v.codigo).trim().length < 3 ? 'El código debe tener al menos 3 caracteres' : ''),
    nombre: validarRequerido(v.nombre, 'El nombre') || validarLargoMaximo(v.nombre, 100),
    descripcion: validarLargoMaximo(v.descripcion, 500),
    precio: '',
    stock: '',
    stockCritico: '',
    categoriaId: validarRequerido(v.categoriaId, 'La categoría'),
  };
  if (vacio(v.precio)) errores.precio = 'El precio es obligatorio';
  else if (Number.isNaN(Number(v.precio)) || Number(v.precio) < 0) errores.precio = 'El precio debe ser un número mayor o igual a 0';

  if (vacio(v.stock)) errores.stock = 'El stock es obligatorio';
  else if (!/^\d+$/.test(String(v.stock))) errores.stock = 'El stock debe ser un número entero mayor o igual a 0';

  if (!vacio(v.stockCritico) && !/^\d+$/.test(String(v.stockCritico))) {
    errores.stockCritico = 'El stock crítico debe ser un número entero mayor o igual a 0';
  }
  if (v.enOferta) {
    if (vacio(v.precioOferta)) errores.precioOferta = 'Indica el precio de oferta';
    else if (Number.isNaN(Number(v.precioOferta)) || Number(v.precioOferta) < 0) errores.precioOferta = 'Precio de oferta inválido';
  }
  return limpiar(errores);
}

export function validarCategoria(v) {
  return limpiar({
    nombre: validarRequerido(v.nombre, 'El nombre') || validarLargoMaximo(v.nombre, 100),
    descripcion: validarLargoMaximo(v.descripcion, 300),
  });
}

export function validarCheckout(v) {
  return limpiar({
    nombre: validarRequerido(v.nombre, 'El nombre') || validarLargoMaximo(v.nombre, 50),
    apellidos: validarRequerido(v.apellidos, 'Los apellidos') || validarLargoMaximo(v.apellidos, 100),
    correo: validarCorreo(v.correo),
    calle: validarRequerido(v.calle, 'La calle') || validarLargoMaximo(v.calle, 150),
    departamento: validarLargoMaximo(v.departamento, 50),
    region: validarRequerido(v.region, 'La región'),
    comuna: validarRequerido(v.comuna, 'La comuna'),
    indicaciones: validarLargoMaximo(v.indicaciones, 300),
  });
}
