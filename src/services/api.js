import axios from 'axios';
import { API_URL, CLAVES } from '../config.js';

/** Cliente HTTP de la API. Envía el token JWT y lo renueva automáticamente si venció. */
const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

export function guardarSesion({ token, refreshToken, usuario }) {
  localStorage.setItem(CLAVES.token, token);
  localStorage.setItem(CLAVES.refresh, refreshToken);
  localStorage.setItem(CLAVES.usuario, JSON.stringify(usuario));
}

export function borrarSesion() {
  localStorage.removeItem(CLAVES.token);
  localStorage.removeItem(CLAVES.refresh);
  localStorage.removeItem(CLAVES.usuario);
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(CLAVES.token);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let renovando = null;

api.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    const original = error.config;
    const refresh = localStorage.getItem(CLAVES.refresh);
    const esAuth = original?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && refresh && original && !original._reintento && !esAuth) {
      original._reintento = true;
      try {
        renovando = renovando || axios.post(`${API_URL}/auth/refresh`, { refreshToken: refresh });
        const { data } = await renovando;
        renovando = null;
        guardarSesion(data);
        original.headers.Authorization = `Bearer ${data.token}`;
        return api(original);
      } catch (e) {
        renovando = null;
        borrarSesion();
        window.dispatchEvent(new Event('azucarloco:sesion-expirada'));
      }
    }
    return Promise.reject(error);
  }
);

/** Convierte un error de axios en un mensaje legible para el usuario. */
export function mensajeError(error, porDefecto = 'Ocurrió un error. Inténtalo nuevamente.') {
  if (error?.response?.data) {
    const { mensaje, campos } = error.response.data;
    if (campos) return `${mensaje}: ${Object.values(campos).join('. ')}`;
    if (mensaje) return mensaje;
  }
  if (error?.code === 'ERR_NETWORK') return 'No se pudo conectar con el servidor. ¿Está encendido el backend?';
  return porDefecto;
}

export default api;
