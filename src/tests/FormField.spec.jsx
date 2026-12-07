import { fireEvent, render, screen } from '@testing-library/react';
import FormField from '../components/FormField.jsx';

describe('<FormField />', () => {
  it('renderiza la etiqueta y el valor recibido por props', () => {
    render(<FormField etiqueta="Nombre" nombre="nombre" valor="Ana" onChange={() => {}} />);
    const input = screen.getByLabelText('Nombre');
    expect(input.value).toBe('Ana');
    expect(input.tagName).toBe('INPUT');
  });

  it('muestra el mensaje de error y marca el campo como inválido', () => {
    render(<FormField etiqueta="Correo" nombre="correo" valor="" onChange={() => {}} error="El correo es obligatorio" />);
    expect(screen.getByRole('alert').textContent).toBe('El correo es obligatorio');
    expect(screen.getByLabelText('Correo').classList.contains('is-invalid')).toBeTrue();
    expect(screen.getByLabelText('Correo').getAttribute('aria-invalid')).toBe('true');
  });

  it('no muestra error cuando el campo es válido y aplica la clase de éxito', () => {
    render(<FormField etiqueta="Correo" nombre="correo" valor="a@duoc.cl" onChange={() => {}} valido />);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByLabelText('Correo').classList.contains('is-valid')).toBeTrue();
  });

  it('dispara onChange al escribir', () => {
    const alCambiar = jasmine.createSpy('onChange');
    render(<FormField etiqueta="Nombre" nombre="nombre" valor="" onChange={alCambiar} />);
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Luis' } });
    expect(alCambiar).toHaveBeenCalledTimes(1);
  });

  it('renderiza un select con sus opciones', () => {
    render(
      <FormField etiqueta="Región" nombre="region" as="select" valor="" onChange={() => {}}>
        <option value="">Elige</option>
        <option value="Biobío">Biobío</option>
      </FormField>
    );
    expect(screen.getByLabelText('Región').tagName).toBe('SELECT');
    expect(screen.getAllByRole('option').length).toBe(2);
  });

  it('muestra el texto de ayuda solo si no hay error', () => {
    const { rerender } = render(<FormField etiqueta="Clave" nombre="clave" valor="" onChange={() => {}} ayuda="Entre 4 y 10" />);
    expect(screen.getByText('Entre 4 y 10')).toBeTruthy();
    rerender(<FormField etiqueta="Clave" nombre="clave" valor="" onChange={() => {}} ayuda="Entre 4 y 10" error="Muy corta" />);
    expect(screen.queryByText('Entre 4 y 10')).toBeNull();
  });
});
