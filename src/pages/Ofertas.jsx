import { useEffect, useState } from 'react';
import api, { mensajeError } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { Cargando, ErrorMensaje, Vacio } from '../components/Estado.jsx';

export default function Ofertas() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/productos', { params: { ofertas: true } })
      .then(({ data }) => setProductos(data))
      .catch((e) => setError(mensajeError(e)))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="container py-5">
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">Ofertas</h1></div>
      <p className="text-center mb-4">Precios especiales por tiempo limitado en nuestros dulces favoritos.</p>
      <ErrorMensaje mensaje={error} />
      {cargando ? <Cargando /> : productos.length === 0 ? <Vacio texto="Por ahora no hay ofertas. ¡Vuelve pronto!" /> : (
        <div className="row g-4">
          {productos.map((p) => <div key={p.id} className="col-sm-6 col-lg-4 col-xl-3"><ProductCard producto={p} /></div>)}
        </div>
      )}
    </div>
  );
}
