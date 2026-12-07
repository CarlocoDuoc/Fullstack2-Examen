import { useState } from 'react';
import { imagenReemplazo } from '../utils/formato.js';

/** Imagen de producto con respaldo: si el archivo no existe se muestra una ilustración de reemplazo. */
export default function ProductImage({ src, alt, className = '' }) {
  const [fallo, setFallo] = useState(false);
  const origen = !src || fallo ? imagenReemplazo(alt) : src;
  return <img src={origen} alt={alt} className={className} loading="lazy" onError={() => setFallo(true)} />;
}
