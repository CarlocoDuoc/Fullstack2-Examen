import { Link } from 'react-router-dom';

export default function NoEncontrado() {
  return (
    <div className="container py-5 text-center">
      <div style={{ fontSize: '4rem' }} aria-hidden="true">🍭</div>
      <h1 className="h2 az-titulo">Esta página no existe</h1>
      <p>Parece que el dulce que buscas ya se acabó.</p>
      <Link to="/" className="btn btn-az">Volver al inicio</Link>
    </div>
  );
}
