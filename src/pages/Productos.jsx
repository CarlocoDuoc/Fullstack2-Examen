import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { mensajeError } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { Cargando, ErrorMensaje, Vacio } from '../components/Estado.jsx';

export default function Productos() {
  const [params, setParams] = useSearchParams();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const categoria = params.get('categoria') || '';
  const busqueda = params.get('q') || '';

  useEffect(() => {
    api.get('/categorias').then(({ data }) => setCategorias(data)).catch(() => {});
  }, []);

  useEffect(() => {
    setCargando(true);
    api.get('/productos', { params: { categoriaId: categoria || undefined, q: busqueda || undefined } })
      .then(({ data }) => { setProductos(data); setError(''); })
      .catch((e) => setError(mensajeError(e)))
      .finally(() => setCargando(false));
  }, [categoria, busqueda]);

  const actualizar = (clave, valor) => {
    const nuevos = new URLSearchParams(params);
    if (valor) nuevos.set(clave, valor); else nuevos.delete(clave);
    setParams(nuevos, { replace: true });
  };

  const titulo = useMemo(() => categorias.find((c) => String(c.id) === categoria)?.nombre || 'Todos los productos', [categorias, categoria]);

  return (
    <div className="container py-5">
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">{titulo}</h1></div>

      <form className="row g-2 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="col-md-7">
          <label htmlFor="buscar" className="visually-hidden">Buscar productos</label>
          <input id="buscar" type="search" className="form-control" placeholder="Buscar dulces por nombre…" value={busqueda} onChange={(e) => actualizar('q', e.target.value)} />
        </div>
        <div className="col-md-5">
          <label htmlFor="filtro-categoria" className="visually-hidden">Filtrar por categoría</label>
          <select id="filtro-categoria" className="form-select" value={categoria} onChange={(e) => actualizar('categoria', e.target.value)}>
            <option value="">Todas las categorías</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
      </form>

      <ErrorMensaje mensaje={error} />
      {cargando ? <Cargando /> : productos.length === 0 ? <Vacio texto="No encontramos productos con ese filtro." /> : (
        <div className="row g-4">
          {productos.map((p) => <div key={p.id} className="col-sm-6 col-lg-4 col-xl-3"><ProductCard producto={p} /></div>)}
        </div>
      )}
    </div>
  );
}
