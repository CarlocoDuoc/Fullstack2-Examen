import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { mensajeError } from '../../services/api.js';
import useFormulario from '../../hooks/useFormulario.js';
import FormField from '../../components/FormField.jsx';
import SelectorRegionComuna from '../../components/SelectorRegionComuna.jsx';
import { Cargando, ErrorMensaje } from '../../components/Estado.jsx';
import { validarUsuario } from '../../utils/validaciones.js';

const VACIO = { run: '', nombre: '', apellidos: '', correo: '', password: '', fechaNacimiento: '', rol: 'CLIENTE', region: '', comuna: '', direccion: '' };

export default function AdminUsuarioForm() {
  const { id } = useParams();
  const navegar = useNavigate();
  const [cargando, setCargando] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  // Al editar, la contraseña es opcional: si se deja en blanco no se cambia.
  const validar = (v) => validarUsuario(v, { conTipo: true, passwordObligatoria: !id });
  const form = useFormulario(VACIO, validar);
  const { valores, cambiar, tocar, errorDe, validoCampo, validarTodo, reiniciar } = form;

  useEffect(() => {
    if (!id) return;
    api.get(`/usuarios/${id}`)
      .then(({ data }) => reiniciar({
        run: data.run, nombre: data.nombre, apellidos: data.apellidos, correo: data.correo, password: '',
        fechaNacimiento: data.fechaNacimiento || '', rol: data.rol, region: data.region, comuna: data.comuna, direccion: data.direccion,
      }))
      .catch((e) => setError(mensajeError(e, 'No se pudo cargar el usuario.')))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    if (!validarTodo()) return;
    setGuardando(true);
    const cuerpo = { ...valores, run: valores.run.toUpperCase(), fechaNacimiento: valores.fechaNacimiento || null, password: valores.password || null };
    try {
      if (id) await api.put(`/usuarios/${id}`, cuerpo); else await api.post('/usuarios', cuerpo);
      navegar('/admin/usuarios');
    } catch (err) {
      setError(mensajeError(err, 'No se pudo guardar el usuario.'));
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <Cargando />;

  const campo = (nombre, etiqueta, extra = {}) => (
    <FormField etiqueta={etiqueta} nombre={nombre} valor={valores[nombre]} onChange={cambiar} onBlur={tocar} error={errorDe(nombre)} valido={validoCampo(nombre)} {...extra} />
  );

  return (
    <>
      <h1 className="h3 az-titulo mb-3">{id ? 'Editar usuario' : 'Nuevo usuario'}</h1>
      <ErrorMensaje mensaje={error} />
      <form className="az-panel" onSubmit={guardar} noValidate>
        <div className="row">
          <div className="col-md-4">{campo('run', 'RUN', { maxLength: 10, ayuda: 'Sin puntos ni guion' })}</div>
          <div className="col-md-4">{campo('nombre', 'Nombre', { maxLength: 60 })}</div>
          <div className="col-md-4">{campo('apellidos', 'Apellidos', { maxLength: 110 })}</div>
        </div>
        <div className="row">
          <div className="col-md-6">{campo('correo', 'Correo', { tipo: 'email', maxLength: 110 })}</div>
          <div className="col-md-6">{campo('password', id ? 'Contraseña (déjala vacía para no cambiarla)' : 'Contraseña', { tipo: 'password', maxLength: 12, ayuda: 'Entre 4 y 10 caracteres', autoComplete: 'new-password' })}</div>
        </div>
        <div className="row">
          <div className="col-md-6">{campo('fechaNacimiento', 'Fecha de nacimiento (opcional)', { tipo: 'date' })}</div>
          <div className="col-md-6">
            {campo('rol', 'Tipo de usuario', { as: 'select', children: (
              <>
                <option value="ADMINISTRADOR">Administrador</option>
                <option value="VENDEDOR">Vendedor</option>
                <option value="CLIENTE">Cliente</option>
              </>
            ) })}
          </div>
        </div>
        <SelectorRegionComuna formulario={form} />
        {campo('direccion', 'Dirección', { maxLength: 310 })}
        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-az" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
          <Link to="/admin/usuarios" className="btn btn-outline-secondary">Cancelar</Link>
        </div>
      </form>
    </>
  );
}
