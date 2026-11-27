// Todas las cifras que aparecen en pantalla, con su origen. NINGÚN número se
// escribe en el código de las escenas: todo sale de aquí, y de aquí sale también
// REGISTRO_CIFRAS.md.
//
// `origen` es una de las claves de ORIGENES (src/datos/tema.js).
// `fuente` es la tabla o sección del informe, o el campo del motor FDD.
// Si un dato no existe, se escribe valor: null y origen: 'nd'.

/** Formatea con coma decimal. Todo lo visible va con coma. */
export function num(v, dec = 2) {
  if (v === null || v === undefined || Number.isNaN(v)) return 'no disponible';
  // Signo menos tipográfico (U+2212), no el guion del teclado: es el que usa el
  // informe y el que se alinea con las cifras tabulares.
  return v.toFixed(dec).replace('.', ',').replace('-', '\u2212');
}

/**
 * Como `num`, pero con espacio fino entre los millares: 1 965,8 en lugar de
 * 1965,8. Es lo que usa el informe y evita que el rótulo parta la cifra en dos
 * líneas. El espacio es U+202F, que no se rompe.
 */
export function numMil(v, dec = 2) {
  if (v === null || v === undefined || Number.isNaN(v)) return 'no disponible';
  const [ent, frac] = v.toFixed(dec).split('.');
  const conMiles = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f').replace('-', '\u2212');
  return frac ? `${conMiles},${frac}` : conMiles;
}

/** Tabla 5.2 del informe: estados del R-404A en el congelador RF-01 + EV-02. */
export const CICLO_RF01 = {
  titulo: 'Congelador RF-01 + EV-02, R-404A',
  fuente: 'tabla 5.2',
  origen: 'calculado',
  refrigerante: 'R-404A',
  // Orden del recorrido: 1 succión -> 2 descarga -> 3 líquido -> 4 tras la válvula.
  puntos: [
    { n: 1, donde: 'Succión, entrada al compresor',       P: 211.7,  T: -24.44, h: 353.825, s: 1.6410, lado: 'baja' },
    { n: 2, donde: 'Descarga, salida del compresor',      P: 1965.8, T: 56.73,  h: 399.775, s: 1.6410, lado: 'alta' },
    { n: 3, donde: 'Líquido, salida del condensador',     P: 1965.8, T: 40.02,  h: 260.016, s: 1.2003, lado: 'alta' },
    { n: 4, donde: 'Entrada al evaporador, tras la válvula', P: 211.7, T: -29.20, h: 260.016, s: 1.2564, lado: 'baja' },
  ],
};

/** Balance de energía y COP (sección 5 del informe). */
export const BALANCE_RF01 = {
  // q_e = h1 - h4 ; w = h2 - h1 ; COP = q_e / w. Los tres son del informe.
  q_evaporador: { valor: 93.809,  unidad: 'kJ/kg', origen: 'calculado', fuente: 'sección 5, de la tabla 5.2' },
  w_compresion: { valor: 45.950,  unidad: 'kJ/kg', origen: 'calculado', fuente: 'sección 5, de la tabla 5.2' },
  q_condensador:{ valor: 139.76,  unidad: 'kJ/kg', origen: 'calculado', fuente: 'sección 5' },
  COP:          { valor: 2.04,    unidad: '—',     origen: 'calculado', fuente: 'sección 5' },
  COP_carnot:   { valor: 3.38,    unidad: '—',     origen: 'calculado', fuente: 'sección 5' },
  rel_presiones:{ valor: 9.29,    unidad: '—',     origen: 'calculado', fuente: 'sección 5' },
};

/** Los cuatro componentes del ciclo, con lo que de ellos dice el informe. */
export const COMPONENTES_RF01 = [
  { id: 'compresor',   nombre: 'Compresor',
    detalle: 'Dentro de la condensadora RF-01, Heatcraft MOH019L63CF',
    origen: 'placa', fuente: 'tabla 3.1', deP: 1, aP: 2 },
  { id: 'condensador', nombre: 'Condensador',
    detalle: 'Enfriado por aire, en la azotea',
    origen: 'placa', fuente: 'tabla 3.1', deP: 2, aP: 3 },
  { id: 'valvula',     nombre: 'Válvula de expansión',
    detalle: 'Elemento de expansión del evaporador EV-02',
    origen: 'estimado', fuente: 'sección 5, supuestos del ciclo', deP: 3, aP: 4 },
  { id: 'evaporador',  nombre: 'Evaporador EV-02',
    detalle: 'En la cámara de congelados; placa cubierta de escarcha, no legible',
    origen: 'declarado', fuente: 'tabla 3.1', deP: 4, aP: 1 },
];

/** Supuestos del ciclo (tabla 5.1), para la ficha de la escena 1. */
export const SUPUESTOS_RF01 = [
  { que: 'Aire exterior de diseño', valor: '33,9 °C', origen: 'calculado',
    fuente: 'tabla 5.1, de 93 °F de literatura' },
  { que: 'Rango de la condensadora', valor: '−40 a 0 °F', origen: 'placa',
    fuente: 'tabla 3.1' },
  { que: 'Temperatura de rocío en el evaporador', valor: '−20 °F', origen: 'estimado',
    fuente: 'tabla 5.1' },
  { que: 'Condensación', valor: '110 °F', origen: 'estimado', fuente: 'tabla 5.1' },
  { que: 'Sobrecalentamiento en succión', valor: '8 °F (4,4 K)', origen: 'estimado',
    fuente: 'tabla 5.1' },
  { que: 'Subenfriamiento del líquido', valor: '3 K', origen: 'estimado',
    fuente: 'tabla 5.1' },
  { que: 'Consigna real de la cámara', valor: null, origen: 'nd',
    fuente: 'tabla 5.1: «consigna real no disponible»' },
];

/** Propiedades: de dónde salen las entalpías. */
export const METODO_RF01 = {
  herramienta: 'CoolProp 8.0.0, ecuación de Lemmon (2003), referencia IIR',
  origen: 'calculado', fuente: 'sección 5',
  nota: 'Cada presión se fija con la temperatura de rocío. El subenfriamiento se ' +
        'resta de la temperatura de burbuja a la presión alta.',
};
