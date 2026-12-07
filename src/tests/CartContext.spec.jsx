import { act, render } from '@testing-library/react';
import { CartProvider, useCart } from '../context/CartContext.jsx';
import { CLAVES } from '../config.js';

const ALFAJOR = { id: 1, nombre: 'Alfajor', precio: 1000, precioFinal: 800, stock: 5, imagen: '' };
const MANJAR = { id: 2, nombre: 'Manjar', precio: 3200, precioFinal: 3200, stock: 3, imagen: '' };

/** Monta el proveedor y expone el valor del contexto para probar su estado. */
function montar() {
  const ref = { actual: null };
  function Espia() {
    ref.actual = useCart();
    return null;
  }
  render(<CartProvider><Espia /></CartProvider>);
  return ref;
}

describe('CartContext (estado del carrito)', () => {
  beforeEach(() => localStorage.removeItem(CLAVES.carrito));
  afterAll(() => localStorage.removeItem(CLAVES.carrito));

  it('comienza vacío', () => {
    const carrito = montar();
    expect(carrito.actual.items).toEqual([]);
    expect(carrito.actual.cantidadTotal).toBe(0);
    expect(carrito.actual.total).toBe(0);
  });

  it('agrega un producto usando el precio final (oferta)', () => {
    const carrito = montar();
    act(() => carrito.actual.agregar(ALFAJOR, 2));
    expect(carrito.actual.items.length).toBe(1);
    expect(carrito.actual.items[0].precio).toBe(800);
    expect(carrito.actual.total).toBe(1600);
    expect(carrito.actual.cantidadTotal).toBe(2);
  });

  it('suma la cantidad si el producto ya estaba y no supera el stock', () => {
    const carrito = montar();
    act(() => carrito.actual.agregar(ALFAJOR, 3));
    act(() => carrito.actual.agregar(ALFAJOR, 4));
    expect(carrito.actual.items[0].cantidad).toBe(5);
  });

  it('cambia la cantidad respetando el mínimo 1 y el stock máximo', () => {
    const carrito = montar();
    act(() => carrito.actual.agregar(MANJAR, 1));
    act(() => carrito.actual.cambiarCantidad(2, 99));
    expect(carrito.actual.items[0].cantidad).toBe(3);
    act(() => carrito.actual.cambiarCantidad(2, 0));
    expect(carrito.actual.items[0].cantidad).toBe(1);
  });

  it('quita productos y vacía el carrito', () => {
    const carrito = montar();
    act(() => carrito.actual.agregar(ALFAJOR, 1));
    act(() => carrito.actual.agregar(MANJAR, 1));
    act(() => carrito.actual.quitar(1));
    expect(carrito.actual.items.map((i) => i.id)).toEqual([2]);
    act(() => carrito.actual.vaciar());
    expect(carrito.actual.items).toEqual([]);
  });

  it('guarda el carrito en localStorage', () => {
    const carrito = montar();
    act(() => carrito.actual.agregar(ALFAJOR, 1));
    const guardado = JSON.parse(localStorage.getItem(CLAVES.carrito));
    expect(guardado.length).toBe(1);
    expect(guardado[0].nombre).toBe('Alfajor');
  });

  it('recupera el carrito guardado al volver a montar', () => {
    localStorage.setItem(CLAVES.carrito, JSON.stringify([{ id: 9, nombre: 'Turrón', precio: 2800, stock: 4, cantidad: 2, imagen: '' }]));
    const carrito = montar();
    expect(carrito.actual.items[0].nombre).toBe('Turrón');
    expect(carrito.actual.total).toBe(5600);
  });
});
