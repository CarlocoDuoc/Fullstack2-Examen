import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { Vacio } from '../components/Estado.jsx';
import { formatoCLP } from '../utils/formato.js';

export default function Carrito() {
  const { items, cambiarCantidad, quitar, vaciar, total, cantidadTotal } = useCart();
  const { usuario } = useAuth();
  const navegar = useNavigate();

  const irAPagar = () => navegar(usuario ? '/checkout' : '/login', { state: { desde: '/checkout' } });

  return (
    <div className="container py-5">
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">Tu carrito</h1></div>

      {items.length === 0 ? (
        <>
          <Vacio texto="Tu carrito está vacío." />
          <div className="text-center"><Link to="/productos" className="btn btn-az">Ver productos</Link></div>
        </>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="az-panel table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th><span className="visually-hidden">Quitar</span></th></tr>
                </thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <ProductImage src={i.imagen} alt={i.nombre} className="az-miniatura" />
                          <Link to={`/productos/${i.id}`}>{i.nombre}</Link>
                        </div>
                      </td>
                      <td>{formatoCLP(i.precio)}</td>
                      <td>
                        <label htmlFor={`cant-${i.id}`} className="visually-hidden">Cantidad de {i.nombre}</label>
                        <input id={`cant-${i.id}`} type="number" min="1" max={i.stock} className="form-control az-cantidad" value={i.cantidad} onChange={(e) => cambiarCantidad(i.id, Number(e.target.value) || 1)} />
                      </td>
                      <td className="fw-bold">{formatoCLP(i.precio * i.cantidad)}</td>
                      <td><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => quitar(i.id)} aria-label={`Quitar ${i.nombre}`}>✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="az-panel">
              <h2 className="h5">Resumen</h2>
              <div className="d-flex justify-content-between"><span>Productos</span><span>{cantidadTotal}</span></div>
              <hr />
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-bold">Total</span><span className="az-total">{formatoCLP(total)}</span>
              </div>
              <button type="button" className="btn btn-az w-100 mb-2" onClick={irAPagar}>Ir a pagar</button>
              <button type="button" className="btn btn-outline-secondary w-100" onClick={vaciar}>Vaciar carrito</button>
              {!usuario && <p className="small text-muted mt-3 mb-0">Para pagar necesitas iniciar sesión.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
