import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { mensajeError } from '../services/api.js';
import useFormulario from '../hooks/useFormulario.js';
import FormField from '../components/FormField.jsx';
import { ErrorMensaje } from '../components/Estado.jsx';
import { validarLogin } from '../utils/validaciones.js';

export default function Login() {
  const { login } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { valores, cambiar, tocar, errorDe, validoCampo, validarTodo } = useFormulario({ correo: '', password: '' }, validarLogin);

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (!validarTodo()) return;
    setEnviando(true);
    try {
      const usuario = await login(valores.correo.trim(), valores.password);
      const tienePanel = usuario.rol === 'ADMINISTRADOR' || usuario.rol === 'VENDEDOR';
      navegar(ubicacion.state?.desde || (tienePanel ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(mensajeError(err, 'No se pudo iniciar sesión.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 480 }}>
      <div className="az-panel">
        <h1 className="h3 az-titulo text-danger text-center mb-4">Iniciar sesión</h1>
        <ErrorMensaje mensaje={error} />
        <form onSubmit={enviar} noValidate>
          <FormField etiqueta="Usuario o correo" nombre="correo" tipo="text" valor={valores.correo} onChange={cambiar} onBlur={tocar}
            error={errorDe('correo')} valido={validoCampo('correo')} maxLength={110} autoComplete="username"
            ayuda="Tu correo @duoc.cl, @profesor.duoc.cl o @gmail.com (o admin, vendedor, cliente en las cuentas de prueba)" />
          <FormField etiqueta="Contraseña" nombre="password" tipo="password" valor={valores.password} onChange={cambiar} onBlur={tocar}
            error={errorDe('password')} valido={validoCampo('password')} maxLength={12} autoComplete="current-password"
            ayuda="Entre 4 y 10 caracteres" />
          <button type="submit" className="btn btn-az w-100" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
        </form>
        <p className="text-center mt-3 mb-0">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
        <div className="az-aviso small mt-3">
          Cuentas de prueba (contraseña <code>1234</code>): <code>admin</code> · <code>vendedor</code> · <code>cliente</code>
        </div>
      </div>
    </div>
  );
}
