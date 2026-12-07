import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { mensajeError } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import useFormulario from '../hooks/useFormulario.js';
import FormField from '../components/FormField.jsx';
import SelectorRegionComuna from '../components/SelectorRegionComuna.jsx';
import { ErrorMensaje, Vacio } from '../components/Estado.jsx';
import { validarCheckout } from '../utils/validaciones.js';
import { formatoCLP } from '../utils/formato.js';

export default function Checkout() {
  const { usuario } = useAuth();
  const { items, total, vaciar } = useCart();
  const navegar = useNavigate();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [simularRechazo, setSimularRechazo] = useState(false);

  // Los datos del cliente con sesión iniciada se completan automáticamente.
  const form = useFormulario(
    {
      nombre: usuario?.nombre || '',
      apellidos: usuario?.apellidos || '',
      correo: usuario?.correo || '',
      calle: usuario?.direccion || '',
      departamento: '',
      region: usuario?.region || '',
      comuna: usuario?.comuna || '',
      indicaciones: '',
    },
    validarCheckout
  );
  const { valores, cambiar, tocar, errorDe, validoCampo, validarTodo } = form;

  if (items.length === 0) {
    return (
      <div className="container py-5">
        <Vacio texto="No tienes productos en el carrito." />
        <div className="text-center"><Link to="/productos" className="btn btn-az">Ver productos</Link></div>
      </div>
    );
  }

  const pagar = async (e) => {
    e.preventDefault();
    if (!validarTodo()) return;
    setEnviando(true);
    setError('');
    try {
      const { data } = await api.post('/boletas', {
        ...valores,
        items: items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })),
        pagoExitoso: !simularRechazo,
      });
      if (data.estadoPago === 'PAGADO') {
        vaciar();
        navegar(`/pago-correcto/${data.id}`);
      } else {
        navegar(`/pago-error/${data.id}`);
      }
    } catch (err) {
      setError(mensajeError(err, 'No se pudo procesar la compra.'));
    } finally {
      setEnviando(false);
    }
  };

  const campo = (nombre, etiqueta, extra = {}) => (
    <FormField etiqueta={etiqueta} nombre={nombre} valor={valores[nombre]} onChange={cambiar} onBlur={tocar} error={errorDe(nombre)} valido={validoCampo(nombre)} {...extra} />
  );

  return (
    <div className="container py-5">
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">Finalizar compra</h1></div>
      <ErrorMensaje mensaje={error} />

      <form className="row g-4" onSubmit={pagar} noValidate>
        <div className="col-lg-7">
          <div className="az-panel">
            <h2 className="h5 mb-3">Datos del cliente</h2>
            <div className="row">
              <div className="col-md-6">{campo('nombre', 'Nombre', { maxLength: 60 })}</div>
              <div className="col-md-6">{campo('apellidos', 'Apellidos', { maxLength: 110 })}</div>
            </div>
            {campo('correo', 'Correo', { tipo: 'email', maxLength: 110 })}

            <h2 className="h5 mt-3 mb-3">Dirección de entrega</h2>
            <div className="row">
              <div className="col-md-8">{campo('calle', 'Calle y número', { maxLength: 160 })}</div>
              <div className="col-md-4">{campo('departamento', 'Departamento (opcional)', { maxLength: 60 })}</div>
            </div>
            <SelectorRegionComuna formulario={form} />
            {campo('indicaciones', 'Indicaciones para la entrega (opcional)', { as: 'textarea', maxLength: 310 })}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="az-panel">
            <h2 className="h5 mb-3">Tu pedido</h2>
            <ul className="list-unstyled mb-3">
              {items.map((i) => (
                <li key={i.id} className="d-flex justify-content-between py-1 border-bottom">
                  <span>{i.cantidad} × {i.nombre}</span><span>{formatoCLP(i.precio * i.cantidad)}</span>
                </li>
              ))}
            </ul>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-bold">Total a pagar</span><span className="az-total">{formatoCLP(total)}</span>
            </div>

            <div className="az-aviso small mb-3">
              Pago simulado: no se solicitan datos de tarjeta. Marca la casilla para probar un pago rechazado.
            </div>
            <div className="form-check mb-3">
              <input id="rechazo" type="checkbox" className="form-check-input" checked={simularRechazo} onChange={(e) => setSimularRechazo(e.target.checked)} />
              <label htmlFor="rechazo" className="form-check-label">Simular pago rechazado</label>
            </div>

            <button type="submit" className="btn btn-az btn-lg w-100" disabled={enviando}>{enviando ? 'Procesando…' : `Pagar ${formatoCLP(total)}`}</button>
          </div>
        </div>
      </form>
    </div>
  );
}
