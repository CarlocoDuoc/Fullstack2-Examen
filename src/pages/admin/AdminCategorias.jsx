import { useEffect, useState } from 'react';
import api, { mensajeError } from '../../services/api.js';
import useFormulario from '../../hooks/useFormulario.js';
import FormField from '../../components/FormField.jsx';
import { Cargando, ErrorMensaje, Vacio } from '../../components/Estado.jsx';
import { validarCategoria } from '../../utils/validaciones.js';

const VACIA = { nombre: '', descripcion: '', imagen: '' };

export default function AdminCategorias() {
  const [categorias, setCategorias] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const { valores, cambiar, tocar, errorDe, validoCampo, validarTodo, reiniciar } = useFormulario(VACIA, validarCategoria);

  const cargar = () => api.get('/categorias').then(({ data }) => setCategorias(data)).catch((e) => setError(mensajeError(e)));
  useEffect(() => { cargar(); }, []);

  const editar = (c) => {
    setEditandoId(c.id);
    reiniciar({ nombre: c.nombre, descripcion: c.descripcion || '', imagen: c.imagen || '' });
  };

  const cancelar = () => { setEditandoId(null); reiniciar(VACIA); };

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    if (!validarTodo()) return;
    setGuardando(true);
    const cuerpo = { nombre: valores.nombre.trim(), descripcion: valores.descripcion || null, imagen: valores.imagen || null };
    try {
      if (editandoId) await api.put(`/categorias/${editandoId}`, cuerpo); else await api.post('/categorias', cuerpo);
      cancelar();
      cargar();
    } catch (err) {
      setError(mensajeError(err, 'No se pudo guardar la categoría.'));
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (c) => {
    if (!window.confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    try {
      await api.delete(`/categorias/${c.id}`);
      setError('');
      cargar();
    } catch (err) {
      setError(mensajeError(err, 'No se pudo eliminar la categoría.'));
    }
  };

  return (
    <>
      <h1 className="h3 az-titulo mb-3">Categorías</h1>
      <ErrorMensaje mensaje={error} />
      <div className="row g-4">
        <div className="col-lg-5">
          <form className="az-panel" onSubmit={guardar} noValidate>
            <h2 className="h5">{editandoId ? 'Editar categoría' : 'Nueva categoría'}</h2>
            <FormField etiqueta="Nombre" nombre="nombre" valor={valores.nombre} onChange={cambiar} onBlur={tocar} error={errorDe('nombre')} valido={validoCampo('nombre')} maxLength={110} />
            <FormField etiqueta="Descripción (opcional)" nombre="descripcion" as="textarea" valor={valores.descripcion} onChange={cambiar} onBlur={tocar} error={errorDe('descripcion')} valido={validoCampo('descripcion')} maxLength={310} />
            <FormField etiqueta="Imagen (opcional)" nombre="imagen" valor={valores.imagen} onChange={cambiar} onBlur={tocar} maxLength={500} />
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-az" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
              {editandoId && <button type="button" className="btn btn-outline-secondary" onClick={cancelar}>Cancelar</button>}
            </div>
          </form>
        </div>
        <div className="col-lg-7">
          {!categorias && !error ? <Cargando /> : categorias && (categorias.length === 0 ? <Vacio /> : (
            <div className="az-panel table-responsive">
              <table className="table align-middle mb-0">
                <thead><tr><th>Nombre</th><th>Descripción</th><th /></tr></thead>
                <tbody>
                  {categorias.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-bold">{c.nombre}</td>
                      <td>{c.descripcion}</td>
                      <td className="text-end text-nowrap">
                        <button type="button" className="btn btn-sm btn-az-outline me-1" onClick={() => editar(c)}>Editar</button>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => eliminar(c)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
