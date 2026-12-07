import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatoCLP } from '../utils/formato.js';
import ProductImage from './ProductImage.jsx';

/** Tarjeta de producto: imagen, nombre, precio y botón "Añadir al carrito". */
export default function ProductCard({ producto }) {
  const { agregar } = useCart();
  const sinStock = producto.stock <= 0;

  return (
    <div className="az-card-wrap">
      {producto.enOferta && <span className="az-etiqueta-oferta">¡Oferta!</span>}
      <article className="az-card">
        <Link to={`/productos/${producto.id}`} aria-label={`Ver detalle de ${producto.nombre}`}>
          <ProductImage src={producto.imagen} alt={producto.nombre} className="az-card-img" />
        </Link>
        <div className="az-card-cuerpo">
          <span className="az-categoria-etiqueta">{producto.categoriaNombre}</span>
          <h3><Link to={`/productos/${producto.id}`}>{producto.nombre}</Link></h3>
          <div className="mt-auto">
            <div className="mb-2">
              <span className="az-precio">{formatoCLP(producto.precioFinal)}</span>
              {producto.enOferta && <span className="az-precio-antes">{formatoCLP(producto.precio)}</span>}
            </div>
            <button type="button" className="btn btn-az w-100" disabled={sinStock} onClick={() => agregar(producto, 1)}>
              {sinStock ? 'Sin stock' : 'Añadir al carrito'}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
