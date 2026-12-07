import { useCallback, useMemo, useState } from 'react';

/**
 * Manejo de formularios con validación en tiempo real.
 * - `validar(valores)` devuelve un objeto { campo: mensaje }.
 * - Un error se muestra cuando el usuario ya tocó el campo o intentó enviar el formulario.
 */
export default function useFormulario(valoresIniciales, validar) {
  const [valores, setValores] = useState(valoresIniciales);
  const [tocados, setTocados] = useState({});
  const [intentado, setIntentado] = useState(false);

  const errores = useMemo(() => validar(valores), [valores, validar]);

  const cambiar = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setValores((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
    setTocados((t) => ({ ...t, [name]: true }));
  }, []);

  const tocar = useCallback((e) => {
    const { name } = e.target;
    setTocados((t) => ({ ...t, [name]: true }));
  }, []);

  /** Cambia varios valores a la vez (por ejemplo, región y comuna dependientes). */
  const asignar = useCallback((cambios) => setValores((v) => ({ ...v, ...cambios })), []);

  const errorDe = (campo) => (tocados[campo] || intentado ? errores[campo] || '' : '');
  const validoCampo = (campo) => (tocados[campo] || intentado) && !errores[campo];

  /** Marca todo como intentado y dice si el formulario es válido. */
  const validarTodo = useCallback(() => {
    setIntentado(true);
    return Object.keys(errores).length === 0;
  }, [errores]);

  const reiniciar = useCallback(
    (nuevos = valoresIniciales) => {
      setValores(nuevos);
      setTocados({});
      setIntentado(false);
    },
    [valoresIniciales]
  );

  return { valores, errores, cambiar, tocar, asignar, errorDe, validoCampo, validarTodo, reiniciar, esValido: Object.keys(errores).length === 0 };
}
