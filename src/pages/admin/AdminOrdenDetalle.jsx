import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { mensajeError } from '../../services/api.js';
import BoletaDetalle from '../../components/BoletaDetalle.jsx';
import { Cargando, ErrorMensaje } from '../../components/Estado.jsx';

export default function AdminOrdenDetalle() {
  const { id } = useParams();
  const [boleta, setBoleta] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/boletas/${id}`).then(({ data }) => setBoleta(data)).catch((e) => setError(mensajeError(e)));
  }, [id]);

  return (
    <>
      <Link to="/admin/ordenes">← Volver a órdenes</Link>
      <h1 className="h3 az-titulo my-3">Detalle de la orden</h1>
      <ErrorMensaje mensaje={error} />
      {!boleta && !error ? <Cargando /> : boleta && <BoletaDetalle boleta={boleta} />}
    </>
  );
}
