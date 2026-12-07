import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { mensajeError } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { Cargando, ErrorMensaje } from '../components/Estado.jsx';
import { formatoCLP } from '../utils/formato.js';

export default function ProductoDetalle() {
  const { id } = useParams();
  const { agregar, items } = useCart();
  const [producto, setProducto] = useState(null);
  const [relacionados, setRelacionados] = useState([]);
  const [cantidad, setCantidad] = useState(1);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setProducto(null);
    setError('');
    setCantidad(1);
    setAviso('');
    api.get(`/productos/${id}`)
      .then(({ data }) => {
        setProducto(data);
        return api.get('/productos', { params: { categoriaId: data.categoriaId } });
      })
      .then(({ data }) => setRelacionados(data.filter((p) => String(p.id) !== String(id)).slice(0, 4)))
      .catch((e) => setError(mensajeError(e, 'No se pudo cargar el producto.')));
  }, [id]);

  if (error) return <div className="container py-5"><ErrorMensaje mensaje={error} /><Link to="/productos">Volver a productos</Link></div>;
  if (!producto) return <Cargando />;

  const enCarrito = items.find((i) => i.id === producto.id)?.cantidad || 0;
  const disponible = Math.max(producto.stock - enCarrito, 0);

  const cambiar = (valor) => {
    const n = Number(valor);
    if (Number.isNaN(n)) return;
    setCantidad(Math.max(1, Math.min(n, Math.max(disponible, 1))));
  };

  const añadir = () => {
    agregar(producto, cantidad);
    setAviso(`Añadiste ${cantidad} × ${producto.nombre} al carrito.`);
  };

  return (
    <div className="container py-5">
      <nav aria-label="Ruta de navegación" className="mb-3">
        <Link to="/productos">Productos</Link> / <span>{producto.nombre}</span>
      </nav>

      <div className="row g-4">
        <div className="col-md-6">
          <ProductImage src={producto.imagen} alt={producto.nombre} className="img-fluid rounded-4 w-100 border" />
        </div>
        <div className="col-md-6">
          <span className="az-categoria-etiqueta">{producto.categoriaNombre}</span>
          <h1 className="h2">{producto.nombre}</h1>
          <p className="text-muted mb-1">Código: {producto.codigo}</p>
          <div className="mb-3">
            <span className="az-precio fs-2">{formatoCLP(producto.precioFinal)}</span>
            {producto.enOferta && <span className="az-precio-antes">{formatoCLP(producto.precio)}</span>}
          </div>
          <p>{producto.descripcion || 'Delicioso dulce chileno.'}</p>
          <p className={producto.stock > 0 ? 'text-success fw-bold' : 'text-danger fw-bold'}>
            {producto.stock > 0 ? `${producto.stock} unidades disponibles` : 'Sin stock por ahora'}
          </p>

          {producto.stock > 0 && (
            <div className="d-flex align-items-end gap-3 flex-wrap">
              <div>
                <label htmlFor="cantidad" className="form-label fw-bold">Cantidad</label>
                <input id="cantidad" type="number" min="1" max={Math.max(disponible, 1)} className="form-control az-cantidad" value={cantidad} onChange={(e) => cambiar(e.target.value)} />
              </div>
              <button type="button" className="btn btn-az btn-lg" disabled={disponible <= 0} onClick={añadir}>
                {disponible <= 0 ? 'Ya tienes todo el stock en el carrito' : 'Añadir al carrito'}
              </button>
            </div>
          )}
          {aviso && <div className="alert alert-success mt-3" role="status">{aviso} <Link to="/carrito">Ir al carrito</Link></div>}
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="mt-5">
          <div className="az-seccion-titulo"><h2 className="h3">Productos relacionados</h2></div>
          <div className="row g-4">
            {relacionados.map((p) => <div key={p.id} className="col-sm-6 col-lg-3"><ProductCard producto={p} /></div>)}
          </div>
        </section>
      )}
    </div>
  );
}
