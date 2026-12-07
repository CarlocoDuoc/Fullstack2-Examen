import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { Cargando, ErrorMensaje } from '../components/Estado.jsx';

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/categorias'), api.get('/productos')])
      .then(([c, p]) => { setCategorias(c.data); setProductos(p.data); })
      .catch((e) => setError(mensajeError(e)))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <Cargando />;

  return (
    <div className="container py-5">
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">Categorías</h1></div>
      <ErrorMensaje mensaje={error} />
      {categorias.map((c) => {
        const lista = productos.filter((p) => p.categoriaId === c.id);
        return (
          <section key={c.id} className="mb-5" aria-labelledby={`cat-${c.id}`}>
            <div className="d-flex justify-content-between align-items-end flex-wrap mb-3">
              <div>
                <h2 id={`cat-${c.id}`} className="h3 mb-0">{c.nombre}</h2>
                <p className="text-muted mb-0">{c.descripcion}</p>
              </div>
              <Link to={`/productos?categoria=${c.id}`}>Ver todos →</Link>
            </div>
            <div className="row g-4">
              {lista.slice(0, 4).map((p) => <div key={p.id} className="col-sm-6 col-lg-3"><ProductCard producto={p} /></div>)}
            </div>
          </section>
        );
      })}
    </div>
  );
}
