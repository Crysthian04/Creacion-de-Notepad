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
  // El edificio. NO son colores con significado: son el material de un volumen
  // genérico, sin logotipo ni letras. El rojo es más apagado que el de «alta
  // presión» a propósito, para que no se confunda con una tubería.
  edificioRojo: '#9E2B2B',
  edificioGris: '#ADA69A',
  edificioOscuro: '#6F6B64',
  vidrio: '#8FB8C9',
  asfalto: '#8A8880',
  acera: '#C9C5BC',
  torre: '#A8AEB4',
  // C7 · E: una por clase del bosque, para pintar los árboles por su voto.
  // Apagados y distintos de los colores con significado (rojo de alta, ámbar
  // de alarma, verde de acierto, morado de lo señalado). La leyenda los nombra.
  clases: {
    sano: '#8FA89A',
    condensador_sucio: '#3E7FA6',
    incondensables: '#86B3CC',
    incrustacion_evaporador: '#A9825A',
    caudal_agua_bajo: '#D1B27A',
    compresor_desgastado: '#7B7393',
    txv_restringida: '#B07489',
    txv_sobrealimenta: '#D3A6B3',
    carga_baja: '#5E8E73',
    sobrecarga: '#A3AD6E',
    restriccion_linea_liquido: '#4F7F86',
  },
  // Mobiliario genérico (C6 · D): tonos apagados, sin colores de marca.
  madera: '#A58A6B',
  juegos: ['#8FA39A', '#9AA7B8', '#C2B59B'],
  luminaria: '#FFF8E6',
  // Apagada: sin iluminar, así que tiene que ser oscura por sí misma.
  luminariaApagada: '#262C31',
  pantallaMenu: '#F4F2EC',
  emergencia: '#BFE8C8',
  // De lo que habla el paso ahora mismo. Tiene color propio porque ninguno de
  // los de arriba sirve: el ámbar es alarma, el morado es lo que señala el
  // modelo y el verde es acierto. Esto no dice que algo esté mal: dice «mira
  // aquí».
  foco: '#1D6E8B',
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
    // El fondo del 3D no es un rectángulo plano: es un degradado suave entre
    // estos dos, con el suelo grande en el tono de abajo. Los dos salen de la
    // paleta clara (#F6F5F0 arriba).
    fondo3dAlto: '#F6F5F0',
    fondo3dBajo: '#E4E1D6',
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
    fondo3dAlto: '#121A21',
    fondo3dBajo: '#080C10',
    ...SEMANTICO,
  },
};

/** Luz de día y de noche, como en la referencia. La escena 3 "antes" es de noche. */
export const LUZ = {
  dia: {
    cielo: '#BFD4E0', suelo: '#C8C2B2',
    hemi: 0.85, sol: 1.25, solColor: '#FFF6E8',
    solPos: [14, 20, 10], niebla: 0.018,
  },
  noche: {
    // `nocturna` lo usa el visor para pintar también el fondo y la niebla de
    // noche: con el fondo claro del tema, las cámaras salían negras sobre un
    // cielo de día.
    nocturna: true,
    cielo: '#1A2630', suelo: '#0E1419',
    // Subida de 0,28 a 0,42: con 0,28 las cámaras de la escena 3 salían
    // negras y no se distinguía ni su silueta.
    hemi: 0.42, sol: 0.35, solColor: '#9FC0E8',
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
