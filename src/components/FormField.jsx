/**
 * Campo de formulario reutilizable (Bootstrap) con mensaje de error en tiempo real.
 * `as` puede ser 'input' (por defecto), 'select' o 'textarea'. Para select se pasan <option> como children.
 */
export default function FormField({
  etiqueta,
  nombre,
  valor,
  onChange,
  onBlur,
  error = '',
  valido = false,
  tipo = 'text',
  as = 'input',
  ayuda,
  children,
  ...resto
}) {
  const id = `campo-${nombre}`;
  const clase = `${as === 'select' ? 'form-select' : 'form-control'}${error ? ' is-invalid' : valido ? ' is-valid' : ''}`;
  const comunes = {
    id,
    name: nombre,
    value: valor ?? '',
    onChange,
    onBlur,
    className: clase,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': error ? `${id}-error` : undefined,
    ...resto,
  };

  let control;
  if (as === 'select') control = <select {...comunes}>{children}</select>;
  else if (as === 'textarea') control = <textarea rows={4} {...comunes} />;
  else control = <input type={tipo} {...comunes} />;

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-bold">{etiqueta}</label>
      {control}
      {ayuda && !error && <div className="form-text">{ayuda}</div>}
      {error && <div id={`${id}-error`} className="invalid-feedback d-block" role="alert">{error}</div>}
    </div>
  );
}
