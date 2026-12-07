import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../pages/Login.jsx';
import { AuthContext } from '../context/AuthContext.jsx';

function montar(login = jasmine.createSpy('login').and.resolveTo({ rol: 'CLIENTE' })) {
  render(
    <MemoryRouter>
      <AuthContext.Provider value={{ login }}>
        <Login />
      </AuthContext.Provider>
    </MemoryRouter>
  );
  return login;
}

const escribir = (etiqueta, valor) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

describe('<Login /> (formulario con validación en tiempo real)', () => {
  it('renderiza los campos y el botón de ingreso', () => {
    montar();
    expect(screen.getByLabelText('Usuario o correo')).toBeTruthy();
    expect(screen.getByLabelText('Contraseña')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeTruthy();
  });

  it('no muestra errores antes de que el usuario interactúe', () => {
    montar();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('muestra error en tiempo real si el correo tiene un dominio no permitido', () => {
    montar();
    escribir('Usuario o correo', 'ana@hotmail.com');
    expect(screen.getByText(/Solo se permiten correos/)).toBeTruthy();
  });

  it('muestra error si la contraseña tiene menos de 4 caracteres', () => {
    montar();
    escribir('Contraseña', '123');
    expect(screen.getByText('La contraseña debe tener entre 4 y 10 caracteres')).toBeTruthy();
  });

  it('no llama a login si el formulario es inválido', () => {
    const login = montar();
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(login).not.toHaveBeenCalled();
    expect(screen.getByText('El usuario o correo es obligatorio')).toBeTruthy();
    expect(screen.getByText('La contraseña es obligatoria')).toBeTruthy();
  });

  it('llama a login con los datos ingresados cuando el formulario es válido', async () => {
    const login = montar();
    escribir('Usuario o correo', 'cliente');
    escribir('Contraseña', '1234');
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    await waitFor(() => expect(login).toHaveBeenCalledWith('cliente', '1234'));
  });

  it('también acepta un correo completo con dominio permitido', async () => {
    const login = montar();
    escribir('Usuario o correo', 'cliente@gmail.com');
    escribir('Contraseña', '1234');
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    await waitFor(() => expect(login).toHaveBeenCalledWith('cliente@gmail.com', '1234'));
  });

  it('muestra el mensaje del servidor si las credenciales son incorrectas', async () => {
    const login = jasmine.createSpy('login').and.rejectWith({ response: { data: { mensaje: 'Correo o contraseña incorrectos' } } });
    montar(login);
    escribir('Usuario o correo', 'cliente');
    escribir('Contraseña', 'mala');
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Correo o contraseña incorrectos')).toBeTruthy();
  });
});
