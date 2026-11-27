// El guion: escenas y pasos. Cada paso lleva su cámara, su título y sus frases.
// Un control de diapositivas debe bastar: → avanza, ← retrocede, 1-5 salta.
//
// Las frases son CORTAS y como máximo 4 por paso: el panel derecho mide el 28 %
// del ancho y el texto va a 36 px en la referencia de 1920, para que en la
// captura a 1280 x 720 mida 24 px.

import { CICLO_RF01, BALANCE_RF01, COMPONENTES_RF01, SUPUESTOS_RF01, METODO_RF01,
         num, numMil } from './cifras.js';

const P = CICLO_RF01.puntos;

/** Rótulo de un punto del ciclo, con su sello de origen. */
function rotuloPunto(i) {
  const p = P[i];
  return {
    id: `p${p.n}`,
    titulo: `Punto ${p.n}`,
    // Sin "abs." en el rótulo: que las presiones son absolutas lo dice el
    // rótulo fijo de la escena, y repetirlo partía la cifra en dos líneas.
    lineas: [
      `${numMil(p.P, 1)} kPa`,
      `${num(p.T, 2)} °C`,
      `${numMil(p.h, 3)} kJ/kg`,
    ],
    origen: CICLO_RF01.origen,
    fuente: CICLO_RF01.fuente,
    lado: p.lado,
  };
}

export const ESCENAS = [
  {
    n: 1,
    titulo: 'El ciclo de compresión de vapor',
    duracion: '1:30',
    luz: 'dia',
    rotuloFijo: {
      texto: `${CICLO_RF01.titulo} · presiones absolutas (calculado, ${CICLO_RF01.fuente})`,
      origen: 'calculado',
    },
    pasos: [
      {
        titulo: 'Cuatro componentes, un circuito cerrado',
        frases: [
          'El refrigerante recorre siempre el mismo lazo: compresor, condensador, válvula de expansión y evaporador.',
          'En rojo, el lado de alta presión. En azul, el de baja.',
          'La válvula y el compresor son las dos fronteras entre los dos lados.',
        ],
        camara: 'general',
        muestra: { componentes: true, flujo: true, puntos: [] },
        sellos: ['placa', 'estimado', 'declarado'],
        notas: COMPONENTES_RF01.map(c => `${c.nombre}: ${c.detalle}`),
      },
      {
        titulo: 'Punto 1 · succión',
        frases: [
          'Vapor que sale del evaporador y entra al compresor.',
          'Es el punto de presión más baja del circuito.',
          'Las propiedades salen de CoolProp, fijando la presión con la temperatura de rocío.',
        ],
        camara: 'compresor',
        muestra: { componentes: true, flujo: true, puntos: [0] },
        sellos: ['calculado'],
        rotulos: [rotuloPunto(0)],
      },
      {
        titulo: 'Punto 2 · descarga',
        frases: [
          'El compresor sube la presión de 211,7 a 1 965,8 kPa: una relación de 9,29.',
          'La temperatura sube a 56,73 °C.',
          'Se modela compresión isoentrópica: s₂ = s₁.',
        ],
        camara: 'compresor',
        muestra: { componentes: true, flujo: true, puntos: [0, 1] },
        sellos: ['calculado'],
        rotulos: [rotuloPunto(0), rotuloPunto(1)],
      },
      {
        titulo: 'Punto 3 · líquido',
        frases: [
          'El condensador de la azotea entrega el calor al aire exterior.',
          'El refrigerante sale líquido y subenfriado, a 40,02 °C.',
          'El condensador rechaza 139,76 kJ/kg.',
        ],
        camara: 'condensador',
        muestra: { componentes: true, flujo: true, puntos: [0, 1, 2] },
        sellos: ['calculado'],
        rotulos: [rotuloPunto(1), rotuloPunto(2)],
      },
      {
        titulo: 'Punto 4 · tras la válvula',
        frases: [
          'La válvula estrangula el líquido hasta la presión baja.',
          'La entalpía no cambia: h₄ = h₃. La temperatura cae a −29,20 °C.',
          'Parte del líquido se evapora en el propio estrangulamiento.',
        ],
        camara: 'valvula',
        muestra: { componentes: true, flujo: true, puntos: [0, 1, 2, 3] },
        sellos: ['calculado'],
        rotulos: [rotuloPunto(2), rotuloPunto(3)],
      },
      {
        titulo: 'El balance y el COP',
        frases: [
          'El evaporador absorbe 93,809 kJ/kg; el compresor gasta 45,950 kJ/kg.',
          'Por cada kJ de trabajo se extraen 2,04 kJ de calor de la cámara.',
          'El COP de Carnot sería 3,38.',
          'Es la referencia para juzgar una lectura: antes no existía.',
        ],
        camara: 'general',
        muestra: { componentes: true, flujo: true, puntos: [0, 1, 2, 3] },
        // Sin cajas sobre el 3D: las tres cifras del balance ya están en las
        // frases del panel, y repetirlas encima del dibujo tapaba el circuito
        // sin añadir nada. Sobre el 3D solo va lo que señala un SITIO.
        rotulos: [],
        sellos: ['calculado'],
        supuestos: SUPUESTOS_RF01,
        metodo: METODO_RF01,
      },
    ],
  },

  // Las escenas 2 a 5 llegan en C3, C2 y C4. Las teclas 1-5 ya funcionan y cada
  // una dice en qué compuerta llega, para que nadie se quede mirando una pantalla
  // en blanco durante un ensayo.
  {
    n: 2, titulo: 'El sistema del KFC', duracion: '2:00', luz: 'dia',
    pendiente: 'Llega en la compuerta C3, con el plano provisional.',
    pasos: [],
  },
  {
    n: 3, titulo: 'Antes y después', duracion: '2:30', luz: 'noche',
    pendiente: 'Llega en la compuerta C3.',
    pasos: [],
  },
  {
    n: 4, titulo: 'FDD en vivo', duracion: '3:30', luz: 'dia',
    pendiente: 'Llega en la compuerta C2, con el motor FDD 1.0.1 ya aprobado.',
    pasos: [],
  },
  {
    n: 5, titulo: 'Cierre', duracion: '0:30', luz: 'dia',
    pendiente: 'Llega en la compuerta C4.',
    pasos: [],
  },
];

/** Posiciones de cámara por nombre: [posición, objetivo] en unidades del modelo. */
// El lazo ocupa x de -3,2 a 3,2 y de -2,0 a 2,15. Con 42 grados de campo
// vertical y el lienzo a 1274 x 960, hace falta alrededor de 6,3 unidades de
// distancia para que quepa entero; se usan 7 a 9 para dejar aire. Cada paso se
// acerca a su componente SIN perder el resto del circuito de vista: si se pierde
// el lazo, se pierde el argumento.
export const CAMARAS = {
  general:     { pos: [3.4, 2.0, 9.6],  mira: [0.0,  0.05, 0] },
  compresor:   { pos: [1.0, 1.2, 9.0],  mira: [-1.5, 0.00, 0] },
  condensador: { pos: [2.0, 2.4, 9.0],  mira: [0.0,  0.95, 0] },
  valvula:     { pos: [4.4, 1.0, 8.6],  mira: [1.6,  0.00, 0] },
  evaporador:  { pos: [1.8, 0.2, 9.2],  mira: [0.0, -1.00, 0] },
};

/** Lista plana de pasos: [{escena, paso, iEscena, iPaso}] para → y ←. */
export function pasosPlanos(escenas = ESCENAS) {
  const lista = [];
  escenas.forEach((e, ie) => {
    if (e.pasos.length === 0) {
      lista.push({ escena: e, paso: null, iEscena: ie, iPaso: 0, pendiente: true });
    } else {
      e.pasos.forEach((p, ip) => lista.push({ escena: e, paso: p, iEscena: ie, iPaso: ip }));
    }
  });
  return lista;
}
