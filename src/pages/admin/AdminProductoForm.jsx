import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { mensajeError } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFormulario from '../../hooks/useFormulario.js';
import FormField from '../../components/FormField.jsx';
import { Cargando, ErrorMensaje } from '../../components/Estado.jsx';
import { validarProducto } from '../../utils/validaciones.js';

const VACIO = { codigo: '', nombre: '', descripcion: '', precio: '', stock: '', stockCritico: '', categoriaId: '', imagen: '', enOferta: false, precioOferta: '' };

/** Crear producto (/nuevo), editarlo (administrador) o solo verlo (vendedor). */
export default function AdminProductoForm() {
  const { id } = useParams();
  const { esAdmin } = useAuth();
  const navegar = useNavigate();
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const form = useFormulario(VACIO, validarProducto);
  const { valores, cambiar, tocar, errorDe, validoCampo, validarTodo, reiniciar } = form;
  const soloLectura = !esAdmin;

  useEffect(() => {
    api.get('/categorias').then(({ data }) => setCategorias(data)).catch((e) => setError(mensajeError(e)));
  }, []);

  useEffect(() => {
    if (!id) return;
    api.get(`/productos/${id}`)
      .then(({ data }) => reiniciar({
        codigo: data.codigo, nombre: data.nombre, descripcion: data.descripcion || '', precio: String(data.precio),
        stock: String(data.stock), stockCritico: data.stockCritico ?? '', categoriaId: String(data.categoriaId),
        imagen: data.imagen || '', enOferta: data.enOferta, precioOferta: data.precioOferta ?? '',
      }))
      .catch((e) => setError(mensajeError(e, 'No se pudo cargar el producto.')))
      .finally(() => setCargando(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    if (!validarTodo()) return;
    setGuardando(true);
    const cuerpo = {
      codigo: valores.codigo.trim(), nombre: valores.nombre.trim(), descripcion: valores.descripcion || null,
      precio: Number(valores.precio), stock: Number(valores.stock),
      stockCritico: valores.stockCritico === '' ? null : Number(valores.stockCritico),
      categoriaId: Number(valores.categoriaId), imagen: valores.imagen || null,
      enOferta: valores.enOferta, precioOferta: valores.enOferta ? Number(valores.precioOferta) : null,
    };
    try {
      if (id) await api.put(`/productos/${id}`, cuerpo); else await api.post('/productos', cuerpo);
      navegar('/admin/productos');
    } catch (err) {
      setError(mensajeError(err, 'No se pudo guardar el producto.'));
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <Cargando />;

  const campo = (nombre, etiqueta, extra = {}) => (
    <FormField etiqueta={etiqueta} nombre={nombre} valor={valores[nombre]} onChange={cambiar} onBlur={tocar} error={errorDe(nombre)} valido={validoCampo(nombre)} disabled={soloLectura} {...extra} />
  );

  const critico = valores.stockCritico !== '' && valores.stock !== '' && Number(valores.stock) <= Number(valores.stockCritico);

  return (
    <>
      <h1 className="h3 az-titulo mb-3">{!id ? 'Nuevo producto' : soloLectura ? 'Detalle del producto' : 'Editar producto'}</h1>
      <ErrorMensaje mensaje={error} />
      {critico && <div className="alert alert-warning" role="alert">⚠️ El stock es igual o inferior al stock crítico.</div>}
      <form className="az-panel" onSubmit={guardar} noValidate>
        <div className="row">
          <div className="col-md-4">{campo('codigo', 'Código', { maxLength: 55, ayuda: 'Mínimo 3 caracteres' })}</div>
          <div className="col-md-8">{campo('nombre', 'Nombre', { maxLength: 110 })}</div>
        </div>
        {campo('descripcion', 'Descripción (opcional)', { as: 'textarea', maxLength: 520, ayuda: `${valores.descripcion.length}/500 caracteres` })}
        <div className="row">
          <div className="col-md-4">{campo('precio', 'Precio (CLP)', { tipo: 'number', min: 0, step: '0.01' })}</div>
          <div className="col-md-4">{campo('stock', 'Stock', { tipo: 'number', min: 0, step: 1 })}</div>
          <div className="col-md-4">{campo('stockCritico', 'Stock crítico (opcional)', { tipo: 'number', min: 0, step: 1 })}</div>
        </div>
        <div className="row">
          <div className="col-md-6">
            {campo('categoriaId', 'Categoría', { as: 'select', children: (
              <>
                <option value="">Selecciona una categoría</option>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </>
            ) })}
          </div>
          <div className="col-md-6">{campo('imagen', 'Imagen (opcional)', { maxLength: 500, placeholder: '/img/productos/mi-dulce.jpg', ayuda: 'Ruta dentro de public/ o una URL' })}</div>
        </div>
        <div className="form-check mb-3">
          <input id="enOferta" name="enOferta" type="checkbox" className="form-check-input" checked={valores.enOferta} onChange={cambiar} disabled={soloLectura} />
          <label htmlFor="enOferta" className="form-check-label">Producto en oferta</label>
        </div>
        {valores.enOferta && campo('precioOferta', 'Precio de oferta (CLP)', { tipo: 'number', min: 0, step: '0.01' })}

        <div className="d-flex gap-2 mt-2">
          {esAdmin && <button type="submit" className="btn btn-az" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>}
          <Link to="/admin/productos" className="btn btn-outline-secondary">{esAdmin ? 'Cancelar' : 'Volver'}</Link>
        </div>
      </form>
    </>
  );
}
