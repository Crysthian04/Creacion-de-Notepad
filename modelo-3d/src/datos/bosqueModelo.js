// C9 · A: el bosque del modelo y el paisaje que lo rodea. Aquí van TODAS las
// medidas; las escenas las leen y no escriben coordenadas a mano.
//
// QUÉ ES DATO Y QUÉ ES DIBUJO
//   dato (Calculado · motor FDD)  cuántos árboles hay (los del modelo), cuántos
//         nodos tiene cada uno (la altura del abeto) y qué vota cada uno en la
//         lectura a la vista (el color). Se LEEN del motor FDD 1.0.1 y de su
//         `FDD_DATOS.modelo.arboles`; no se modifican.
//   dibujo (Ilustrativo)  dónde va cada abeto, la especie, la nieve, el cielo,
//         las montañas y la hora del día. No miden nada.

/**
 * La escala del dibujo de la escena 4. La enfriadora NO está a escala del
 * edificio (0,195 u/m); para hablar de metros detrás de la máquina se toma
 * como referencia su bastidor: 8 unidades de ancho para un banco de unos 4 m.
 */
export const ESCALA_BANCO = 2.0;          // unidades por metro, en la escena 4

export const BOSQUE_MODELO = {
  origen: 'calculado',
  fuente: 'motor FDD 1.0.1 · FDD_DATOS.modelo.arboles',
  /** Semilla fija del reparto de Poisson: el bosque es siempre el mismo. */
  semilla: 9173,
  /** El claro: de unos 3 m a unos 25 m detrás del bastidor, y 24 m de ancho. */
  desdeM: 3,
  hastaM: 25,
  anchoM: 24,
  /** Distancia mínima entre dos abetos (disco de Poisson). */
  separacionM: 1.5,
  /**
   * ALTURA PROPORCIONAL AL NÚMERO DE NODOS: altura = nodos × este factor.
   * 713 nodos → 2,57 m; 1 259 nodos → 4,53 m (en el dibujo, × 2 u/m).
   */
  metrosPorNodo: 0.0036,
  /** La copa: tres conos, cada uno más estrecho y más alto que el anterior. */
  copa: {
    tronco: 0.16,        // fracción de la altura que es tronco a la vista
    radio: 0.30,         // radio del piso de abajo, en fracción de la altura
    pisos: [             // [base, alto, radio], en fracción de la altura
      [0.12, 0.44, 1.00],
      [0.38, 0.38, 0.76],
      [0.62, 0.38, 0.50],
    ],
    nieve: 0.34,         // la punta de cada piso que lleva nieve
  },
  /**
   * Margen alrededor del edificio, en metros del banco: ahí no hay ni abetos
   * ni nieve. El edificio va a otra escala (0,195 u/m) y no se toca.
   */
  margenEdificioM: 1.25,
};

/**
 * El paisaje boreal (ilustrativo). Distancias en metros detrás del bastidor;
 * alturas en metros. Lo dibuja `paisaje.js`.
 */
export const PAISAJE = {
  origen: 'ilustrativo',
  // C10 · C6: la segunda línea del rótulo fijo de la escena 4.
  texto: 'Paisaje ilustrativo · aire simulado a 30 °C',
  /** La nieve del suelo empieza en el borde del bosque, no en la máquina. */
  nieveDesdeM: 2.4,
  nieveHastaM: 100,
  nieveAnchoM: 140,
  /** Tres planos de montañas, de cerca a lejos (si no cabe, se quita el último). */
  montanas: [
    { distM: 55, altoM: 9,  picos: 9,  tono: 0.55 },
    { distM: 70, altoM: 15, picos: 7,  tono: 0.72 },
    { distM: 85, altoM: 22, picos: 5,  tono: 0.86 },
  ],
  montanasAnchoM: 220,
  /** Nevada suave, solo sobre el bosque. */
  copos: { n: 900, altoM: 7, velocidadMs: 0.55 },
  /** El sol bajo de invierno y la luna, al fondo. */
  // C10 · C5: un sol bajo de invierno que se vea, a la izquierda de la máquina.
  astro: { distM: 90, altoM: 16, ladoM: -8, tamM: 7 },
  /** La aurora: una banda en el cielo del fondo, solo de noche. */
  aurora: { distM: 92, desdeM: 6, hastaM: 28, anchoM: 150 },
};
