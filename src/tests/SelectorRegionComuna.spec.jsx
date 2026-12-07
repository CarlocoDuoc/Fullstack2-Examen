import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import SelectorRegionComuna from '../components/SelectorRegionComuna.jsx';
import { comunasDe } from '../data/regiones.js';

/** Formulario mínimo con el mismo contrato que useFormulario. */
function Envoltorio() {
  const [valores, setValores] = useState({ region: '', comuna: '' });
  const formulario = {
    valores,
    cambiar: (e) => setValores((v) => ({ ...v, [e.target.name]: e.target.value })),
    tocar: () => {},
    asignar: (cambios) => setValores((v) => ({ ...v, ...cambios })),
    errorDe: () => '',
    validoCampo: () => false,
  };
  return <SelectorRegionComuna formulario={formulario} />;
}

describe('<SelectorRegionComuna /> (listas dependientes)', () => {
  it('la comuna está deshabilitada hasta elegir una región', () => {
    render(<Envoltorio />);
    expect(screen.getByLabelText('Comuna').disabled).toBeTrue();
    expect(screen.getByText('Primero elige una región')).toBeTruthy();
  });

  it('al elegir una región se cargan solo sus comunas', () => {
    render(<Envoltorio />);
    fireEvent.change(screen.getByLabelText('Región'), { target: { value: 'Biobío' } });
    const comuna = screen.getByLabelText('Comuna');
    expect(comuna.disabled).toBeFalse();
    const opciones = Array.from(comuna.querySelectorAll('option')).map((o) => o.value).filter(Boolean);
    expect(opciones).toEqual(comunasDe('Biobío'));
    expect(opciones).toContain('Concepción');
    expect(opciones).not.toContain('Santiago');
  });

  it('al cambiar de región se reinicia la comuna', () => {
    render(<Envoltorio />);
    fireEvent.change(screen.getByLabelText('Región'), { target: { value: 'Biobío' } });
    fireEvent.change(screen.getByLabelText('Comuna'), { target: { value: 'Concepción' } });
    expect(screen.getByLabelText('Comuna').value).toBe('Concepción');
    fireEvent.change(screen.getByLabelText('Región'), { target: { value: 'Valparaíso' } });
    expect(screen.getByLabelText('Comuna').value).toBe('');
  });
});
