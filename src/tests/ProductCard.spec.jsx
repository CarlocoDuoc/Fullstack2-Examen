import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { CartContext } from '../context/CartContext.jsx';

const PRODUCTO = {
  id: 7, codigo: 'AZ-001', nombre: 'Alfajor de manjar', precio: 1500, precioFinal: 1500, stock: 10,
  enOferta: false, categoriaNombre: 'Alfajores y manjar', imagen: '',
};

function montar(producto, agregar = jasmine.createSpy('agregar')) {
  render(
    <MemoryRouter>
      <CartContext.Provider value={{ agregar }}>
        <ProductCard producto={producto} />
      </CartContext.Provider>
    </MemoryRouter>
  );
  return agregar;
}

describe('<ProductCard />', () => {
  it('renderiza nombre, categoría y precio en pesos chilenos', () => {
    montar(PRODUCTO);
    expect(screen.getByText('Alfajor de manjar', { selector: 'a' })).toBeTruthy();
    expect(screen.getByText('Alfajores y manjar')).toBeTruthy();
    expect(screen.getByText('$1.500')).toBeTruthy();
  });

  it('enlaza al detalle del producto', () => {
    montar(PRODUCTO);
    const enlace = screen.getByText('Alfajor de manjar', { selector: 'a' });
    expect(enlace.getAttribute('href')).toBe('/productos/7');
  });

  it('muestra la etiqueta de oferta y el precio anterior cuando está en oferta', () => {
    montar({ ...PRODUCTO, enOferta: true, precio: 1500, precioFinal: 990 });
    expect(screen.getByText('¡Oferta!')).toBeTruthy();
    expect(screen.getByText('$990')).toBeTruthy();
    expect(screen.getByText('$1.500')).toBeTruthy();
  });

  it('llama a agregar() con el producto al presionar el botón', () => {
    const agregar = montar(PRODUCTO);
    fireEvent.click(screen.getByRole('button', { name: 'Añadir al carrito' }));
    expect(agregar).toHaveBeenCalledWith(PRODUCTO, 1);
  });

  it('deshabilita el botón cuando no hay stock', () => {
    const agregar = montar({ ...PRODUCTO, stock: 0 });
    const boton = screen.getByRole('button', { name: 'Sin stock' });
    expect(boton.disabled).toBeTrue();
    fireEvent.click(boton);
    expect(agregar).not.toHaveBeenCalled();
  });
});
