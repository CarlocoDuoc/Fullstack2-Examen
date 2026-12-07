import { Link } from 'react-router-dom';
import { BLOGS } from '../data/blogs.js';

export default function Blogs() {
  return (
    <div className="container py-5">
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">Blogs</h1></div>
      <div className="row g-4 justify-content-center">
        {BLOGS.map((b) => (
          <div key={b.id} className="col-md-6 col-lg-5">
            <article className="az-card az-blog-card">
              <div className="az-blog-banner" aria-hidden="true">{b.emoji}</div>
              <div className="az-card-cuerpo">
                <span className="az-categoria-etiqueta">{b.fecha}</span>
                <h2 className="h5 mb-1"><Link to={`/blogs/${b.id}`} className="text-decoration-none">{b.titulo}</Link></h2>
                <p>{b.resumen}</p>
                <Link to={`/blogs/${b.id}`} className="btn btn-az-outline mt-auto align-self-start">Leer más</Link>
              </div>
            </article>
          </div>
        ))}
      </div>
    </div>
  );
}
