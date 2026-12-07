import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { mensajeError } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import BoletaDetalle from '../components/BoletaDetalle.jsx';
import { Cargando, ErrorMensaje } from '../components/Estado.jsx';

export default function PagoError() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { vaciar } = useCart();
  const [boleta, setBoleta] = useState(null);
  const [error, setError] = useState('');
  const [reintentando, setReintentando] = useState(false);

  useEffect(() => {
    api.get(`/boletas/${id}`).then(({ data }) => setBoleta(data)).catch((e) => setError(mensajeError(e)));
  }, [id]);

  const reintentar = async () => {
    setReintentando(true);
    setError('');
    try {
      await api.post(`/boletas/${id}/pagar`);
      vaciar();
      navegar(`/pago-correcto/${id}`);
    } catch (e) {
      setError(mensajeError(e, 'No se pudo completar el pago.'));
    } finally {
      setReintentando(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <div style={{ fontSize: '3.5rem' }} aria-hidden="true">😕</div>
        <h1 className="h2 az-titulo text-danger">No pudimos procesar tu pago</h1>
        <p>El pago fue rechazado. No se te cobró nada y tu carrito sigue guardado: puedes reintentar el pago.</p>
      </div>
      <ErrorMensaje mensaje={error} />
      {!boleta && !error ? <Cargando /> : boleta && <BoletaDetalle boleta={boleta} />}
      <div className="text-center mt-4 d-flex gap-2 justify-content-center flex-wrap">
        <button type="button" className="btn btn-az" onClick={reintentar} disabled={reintentando}>{reintentando ? 'Reintentando…' : 'Reintentar pago'}</button>
        <Link to="/carrito" className="btn btn-az-outline">Volver al carrito</Link>
      </div>
    </div>
  );
}
