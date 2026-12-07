import FormField from './FormField.jsx';
import { NOMBRES_REGIONES, comunasDe } from '../data/regiones.js';

/** Selectores dependientes: al elegir una región se cargan solo sus comunas. */
export default function SelectorRegionComuna({ formulario, deshabilitado = false }) {
  const { valores, cambiar, tocar, asignar, errorDe, validoCampo } = formulario;
  const comunas = comunasDe(valores.region);

  return (
    <div className="row">
      <div className="col-md-6">
        <FormField
          etiqueta="Región" nombre="region" as="select" valor={valores.region}
          onChange={(e) => { asignar({ region: e.target.value, comuna: '' }); tocar(e); }}
          onBlur={tocar} error={errorDe('region')} valido={validoCampo('region')} disabled={deshabilitado}
        >
          <option value="">Selecciona una región</option>
          {NOMBRES_REGIONES.map((r) => <option key={r} value={r}>{r}</option>)}
        </FormField>
      </div>
      <div className="col-md-6">
        <FormField
          etiqueta="Comuna" nombre="comuna" as="select" valor={valores.comuna} onChange={cambiar} onBlur={tocar}
          error={errorDe('comuna')} valido={validoCampo('comuna')} disabled={deshabilitado || !valores.region}
        >
          <option value="">{valores.region ? 'Selecciona una comuna' : 'Primero elige una región'}</option>
          {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
        </FormField>
      </div>
    </div>
  );
}
