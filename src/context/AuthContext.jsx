import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { borrarSesion, guardarSesion } from '../services/api.js';
import { CLAVES } from '../config.js';

export const AuthContext = createContext(null);

function usuarioGuardado() {
  try {
    const crudo = localStorage.getItem(CLAVES.usuario);
    return crudo && localStorage.getItem(CLAVES.token) ? JSON.parse(crudo) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(usuarioGuardado);
  const [cargando, setCargando] = useState(Boolean(localStorage.getItem(CLAVES.token)));

  // Al recargar la página se verifica el token guardado: así la sesión se mantiene.
  useEffect(() => {
    if (!localStorage.getItem(CLAVES.token)) {
      setCargando(false);
      return;
    }
    api.get('/auth/me')
      .then(({ data }) => {
        setUsuario(data);
        localStorage.setItem(CLAVES.usuario, JSON.stringify(data));
      })
      .catch(() => {
        borrarSesion();
        setUsuario(null);
      })
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    const alExpirar = () => setUsuario(null);
    window.addEventListener('azucarloco:sesion-expirada', alExpirar);
    return () => window.removeEventListener('azucarloco:sesion-expirada', alExpirar);
  }, []);

  const login = useCallback(async (correo, password) => {
    const { data } = await api.post('/auth/login', { correo, password });
    guardarSesion(data);
    setUsuario(data.usuario);
    return data.usuario;
  }, []);

  const registrar = useCallback(async (datos) => {
    const { data } = await api.post('/auth/register', datos);
    guardarSesion(data);
    setUsuario(data.usuario);
    return data.usuario;
  }, []);

  const logout = useCallback(() => {
    borrarSesion();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({
      usuario,
      cargando,
      login,
      registrar,
      logout,
      esAdmin: usuario?.rol === 'ADMINISTRADOR',
      esVendedor: usuario?.rol === 'VENDEDOR',
      tienePanel: usuario?.rol === 'ADMINISTRADOR' || usuario?.rol === 'VENDEDOR',
    }),
    [usuario, cargando, login, registrar, logout]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
