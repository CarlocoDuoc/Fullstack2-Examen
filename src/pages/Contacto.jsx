import { useState } from 'react';
import api, { mensajeError } from '../services/api.js';
import useFormulario from '../hooks/useFormulario.js';
import FormField from '../components/FormField.jsx';
import { ErrorMensaje } from '../components/Estado.jsx';
import { validarContacto } from '../utils/validaciones.js';

const INICIAL = { nombre: '', correo: '', comentario: '' };

export default function Contacto() {
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const { valores, cambiar, tocar, errorDe, validoCampo, validarTodo, reiniciar } = useFormulario(INICIAL, validarContacto);

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setEnviado(false);
    if (!validarTodo()) return;
    setEnviando(true);
    try {
      await api.post('/contacto', { ...valores, correo: valores.correo.trim() || null });
      setEnviado(true);
      reiniciar(INICIAL);
    } catch (err) {
      setError(mensajeError(err, 'No se pudo enviar el mensaje.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 680 }}>
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">Contacto</h1></div>
      <div className="az-panel">
        <p>¿Dudas, pedidos especiales o comentarios? Escríbenos y te responderemos pronto.</p>
        {enviado && <div className="alert alert-success" role="status">¡Gracias! Recibimos tu mensaje.</div>}
        <ErrorMensaje mensaje={error} />
        <form onSubmit={enviar} noValidate>
          <FormField etiqueta="Nombre" nombre="nombre" valor={valores.nombre} onChange={cambiar} onBlur={tocar} error={errorDe('nombre')} valido={validoCampo('nombre')} maxLength={110} />
          <FormField etiqueta="Correo (opcional)" nombre="correo" tipo="email" valor={valores.correo} onChange={cambiar} onBlur={tocar} error={errorDe('correo')} valido={validoCampo('correo')} maxLength={110} />
          <FormField etiqueta="Comentario" nombre="comentario" as="textarea" valor={valores.comentario} onChange={cambiar} onBlur={tocar} error={errorDe('comentario')} valido={validoCampo('comentario')} maxLength={520}
            ayuda={`${valores.comentario.length}/500 caracteres`} />
          <button type="submit" className="btn btn-az" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar mensaje'}</button>
        </form>
      </div>
    </div>
  );
}
