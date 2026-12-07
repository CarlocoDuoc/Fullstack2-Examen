import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CLAVES } from '../config.js';

export const CartContext = createContext(null);

function carritoGuardado() {
  try {
    const crudo = localStorage.getItem(CLAVES.carrito);
    const lista = crudo ? JSON.parse(crudo) : [];
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

/** Carrito de compras guardado en localStorage. Cada ítem: { id, nombre, precio, imagen, stock, cantidad }. */
export function CartProvider({ children }) {
  const [items, setItems] = useState(carritoGuardado);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVES.carrito, JSON.stringify(items));
    } catch {
      /* si el almacenamiento está bloqueado, el carrito sigue funcionando en memoria */
    }
  }, [items]);

  const agregar = useCallback((producto, cantidad = 1) => {
    setItems((actuales) => {
      const existente = actuales.find((i) => i.id === producto.id);
      const stock = producto.stock ?? Infinity;
      if (existente) {
        return actuales.map((i) =>
          i.id === producto.id ? { ...i, stock, cantidad: Math.min(i.cantidad + cantidad, stock) } : i
        );
      }
      return [
        ...actuales,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precioFinal ?? producto.precio,
          imagen: producto.imagen,
          stock,
          cantidad: Math.min(cantidad, stock),
        },
      ];
    });
  }, []);

  const cambiarCantidad = useCallback((id, cantidad) => {
    setItems((actuales) =>
      actuales.map((i) => (i.id === id ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.stock)) } : i))
    );
  }, []);

  const quitar = useCallback((id) => setItems((actuales) => actuales.filter((i) => i.id !== id)), []);
  const vaciar = useCallback(() => setItems([]), []);

  const valor = useMemo(
    () => ({
      items,
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
      cantidadTotal: items.reduce((suma, i) => suma + i.cantidad, 0),
      total: items.reduce((suma, i) => suma + i.precio * i.cantidad, 0),
    }),
    [items, agregar, cambiarCantidad, quitar, vaciar]
  );

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
