import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { AuthContext } from '../context/AuthContext.jsx';
import { CartContext } from '../context/CartContext.jsx';

function montar({ usuario = null, tienePanel = false, cantidadTotal = 0, logout = () => {} } = {}) {
  render(
    <MemoryRouter>
      <AuthContext.Provider value={{ usuario, tienePanel, logout }}>
        <CartContext.Provider value={{ cantidadTotal }}>
          <Navbar />
        </CartContext.Provider>
      </AuthContext.Provider>
    </MemoryRouter>
  );
}

describe('<Navbar />', () => {
  it('muestra los enlaces principales de la tienda', () => {
    montar();
    ['Inicio', 'Productos', 'Categorías', 'Ofertas', 'Blogs', 'Nosotros', 'Contacto'].forEach((texto) => {
      expect(screen.getByText(texto)).toBeTruthy();
    });
  });

  it('sin sesión muestra Ingresar y Registrarse', () => {
    montar();
    expect(screen.getByText('Ingresar')).toBeTruthy();
    expect(screen.getByText('Registrarse')).toBeTruthy();
    expect(screen.queryByText('Cerrar sesión')).toBeNull();
  });

  it('muestra el contador del carrito recibido por contexto', () => {
    montar({ cantidadTotal: 4 });
    expect(screen.getByTestId('contador-carrito').textContent).toBe('4');
  });

  it('con sesión muestra el nombre y abre el menú de usuario al hacer clic', () => {
    montar({ usuario: { nombre: 'Valentina', rol: 'CLIENTE' } });
    expect(screen.queryByText('Mi perfil')).toBeNull();
    fireEvent.click(screen.getByText(/Valentina/));
    expect(screen.getByText('Mi perfil')).toBeTruthy();
    expect(screen.getByText('Mis compras')).toBeTruthy();
    expect(screen.queryByText('Panel de administración')).toBeNull();
  });

  it('muestra el acceso al panel solo para administrador o vendedor', () => {
    montar({ usuario: { nombre: 'Camila', rol: 'ADMINISTRADOR' }, tienePanel: true });
    fireEvent.click(screen.getByText(/Camila/));
    expect(screen.getByText('Panel de administración')).toBeTruthy();
  });

  it('cierra sesión al presionar el botón', () => {
    const logout = jasmine.createSpy('logout');
    montar({ usuario: { nombre: 'Valentina', rol: 'CLIENTE' }, logout });
    fireEvent.click(screen.getByText(/Valentina/));
    fireEvent.click(screen.getByText('Cerrar sesión'));
    expect(logout).toHaveBeenCalled();
  });
});
