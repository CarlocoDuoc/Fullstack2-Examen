import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { Cargando, ErrorMensaje } from '../components/Estado.jsx';
import { mensajeError } from '../services/api.js';

const SLIDES = [
  { clase: 'az-slide-1', titulo: 'Los dulces de Chile, en tu casa', texto: 'Alfajores, cuchuflís, calzones rotos y mucho manjar. Despachamos a todo el país.', boton: 'Ver productos', a: '/productos' },
  { clase: 'az-slide-2', titulo: 'Ofertas para endulzar tu semana', texto: 'Descuentos en packs, bombones y alfajores. ¡Aprovecha antes de que se acaben!', boton: 'Ir a ofertas', a: '/ofertas' },
  { clase: 'az-slide-3', titulo: 'Regala una caja de dulces típicos', texto: 'Selecciones armadas con cariño para Fiestas Patrias, cumpleaños y Navidad.', boton: 'Conoce las categorías', a: '/categorias' },
];

function Carrusel() {
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    const temporizador = setInterval(() => setIndice((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(temporizador);
  }, []);

  const mover = (paso) => setIndice((i) => (i + paso + SLIDES.length) % SLIDES.length);
  const slide = SLIDES[indice];

  return (
    <section className="az-carrusel" aria-label="Novedades">
      <div className={`az-slide ${slide.clase}`}>
        <div className="container py-5">
          <h1 className="text-white">{slide.titulo}</h1>
          <p className="fs-5 col-lg-6 px-0">{slide.texto}</p>
          <Link to={slide.a} className="btn btn-caramelo btn-lg">{slide.boton}</Link>
        </div>
      </div>
      <button type="button" className="az-carrusel-ctrl prev" aria-label="Anterior" onClick={() => mover(-1)}>‹</button>
      <button type="button" className="az-carrusel-ctrl next" aria-label="Siguiente" onClick={() => mover(1)}>›</button>
      <div className="az-puntos">
        {SLIDES.map((s, i) => (
          <button key={s.clase} type="button" aria-label={`Ir a la diapositiva ${i + 1}`} className={`az-punto${i === indice ? ' activo' : ''}`} onClick={() => setIndice(i)} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/productos'), api.get('/categorias')])
      .then(([p, c]) => {
        setProductos(p.data);
        setCategorias(c.data);
      })
      .catch((e) => setError(mensajeError(e)))
      .finally(() => setCargando(false));
  }, []);

  const destacados = [...productos].sort((a, b) => Number(b.enOferta) - Number(a.enOferta)).slice(0, 4);

  return (
    <>
      <Carrusel />

      <section className="container py-5">
        <div className="az-seccion-titulo"><h2>Productos destacados</h2></div>
        <ErrorMensaje mensaje={error} />
        {cargando ? <Cargando /> : (
          <div className="row g-4">
            {destacados.map((p) => <div key={p.id} className="col-sm-6 col-lg-3"><ProductCard producto={p} /></div>)}
          </div>
        )}
        <div className="text-center mt-4"><Link to="/productos" className="btn btn-az-outline">Ver todos los productos</Link></div>
      </section>

      <section className="container pb-4">
        <div className="az-seccion-titulo"><h2>Explora por categoría</h2></div>
        <div className="row g-3">
          {categorias.map((c) => (
            <div key={c.id} className="col-6 col-md-4 col-lg-2">
              <Link to={`/productos?categoria=${c.id}`} className="az-tile-categoria">
                <span className="emoji" aria-hidden="true">🍬</span>
                <strong>{c.nombre}</strong>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-4">
        <div className="az-panel row align-items-center g-3">
          <div className="col-md-8">
            <h2 className="h4">Hecho en Chile, con sabor de casa</h2>
            <p className="mb-0">En Azucarloco rescatamos las recetas de la dulcería tradicional chilena: manjar, merengue, nueces y mucha masa frita. Todo elaborado en pequeños lotes.</p>
          </div>
          <div className="col-md-4 text-md-end"><Link to="/nosotros" className="btn btn-az">Conócenos</Link></div>
        </div>
      </section>
    </>
  );
}
