import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="az-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <h5 className="az-titulo">🍬 Azucarloco</h5>
            <p className="mb-0">Dulces chilenos de siempre, hechos con cariño y despachados a todo el país.</p>
          </div>
          <div className="col-6 col-md-4">
            <h5 className="az-titulo">Navega</h5>
            <ul className="list-unstyled mb-0">
              <li><Link to="/productos">Productos</Link></li>
              <li><Link to="/ofertas">Ofertas</Link></li>
              <li><Link to="/blogs">Blogs</Link></li>
              <li><Link to="/nosotros">Nosotros</Link></li>
              <li><Link to="/contacto">Contacto</Link></li>
            </ul>
          </div>
          <div className="col-6 col-md-4">
            <h5 className="az-titulo">Contacto</h5>
            <ul className="list-unstyled mb-0">
              <li>📍 Santiago, Chile</li>
              <li>✉️ contacto@azucarloco.cl</li>
              <li>🕘 Lunes a sábado, 9:00 a 19:00</li>
            </ul>
          </div>
        </div>
        <div className="az-footer-base text-center">
          © {new Date().getFullYear()} Azucarloco. Proyecto académico DSY1104 Desarrollo Fullstack II.
        </div>
      </div>
    </footer>
  );
}
