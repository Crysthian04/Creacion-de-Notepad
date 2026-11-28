// Los dos temas. NINGÚN otro archivo define un color: todos salen de aquí.
// La tecla K alterna. Decidido en el prompt de construcción del 27 nov 2026.

/** Colores compartidos por los dos temas: significan lo mismo en ambos. */
const SEMANTICO = {
  // Alta y baja presión. El rojo es "alta presión", NO "alarma".
  alta: '#C8102E',
  baja: '#1D9AB8',
  // Alarma: ámbar, y siempre acompañada de ▲ y texto, nunca color a secas.
  alarma: '#D98324',
  // "Cerrado" / "correcto": verde, siempre con ✓.
  cerrado: '#2E7D4F',
  // Lo que SEÑALA el modelo. Tiene color propio a propósito: el ámbar ya
  // significa "se sale de su banda" (sensores y residuos) y el rojo significa
  // "alta presión". Si la falla real y la señalada compartieran color, en el
  // veredicto no se distinguiría una de otra.
  senalado: '#5A4FCF',
  // Suciedad del serpentín: la falla se ve, no se colorea.
  suciedad: '#5C5346',
};

export const TEMAS = {
  claro: {
    nombre: 'Claro',
    esOscuro: false,
    fondo: '#F6F5F0',
    fondo3d: '#EDEBE3',
    texto: '#192E3C',
    textoTenue: '#5A6B78',
    linea: '#D5D2C7',
    tarjeta: '#142B3A',
    tarjetaTexto: '#F6F5F0',
    tarjetaTenue: '#A9BAC6',
    panel: '#FFFFFF',
    sello: '#E8E5DA',
    selloTexto: '#4A5A66',
    metal: '#9AA3A9',
    metalOscuro: '#6E767C',
    aislante: '#C9CBC4',
    suelo: '#E2DFD5',
    ...SEMANTICO,
  },
  oscuro: {
    nombre: 'Oscuro',
    esOscuro: true,
    fondo: '#0E1419',
    fondo3d: '#0A0F13',
    texto: '#E8EDF0',
    textoTenue: '#8FA0AC',
    linea: '#25313A',
    tarjeta: '#16212A',
    tarjetaTexto: '#E8EDF0',
    tarjetaTenue: '#8FA0AC',
    panel: '#111A21',
    sello: '#1C2831',
    selloTexto: '#9FB0BC',
    metal: '#7E888F',
    metalOscuro: '#4C5459',
    aislante: '#5A5F5C',
    suelo: '#131A1F',
    ...SEMANTICO,
  },
};

/** Luz de día y de noche, como en la referencia. La escena 3 "antes" es de noche. */
export const LUZ = {
  dia: {
    cielo: '#BFD4E0', suelo: '#C8C2B2',
    hemi: 0.85, sol: 1.25, solColor: '#FFF6E8',
    solPos: [14, 20, 10], niebla: 0.012,
  },
  noche: {
    cielo: '#1A2630', suelo: '#0E1419',
    hemi: 0.28, sol: 0.30, solColor: '#9FC0E8',
    solPos: [-10, 14, -8], niebla: 0.030,
  },
};

/** Categorías de origen del dato. El sello va en CADA rótulo con cifras. */
export const ORIGENES = {
  placa:      { etiqueta: 'Placa',      ayuda: 'leído de la placa del equipo' },
  catalogo:   { etiqueta: 'Catálogo',   ayuda: 'del catálogo del fabricante' },
  declarado:  { etiqueta: 'Declarado',  ayuda: 'declarado por el personal del local, pendiente de confirmación' },
  calculado:  { etiqueta: 'Calculado',  ayuda: 'calculado en el informe a partir de datos con origen' },
  simulado:   { etiqueta: 'Simulado',   ayuda: 'salida de un modelo numérico; no es una medición' },
  estimado:   { etiqueta: 'Estimado',   ayuda: 'valor razonado sin fuente directa' },
  propuesta:  { etiqueta: 'Propuesta',  ayuda: 'propuesta del grupo, no un dato del sitio' },
  ilustrativo:{ etiqueta: 'Ilustrativo',ayuda: 'dibujo sin respaldo de datos: no mide nada' },
  nd:         { etiqueta: 'No disponible', ayuda: 'el dato no existe en el informe' },
};
