import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import AdminLayout from './components/AdminLayout.jsx';

import Home from './pages/Home.jsx';
import Productos from './pages/Productos.jsx';
import ProductoDetalle from './pages/ProductoDetalle.jsx';
import Categorias from './pages/Categorias.jsx';
import Ofertas from './pages/Ofertas.jsx';
import Carrito from './pages/Carrito.jsx';
import Checkout from './pages/Checkout.jsx';
import PagoCorrecto from './pages/PagoCorrecto.jsx';
import PagoError from './pages/PagoError.jsx';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import Nosotros from './pages/Nosotros.jsx';
import Blogs from './pages/Blogs.jsx';
import BlogDetalle from './pages/BlogDetalle.jsx';
import Contacto from './pages/Contacto.jsx';
import MisCompras from './pages/MisCompras.jsx';
import Perfil from './pages/Perfil.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';

import Dashboard from './pages/admin/Dashboard.jsx';
import AdminProductos from './pages/admin/AdminProductos.jsx';
import AdminProductoForm from './pages/admin/AdminProductoForm.jsx';
import AdminCategorias from './pages/admin/AdminCategorias.jsx';
import AdminUsuarios from './pages/admin/AdminUsuarios.jsx';
import AdminUsuarioForm from './pages/admin/AdminUsuarioForm.jsx';
import AdminHistorial from './pages/admin/AdminHistorial.jsx';
import AdminOrdenes from './pages/admin/AdminOrdenes.jsx';
import AdminOrdenDetalle from './pages/admin/AdminOrdenDetalle.jsx';
import AdminCriticos from './pages/admin/AdminCriticos.jsx';
import AdminReportes from './pages/admin/AdminReportes.jsx';

const ADMIN = ['ADMINISTRADOR'];
const PERSONAL = ['ADMINISTRADOR', 'VENDEDOR'];

export default function App() {
  return (
    <>
      <Navbar />
      <main className="az-pagina">
        <Routes>
          {/* Tienda */}
          <Route path="/" element={<Home />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/productos/:id" element={<ProductoDetalle />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/ofertas" element={<Ofertas />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/checkout" element={<RutaProtegida><Checkout /></RutaProtegida>} />
          <Route path="/pago-correcto/:id" element={<RutaProtegida><PagoCorrecto /></RutaProtegida>} />
          <Route path="/pago-error/:id" element={<RutaProtegida><PagoError /></RutaProtegida>} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/blogs/:id" element={<BlogDetalle />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/mis-compras" element={<RutaProtegida><MisCompras /></RutaProtegida>} />
          <Route path="/perfil" element={<RutaProtegida><Perfil /></RutaProtegida>} />

          {/* Panel: administrador (todo) y vendedor (solo productos y órdenes) */}
          <Route path="/admin" element={<RutaProtegida roles={PERSONAL}><AdminLayout /></RutaProtegida>}>
            <Route index element={<Dashboard />} />
            <Route path="productos" element={<AdminProductos />} />
            <Route path="productos/nuevo" element={<RutaProtegida roles={ADMIN}><AdminProductoForm /></RutaProtegida>} />
            <Route path="productos/:id" element={<AdminProductoForm />} />
            <Route path="ordenes" element={<AdminOrdenes />} />
            <Route path="ordenes/:id" element={<AdminOrdenDetalle />} />
            <Route path="categorias" element={<RutaProtegida roles={ADMIN}><AdminCategorias /></RutaProtegida>} />
            <Route path="usuarios" element={<RutaProtegida roles={ADMIN}><AdminUsuarios /></RutaProtegida>} />
            <Route path="usuarios/nuevo" element={<RutaProtegida roles={ADMIN}><AdminUsuarioForm /></RutaProtegida>} />
            <Route path="usuarios/:id" element={<RutaProtegida roles={ADMIN}><AdminUsuarioForm /></RutaProtegida>} />
            <Route path="usuarios/:id/historial" element={<RutaProtegida roles={ADMIN}><AdminHistorial /></RutaProtegida>} />
            <Route path="criticos" element={<RutaProtegida roles={ADMIN}><AdminCriticos /></RutaProtegida>} />
            <Route path="reportes" element={<RutaProtegida roles={ADMIN}><AdminReportes /></RutaProtegida>} />
          </Route>

          <Route path="*" element={<NoEncontrado />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
