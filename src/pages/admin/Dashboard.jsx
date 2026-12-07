import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Cargando, ErrorMensaje } from '../../components/Estado.jsx';
import { formatoCLP } from '../../utils/formato.js';

function Tarjeta({ titulo, valor, a, alerta = false }) {
  const contenido = (
    <div className="az-stat">
      <div className="text-muted small text-uppercase fw-bold">{titulo}</div>
      <div className="valor" style={alerta ? { color: '#c0392b' } : undefined}>{valor}</div>
    </div>
  );
  return a ? <Link to={a} className="text-decoration-none">{contenido}</Link> : contenido;
}

export default function Dashboard() {
  const { esAdmin, usuario } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!esAdmin) return;
    api.get('/reportes/resumen').then(({ data }) => setResumen(data)).catch((e) => setError(mensajeError(e)));
  }, [esAdmin]);

  if (!esAdmin) {
    return (
      <>
        <h1 className="h3 az-titulo">Hola, {usuario?.nombre} 👋</h1>
        <p>Como vendedor puedes consultar los productos y las órdenes de compra.</p>
        <div className="row g-3">
          <div className="col-md-6"><Tarjeta titulo="Ver" valor="Productos" a="/admin/productos" /></div>
          <div className="col-md-6"><Tarjeta titulo="Ver" valor="Órdenes" a="/admin/ordenes" /></div>
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className="h3 az-titulo mb-4">Dashboard</h1>
      <ErrorMensaje mensaje={error} />
      {!resumen && !error ? <Cargando /> : resumen && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3"><Tarjeta titulo="Ventas totales" valor={formatoCLP(resumen.totalVentas)} a="/admin/reportes" /></div>
            <div className="col-6 col-lg-3"><Tarjeta titulo="Compras pagadas" valor={resumen.totalBoletas} a="/admin/ordenes" /></div>
            <div className="col-6 col-lg-3"><Tarjeta titulo="Productos" valor={resumen.totalProductos} a="/admin/productos" /></div>
            <div className="col-6 col-lg-3"><Tarjeta titulo="Usuarios" valor={resumen.totalUsuarios} a="/admin/usuarios" /></div>
          </div>
          <div className="row g-3">
            <div className="col-lg-6">
              <Tarjeta titulo="Productos con stock crítico" valor={resumen.productosCriticos} a="/admin/criticos" alerta={resumen.productosCriticos > 0} />
            </div>
            <div className="col-lg-6">
              <div className="az-stat">
                <div className="text-muted small text-uppercase fw-bold mb-2">Más vendidos</div>
                {resumen.masVendidos.length === 0 ? <span>Aún no hay ventas.</span> : (
                  <ol className="mb-0 ps-3">
                    {resumen.masVendidos.map((p) => <li key={p.nombre}>{p.nombre} <strong>({p.cantidad})</strong></li>)}
                  </ol>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
