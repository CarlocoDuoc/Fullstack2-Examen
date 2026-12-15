import {
  calcularDv,
  validarCategoria,
  validarContacto,
  validarCorreo,
  validarLogin,
  validarPassword,
  validarProducto,
  validarRun,
  validarUsuario,
} from '../utils/validaciones.js';

describe('Validaciones de formularios', () => {
  describe('validarCorreo', () => {
    it('acepta los dominios permitidos', () => {
      expect(validarCorreo('ana@duocuc.cl')).toBe('');
      expect(validarCorreo('ana@gmail.com')).toBe('');
    });

    it('rechaza otros dominios', () => {
      expect(validarCorreo('ana@hotmail.com')).toContain('Solo se permiten');
      expect(validarCorreo('ana@duoc.cl')).toContain('Solo se permiten');
      expect(validarCorreo('profe@profesor.duoc.cl')).toContain('Solo se permiten');
      expect(validarCorreo('ana@duoc.com')).not.toBe('');
    });

    it('exige el correo cuando es obligatorio y lo permite vacío cuando es opcional', () => {
      expect(validarCorreo('')).toBe('El correo es obligatorio');
      expect(validarCorreo('', { obligatorio: false })).toBe('');
    });

    it('rechaza correos de más de 100 caracteres', () => {
      const largo = 'a'.repeat(95) + '@duocuc.cl';
      expect(validarCorreo(largo)).toBe('Máximo 100 caracteres');
    });
  });

  describe('validarPassword', () => {
    it('acepta entre 4 y 10 caracteres', () => {
      expect(validarPassword('1234')).toBe('');
      expect(validarPassword('1234567890')).toBe('');
    });

    it('rechaza menos de 4 o más de 10 caracteres', () => {
      expect(validarPassword('123')).not.toBe('');
      expect(validarPassword('12345678901')).not.toBe('');
    });

    it('es obligatoria salvo que se indique lo contrario', () => {
      expect(validarPassword('')).toBe('La contraseña es obligatoria');
      expect(validarPassword('', { obligatorio: false })).toBe('');
    });
  });

  describe('RUN', () => {
    it('calcula el dígito verificador', () => {
      expect(calcularDv('12345678')).toBe('5');
      expect(calcularDv('18765432')).toBe('7');
      expect(calcularDv('19011022')).toBe('2');
    });

    it('acepta un RUN válido sin puntos ni guion', () => {
      expect(validarRun('123456785')).toBe('');
      expect(validarRun('187654327')).toBe('');
    });

    it('rechaza dígito verificador incorrecto, formato con puntos y largos inválidos', () => {
      expect(validarRun('123456780')).toContain('dígito verificador');
      expect(validarRun('12.345.678-5')).toContain('sin puntos ni guion');
      expect(validarRun('12345')).toContain('entre 7 y 9');
      expect(validarRun('')).toBe('El RUN es obligatorio');
    });
  });

  describe('validarLogin', () => {
    it('devuelve errores para correo y contraseña inválidos', () => {
      const errores = validarLogin({ correo: 'x@y.com', password: '1' });
      expect(errores.correo).toBeDefined();
      expect(errores.password).toBeDefined();
    });

    it('no devuelve errores con datos válidos', () => {
      expect(validarLogin({ correo: 'admin@duoc.cl', password: '1234' })).toEqual({});
      expect(validarLogin({ correo: 'ana@duocuc.cl', password: '1234' })).toEqual({});
    });

    it('acepta los alias de las cuentas de prueba con contraseña 1234', () => {
      ['admin', 'vendedor', 'cliente', 'Admin'].forEach((usuario) => {
        expect(validarLogin({ correo: usuario, password: '1234' })).toEqual({});
      });
    });

    it('rechaza usuarios que no son alias ni correos permitidos', () => {
      expect(validarLogin({ correo: 'juan', password: '1234' }).correo).toBeDefined();
      expect(validarLogin({ correo: '', password: '1234' }).correo).toBe('El usuario o correo es obligatorio');
    });
  });

  describe('validarContacto', () => {
    it('exige nombre y comentario', () => {
      const errores = validarContacto({ nombre: '', correo: '', comentario: '' });
      expect(errores.nombre).toBeDefined();
      expect(errores.comentario).toBeDefined();
      expect(errores.correo).toBeUndefined();
    });

    it('limita nombre a 100 y comentario a 500 caracteres', () => {
      const errores = validarContacto({ nombre: 'a'.repeat(101), correo: '', comentario: 'b'.repeat(501) });
      expect(errores.nombre).toBe('Máximo 100 caracteres');
      expect(errores.comentario).toBe('Máximo 500 caracteres');
    });
  });

  describe('validarUsuario', () => {
    const valido = {
      run: '123456785', nombre: 'Ana', apellidos: 'Soto Rojas', correo: 'ana@gmail.com', password: 'clave1',
      fechaNacimiento: '', region: 'Biobío', comuna: 'Concepción', direccion: 'Calle 123', rol: 'CLIENTE',
    };

    it('acepta un usuario completo', () => {
      expect(validarUsuario(valido, { conTipo: true })).toEqual({});
    });

    it('exige región, comuna y dirección', () => {
      const errores = validarUsuario({ ...valido, region: '', comuna: '', direccion: '' });
      expect(Object.keys(errores)).toEqual(jasmine.arrayContaining(['region', 'comuna', 'direccion']));
    });

    it('verifica que las contraseñas coincidan al confirmar', () => {
      const errores = validarUsuario({ ...valido, confirmar: 'otra' }, { confirmar: true });
      expect(errores.confirmar).toBe('Las contraseñas no coinciden');
    });

    it('permite dejar la contraseña vacía al editar', () => {
      expect(validarUsuario({ ...valido, password: '' }, { passwordObligatoria: false })).toEqual({});
    });

    it('rechaza fechas de nacimiento futuras', () => {
      const errores = validarUsuario({ ...valido, fechaNacimiento: '2999-01-01' });
      expect(errores.fechaNacimiento).toBeDefined();
    });
  });

  describe('validarProducto', () => {
    const valido = { codigo: 'AZ-001', nombre: 'Alfajor', descripcion: '', precio: '1500', stock: '10', stockCritico: '', categoriaId: '1', enOferta: false };

    it('acepta un producto válido', () => {
      expect(validarProducto(valido)).toEqual({});
    });

    it('exige código de mínimo 3 caracteres', () => {
      expect(validarProducto({ ...valido, codigo: 'AB' }).codigo).toContain('al menos 3');
    });

    it('acepta precio 0 con decimales pero no negativo', () => {
      expect(validarProducto({ ...valido, precio: '0' }).precio).toBeUndefined();
      expect(validarProducto({ ...valido, precio: '1500.50' }).precio).toBeUndefined();
      expect(validarProducto({ ...valido, precio: '-1' }).precio).toBeDefined();
    });

    it('exige stock entero mayor o igual a 0', () => {
      expect(validarProducto({ ...valido, stock: '1.5' }).stock).toBeDefined();
      expect(validarProducto({ ...valido, stock: '-3' }).stock).toBeDefined();
      expect(validarProducto({ ...valido, stock: '' }).stock).toBe('El stock es obligatorio');
    });

    it('valida el stock crítico solo si se indica', () => {
      expect(validarProducto({ ...valido, stockCritico: '' }).stockCritico).toBeUndefined();
      expect(validarProducto({ ...valido, stockCritico: 'x' }).stockCritico).toBeDefined();
    });

    it('exige precio de oferta cuando el producto está en oferta', () => {
      expect(validarProducto({ ...valido, enOferta: true, precioOferta: '' }).precioOferta).toBeDefined();
    });

    it('limita la descripción a 500 caracteres', () => {
      expect(validarProducto({ ...valido, descripcion: 'x'.repeat(501) }).descripcion).toBe('Máximo 500 caracteres');
    });
  });

  describe('validarCategoria', () => {
    it('exige nombre', () => {
      expect(validarCategoria({ nombre: '', descripcion: '' }).nombre).toBeDefined();
      expect(validarCategoria({ nombre: 'Chocolates', descripcion: '' })).toEqual({});
    });
  });
});
