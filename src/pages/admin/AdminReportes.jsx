import { useEffect, useState } from 'react';
import api, { mensajeError } from '../../services/api.js';
import { Cargando, ErrorMensaje, Vacio } from '../../components/Estado.jsx';
import { formatoCLP, formatoFecha } from '../../utils/formato.js';

/** Reportes: resumen de ventas, productos más vendidos y mensajes recibidos desde Contacto. */
export default function AdminReportes() {
  const [resumen, setResumen] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/reportes/resumen'), api.get('/contacto')])
      .then(([r, m]) => { setResumen(r.data); setMensajes(m.data); })
      .catch((e) => setError(mensajeError(e)));
  }, []);

  const maximo = resumen ? Math.max(1, ...resumen.masVendidos.map((p) => p.cantidad)) : 1;

  return (
    <>
      <h1 className="h3 az-titulo mb-3">Reportes</h1>
      <ErrorMensaje mensaje={error} />
      {!resumen && !error ? <Cargando /> : resumen && (
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="az-panel h-100">
              <h2 className="h5">Ventas</h2>
              <p className="mb-1">Compras pagadas: <strong>{resumen.totalBoletas}</strong></p>
              <p className="mb-0">Ingresos totales: <strong className="az-total">{formatoCLP(resumen.totalVentas)}</strong></p>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="az-panel h-100">
              <h2 className="h5">Productos más vendidos</h2>
              {resumen.masVendidos.length === 0 ? <span>Aún no hay ventas.</span> : resumen.masVendidos.map((p) => (
                <div key={p.nombre} className="mb-2">
                  <div className="d-flex justify-content-between small"><span>{p.nombre}</span><strong>{p.cantidad} u.</strong></div>
                  <div className="az-barra" role="img" aria-label={`${p.nombre}: ${p.cantidad} unidades`}><div style={{ width: `${(p.cantidad / maximo) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <div className="col-12">
            <div className="az-panel">
              <h2 className="h5">Mensajes de contacto</h2>
              {mensajes.length === 0 ? <Vacio texto="No hay mensajes todavía." /> : (
                <ul className="list-unstyled mb-0">
                  {mensajes.map((m) => (
                    <li key={m.id} className="border-bottom py-2">
                      <strong>{m.nombre}</strong> <span className="text-muted small">{m.correo ? `(${m.correo}) ` : ''}· {formatoFecha(m.fecha)}</span>
                      <div>{m.comentario}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
