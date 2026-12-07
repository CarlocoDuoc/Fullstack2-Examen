import { Link, useParams } from 'react-router-dom';
import { BLOGS } from '../data/blogs.js';

export default function BlogDetalle() {
  const { id } = useParams();
  const blog = BLOGS.find((b) => String(b.id) === id);

  if (!blog) {
    return (
      <div className="container py-5 text-center">
        <h1 className="h3">No encontramos ese artículo</h1>
        <Link to="/blogs">Volver a los blogs</Link>
      </div>
    );
  }

  return (
    <article className="container py-5" style={{ maxWidth: 780 }}>
      <Link to="/blogs">← Volver a los blogs</Link>
      <div className="text-center my-4" style={{ fontSize: '4rem' }} aria-hidden="true">{blog.emoji}</div>
      <h1 className="az-titulo text-danger">{blog.titulo}</h1>
      <p className="text-muted">{blog.fecha} · {blog.autor}</p>
      {blog.parrafos.map((p) => <p key={p.slice(0, 30)} className="fs-5">{p}</p>)}
      <Link to="/productos" className="btn btn-az mt-3">Ver nuestros dulces</Link>
    </article>
  );
}
