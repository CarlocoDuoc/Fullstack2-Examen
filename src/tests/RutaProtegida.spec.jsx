import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RutaProtegida from '../components/RutaProtegida.jsx';
import { AuthContext } from '../context/AuthContext.jsx';

function montar(valorAuth, roles) {
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <AuthContext.Provider value={valorAuth}>
        <Routes>
          <Route path="/" element={<p>Página de inicio</p>} />
          <Route path="/login" element={<p>Página de login</p>} />
          <Route path="/admin" element={<RutaProtegida roles={roles}><p>Panel secreto</p></RutaProtegida>} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>
  );
}

describe('<RutaProtegida /> (control de acceso por rol)', () => {
  it('redirige al login si no hay sesión', () => {
    montar({ usuario: null, cargando: false }, ['ADMINISTRADOR']);
    expect(screen.getByText('Página de login')).toBeTruthy();
  });

  it('muestra un mensaje mientras se verifica la sesión', () => {
    montar({ usuario: null, cargando: true }, ['ADMINISTRADOR']);
    expect(screen.getByText(/Cargando sesión/)).toBeTruthy();
  });

  it('permite el acceso al rol autorizado', () => {
    montar({ usuario: { rol: 'ADMINISTRADOR' }, cargando: false }, ['ADMINISTRADOR']);
    expect(screen.getByText('Panel secreto')).toBeTruthy();
  });

  it('redirige al inicio si el rol no está autorizado', () => {
    montar({ usuario: { rol: 'CLIENTE' }, cargando: false }, ['ADMINISTRADOR', 'VENDEDOR']);
    expect(screen.getByText('Página de inicio')).toBeTruthy();
  });

  it('sin lista de roles basta con tener sesión', () => {
    montar({ usuario: { rol: 'CLIENTE' }, cargando: false }, undefined);
    expect(screen.getByText('Panel secreto')).toBeTruthy();
  });
});
