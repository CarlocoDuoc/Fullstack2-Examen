import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const ENLACES = [
  { a: '/', texto: 'Inicio', fin: true },
  { a: '/productos', texto: 'Productos' },
  { a: '/categorias', texto: 'Categorías' },
  { a: '/ofertas', texto: 'Ofertas' },
  { a: '/blogs', texto: 'Blogs' },
  { a: '/nosotros', texto: 'Nosotros' },
  { a: '/contacto', texto: 'Contacto' },
];

export default function Navbar() {
  const { usuario, logout, tienePanel } = useAuth();
  const { cantidadTotal } = useCart();
  const navegar = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const [menuUsuario, setMenuUsuario] = useState(false);

  const cerrarSesion = () => {
    logout();
    setMenuUsuario(false);
    setAbierto(false);
    navegar('/');
  };

  return (
    <header className="az-navbar">
      <nav className="container d-flex flex-wrap align-items-center justify-content-between py-2" aria-label="Menú principal">
        <Link to="/" className="az-marca" onClick={() => setAbierto(false)}>
          <span aria-hidden="true">🍬</span> Azucar<span className="az-marca-loco">loco</span>
        </Link>

        <button
          type="button"
          className="btn btn-outline-secondary d-lg-none"
          aria-label="Abrir menú"
          aria-expanded={abierto}
          onClick={() => setAbierto((v) => !v)}
        >
          ☰
        </button>

        <div className={`${abierto ? 'd-flex' : 'd-none'} d-lg-flex flex-column flex-lg-row align-items-lg-center gap-2 w-100 w-lg-auto mt-2 mt-lg-0`} style={{ flex: '0 1 auto' }}>
          <ul className="list-unstyled d-flex flex-column flex-lg-row gap-1 mb-0">
            {ENLACES.map((e) => (
              <li key={e.a}>
                <NavLink to={e.a} end={e.fin} className={({ isActive }) => `az-nav-link d-block${isActive ? ' active' : ''}`} onClick={() => setAbierto(false)}>
                  {e.texto}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="d-flex align-items-center gap-2 ms-lg-2">
            <Link to="/carrito" className="az-nav-link" onClick={() => setAbierto(false)} aria-label={`Carrito, ${cantidadTotal} productos`}>
              🛒 Carrito<span className="az-carrito-badge" data-testid="contador-carrito">{cantidadTotal}</span>
            </Link>

            {usuario ? (
              <div className="position-relative">
                <button type="button" className="btn btn-az-outline btn-sm" aria-expanded={menuUsuario} onClick={() => setMenuUsuario((v) => !v)}>
                  👤 {usuario.nombre}
                </button>
                {menuUsuario && (
                  <div className="az-menu-usuario" role="menu">
                    <Link to="/perfil" onClick={() => { setMenuUsuario(false); setAbierto(false); }}>Mi perfil</Link>
                    <Link to="/mis-compras" onClick={() => { setMenuUsuario(false); setAbierto(false); }}>Mis compras</Link>
                    {tienePanel && <Link to="/admin" onClick={() => { setMenuUsuario(false); setAbierto(false); }}>Panel de administración</Link>}
                    <button type="button" onClick={cerrarSesion}>Cerrar sesión</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-az-outline btn-sm" onClick={() => setAbierto(false)}>Ingresar</Link>
                <Link to="/registro" className="btn btn-az btn-sm" onClick={() => setAbierto(false)}>Registrarse</Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
