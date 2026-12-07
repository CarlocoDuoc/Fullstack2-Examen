import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Estructura del panel: menú lateral siempre visible y contenido a la derecha. */
export default function AdminLayout() {
  const { esAdmin, usuario } = useAuth();
  const clase = ({ isActive }) => (isActive ? 'active' : '');

  return (
    <div className="az-admin">
      <aside className="az-lateral" aria-label="Menú de administración">
        <h6>{esAdmin ? 'Administrador' : 'Vendedor'} · {usuario?.nombre}</h6>
        <NavLink to="/admin" end className={clase}>📊 Dashboard</NavLink>
        <NavLink to="/admin/productos" className={clase}>🍭 Productos</NavLink>
        <NavLink to="/admin/ordenes" className={clase}>🧾 Órdenes</NavLink>
        {esAdmin && (
          <>
            <NavLink to="/admin/categorias" className={clase}>🗂️ Categorías</NavLink>
            <NavLink to="/admin/usuarios" className={clase}>👥 Usuarios</NavLink>
            <NavLink to="/admin/criticos" className={clase}>⚠️ Productos críticos</NavLink>
            <NavLink to="/admin/reportes" className={clase}>📈 Reportes</NavLink>
          </>
        )}
        <hr className="border-secondary" />
        <NavLink to="/perfil" className={clase}>👤 Mi perfil</NavLink>
        <NavLink to="/" className={clase}>↩ Volver a la tienda</NavLink>
      </aside>
      <section className="az-contenido">
        <Outlet />
      </section>
    </div>
  );
}
