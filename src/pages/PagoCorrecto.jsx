import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { mensajeError } from '../services/api.js';
import BoletaDetalle from '../components/BoletaDetalle.jsx';
import { Cargando, ErrorMensaje } from '../components/Estado.jsx';

export default function PagoCorrecto() {
  const { id } = useParams();
  const [boleta, setBoleta] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/boletas/${id}`).then(({ data }) => setBoleta(data)).catch((e) => setError(mensajeError(e)));
  }, [id]);

  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <div style={{ fontSize: '3.5rem' }} aria-hidden="true">🎉</div>
        <h1 className="h2 az-titulo text-success">¡Pago realizado con éxito!</h1>
        <p>Gracias por tu compra. Te enviaremos tus dulces a la dirección indicada.</p>
      </div>
      <ErrorMensaje mensaje={error} />
      {!boleta && !error ? <Cargando /> : boleta && <BoletaDetalle boleta={boleta} />}
      <div className="text-center mt-4 d-flex gap-2 justify-content-center flex-wrap no-imprimir">
        <button type="button" className="btn btn-az-outline" onClick={() => window.print()}>Imprimir boleta</button>
        <Link to="/mis-compras" className="btn btn-az-outline">Mis compras</Link>
        <Link to="/productos" className="btn btn-az">Seguir comprando</Link>
      </div>
    </div>
  );
}
