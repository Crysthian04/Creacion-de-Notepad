// El guion: escenas y pasos. Cada paso lleva su cámara, su título y sus frases.
// Un control de diapositivas debe bastar: → avanza, ← retrocede, 1-5 salta.
//
// Las frases son CORTAS y como máximo 4 por paso: el panel derecho mide el 28 %
// del ancho y el texto va a 36 px en la referencia de 1920, para que en la
// captura a 1280 x 720 mida 24 px.

import { CICLO_RF01, BALANCE_RF01, COMPONENTES_RF01, SUPUESTOS_RF01, METODO_RF01,
         FDD_CIFRAS, AVISO_ENFRIADORA, num, numMil } from './cifras.js';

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


/**
 * Los pasos de la escena 4. Cada caso se cuenta en cuatro tiempos:
 *   1. la falla     el componente afectado cambia a la vista. El público sabe
 *                   qué falla es; el modelo todavía no ha leído nada.
 *   2. lectura 1    los residuos fuera de banda y los votos de los árboles.
 *                   NUNCA se presenta como diagnóstico: es una sola lectura.
 *   3. persistencia tres lecturas (N alterna a cinco). Solo si coinciden se
 *                   emite la orden.
 *   4. veredicto    si se emitió y coincide, ✓; si no, se iluminan el real y
 *                   el señalado.
 * El caso de carga 0,30 tiene un solo paso, porque no hay nada que leer: el
 * motor se niega antes.
 */
function pasosFDD() {
  const c = k => FDD_CIFRAS[k];
  const dec = (k, n = 4) => num(c(k).valor, n);
  const P = [];
  const mete = (caso, fase, titulo, frases, extra = {}) =>
    P.push({ caso, fase, titulo, frases, camara: extra.camara || 'fdd_general', ...extra });

  // --- Q · sano ------------------------------------------------------------
  mete('sano_nominal', 'falla', 'La máquina está sana',
    ['Punto nominal: 30 °C de aire y 70 % de carga.',
     'No hay ninguna avería. El modelo no lo sabe: solo verá residuos.',
     'Los residuos de una máquina sana son ruido puro.'],
    { camara: 'fdd_general' });
  mete('sano_nominal', 'lectura', 'Una lectura, y una avería que no existe',
    ['Cuatro residuos se salen de su banda solo por el ruido.',
     'El bosque los lee como una firma de avería.',
     'Esto es una lectura, no un diagnóstico.'],
    { camara: 'fdd_general' });
  mete('sano_nominal', 'persistencia', '{N} lecturas no se ponen de acuerdo',
    ['Se repite la lectura en el mismo punto: solo cambia el ruido.',
     'Las lecturas discrepan, así que no se emite diagnóstico.',
     `En el informe, exigir tres lecturas baja la falsa alarma de ${dec('falsa_alarma_1', 2)} a ${dec('falsa_alarma_3', 2)}.`,
     'Esa cifra es de la variante con pesos por clase (tabla I.4).'],
    { camara: 'fdd_general', N: true });
  mete('sano_nominal', 'veredicto', 'Callar es la respuesta correcta',
    ['No se emitió ninguna orden de trabajo.',
     'Una sola lectura habría mandado a alguien a la azotea sin motivo.',
     'Para esto existe la persistencia.'],
    { camara: 'fdd_general' });

  // --- W · condensador sucio ----------------------------------------------
  mete('condensador_sucio_claro', 'falla', 'Condensador sucio',
    ['El serpentín está sucio y los ventiladores mueven menos aire.',
     'Severidad moderada: el defecto está desarrollado.',
     'El modelo sigue sin saberlo.'],
    { camara: 'fdd_condensador', marca: ['condensador'] });
  mete('condensador_sucio_claro', 'lectura', 'La primera lectura',
    ['Los residuos del lado de alta se mueven a la vez.',
     'Los votos se concentran en una sola clase.',
     'Aun así, una lectura no basta.'],
    { camara: 'fdd_condensador' });
  mete('condensador_sucio_claro', 'persistencia', 'Las {N} coinciden',
    ['{N} lecturas del mismo punto, con ruido distinto.',
     'Las {N} dicen lo mismo, así que se emite la orden.'],
    { camara: 'fdd_condensador', N: true });
  mete('condensador_sucio_claro', 'veredicto', 'Acertó',
    ['La clase emitida es la que falla de verdad.',
     'Se ilumina el condensador: ahí hay que ir.',
     `En la prueba balanceada el bosque da ${dec('f1_balanceada')} de F1 macro.`],
    { camara: 'fdd_condensador', marca: ['condensador'] });

  // --- E · incipiente ------------------------------------------------------
  mete('incipiente_con_ruido', 'falla', 'El mismo defecto, recién empezado',
    ['Mismo condensador sucio, severidad 0,15.',
     'La señal existe, pero es del tamaño del ruido.',
     'Este es el límite del método.'],
    { camara: 'fdd_condensador', marca: ['condensador'] });
  mete('incipiente_con_ruido', 'lectura', 'El modelo dice que está sana',
    ['De los tres residuos que se salen, solo la relación de presiones es de la firma del condensador.',
     'Los otros dos son del lado del evaporador.',
     'El bosque vota «sano»: el defecto no se detecta.',
     'R muestra la misma lectura sin ruido de instrumento.'],
    { camara: 'fdd_condensador', ruidoAlterna: true,
      // Lo que se dice cuando R está activa. Si el panel no cambiara con la
      // tecla, diría lo contrario de lo que se ve.
      frasesSinRuido: [
        'Los mismos residuos, sin el ruido del instrumento.',
        'Ahora sí se salen los del lado de alta, que son los del condensador.',
        'El bosque vota «condensador sucio»: sin ruido, el defecto se detecta.',
        'Lo que falla no es el modelo: es la relación señal-ruido.',
      ],
      tituloSinRuido: 'Sin ruido, el modelo sí lo detecta' });
  mete('incipiente_con_ruido', 'persistencia', 'Ni repitiendo',
    ['Las lecturas discrepan entre «sano» y «condensador sucio».',
     'No se emite diagnóstico: el defecto pasa inadvertido.'],
    { camara: 'fdd_condensador', N: true });
  mete('incipiente_con_ruido', 'veredicto', 'Lo que cuesta el ruido',
    [`En la malla, con ruido se acierta ${dec('malla_con_ruido')} y sin ruido ${dec('malla_limpia')}.`,
     `A severidad baja, la detección es ${dec('deteccion_incip', 3)} y el diagnóstico ${dec('diagnostico_incip', 3)}.`,
     'El método ve las averías desarrolladas, no las que nacen.'],
    { camara: 'fdd_general' });

  // --- T · fuera del dominio ----------------------------------------------
  mete('fuera_de_dominio', 'rechazo', 'Carga 0,30: no diagnostica',
    ['El clasificador nunca vio cargas por debajo de 0,40.',
     'Un bosque aleatorio no sabe que está fuera: igual devuelve una clase.',
     'El motor lo bloquea antes de clasificar.',
     'Preferimos un hueco a una respuesta inventada.'],
    { camara: 'fdd_general', gris: true });

  // --- Y · reserva ---------------------------------------------------------
  mete('persistencia_discrepante', 'lectura', 'Lecturas que discrepan',
    ['Mismo punto, seis realizaciones de ruido distintas.',
     'La primera lectura señala una clase equivocada.'],
    { camara: 'fdd_general', reserva: true });
  mete('persistencia_discrepante', 'persistencia', 'Por eso no se emite',
    ['Con {N} lecturas no hay acuerdo; con el otro valor de N, tampoco.',
     'El sistema calla en vez de mandar a nadie a desmontar nada.'],
    { camara: 'fdd_general', reserva: true, N: true });

  return P;
}

export const ESCENAS = [
  {
    n: 1,
    titulo: 'El ciclo de compresión de vapor',
    duracion: '1:30',
    luz: 'dia',
    // `usaPlano` decide si la franja dice «Disposición provisional». Solo las
    // escenas que DIBUJAN el local lo necesitan: la 1 es un esquema del ciclo y
    // la 4 es otra máquina, así que allí el aviso sobraba y confundía.
    usaPlano: false,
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
        protege: ['compresor'],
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
        // Se está hablando del compresor: los rótulos no pueden taparlo.
        protege: ['compresor'],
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
        protege: ['condensador'],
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
        protege: ['valvula'],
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
          'Es la referencia para juzgar una lectura: antes no existía (tabla 5.4).',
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
    n: 2, usaPlano: true, titulo: 'El sistema del KFC', duracion: '2:00', luz: 'dia',
    pendiente: 'Llega en la compuerta C3, con el plano provisional.',
    pasos: [],
  },
  {
    n: 3, usaPlano: true, titulo: 'Antes y después', duracion: '2:30', luz: 'noche',
    pendiente: 'Llega en la compuerta C3.',
    pasos: [],
  },
  {
    n: 4, usaPlano: false, titulo: 'FDD en vivo', duracion: '3:30', luz: 'dia',
    // OTRA MÁQUINA. El rótulo fijo lo dice en cada paso, sin excepción.
    rotuloFijo: { texto: AVISO_ENFRIADORA, origen: 'simulado' },
    pasos: pasosFDD(),
  },
  {
    n: 5, usaPlano: false, titulo: 'Cierre', duracion: '0:30', luz: 'dia',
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
  // La enfriadora de la escena 4 mide 6,8 de ancho por 5,4 de alto, y además
  // la vista es MÁS ESTRECHA que en las otras escenas (774 x 960 en el diseño,
  // porque las tarjetas del FDD ocupan la derecha). Con 42° de campo vertical
  // y esa relación, hacen falta unas 13 unidades de distancia para que quepa.
  // La máquina va de x -3,6 a 3,2: su centro está en -0,2, no en 0. Mirar al
  // origen dejaba el compresor fuera por la izquierda.
  fdd_general:     { pos: [0.6, 0.6, 14.2], mira: [-0.2, -0.20, 0] },
  fdd_condensador: { pos: [0.4, 1.5, 13.6], mira: [-0.2, 0.40, 0] },
  fdd_evaporador:  { pos: [0.4, -0.4, 13.6], mira: [-0.2, -1.00, 0] },
  fdd_compresor:   { pos: [-0.8, 0.6, 13.4], mira: [-1.5, 0.05, 0] },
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
