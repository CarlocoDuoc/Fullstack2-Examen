import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../services/api.js';
import { Cargando, ErrorMensaje, Vacio } from '../components/Estado.jsx';
import { formatoCLP, formatoFecha } from '../utils/formato.js';

export default function MisCompras() {
  const [boletas, setBoletas] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/boletas/mis-compras').then(({ data }) => setBoletas(data)).catch((e) => setError(mensajeError(e)));
  }, []);

  return (
    <div className="container py-5">
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">Mis compras</h1></div>
      <ErrorMensaje mensaje={error} />
      {!boletas && !error ? <Cargando /> : boletas && (boletas.length === 0 ? <Vacio texto="Todavía no has hecho compras." /> : (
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
                  <td className="text-end"><Link to={b.estadoPago === 'PAGADO' ? `/pago-correcto/${b.id}` : `/pago-error/${b.id}`} className="btn btn-sm btn-az-outline">Ver boleta</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
