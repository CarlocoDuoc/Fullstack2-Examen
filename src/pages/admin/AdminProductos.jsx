import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Cargando, ErrorMensaje, Vacio } from '../../components/Estado.jsx';
import ProductImage from '../../components/ProductImage.jsx';
import { formatoCLP } from '../../utils/formato.js';

export default function AdminProductos() {
  const { esAdmin } = useAuth();
  const [productos, setProductos] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [error, setError] = useState('');

  const cargar = () => api.get('/productos').then(({ data }) => setProductos(data)).catch((e) => setError(mensajeError(e)));
  useEffect(() => { cargar(); }, []);

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`)) return;
    try {
      await api.delete(`/productos/${p.id}`);
      setError('');
      cargar();
    } catch (e) {
      setError(mensajeError(e, 'No se pudo eliminar el producto.'));
    }
  };

  const filtrados = (productos || []).filter((p) => `${p.nombre} ${p.codigo}`.toLowerCase().includes(busqueda.toLowerCase()));
  const esCritico = (p) => p.stockCritico !== null && p.stockCritico !== undefined && p.stock <= p.stockCritico;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="h3 az-titulo mb-0">Productos</h1>
        {esAdmin && <Link to="/admin/productos/nuevo" className="btn btn-az">+ Nuevo producto</Link>}
      </div>
      <input type="search" className="form-control mb-3" placeholder="Buscar por nombre o código…" aria-label="Buscar productos" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      <ErrorMensaje mensaje={error} />
      {!productos && !error ? <Cargando /> : productos && (filtrados.length === 0 ? <Vacio /> : (
        <div className="az-panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Producto</th><th>Código</th><th>Categoría</th><th className="text-end">Precio</th><th className="text-end">Stock</th><th /></tr></thead>
            <tbody>
              {filtrados.map((p) => (
                <tr key={p.id}>
                  <td><div className="d-flex align-items-center gap-2"><ProductImage src={p.imagen} alt={p.nombre} className="az-miniatura" />{p.nombre}</div></td>
                  <td>{p.codigo}</td>
                  <td>{p.categoriaNombre}</td>
                  <td className="text-end">{formatoCLP(p.precioFinal)}{p.enOferta && <span className="badge text-bg-warning ms-1">Oferta</span>}</td>
                  <td className="text-end">{p.stock}{esCritico(p) && <span className="badge text-bg-danger ms-1" title="Stock crítico">¡Crítico!</span>}</td>
                  <td className="text-end text-nowrap">
                    <Link to={`/admin/productos/${p.id}`} className="btn btn-sm btn-az-outline me-1">{esAdmin ? 'Editar' : 'Ver detalle'}</Link>
                    {esAdmin && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => eliminar(p)}>Eliminar</button>}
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
