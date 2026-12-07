import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = { ADMINISTRADOR: 'Administrador', VENDEDOR: 'Vendedor', CLIENTE: 'Cliente' };

export default function Perfil() {
  const { usuario, logout } = useAuth();
  const navegar = useNavigate();
  if (!usuario) return null;

  const filas = [
    ['RUN', usuario.run],
    ['Nombre', `${usuario.nombre} ${usuario.apellidos}`],
    ['Correo', usuario.correo],
    ['Tipo de usuario', ROLES[usuario.rol] || usuario.rol],
    ['Fecha de nacimiento', usuario.fechaNacimiento || 'No indicada'],
    ['Región', usuario.region],
    ['Comuna', usuario.comuna],
    ['Dirección', usuario.direccion],
  ];

  return (
    <div className="container py-5" style={{ maxWidth: 700 }}>
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">Mi perfil</h1></div>
      <div className="az-panel">
        <dl className="row mb-4">
          {filas.map(([etiqueta, valor]) => (
            <div key={etiqueta} className="row mb-2 mx-0 px-0">
              <dt className="col-sm-4">{etiqueta}</dt>
              <dd className="col-sm-8 mb-0">{valor}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="btn btn-az-outline" onClick={() => { logout(); navegar('/'); }}>Cerrar sesión</button>
      </div>
    </div>
  );
}
