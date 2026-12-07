import { formatoCLP, formatoFecha } from '../utils/formato.js';
import ProductImage from './ProductImage.jsx';

/** Boleta con datos del cliente, despacho y detalle de productos. */
export default function BoletaDetalle({ boleta }) {
  const pagada = boleta.estadoPago === 'PAGADO';
  return (
    <div className="az-panel">
      <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
        <div>
          <h2 className="h5 mb-1">Boleta N° {boleta.numeroOrden}</h2>
          <span className="text-muted">{formatoFecha(boleta.fecha)}</span>
        </div>
        <span className={`badge align-self-start fs-6 ${pagada ? 'text-bg-success' : 'text-bg-danger'}`}>{pagada ? 'Pagada' : 'Pago rechazado'}</span>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-md-6">
          <h3 className="h6 text-uppercase text-muted">Cliente</h3>
          <p className="mb-0">{boleta.nombre} {boleta.apellidos}<br />{boleta.correo}</p>
        </div>
        <div className="col-md-6">
          <h3 className="h6 text-uppercase text-muted">Dirección de despacho</h3>
          <p className="mb-0">
            {boleta.calle}{boleta.departamento ? `, ${boleta.departamento}` : ''}<br />
            {boleta.comuna}, {boleta.region}
            {boleta.indicaciones && <><br /><em>{boleta.indicaciones}</em></>}
          </p>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table align-middle">
          <thead><tr><th>Producto</th><th className="text-end">Precio</th><th className="text-end">Cant.</th><th className="text-end">Subtotal</th></tr></thead>
          <tbody>
            {boleta.detalles.map((d) => (
              <tr key={`${d.productoId}-${d.nombreProducto}`}>
                <td><div className="d-flex align-items-center gap-2"><ProductImage src={d.imagen} alt={d.nombreProducto} className="az-miniatura" />{d.nombreProducto}</div></td>
                <td className="text-end">{formatoCLP(d.precioUnitario)}</td>
                <td className="text-end">{d.cantidad}</td>
                <td className="text-end">{formatoCLP(d.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><th colSpan="3" className="text-end">Total</th><th className="text-end az-total">{formatoCLP(boleta.total)}</th></tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
