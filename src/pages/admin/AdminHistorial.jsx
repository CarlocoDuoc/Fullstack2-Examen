import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { mensajeError } from '../../services/api.js';
import { Cargando, ErrorMensaje, Vacio } from '../../components/Estado.jsx';
import { formatoCLP, formatoFecha } from '../../utils/formato.js';

/** Historial de compras de un usuario (vista de administrador). */
export default function AdminHistorial() {
  const { id } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [boletas, setBoletas] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get(`/usuarios/${id}`), api.get(`/usuarios/${id}/boletas`)])
      .then(([u, b]) => { setUsuario(u.data); setBoletas(b.data); })
      .catch((e) => setError(mensajeError(e)));
  }, [id]);

  return (
    <>
      <Link to="/admin/usuarios">← Volver a usuarios</Link>
      <h1 className="h3 az-titulo my-3">Historial de compras{usuario ? `: ${usuario.nombre} ${usuario.apellidos}` : ''}</h1>
      <ErrorMensaje mensaje={error} />
      {!boletas && !error ? <Cargando /> : boletas && (boletas.length === 0 ? <Vacio texto="Este usuario aún no tiene compras." /> : (
        <div className="az-panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>N° de orden</th><th>Fecha</th><th>Total</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {boletas.map((b) => (
                <tr key={b.id}>
                  <td>{b.numeroOrden}</td>
                  <td>{formatoFecha(b.fecha)}</td>
                  <td>{formatoCLP(b.total)}</td>
                  <td><span className={`badge ${b.estadoPago === 'PAGADO' ? 'text-bg-success' : 'text-bg-danger'}`}>{b.estadoPago === 'PAGADO' ? 'Pagada' : 'Rechazada'}</span></td>
                  <td className="text-end"><Link to={`/admin/ordenes/${b.id}`} className="btn btn-sm btn-az-outline">Ver detalle</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
