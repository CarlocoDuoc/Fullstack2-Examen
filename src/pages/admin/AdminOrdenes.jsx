import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../../services/api.js';
import { Cargando, ErrorMensaje, Vacio } from '../../components/Estado.jsx';
import { formatoCLP, formatoFecha } from '../../utils/formato.js';

/** Lista de órdenes (boletas). Disponible para administrador y vendedor. */
export default function AdminOrdenes() {
  const [boletas, setBoletas] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/boletas').then(({ data }) => setBoletas(data)).catch((e) => setError(mensajeError(e)));
  }, []);

  return (
    <>
      <h1 className="h3 az-titulo mb-3">Órdenes</h1>
      <ErrorMensaje mensaje={error} />
      {!boletas && !error ? <Cargando /> : boletas && (boletas.length === 0 ? <Vacio texto="Aún no hay órdenes." /> : (
        <div className="az-panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>N° de orden</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {boletas.map((b) => (
                <tr key={b.id}>
                  <td>{b.numeroOrden}</td>
                  <td>{formatoFecha(b.fecha)}</td>
                  <td>{b.nombre} {b.apellidos}</td>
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
