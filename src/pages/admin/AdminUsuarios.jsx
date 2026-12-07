import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Cargando, ErrorMensaje, Vacio } from '../../components/Estado.jsx';

const ROLES = { ADMINISTRADOR: 'Administrador', VENDEDOR: 'Vendedor', CLIENTE: 'Cliente' };

export default function AdminUsuarios() {
  const { usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [error, setError] = useState('');

  const cargar = () => api.get('/usuarios').then(({ data }) => setUsuarios(data)).catch((e) => setError(mensajeError(e)));
  useEffect(() => { cargar(); }, []);

  const eliminar = async (u) => {
    if (!window.confirm(`¿Eliminar al usuario ${u.nombre} ${u.apellidos}?`)) return;
    try {
      await api.delete(`/usuarios/${u.id}`);
      setError('');
      cargar();
    } catch (e) {
      setError(mensajeError(e, 'No se pudo eliminar el usuario (puede tener compras asociadas).'));
    }
  };

  const filtrados = (usuarios || []).filter((u) => `${u.nombre} ${u.apellidos} ${u.correo} ${u.run}`.toLowerCase().includes(busqueda.toLowerCase()));

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="h3 az-titulo mb-0">Usuarios</h1>
        <Link to="/admin/usuarios/nuevo" className="btn btn-az">+ Nuevo usuario</Link>
      </div>
      <input type="search" className="form-control mb-3" placeholder="Buscar por nombre, correo o RUN…" aria-label="Buscar usuarios" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      <ErrorMensaje mensaje={error} />
      {!usuarios && !error ? <Cargando /> : usuarios && (filtrados.length === 0 ? <Vacio /> : (
        <div className="az-panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Tipo</th><th>Comuna</th><th /></tr></thead>
            <tbody>
              {filtrados.map((u) => (
                <tr key={u.id}>
                  <td>{u.run}</td>
                  <td>{u.nombre} {u.apellidos}</td>
                  <td>{u.correo}</td>
                  <td><span className="badge text-bg-secondary">{ROLES[u.rol]}</span></td>
                  <td>{u.comuna}</td>
                  <td className="text-end text-nowrap">
                    <Link to={`/admin/usuarios/${u.id}/historial`} className="btn btn-sm btn-outline-secondary me-1">Historial</Link>
                    <Link to={`/admin/usuarios/${u.id}`} className="btn btn-sm btn-az-outline me-1">Editar</Link>
                    <button type="button" className="btn btn-sm btn-outline-danger" disabled={u.id === yo?.id} onClick={() => eliminar(u)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
