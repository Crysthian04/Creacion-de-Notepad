// El guion: escenas y pasos. Cada paso lleva su cámara, su título y sus frases.
// Un control de diapositivas debe bastar: → avanza, ← retrocede, 1-5 salta.
//
// Las frases son CORTAS y como máximo 4 por paso: el panel derecho mide el 28 %
// del ancho y el texto va a 36 px en la referencia de 1920, para que en la
// captura a 1280 x 720 mida 24 px.

import { EQUIPOS, CRITICIDAD, MODOS_F1 } from './equipos.js';
import { ANTES, DESPUES, TRAZABILIDAD } from './respuesta.js';
import { CICLO_RF01, BALANCE_RF01, COMPONENTES_RF01, SUPUESTOS_RF01, METODO_RF01,
         FDD_CIFRAS, AVISO_ENFRIADORA, num, numMil } from './cifras.js';
import { PAISAJE } from './bosqueModelo.js';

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
/**
 * El paso que ata la escena 4 con el sitio: qué propone medir el plan EN EL
 * KFC, antes de enseñar la máquina simulada. La señal es la de la tabla 12.5
 * (modo M16): corriente cero en los ventiladores de EV-02 con el compresor en
 * marcha y fuera de deshielo. El rótulo fijo de la enfriadora NO va en este
 * paso: aquí no se está enseñando la enfriadora, sino el local.
 */
/**
 * C10 · A: el rótulo de las líneas de RF-02 y RF-03, en los pasos donde se
 * ven las tres condensadoras. Su pareja con la cámara no está confirmada.
 */
const ROTULO_MEDIA_TEMPERATURA = {
  id: 'mediaTemperatura', titulo: 'RF-02 y RF-03 → cámaras de media temperatura',
  lineas: ['qué condensadora va con qué cámara no está confirmado (tabla 7.3)'],
  origen: 'ilustrativo', lado: 'izq',
};

function pasoQueMedirAqui() {
  return {
    titulo: 'Lo que el plan propone medir aquí',
    ...DENTRO_DEL_LOCAL,
    frases: [
      'Entre las señales que propone el plan (tabla 12.5), la corriente de los ventiladores de EV-02 detecta el modo M16.',
      'M16 es corriente cero con el compresor en marcha y fuera de deshielo.',
      'La máquina de los pasos siguientes NO es esta: es una enfriadora simulada.',
    ],
    dice: ['El aviso sale 30 minutos después, para no dispararse con cada apertura de puerta.'],
    camara: 'local_lineas', sellos: ['propuesta'],
    muestra: { edificio: true,
               local: { explosion: 1, lineas: true, destacar: ['EV-02', 'RF-01'] } },
    protege: ['EV-02', 'RF-01'],
    rotulos: [
      { id: 'EV-02', titulo: 'EV-02', lineas: ['Corriente de los ventiladores'],
        origen: 'propuesta', fuente: 'tabla 12.5, modo M16', lado: 'der' },
      ROTULO_MEDIA_TEMPERATURA,
    ],
  };
}

function pasosFDD() {
  const c = k => FDD_CIFRAS[k];
  const dec = (k, n = 4) => num(c(k).valor, n);
  const P = [];
  const mete = (caso, fase, titulo, frases, extra = {}) =>
    // C7 · E: el compresor se protege en todos los pasos: la leyenda del
    // bosque es grande y la medición comprueba que no se le ponga encima.
    P.push({ caso, fase, titulo, frases, camara: extra.camara || 'fdd_general',
             protege: ['compresor'], ...extra });

  // --- Q · sano ------------------------------------------------------------
  // En la escena 4 el panel lleva ADEMÁS las dos tarjetas del FDD, así que en
  // pantalla caben dos frases por paso a 36 px. Lo que no cabe no se encoge: va
  // a `notas`, que es lo que se dice de viva voz y lo que recoge
  // GUION_OPERACION.md.
  mete('sano_nominal', 'falla', 'La máquina está sana',
    ['Punto nominal: 30 °C de aire y 70 % de carga.',
     'No hay ninguna avería. El modelo no lo sabe: solo verá residuos.',
     // C7 · E: las barras sobre la máquina, explicadas antes de la primera
     // lectura (aquí el panel tiene sitio: todavía no hay tarjetas llenas).
     'Al leer, cada barra será un residuo entre su banda p95: ámbar si se sale.'],
    { camara: 'fdd_general',
      dice: ['Está en un banco de pruebas simulado, no en el local: el rótulo lo dice.',
             'Los residuos de una máquina sana son ruido puro.'] });
  // C9 · A7: el bosque del modelo, antes de la primera lectura. La cámara se
  // aleja y sube hasta que se ve entero detrás de la máquina. Todavía no hay
  // lectura: los abetos están en gris verdoso. El cielo sigue el reloj global
  // de día y noche (C10 · C), como todos los pasos con el paisaje; no tiene
  // nada que ver con la máquina. Su tiempo sale de la escena 3.
  mete('sano_nominal', 'bosque', 'El bosque del modelo',
    ['Detrás de la máquina, 100 abetos: cada uno es un árbol de decisión del modelo.',
     'Su altura es su número de nodos; en cada lectura, cada árbol vota una avería y se pinta de ese color.'],
    { camara: hacia('bosqueVista', [0.0, 0.3, 1], 52), segundos: 15,
      sellos: ['calculadoMotor'], protege: [],
      dice: ['El paisaje es ilustrativo: el bosque representa el modelo, no un lugar.'] });
  mete('sano_nominal', 'lectura', 'Una lectura, y una avería que no existe',
    // C9 · A9: en esta lectura los votos empatan (33 y 33) y la tarjeta lleva
    // la línea del empate: la segunda frase pasa a lo que se dice de viva voz.
    ['Cuatro residuos se salen de su banda solo por el ruido.'],
    { camara: 'fdd_general',
      dice: ['El bosque los lee como una firma de avería.',
             'Esto es una lectura, no un diagnóstico: lo dice la propia tarjeta.'] });
  // En los pasos de persistencia y de veredicto la tarjeta del modelo lleva
  // además la lista de las N lecturas, que con N = 5 son cinco líneas. Ahí el
  // panel admite UNA frase; la otra se dice de viva voz.
  // C9 · A9: en las lecturas de este caso hay un empate de votos y la tarjeta
  // lleva su línea; la frase, que repite lo que dicen el título y la tarjeta
  // («Sin diagnóstico · las N lecturas discrepan»), pasa a la voz.
  mete('sano_nominal', 'persistencia', '{N} lecturas no se ponen de acuerdo',
    [],
    { camara: 'fdd_general', N: true,
      dice: ['Las {N} lecturas discrepan, así que no se emite diagnóstico.',
             'Se repite la lectura en el mismo punto: solo cambia el ruido.',`En el informe, exigir tres lecturas baja la falsa alarma de ${dec('falsa_alarma_1', 2)} a ${dec('falsa_alarma_3', 2)}.`,
              'Esa cifra es de la variante con pesos por clase (tabla I.4).'] });
  mete('sano_nominal', 'veredicto', 'Callar es la respuesta correcta',
    [],
    { camara: 'fdd_general',
      dice: ['Una sola lectura habría mandado a alguien a la azotea sin motivo.',
             'No se emitió ninguna orden de trabajo.',
              'Para esto existe la persistencia.'] });

  // --- W · condensador sucio ----------------------------------------------
  mete('condensador_sucio_claro', 'falla', 'Condensador sucio',
    ['El serpentín está sucio y los ventiladores mueven menos aire.',
     'Severidad moderada: el defecto está desarrollado.'],
    { camara: 'fdd_condensador', marca: ['condensador'], protege: ['condensador'],
      dice: ['El modelo sigue sin saberlo: todavía no ha leído nada.'] });
  mete('condensador_sucio_claro', 'lectura', 'La primera lectura',
    ['Los residuos del lado de alta se mueven a la vez.',
     'Los votos se concentran en una sola clase.'],
    { camara: 'fdd_condensador', protege: ['condensador'],
      dice: ['Aun así, una lectura no basta.'] });
  mete('condensador_sucio_claro', 'persistencia', 'Las {N} coinciden',
    ['Las {N} lecturas dicen lo mismo, así que se emite la orden.'],
    { camara: 'fdd_condensador', N: true, protege: ['condensador'],
      dice: ['{N} lecturas del mismo punto, cada una con su ruido.'] });
  mete('condensador_sucio_claro', 'veredicto', 'Acertó',
    ['El anillo verde señala el condensador: ahí hay que ir.'],
    { camara: 'fdd_condensador', marca: ['condensador'], protege: ['condensador'],
      dice: ['La clase emitida es la que falla de verdad.',`En la prueba balanceada el bosque da ${dec('f1_balanceada')} de F1 macro (tabla 12.7).`] });

  // --- E · incipiente ------------------------------------------------------
  mete('incipiente_con_ruido', 'falla', 'El mismo defecto, recién empezado',
    ['Mismo condensador sucio, severidad 0,15.',
     'La señal existe, pero es del tamaño del ruido.'],
    { camara: 'fdd_condensador', marca: ['condensador'], protege: ['condensador'],
      dice: ['Este es el límite del método.'] });
  mete('incipiente_con_ruido', 'lectura', 'El modelo dice que está sana',
    // La auditoría de C2 pidió esta distinción en pantalla, no en el guion:
    // de los tres, solo uno es de la firma del condensador.
    ['De los tres, solo la relación de presiones es de la firma del condensador.',
     'Los otros dos son del lado del evaporador.'],
    { camara: 'fdd_condensador', ruidoAlterna: true, protege: ['condensador'],
      dice: ['El bosque vota «sano»: el defecto no se detecta.',
              'La tecla R muestra la misma lectura sin ruido de instrumento.'],
      // Lo que se dice cuando R está activa. Si el panel no cambiara con la
      // tecla, diría lo contrario de lo que se ve.
      frasesSinRuido: [
        'Los mismos residuos, sin el ruido del instrumento.',
        // Sin ruido se sale UNO solo, comprobado con el motor: el split del
        // condensador, 1,0973 contra una banda de 0,8458. En plural era falso.
        'Sin ruido se sale uno solo: el split del condensador, que sí es de su firma.',
      ],
      diceSinRuido: ['El bosque vota «condensador sucio»: sin ruido, el defecto se detecta.',
                      'Lo que falla no es el modelo: es la relación señal-ruido.'],
      tituloSinRuido: 'Sin ruido, el modelo sí lo detecta' });
  mete('incipiente_con_ruido', 'persistencia', 'Ni repitiendo',
    ['Las lecturas discrepan: no se emite nada y el defecto pasa inadvertido.'],
    { camara: 'fdd_condensador', N: true, protege: ['condensador'],
      dice: ['Unas dicen «sano» y otras «condensador sucio».'] });
  mete('incipiente_con_ruido', 'veredicto', 'Lo que cuesta el ruido',
    [`En la malla, con ruido se acierta ${dec('malla_con_ruido')} y sin ruido ${dec('malla_limpia')}.`],
    // C9 · A: plano general. Sus lecturas reparten votos entre ocho clases, la
    // leyenda del bosque sale de tres filas, y con el plano del condensador
    // le tapaba un 8 % al compresor. No hay anillo que encuadrar: no se emite.
    { camara: 'fdd_general',
      dice: ['El método ve las averías desarrolladas, no las que nacen.',`A severidad baja, la detección es ${dec('deteccion_incip', 3)} y el diagnóstico ${dec('diagnostico_incip', 3)}.`] });

  // --- T · fuera del dominio ----------------------------------------------
  mete('fuera_de_dominio', 'rechazo', 'Carga 0,30: no diagnostica',
    ['El clasificador nunca vio cargas por debajo de 0,40.',
     'Un bosque aleatorio no sabe que está fuera: igual devuelve una clase.'],
    { camara: 'fdd_general', gris: true,
      dice: ['El motor lo bloquea antes de clasificar.',
              'Preferimos un hueco a una respuesta inventada.'] });

  // --- Y · reserva ---------------------------------------------------------
  mete('persistencia_discrepante', 'lectura', 'Lecturas que discrepan',
    ['Mismo punto, seis realizaciones de ruido distintas.',
     'La primera lectura señala una clase equivocada.'],
    { camara: 'fdd_general', reserva: true });
  mete('persistencia_discrepante', 'persistencia', 'Por eso no se emite',
    ['Con {N} lecturas no hay acuerdo; con el otro valor de N, tampoco.'],
    { camara: 'fdd_general', reserva: true, N: true,
      dice: ['El sistema calla en vez de mandar a nadie a desmontar nada.'] });

  return P;
}

/**
 * Escena 2: el local. Todo lo que se dibuja sale de `plano.js`, que mientras
 * sea 'provisional' es una propuesta del grupo; la franja lo dice en cada paso.
 * Los datos de los equipos salen de la tabla 3.1 y del anexo A, la criticidad
 * de la tabla 7.3 y los modos de la tabla 8.5.
 */
function pasosLocal() {
  const eq = c => EQUIPOS[c];
  /**
   * Un rótulo de equipo. El origen y la fuente salen SIEMPRE de EQUIPOS: antes
   * se escribían a mano en cada rótulo y EV-02 se quedó con «Placa» después de
   * que su origen pasara a «No disponible».
   */
  const rotuloEquipo = (cod, lineas, extra = {}) => ({
    id: cod, titulo: cod, lineas,
    origen: eq(cod).origen, fuente: eq(cod).fuente, ...extra,
  });
  // Dos líneas: el modelo de placa y el refrigerante con la serie. Los datos
  // eléctricos completos están en el anexo A; en pantalla no caben a 36 px.
  const ficha = (cod, lado) => rotuloEquipo(cod,
    [eq(cod).modelo,
     eq(cod).refrigerante + (eq(cod).serie === 'no obtenida'
       ? ' · serie no disponible' : ' · serie ' + eq(cod).serie)],
    { lado });
  // El exterior es ESTIMADO: las medidas salen de la herramienta «Medir
  // distancia» de Google Maps y la forma, de mirar imágenes satelitales y de
  // Street View (mar. 2023). Ninguna de esas medidas sale como número en
  // pantalla, y el volumen no lleva logotipo, letras de la marca ni letreros.
  const FUENTE_EXT = 'imágenes satelitales y Street View, mar. 2023';
  const rotuloExt = (id, titulo, lineas, extra = {}) => ({
    id, titulo, lineas, origen: 'estimado', fuente: FUENTE_EXT, ...extra });
  return [
    {
      titulo: 'El edificio',
      frases: [
        'El local hace esquina entre la Av. Nicanor de Obarrio y la Calle Benito Reyes Tejada.',
        'Una planta con pretil: el estacionamiento delante y el portón de servicio al otro extremo.',
        'El volumen es estimado: sirve para la proporción, no para medir.',
      ],
      camara: 'local_edificio', sellos: ['estimado'],
      // La franja no puede decir «disposición provisional» aquí: no se está
      // enseñando la distribución, sino el volumen de fuera.
      rotuloPlano: 'exterior',
      // El edificio cerrado y con su entorno: aquí SÍ van las calles y las
      // torres vecinas. `torres: true` hay que decirlo, porque lo que pinta la
      // escena 2 las apaga para los pasos de dentro.
      muestra: { cerrado: true, edificio: { corte: 0, quitar: [], torres: true } },
      protege: ['edificio'],
      rotulos: [
        rotuloExt('edificio', 'KFC San Francisco', ['Una planta, con pretil'],
                  { lado: 'arriba' }),
        // DOS rótulos y no cuatro: cada tarjeta mide tres líneas y el edificio,
        // de una sola planta, ocupa una franja estrecha de la pantalla. Con
        // cuatro, las tarjetas tapaban justo lo que señalaban. La entrada y el
        // portón se cuentan en las frases.
        rotuloExt('esquina', 'Área de juegos', ['Esquina acristalada'],
                  { lado: 'arriba', fuente: 'Street View, mar. 2023' }),
      ],
    },
    {
      titulo: 'El local',
      frases: [
        'Comedor, área de juegos, mostrador, cocina y pasillo de servicio.',
        'Las tres cámaras están en el pasillo de servicio.',
        'La disposición es provisional: el plano levantado llega después.',
      ],
      camara: 'local_general', sellos: ['declarado'],
      muestra: { explosion: 1 },
      rotulos: [
        { id: 'comedor', titulo: 'Comedor', lineas: ['AA-02'],
          origen: 'declarado', fuente: 'tabla 3.1' },
        { id: 'cocina', titulo: 'Cocina', lineas: ['AA-01 · EXT-01'],
          origen: 'declarado', fuente: 'tabla 3.1' },
        { id: 'juegos', titulo: 'Área de juegos', lineas: ['AA-03'],
          origen: 'declarado', fuente: 'tabla 3.1' },
      ],
    },
    {
      titulo: 'Las tres cámaras',
      frases: [
        'Congelados, vegetales y pollo: las tres operan las 24 horas.',
        'La de congelados es la función F1, la única con AMEF completo.',
      ],
      dice: ['Las otras dos son F2 y F3, semicríticas, con preventivo reforzado.'],
      camara: 'local_camaras', sellos: ['declarado'],
      muestra: { explosion: 1, destacar: ['EV-02'] },
      protege: ['congelados'],
      rotulos: [
        { id: 'congelados', titulo: 'Cámara de congelados', lineas: ['F1 · RF-01 + EV-02'],
          origen: 'declarado', fuente: 'tabla 3.1' },
        // La tabla 7.3 pone «RF-02 o RF-03» en las dos: el informe no dice
        // cuál cámara es F2 y cuál F3, así que aquí tampoco se reparte.
        { id: 'vegetales', titulo: 'Cámara de vegetales',
          lineas: ['Media temperatura · F2 o F3'],
          origen: 'declarado', fuente: 'tabla 7.3' },
        { id: 'pollo', titulo: 'Cámara de pollo',
          lineas: ['Media temperatura · F2 o F3'],
          origen: 'declarado', fuente: 'tabla 7.3' },
      ],
    },
    {
      titulo: 'La azotea',
      frases: [
        'Arriba están las tres condensadoras, los tres aires y el extractor.',
        'La azotea se dibuja levantada: así se ve lo que hay debajo.',
        'Un clic en cualquier equipo abre su ficha con los datos de placa.',
      ],
      camara: 'local_azotea', sellos: ['placa'],
      muestra: { explosion: 1 },
      // UNA ficha, la de RF-01, que es la de la función crítica. La de AA-01
      // mide seis líneas y, con la barra puesta, la zona libre ya no da para
      // las dos: a la derecha tapaba el punto de RF-01 y a la izquierda se
      // montaba sobre su propia tarjeta. Los datos de placa de cualquier
      // equipo siguen a un clic, que es lo que dice la frase.
      rotulos: [ficha('RF-01', 'izq')],
    },
    {
      titulo: 'Cada condensadora con su cámara',
      frases: [
        'RF-01 alimenta a EV-02, en el congelador.',
        'De EV-01 y EV-03 no se confirmó en qué cámara está cada uno.',
      ],
      dice: ['Las líneas son el recorrido, no el trazado real: eso llega con el plano levantado.'],
      camara: 'local_lineas', sellos: ['placa', 'nd'],
      muestra: { explosion: 1, lineas: true, destacar: ['RF-01', 'EV-02'] },
      // Las DOS PUNTAS de la línea tienen que verse: RF-01 arriba, en la
      // azotea levantada, y EV-02 abajo, en su cámara. Sin esto la línea roja
      // subía y se cortaba detrás de una tarjeta.
      protege: ['RF-01', 'EV-02', 'congelados'],
      // DOS rótulos, los de las dos puntas. Con los de EV-01 y EV-03 eran
      // tres tarjetas de cuatro líneas, apiladas en medio de la pantalla, y
      // tapaban justo el recorrido del que habla el paso. Lo que decían —que
      // no se confirmó en qué cámara está cada uno— lo dice la segunda frase,
      // y sus datos de placa están a un clic.
      rotulos: [
        rotuloEquipo('RF-01', ['Condensadora del congelador'], { lado: 'arriba' }),
        rotuloEquipo('EV-02', ['Cámara de congelados', 'placa no legible'],
                     { lado: 'der' }),
        ROTULO_MEDIA_TEMPERATURA,
      ],
    },
    {
      titulo: 'Criticidad por función',
      frases: [
        `F1, el congelador, da ${CRITICIDAD[0].criticidad}: crítico, y va a RCM completo.`,
        `F2 y F3 dan ${CRITICIDAD[2].criticidad}: semicríticas, preventivo reforzado.`,
      ],
      dice: [`F7, la extracción, da ${CRITICIDAD[1].criticidad} y entra por veto de seguridad.`,
             'Los tres aires acondicionados no son críticos.'],
      camara: 'local_camaras', sellos: ['calculado'],
      muestra: { explosion: 1, destacar: ['EV-02'] },
      protege: ['congelados'],
      rotulos: [
        { id: 'congelados', titulo: 'F1 · Congelador',
          lineas: [`criticidad ${CRITICIDAD[0].criticidad}`, CRITICIDAD[0].clase],
          origen: 'calculado', fuente: 'tabla 7.3' },
      ],
    },
    {
      titulo: 'Los modos que vigila el plan',
      frases: [
        `De los 35 modos del congelador, ${MODOS_F1[0].cod} y ${MODOS_F1[1].cod} son los de mayor NPR: ${MODOS_F1[0].npr}.`,
        `${MODOS_F1[2].cod}, los ventiladores de EV-02 parados, es el que la escena siguiente vigila.`,
      ],
      dice: ['Los 35 están en el anexo E; en pantalla solo caben los de arriba.'],
      camara: 'local_camaras', sellos: ['calculado'],
      muestra: { explosion: 1, destacar: ['EV-02'] },
      protege: ['congelados'],
      rotulos: [
        { id: 'EV-02', titulo: MODOS_F1[2].cod,
          lineas: [MODOS_F1[2].que, `NPR ${MODOS_F1[2].npr} · ${MODOS_F1[2].prior}`],
          origen: 'calculado', fuente: 'tabla 8.5' },
      ],
    },
  ];
}

/**
 * Escena 3: hoy y con monitoreo. Los tiempos son los del informe. El margen de
 * 4 horas es de las cámaras de MEDIA temperatura: el congelado se traslada.
 */
/** El paso que sitúa la escena 3 en el sitio: las tres cámaras del local. */
function pasoDondePasa() {
  return {
    titulo: 'Dónde pasa esto',
    ...DENTRO_DEL_LOCAL,
    frases: [
      'El protocolo es de las tres cámaras del pasillo de servicio.',
      'La de congelados es la crítica: su producto se traslada a otra sucursal.',
    ],
    dice: ['Las otras dos son las que aguantan cuatro horas con cama de hielo.'],
    camara: 'local_camaras', luz: 'noche', sellos: ['declarado'],
    muestra: { edificio: true, local: { explosion: 1, destacar: ['EV-02'], noche: true } },
    protege: ['congelados'],
    rotulos: [
      { id: 'congelados', titulo: 'Cámara de congelados', lineas: ['F1 · RF-01 + EV-02'],
        origen: 'declarado', fuente: 'tabla 3.1', lado: 'der' },
    ],
  };
}

/**
 * La escena 3 pasa EN EL EDIFICIO, DE NOCHE: el local a oscuras, EV-02 en rojo
 * con sus ventiladores parados (la falla M16) y la cámara de congelados
 * translúcida para verlo. La regla del tiempo es una banda en el
 * estacionamiento. Lo que se mueve (el aviso, los vehículos) es ilustrativo.
 */
const EN_LA_NOCHE = (extra = {}, local = {}) => ({
  sitio: true, edificio: true,
  local: { explosion: 1, sinAzotea: true, verDentro: true, alerta: ['EV-02'], parados: ['EV-02'],
           noche: true, ...local },
  ...extra,
});
/**
 * C7 · A4: de cerca, EV-02 dentro de su cámara. En el paso 2 sus ventiladores
 * giran (todavía no hay falla); en el 3 frenan, se paran y EV-02 se pone rojo.
 */
const cercaDeEV02 = () => hacia('EV-02', [-0.25, 0.45, -1], 1.15);
/**
 * El cierre: de frente, desde un poco más arriba que la fila de placas, para
 * que la fachada entera quede por encima de ellas (escena 5).
 */
// C8 · E: más baja y más cerca: el local es lo primero que se ve.
const aperturaDeFrente = () => hacia('vista', [0, Math.tan(INCLINACION_CIERRE), -1], 9.2);
/**
 * Cuánto mira hacia abajo la cámara del cierre. Las placas se inclinan hacia
 * atrás lo mismo (escena 5): quedan paralelas a la pantalla y sus letras no se
 * tuercen. Derechas, las de los lados salían en cursiva por la perspectiva.
 */
export const INCLINACION_CIERRE = Math.atan(0.52);

/** Desde el estacionamiento, de frente y un poco alto: fachada y banda. */
// Función y no constante: `hacia` se define más abajo en el módulo.
const nocheFrente = () => hacia('estacionamiento', [-0.12, 0.62, -1], 6.4);

function pasosRespuesta() {
  const h = DESPUES.hitos;
  return [
    {
      titulo: ANTES.titulo,
      frases: [
        'La temperatura solo se lee en un indicador exterior, sin registro ni alarma.',
        'Entre las 12:00 a. m. y las 8:00 a. m. no hay nadie en el local.',
      ],
      dice: ['Una falla nocturna se descubre al día siguiente.',
             'No hay ninguna curva aquí porque no existe ningún registro de temperatura.'],
      camara: cercaDeEV02(), luz: 'noche', sellos: ['declarado', 'ilustrativo'],
      ...DENTRO_DEL_LOCAL,
      // Todavía sin falla: EV-02 en su color y con los ventiladores girando.
      muestra: EN_LA_NOCHE({ modo: 'antes', foco: ['congelados'] },
                           { alerta: [], parados: [], destacar: ['EV-02'] }),
      protege: ['EV-02'],
      rotulos: [
        { id: 'servicio', titulo: 'Local cerrado', lineas: ['12:00 a. m. a 8:00 a. m.'],
          origen: 'declarado', fuente: 'sección 3', lado: 'izq' },
        { id: 'congelados', titulo: 'Sin alarma', lineas: ['modo M28: no existe'],
          origen: 'declarado', fuente: 'tabla 8.5' },
      ],
    },
    {
      titulo: 'Con monitoreo: salta el aviso',
      frases: [
        h[0].detalle,
        'El aviso sale 30 minutos después, para no dispararse con cada apertura de puerta.',
      ],
      dice: ['El retardo de 30 minutos es un valor de referencia de Danfoss, 2018.',
             'El aviso llega al supervisor de mantenimiento y al gerente de turno, también fuera de horario.'],
      camara: cercaDeEV02(), luz: 'noche', sellos: ['propuesta', 'ilustrativo'],
      ...DENTRO_DEL_LOCAL,
      // De cerca: los ventiladores de EV-02 frenan y se paran (A4), y el aviso
      // SALE del local: tres anillos que suben desde EV-02.
      muestra: EN_LA_NOCHE({ modo: 'despues', hasta: 30, foco: ['t30'], aviso: true },
                           { alerta: [], parados: [], paran: ['EV-02'] }),
      protege: ['EV-02'],
      rotulos: [
        // El instante en que empieza la desviación es ILUSTRATIVO: lo que da la
        // tabla 12.5 es el criterio de alarma (corriente cero), no la hora.
        { id: 'EV-02', titulo: 'Minuto 0', lineas: ['Ventiladores de EV-02 parados', 'corriente cero'],
          origen: 'propuesta', fuente: 'tabla 12.5 · M16', lado: 'der' },
        { id: 'aviso', titulo: 'Minuto 30', lineas: ['Sale el aviso'],
          origen: 'propuesta', fuente: 'tabla 12.5', lado: 'izq' },
      ],
    },
    {
      titulo: 'La respuesta cabe en hora y media',
      frases: [
        'Meta de respuesta: 60 minutos desde el aviso.',
        'Confirmación y contención quedan dentro de la primera hora y media.',
      ],
      dice: ['Si no se resuelve en sitio, el contratista debe llegar en un máximo de 2 horas tras el reporte.'],
      camara: nocheFrente(), luz: 'noche', sellos: ['propuesta', 'declarado', 'ilustrativo'],
      ...DENTRO_DEL_LOCAL,
      // Llega un vehículo genérico del contratista al estacionamiento.
      muestra: EN_LA_NOCHE({ modo: 'despues', hasta: 150, foco: ['t90'], llega: true }),
      protege: ['t90'],
      rotulos: [
        { id: 't90', titulo: 'Minuto 90', lineas: ['Confirmación y contención'],
          origen: 'propuesta', fuente: 'sección 12.6' },
        // `lado: 'der'` obliga a que la caja abra hacia la DERECHA de su punto:
        // si no, se iba encima del minuto 90 y la línea de tiempo dejaba de
        // leerse de izquierda a derecha.
        { id: 't150', titulo: 'Minuto 150', lado: 'der',
          lineas: ['El contratista, en sitio a más tardar',
                   '(máximo 2 h tras el reporte, anexo C)'],
          origen: 'declarado', fuente: 'anexo C' },
      ],
    },
    {
      titulo: 'El margen de cuatro horas',
      frases: [
        'Las 4 horas del protocolo con cama de hielo son de las cámaras de vegetales y pollo.',
        'El producto congelado no se queda con cama de hielo: se traslada a otra sucursal.',
      ],
      dice: ['Respondiendo en 90 minutos quedan unas 2,5 horas de ese margen.'],
      camara: nocheFrente(), luz: 'noche', sellos: ['declarado', 'ilustrativo'],
      ...DENTRO_DEL_LOCAL,
      // El producto congelado se va en otro vehículo, por el portón.
      muestra: EN_LA_NOCHE({ modo: 'despues', hasta: 150, margen: true,
                             foco: ['vegetales', 'pollo'], sale: true }),
      protege: ['margen', 'vegetales', 'pollo'],
      rotulos: [
        { id: 'margen', titulo: '4 horas', lineas: ['Cámaras de vegetales y pollo', 'protocolo con cama de hielo'],
          origen: 'declarado', fuente: 'sección 3' },
        { id: 'congelados', titulo: 'Congelados', lineas: ['se traslada a otra sucursal'],
          origen: 'declarado', fuente: 'sección 9.10' },
      ],
    },
    {
      titulo: 'Y la visita deja rastro',
      // C7 · D: dentro del local y de DÍA. Lo que dice el informe (sección 9 y
      // anexos F y H) va en el panel; las figuras, el puesto y la línea que
      // lleva la orden son ilustrativos y así se rotulan.
      frases: [
        'El contratista deja una orden de trabajo por equipo, con sus lecturas (anexo F).',
        'El supervisor de mantenimiento la archiva en la hoja de vida (anexo H) y compara cada lectura con la anterior.',
        'Sin orden completa, la visita no se recibe. Meta: 100 % (tabla 12.6).',
      ],
      dice: [TRAZABILIDAD.hoy.texto],
      // C8 · D: plano corto. La cámara empieza en el técnico, con la tableta
      // junto a EV-02, y a los 3 s viaja al puesto del supervisor siguiendo
      // la línea de la orden. Con A (en pausa) se queda en el técnico.
      camara: hacia('tecnicoCuerpo', [-0.15, 0.45, -1], 1.4), luz: 'dia',
      camaraRuta: { pausa: 3, ms: 2600, camara: hacia('pantallaCentro', [-0.3, 0.12, -1], 0.58),
        // En el puesto, otros dos rótulos (nunca más de dos a la vez).
        rotulos: [
          { id: 'pantalla', titulo: 'Puesto del supervisor de mantenimiento', lineas: [],
            origen: 'ilustrativo', fuente: 'ubicación ilustrativa', lado: 'arriba' },
        ] },
      sellos: ['propuesta', 'ilustrativo'],
      ...DENTRO_DEL_LOCAL,
      // El informe no dice dónde está la oficina: el puesto es una ubicación
      // ilustrativa, y lo dice el rótulo fijo del paso.
      rotuloFijo: { texto: 'Puesto y figuras: ubicación ilustrativa (el informe no dice dónde está la oficina)',
                    origen: 'ilustrativo' },
      muestra: { visita: true, edificio: true,
                 local: { explosion: 1, sinAzotea: true, verDentro: true, destacar: ['EV-02'] } },
      // C11 · B1: la figura del técnico también: su tarjeta va a un lado, con
      // su hilo, y no encima del cuerpo.
      protege: ['EV-02', 'figuraTecnico'],
      rotulos: [
        { id: 'tecnico', titulo: 'Técnico del contratista', lineas: ['llena la orden en la tableta'],
          origen: 'ilustrativo', fuente: 'figura y animación', lado: 'der' },
      ],
    },
  ];
}

/**
 * Escena 5: el cierre. Sin cifras nuevas: se recuerda de dónde salió cada cosa
 * y para qué sirve el modelo. La línea del uso es una PROPUESTA del grupo.
 */
/**
 * C7 · C: la APERTURA (antes, el cierre). Un solo paso, 0:30: el local en su
 * ciudad, con las cuatro placas delante, que se pueden clicar. El texto del
 * antiguo cierre pasa a la tarjeta «Preguntas» (CIERRE_EN_PREGUNTAS).
 */
function pasosApertura() {
  return [
    {
      titulo: 'El KFC de San Francisco, en tres dimensiones',
      frases: [
        'Primero, el ciclo del congelador y el local con sus equipos.',
        'Después, la respuesta a una desviación nocturna y el diagnóstico automático de una enfriadora simulada.',
      ],
      dice: ['Cada placa lleva a su escena: un clic, o las teclas 1 a 4.',
             'La ciudad es ilustrativa: volúmenes aproximados, sin nombres ni letreros.'],
      camara: aperturaDeFrente(), sellos: ['estimado', 'ilustrativo'],
      // El sello del entorno va en el rótulo fijo, con su texto entero: en la
      // franja no cabía junto a la posición, los sellos y el modo.
      usaPlano: false,
      rotuloFijo: { texto: 'Entorno ilustrativo · volúmenes aproximados (Google Maps, mar. 2023)',
                    origen: 'ilustrativo' },
      muestra: { hasta: 4, ciudad: true },
      // Los nombres de las calles van pintados en el asfalto (C8 · E).
      rotulos: [],
    },
  ];
}

/**
 * Lo que decía el cierre, ahora en «Preguntas» (C7 · C3): el recordatorio de
 * los sellos y el uso del modelo, con su sello de propuesta.
 */
export const CIERRE_EN_PREGUNTAS = {
  sellos: 'Cada cifra en pantalla llevaba su sello de origen; lo que el informe no da decía «no disponible».',
  uso: 'Uso del modelo: ver antes de intervenir, para planificar la visita del contratista y capacitar al personal nuevo.',
  usoOrigen: 'propuesta', usoFuente: 'del grupo',
};

/**
 * Un rótulo de equipo para los pasos que pasan DENTRO del local. El origen y
 * la fuente salen de EQUIPOS, como en la escena 2: ningún paso los escribe.
 */
const rotuloDeEquipo = (cod, lineas, extra = {}) => ({
  id: cod, titulo: cod, lineas,
  origen: EQUIPOS[cod].origen, fuente: EQUIPOS[cod].fuente, ...extra,
});

/**
 * Lo que comparten los pasos que sitúan una escena dentro del local: el
 * edificio cortado, la disposición provisional dicha en la franja y el
 * recordatorio de que esas medidas no son un levantamiento.
 */
const DENTRO_DEL_LOCAL = { usaPlano: true, rotuloFijo: null };

/**
 * El ciclo de la escena 1 sobre el RECORRIDO REAL: RF-01 en la azotea y EV-02
 * en la cámara de congelados, a su tamaño. `puntos` dice cuáles se marcan.
 * `puntos` también lo usa la vista 2D, que se queda con el esquema del ciclo.
 */
const enElCircuito = (puntos, destacar = ['RF-01', 'EV-02']) => ({
  puntos, edificio: true,
  local: { explosion: 1, circuito: { puntos }, destacar },
});

/** El sello del recorrido: el trazado es ilustrativo hasta que llegue el plano. */
const ROTULO_RECORRIDO = {
  id: 'recorrido', titulo: 'Recorrido de las líneas',
  lineas: ['líquido, en rojo · succión, en azul'],
  origen: 'ilustrativo', fuente: 'el trazado real llega con el plano', lado: 'izq',
};

/** Una cámara que se acerca a un punto del circuito, sin coordenadas. */
const hacia = (ancla, desde, distancia) => ({ ancla, desde, distancia });

/** El circuito entero, de RF-01 en la azotea a EV-02 en su cámara. */
const CIRCUITO_ENTERO = hacia('circuito', [0.35, 0.3, -1], 5.4);

export const ESCENAS = [
  {
    // C7 · C: la Apertura va PRIMERO y es la escena 0 («Inicio»). El edificio
    // entero, sin atenuar, en su ciudad; las cuatro placas delante.
    n: 0, usaPlano: false, titulo: 'Apertura', corto: 'Inicio', duracion: '0:30', luz: 'dia',
    pasos: pasosApertura().map(p => ({
      ...p, muestra: { ...p.muestra, edificio: { corte: 0, torres: false, calles: false } } })),
  },
  {
    n: 1,
    titulo: 'El ciclo de compresión de vapor',
    // `corto` es la palabra de la placa de la escena 5 y la del botón de la
    // barra. Se escribe UNA vez, aquí.
    corto: 'Ciclo',
    duracion: '1:25',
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
        // Antes del esquema, el sitio. El ciclo que viene es el de UNA máquina
        // concreta del local, y las dos puntas del circuito —la condensadora
        // en la azotea y su evaporador dentro de la cámara— tienen que verse
        // enteras: si una se sale del cuadro, la línea roja sube y se corta.
        titulo: 'Dónde está este ciclo',
        ...DENTRO_DEL_LOCAL,
        frases: [
          'El ciclo que viene es el de RF-01, la condensadora del congelador.',
          'RF-01 está en la azotea; su evaporador, EV-02, dentro de la cámara.',
          'Entre los dos van las líneas de refrigerante.',
        ],
        dice: ['Las líneas son el recorrido, no el trazado real.'],
        camara: 'local_lineas', sellos: ['placa', 'nd'],
        muestra: { edificio: true,
                   local: { explosion: 1, lineas: true, destacar: ['RF-01', 'EV-02'] } },
        protege: ['RF-01', 'EV-02'],
        rotulos: [
          rotuloDeEquipo('RF-01', ['Condensadora del congelador'], { lado: 'arriba' }),
          rotuloDeEquipo('EV-02', ['Evaporador, en la cámara'], { lado: 'der' }),
          ROTULO_MEDIA_TEMPERATURA,
        ],
      },
      {
        titulo: 'Cuatro componentes, un circuito cerrado',
        frases: [
          'El refrigerante recorre siempre el mismo lazo: compresor, condensador, válvula de expansión y evaporador.',
          'En rojo, el lado de alta presión. En azul, el de baja.',
          'La válvula y el compresor son las dos fronteras entre los dos lados.',
        ],
        // Sobre el recorrido real: la condensadora en la azotea y su
        // evaporador en la cámara, con el refrigerante fluyendo.
        usaPlano: true,
        camara: CIRCUITO_ENTERO,
        muestra: enElCircuito([]),
        protege: ['RF-01', 'EV-02', 'circuito'],
        rotulos: [ROTULO_RECORRIDO],
        sellos: ['placa', 'estimado', 'declarado', 'ilustrativo'],
        notas: COMPONENTES_RF01.map(c => `${c.nombre}: ${c.detalle}`),
      },
      {
        titulo: 'Punto 1 · succión',
        frases: [
          'Vapor que sale del evaporador y entra al compresor.',
          'Es el punto de presión más baja del circuito.',
          'Las propiedades salen de CoolProp, fijando la presión con la temperatura de rocío.',
        ],
        usaPlano: true,
        camara: hacia('p1', [0.35, 0.5, -1], 3.0),
        protege: ['RF-01'],
        muestra: enElCircuito([0]),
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
        usaPlano: true,
        // El compresor está DENTRO de RF-01: los rótulos no pueden taparla.
        camara: hacia('p2', [0.25, 0.7, -1], 3.0),
        protege: ['RF-01'],
        muestra: enElCircuito([0, 1]),
        sellos: ['calculado'],
        rotulos: [rotuloPunto(0), rotuloPunto(1)],
      },
      {
        titulo: 'Punto 3 · líquido',
        frases: [
          'El condensador de RF-01, en la azotea, entrega el calor al aire exterior.',
          'El refrigerante sale líquido y subenfriado, a 40,02 °C.',
          'El condensador rechaza 139,76 kJ/kg.',
        ],
        usaPlano: true,
        camara: hacia('p3', [0.5, 0.45, -1], 3.0),
        protege: ['RF-01'],
        muestra: enElCircuito([0, 1, 2]),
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
        usaPlano: true,
        // La válvula está a la entrada de EV-02, dentro de la cámara: la
        // cámara baja hasta allí y la caja de la cámara se vuelve translúcida.
        // Más lejos y desde el lado de la entrada de EV-02: desde cerca, las
        // bajadas de las dos líneas se ponían delante y llenaban el cuadro.
        camara: hacia('p4', [-0.6, 0.75, -1], 4.2),
        protege: ['EV-02'],
        muestra: enElCircuito([0, 1, 2, 3]),
        sellos: ['calculado'],
        rotulos: [rotuloPunto(3)],
      },
      {
        titulo: 'El balance y el COP',
        frases: [
          'El evaporador absorbe 93,809 kJ/kg; el compresor gasta 45,950 kJ/kg.',
          'Por cada kJ de trabajo se extraen 2,04 kJ de calor de la cámara.',
          'El COP de Carnot sería 3,38.',
          'Es la referencia para juzgar una lectura: antes no existía (tabla 5.4).',
        ],
        usaPlano: true,
        camara: CIRCUITO_ENTERO,
        muestra: enElCircuito([0, 1, 2, 3]),
        protege: ['RF-01', 'EV-02', 'circuito'],
        // Sin cajas de cifras sobre el 3D: las tres del balance ya están en
        // las frases del panel. Sobre el 3D solo va el sello del recorrido.
        rotulos: [ROTULO_RECORRIDO],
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
    n: 2, usaPlano: true, titulo: 'El sistema del KFC', corto: 'Local', duracion: '1:55', luz: 'dia',
    pasos: pasosLocal(),
  },
  {
    // C9 · A7: 15 s pasan a la escena 4 (el paso «El bosque del modelo").
    n: 3, usaPlano: false, titulo: 'Antes y después', corto: 'Respuesta', duracion: '2:05', luz: 'dia',
    pasos: [pasoDondePasa(), ...pasosRespuesta()],
  },
  {
    n: 4, usaPlano: false, titulo: 'FDD en vivo', corto: 'FDD', duracion: '3:35', luz: 'dia',
    // OTRA MÁQUINA. El rótulo fijo lo dice en cada paso, sin excepción.
    // C9 · A12: y, solo en 3D, que el paisaje es ilustrativo.
    rotuloFijo: { texto: AVISO_ENFRIADORA, origen: 'simulado',
                  extra3d: { texto: PAISAJE.texto, origen: 'ilustrativo' } },
    // El edificio se ve al fondo, entero y atenuado, en TODOS los pasos de la
    // enfriadora: el banco está a su lado, fuera, separado por un bordillo.
    // C9 · A: sin calles ni estacionamiento (el bosque y su nieve ocupan ese
    // sitio) y con la luz de invierno del paisaje.
    pasos: [pasoQueMedirAqui(), ...pasosFDD().map(p => ({
      ...p, luz: 'invierno',
      muestra: { ...p.muestra, edificio: { corte: 0, atenuado: true, torres: false, entorno: false } } }))],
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
  // La enfriadora de la escena 4 mide 6,8 de ancho por 5,4 de alto. Con la
  // distribución «escenario completo» ya no vive en una columna estrecha: la
  // zona libre da 1 200 x 968 del diseño, así que la cámara se acerca. Las
  // distancias de antes (13-14) la dejaban diminuta en el centro de la
  // pantalla. La máquina va de x -3,6 a 3,2: su centro está en -0,2, no en 0.
  // El banco está plantado en (6,3, 0, 8), fuera del edificio y a un costado:
  // las cuatro cámaras de la escena 4 se corren con él, y así el edificio
  // queda AL LADO, al fondo a la izquierda del encuadre, pequeño por la
  // distancia y separado por el bordillo.
  fdd_general:     { pos: [6.8, 0.5, 18.6], mira: [6.1, -0.20, 8] },
  fdd_condensador: { pos: [6.6, 1.3, 18.2], mira: [6.1, 0.40, 8] },
  fdd_evaporador:  { pos: [6.6, -0.4, 18.2], mira: [6.1, -1.00, 8] },
  fdd_compresor:   { pos: [5.6, 0.5, 18.0], mira: [4.8, 0.05, 8] },
  // Escena 2. Las tres cámaras del local caen en x 1,7 a 2,8 y z 0 a 0,95 del
  // modelo centrado. Ninguna cámara se pone en x mayor que 3,5: ahí está la
  // esquina del área de juegos y, aunque esté cortada, se mete en primer
  // plano y tapa el local.
  // El exterior. El edificio mide 35,86 x 23,89 m a 0,195 unidades por metro:
  // 6,99 x 4,66 unidades, con el pretil a 0,94 de alto. La fachada da a z
  // negativo, así que la cámara se pone del lado del estacionamiento y mira
  // hacia el fondo. La distancia no se calcula solo con el campo de visión:
  // el encuadre «escenario completo» ENSANCHA el tronco de visión un 30 % para
  // meter la escena en la zona libre, así que a 10,2 unidades el edificio
  // salía del tamaño de una ficha. A 6,8 el encuadre cubre 8,4 de ancho, que
  // es el edificio entero con aire a los lados.
  local_edificio: { pos: [5.5, 2.75, -10.8], mira: [0.0, 0.50, 0.0] },
  // Las ALTURAS de la escena 2 cambiaron de escala al meterla en el edificio:
  // antes 0,28 unidades por metro, ahora 0,195 (las del edificio medido). El
  // reparto en planta se quedó casi igual (0,285), así que de estas cámaras
  // solo se corrigió la coordenada y, multiplicada por 0,696 = 0,195 / 0,28.
  // Sin eso, local_azotea miraba a 7,7 m de altura: por encima del pretil.
  // TODAS miran desde el lado de la FACHADA (z negativo), que es el que está
  // cortado a la altura de un antepecho: desde el fondo, el muro del fondo
  // —que ahora se queda entero— tapaba el local.
  local_general:  { pos: [0.6, 3.4, -9.6], mira: [0.0, 0.50, 0.4] },
  local_camaras:  { pos: [1.2, 2.9, -7.6], mira: [2.2, 0.30, 0.60] },
  // Y más lejos: la azotea mide 6,84 de ancho y lo que de verdad se puede usar
  // es la zona libre, que son 1 200 de los 1 920 del diseño. A 6,5 de distancia
  // caben 7,2 ahí dentro y los equipos de los bordes se salían; a 8,1 caben 9.
  local_azotea:   { pos: [1.8, 3.6, -7.6], mira: [0.3, 0.95, 0.2] },
  // El objetivo sube a 0,66: así la azotea levantada baja lo justo en pantalla
  // para que la tarjeta de RF-01 quepa entre la barra y su punto. Las dos
  // puntas de la línea —RF-01 arriba, EV-02 en su cámara— entran en el cuadro.
  local_lineas:   { pos: [1.4, 3.0, -8.2], mira: [1.9, 0.66, 0.40] },
  // Escena 3. La regla mide 6,4 unidades de largo y las cámaras están detrás.
  // La regla manda: va centrada en el encuadre, con las cámaras detrás.
  resp_antes:  { pos: [0.2, 3.2, 7.0], mira: [0.2, 1.9, -0.3] },
  resp_regla:  { pos: [0.0, 2.4, 6.4], mira: [0.0, 1.5, 0.0] },
  // Este paso protege las cámaras de vegetales y de pollo, que están arriba a
  // la derecha. El objetivo se corre 0,50 a la derecha, para que no caigan bajo
  // el panel, y la cámara se aleja a 7,2 y sube el objetivo a 1,35: con 6,4 y
  // 1,2 las dos quedaban por encima de la zona libre, debajo de la barra.
  resp_margen: { pos: [0.0, 2.3, 7.2], mira: [0.50, 1.35, 0.0] },
  resp_cadena: { pos: [0.0, 2.3, 7.8], mira: [0.0, 1.4, 1.0] },
  // Escena 5. Las cuatro placas ocupan de x -2,85 a 2,85, a 1,5 de alto.
  // Las placas van 6 unidades por delante del edificio, así que las dos
  // cámaras del cierre se corren con ellas. Se mira desde el estacionamiento,
  // igual que en el primer paso de la escena 2: por detrás, el edificio es un
  // paño gris; por delante tiene banda, entrada y esquina de vidrio.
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
