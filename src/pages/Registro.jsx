import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { mensajeError } from '../services/api.js';
import useFormulario from '../hooks/useFormulario.js';
import FormField from '../components/FormField.jsx';
import SelectorRegionComuna from '../components/SelectorRegionComuna.jsx';
import { ErrorMensaje } from '../components/Estado.jsx';
import { validarUsuario } from '../utils/validaciones.js';

const INICIAL = { run: '', nombre: '', apellidos: '', correo: '', password: '', confirmar: '', fechaNacimiento: '', region: '', comuna: '', direccion: '' };
const validar = (v) => validarUsuario(v, { conTipo: false, confirmar: true });

export default function Registro() {
  const { registrar } = useAuth();
  const navegar = useNavigate();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const form = useFormulario(INICIAL, validar);
  const { valores, cambiar, tocar, errorDe, validoCampo, validarTodo } = form;

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (!validarTodo()) return;
    setEnviando(true);
    try {
      const { confirmar, ...datos } = valores;
      await registrar({ ...datos, run: datos.run.toUpperCase(), fechaNacimiento: datos.fechaNacimiento || null });
      navegar('/', { replace: true });
    } catch (err) {
      setError(mensajeError(err, 'No se pudo completar el registro.'));
    } finally {
      setEnviando(false);
    }
  };

  const campo = (nombre, etiqueta, extra = {}) => (
    <FormField etiqueta={etiqueta} nombre={nombre} valor={valores[nombre]} onChange={cambiar} onBlur={tocar} error={errorDe(nombre)} valido={validoCampo(nombre)} {...extra} />
  );

  return (
    <div className="container py-5" style={{ maxWidth: 760 }}>
      <div className="az-panel">
        <h1 className="h3 az-titulo text-danger text-center mb-4">Crear cuenta</h1>
        <ErrorMensaje mensaje={error} />
        <form onSubmit={enviar} noValidate>
          <div className="row">
            <div className="col-md-6">{campo('run', 'RUN', { maxLength: 10, placeholder: 'Ej. 123456785', ayuda: 'Sin puntos ni guion, con dígito verificador' })}</div>
            <div className="col-md-6">{campo('fechaNacimiento', 'Fecha de nacimiento (opcional)', { tipo: 'date' })}</div>
            <div className="col-md-6">{campo('nombre', 'Nombre', { maxLength: 60 })}</div>
            <div className="col-md-6">{campo('apellidos', 'Apellidos', { maxLength: 110 })}</div>
          </div>
          {campo('correo', 'Correo', { tipo: 'email', maxLength: 110, ayuda: 'Solo @duoc.cl, @profesor.duoc.cl o @gmail.com' })}
          <div className="row">
            <div className="col-md-6">{campo('password', 'Contraseña', { tipo: 'password', maxLength: 12, ayuda: 'Entre 4 y 10 caracteres', autoComplete: 'new-password' })}</div>
            <div className="col-md-6">{campo('confirmar', 'Confirmar contraseña', { tipo: 'password', maxLength: 12, autoComplete: 'new-password' })}</div>
          </div>
          <SelectorRegionComuna formulario={form} />
          {campo('direccion', 'Dirección', { maxLength: 310 })}
          <button type="submit" className="btn btn-az w-100" disabled={enviando}>{enviando ? 'Creando cuenta…' : 'Registrarme'}</button>
        </form>
        <p className="text-center mt-3 mb-0">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </div>
    </div>
  );
}
