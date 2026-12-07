import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../../services/api.js';
import { Cargando, ErrorMensaje, Vacio } from '../../components/Estado.jsx';

/** Productos cuyo stock es igual o inferior al stock crítico. */
export default function AdminCriticos() {
  const [productos, setProductos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/productos/criticos').then(({ data }) => setProductos(data)).catch((e) => setError(mensajeError(e)));
  }, []);

  return (
    <>
      <h1 className="h3 az-titulo mb-3">Productos críticos</h1>
      <p>Estos productos tienen un stock igual o inferior a su stock crítico. Conviene reponerlos.</p>
      <ErrorMensaje mensaje={error} />
      {!productos && !error ? <Cargando /> : productos && (productos.length === 0 ? <Vacio texto="¡Todo en orden! No hay productos con stock crítico." /> : (
        <div className="az-panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Código</th><th>Producto</th><th className="text-end">Stock</th><th className="text-end">Stock crítico</th><th /></tr></thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id}>
                  <td>{p.codigo}</td>
                  <td>{p.nombre}</td>
                  <td className="text-end"><span className="badge text-bg-danger">{p.stock}</span></td>
                  <td className="text-end">{p.stockCritico}</td>
                  <td className="text-end"><Link to={`/admin/productos/${p.id}`} className="btn btn-sm btn-az-outline">Reponer</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
