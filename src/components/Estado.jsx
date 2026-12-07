/** Mensajes comunes de carga, error y lista vacía. */
export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="text-center py-5" role="status">
      <div className="spinner-border text-danger" aria-hidden="true" />
      <p className="mt-2 mb-0">{texto}</p>
    </div>
  );
}

export function ErrorMensaje({ mensaje }) {
  if (!mensaje) return null;
  return <div className="alert alert-danger" role="alert">{mensaje}</div>;
}

export function Vacio({ texto = 'No hay resultados.' }) {
  return <div className="az-aviso text-center my-4">{texto}</div>;
}
