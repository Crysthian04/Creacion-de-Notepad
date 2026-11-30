// El ÚNICO sitio del código con coordenadas del local. Todo en METROS.
//
// Mientras `meta.estado` sea 'provisional', la disposición es genérica
// (rectángulos) y NO se infiere de las fotografías del informe: solo sirve para
// que el 3D tenga dónde colocar los equipos. Cuando llegue el plano levantado,
// se cambia SOLO este archivo.
//
// Sistema de coordenadas: X hacia la derecha, Z hacia el fondo, Y hacia arriba.
// El origen (0,0) está en la esquina delantera izquierda del local.

export const PLANO = {
  meta: {
    estado: 'provisional',          // 'provisional' | 'real'  (el INTERIOR)
    escala: 1.0,                    // metros por unidad del plano
    // Cuánto mide un metro en el modelo 3D. Lo usan todas las escenas que
    // dibujan el local: así el edificio y lo que hay dentro van a la misma
    // escala sin que ninguna escena escriba un número.
    unidadesPorMetro: 0.195,
    origen: 'Disposición genérica propuesta por el grupo para poder montar el ' +
            'modelo. No se infiere de las fotografías ni del levantamiento.',
    // El EXTERIOR sí está medido, aunque de forma aproximada.
    exterior: 'estimado',
    fuenteExterior: 'Google Maps, herramienta «Medir distancia», 28 nov 2026',
    // Lo que la franja inferior dice en cada estado.
    rotulo: {
      provisional: 'Disposición provisional, no a escala',
      real: 'Plano del supervisor de mantenimiento (declarado), medidas aprox.',
      exterior: 'KFC San Francisco · volumen estimado',
      // C6 · D: en cada paso en que se ve el interior amueblado.
      mobiliario: 'Ilustrativo · mobiliario genérico',
      // C7 · C: la ciudad de la Apertura.
      entorno: 'Entorno ilustrativo · volúmenes aproximados (Google Maps, mar. 2023)',
    },
  },

  /**
   * El EXTERIOR del edificio. Medido con la herramienta «Medir distancia» de
   * Google Maps sobre la vista satelital inclinada, así que son medidas
   * APROXIMADAS: sirven para la proporción y el encaje, y NO se enseñan como
   * números en pantalla mientras el sello sea «estimado».
   *
   * Orientación (confirmada): el local hace esquina entre la Av. Nicanor de
   * Obarrio y la Calle Benito Reyes Tejada. La fachada (z = 0) da al
   * estacionamiento y a Obarrio; el costado derecho (x = ancho) da a la calle
   * Benito Reyes Tejada; el área de juegos ocupa esa esquina; la entrada va al
   * centro de la fachada y el portón con marquesina, en el extremo opuesto.
   */
  exterior: {
    largo:  { m: 35.86, que: 'frente del edificio, paralelo a la Av. Nicanor de Obarrio' },
    fondo:  { m: 23.89, que: 'fondo del edificio, paralelo a la Calle Benito Reyes Tejada' },
    estacionamiento: { m: 17.05, que: 'de la fachada a la acera de Obarrio' },
    retiroCalle:     { m: 8.19,  que: 'del costado del edificio a la acera de Benito Reyes Tejada' },
    // No medidas: una planta con pretil. No salen como número en pantalla.
    altura: { m: 4.2, que: 'altura hasta el pretil', medida: false },
    pretil: { m: 0.6, que: 'alto del pretil', medida: false },
    // Contexto, no medido: como mucho tres bloques detrás.
    torres: [
      { x: 6.0,  z: -14.0, ancho: 12.0, fondo: 10.0, alto: 26.0 },
      { x: 21.0, z: -17.0, ancho: 10.0, fondo: 9.0,  alto: 34.0 },
      { x: 33.0, z: -12.5, ancho: 8.0,  fondo: 8.0,  alto: 20.0 },
    ],
    origen: 'estimado',
    fuente: 'imágenes satelitales y Street View, mar. 2023',
    fuenteMedidas: 'Google Maps, 28 nov 2026',
  },

  local: { x: 0, z: 0, ancho: 24.0, fondo: 16.0, altoMuro: 3.2, altoLosa: 3.6 },

  zonas: [
    { id: 'comedor',  nombre: 'Comedor',         x: 0.0,  z: 0.0,  ancho: 13.0, fondo: 9.5 },
    { id: 'juegos',   nombre: 'Área de juegos',  x: 13.0, z: 0.0,  ancho: 11.0, fondo: 6.0 },
    { id: 'mostrador',nombre: 'Mostrador',       x: 0.0,  z: 9.5,  ancho: 13.0, fondo: 2.5 },
    { id: 'cocina',   nombre: 'Cocina',          x: 0.0,  z: 12.0, ancho: 16.0, fondo: 4.0 },
    // `corto` es para la vista 2D: el nombre entero mide más que el ancho de
    // la zona y se salía encima de las cámaras.
    { id: 'servicio', nombre: 'Pasillo de servicio', corto: 'Servicio',
      x: 16.0, z: 6.0, ancho: 8.0, fondo: 10.0 },
  ],

  // Las tres cámaras, con su puerta. `servicio` es lo que declara la tabla 3.1.
  camaras: [
    { id: 'congelados', nombre: 'Cámara de congelados', servicio: 'Congelados',
      x: 16.6, z: 6.6, ancho: 3.0, fondo: 2.8, alto: 2.6,
      puerta: { lado: 'x-', centro: 1.4, ancho: 0.9 }, confirmada: true },
    { id: 'vegetales', nombre: 'Cámara de vegetales', servicio: 'Vegetales',
      x: 16.6, z: 10.0, ancho: 3.0, fondo: 2.6, alto: 2.6,
      puerta: { lado: 'x-', centro: 1.3, ancho: 0.9 }, confirmada: true },
    { id: 'pollo', nombre: 'Cámara de pollo', servicio: 'Pollo',
      x: 20.4, z: 10.0, ancho: 3.0, fondo: 2.6, alto: 2.6,
      puerta: { lado: 'z-', centro: 1.5, ancho: 0.9 }, confirmada: true },
  ],

  azotea: { x: 0, z: 0, ancho: 24.0, fondo: 16.0, y: 3.6, peto: 0.5 },

  /**
   * C8 · A: el RECORRIDO de las líneas de RF-01 a EV-02, el único que usan
   * todas las escenas que las dibujan. ILUSTRATIVO hasta que llegue el plano.
   * Las dos líneas van JUNTAS y PARALELAS, con tramos ortogonales:
   *   1. salen de la cara de RF-01, se juntan y van por la azotea, por el
   *      costado de RF-01, hasta un mismo pase de la losa;
   *   2. bajan por el pase y corren pegadas al techo del pasillo de servicio;
   *   3. entran en la cámara de congelados por su techo y solo ahí se
   *      separan, sin cruzarse: el líquido (rojo, delgado) baja a la válvula,
   *      a la entrada de EV-02; la succión (azul, gruesa, aislada) sigue por
   *      arriba y baja al otro extremo, a la salida de EV-02.
   * Medidas en metros; las del plano (`pase.z`) son de la planta.
   */
  recorrido: {
    equipo: 'RF-01', evaporador: 'EV-02', camara: 'congelados',
    separacion: 0.20,          // entre ejes de las dos líneas
    radioLiquido: 0.05,
    radioSuccion: 0.085,       // con el aislamiento
    salida: 0.30,              // cuánto salen de la cara de RF-01 antes de juntarse
    costado: 0.35,             // del costado de RF-01 al tendido por la azotea
    pase: { z: 6.3 },          // pase de la losa, sobre el pasillo de servicio
    techo: 3.0,                // altura del tendido bajo la losa
    entrada: 0.45,             // dónde baja el líquido, antes de la entrada de EV-02
    valvula: 0.22,             // la válvula, antes de la entrada de EV-02
    origen: 'ilustrativo', fuente: 'el trazado real llega con el plano',
  },

  /**
   * C10 · A: LOS TRES RECORRIDOS, con el mismo trazador. Cada uno hereda las
   * medidas de `recorrido` (separación, radios, techo, entrada, válvula) y
   * pone lo suyo:
   *   - `confirmado`: si la pareja condensadora–cámara está confirmada. Solo
   *     RF-01 → EV-02 (congelados) lo está, y es el único con cifras (tabla
   *     5.2): se pinta en rojo y azul, con flujo. Las otras dos NO (tabla 7.3:
   *     «RF-02 o RF-03»; tabla 3.1: no se confirmó la cámara de EV-01 ni de
   *     EV-03): van en tono apagado y sin flujo. Cuando el plano confirme la
   *     pareja, basta cambiar este campo a `true`.
   *   - `corre.x`: por dónde baja y corre bajo el techo, en coordenadas de la
   *     planta (como `pase.z`). Sin él, por el costado de la condensadora
   *     (`costado`, hacia −x), como RF-01.
   * RF-02 corre entre la cámara de vegetales y la de pollo; RF-03, entre la de
   * pollo y el muro. Ninguno cruza a otro en planta (lo vigila la prueba).
   */
  recorridos: [
    { equipo: 'RF-01', evaporador: 'EV-02', camara: 'congelados', confirmado: true },
    { equipo: 'RF-02', evaporador: 'EV-01', camara: 'vegetales', confirmado: false,
      corre: { x: 20.0 } },
    { equipo: 'RF-03', evaporador: 'EV-03', camara: 'pollo', confirmado: false,
      corre: { x: 23.7 } },
  ],

  // Los diez equipos de la tabla 3.1. `zona` y `camara` son del informe
  // (declarado); las coordenadas son provisionales.
  equipos: [
    { cod: 'AA-01', nombre: 'Unidad paquete de azotea', donde: 'azotea',
      zona: 'cocina',   x: 3.0,  z: 3.0,  ancho: 2.4, fondo: 1.8, alto: 1.2 },
    { cod: 'AA-02', nombre: 'Unidad paquete de azotea', donde: 'azotea',
      zona: 'comedor',  x: 7.0,  z: 3.0,  ancho: 2.4, fondo: 1.8, alto: 1.2 },
    { cod: 'AA-03', nombre: 'Unidad inverter', donde: 'azotea',
      zona: 'juegos',   x: 11.0, z: 3.0,  ancho: 1.8, fondo: 1.0, alto: 1.0 },
    { cod: 'RF-01', nombre: 'Condensadora de baja temperatura', donde: 'azotea',
      camara: 'congelados', x: 16.0, z: 2.6, ancho: 1.6, fondo: 1.0, alto: 1.0 },
    { cod: 'RF-02', nombre: 'Condensadora de media temperatura', donde: 'azotea',
      camara: 'vegetales',  x: 18.6, z: 2.6, ancho: 1.4, fondo: 0.9, alto: 0.9 },
    { cod: 'RF-03', nombre: 'Condensadora de media temperatura', donde: 'azotea',
      camara: 'pollo',      x: 21.0, z: 2.6, ancho: 1.4, fondo: 0.9, alto: 0.9 },
    { cod: 'EXT-01', nombre: 'Extractor de la campana', donde: 'azotea',
      zona: 'cocina',   x: 1.2,  z: 13.0, ancho: 1.2, fondo: 1.2, alto: 0.8 },
    { cod: 'EV-01', nombre: 'Evaporador de cámara', donde: 'camara',
      camara: null, camaraDeclarada: 'Vegetales o pollo (no confirmado)',
      ancho: 1.6, fondo: 0.5, alto: 0.5 },
    { cod: 'EV-02', nombre: 'Evaporador del congelador', donde: 'camara',
      camara: 'congelados', ancho: 1.6, fondo: 0.5, alto: 0.5 },
    { cod: 'EV-03', nombre: 'Evaporador de cámara', donde: 'camara',
      camara: null, camaraDeclarada: 'Vegetales o pollo (no confirmado)',
      ancho: 1.6, fondo: 0.5, alto: 0.5 },
  ],
};

/** Grosor del muro del edificio, en metros. Estimado. */
export const MURO = 0.25;

/**
 * Cuánto hay que escalar la distribución interior provisional para que llene
 * el edificio medido sin salirse. Es un número ÚNICO para las dos direcciones:
 * los equipos no se deforman, solo cambian de tamaño con el conjunto.
 */
export function escalaInterior(plano = PLANO) {
  const util = {
    ancho: plano.exterior.largo.m - 2 * MURO,
    fondo: plano.exterior.fondo.m - 2 * MURO,
  };
  return Math.min(util.ancho / plano.local.ancho, util.fondo / plano.local.fondo);
}

/** ¿Se solapan dos rectángulos en planta? Tocarse por el borde no cuenta. */
function solapan(a, b) {
  return a.x < b.x + b.ancho && b.x < a.x + a.ancho &&
         a.z < b.z + b.fondo && b.z < a.z + a.fondo;
}

function dentro(hijo, padre, holgura = 0) {
  return hijo.x >= padre.x - holgura &&
         hijo.z >= padre.z - holgura &&
         hijo.x + hijo.ancho <= padre.x + padre.ancho + holgura &&
         hijo.z + hijo.fondo <= padre.z + padre.fondo + holgura;
}

/**
 * Comprueba el PLANO al cargar. Devuelve {ok, errores[], avisos[]}.
 * Si `ok` es falso, la interfaz muestra un aviso VISIBLE: un plano inconsistente
 * dibuja un local que no existe, y eso es peor que no dibujar nada.
 */
export function validarPlano(plano = PLANO) {
  const errores = [], avisos = [];
  const L = plano.local;

  if (!['provisional', 'real'].includes(plano.meta.estado)) {
    errores.push(`meta.estado debe ser 'provisional' o 'real', no '${plano.meta.estado}'`);
  }

  // 0. el interior tiene que caber dentro del edificio medido
  const E = plano.exterior;
  if (!E || !E.largo || !E.fondo) {
    errores.push('falta el bloque `exterior` con las medidas del edificio');
  } else {
    const k = escalaInterior(plano);
    const dentroDelEdificio =
      L.ancho * k <= E.largo.m - 2 * MURO + 1e-6 &&
      L.fondo * k <= E.fondo.m - 2 * MURO + 1e-6;
    if (!dentroDelEdificio) {
      errores.push(`la distribución interior no cabe en ${plano.exterior.largo.m} × ` +
                   `${plano.exterior.fondo.m} m ni escalada`);
    }
    // Si el interior se queda corto de largo, es que las proporciones no se
    // parecen: se avisa, porque el edificio quedaría medio vacío.
    const sobra = (E.largo.m - 2 * MURO) - L.ancho * k;
    if (sobra > 2.0) {
      avisos.push(`la distribución interior deja ${sobra.toFixed(1)} m libres a lo ` +
                  'largo: sus proporciones no se parecen a las del edificio');
    }
    for (const [k2, v] of Object.entries(E)) {
      if (v && typeof v === 'object' && 'm' in v && !(v.m > 0)) {
        errores.push(`exterior.${k2} tiene que ser un número de metros positivo`);
      }
    }
  }

  // 1. zonas solapadas y zonas fuera del local
  for (let i = 0; i < plano.zonas.length; i++) {
    const a = plano.zonas[i];
    if (!dentro(a, L)) errores.push(`la zona ${a.nombre} se sale del local`);
    for (let j = i + 1; j < plano.zonas.length; j++) {
      const b = plano.zonas[j];
      if (solapan(a, b)) errores.push(`las zonas ${a.nombre} y ${b.nombre} se solapan`);
    }
  }

  // 2. cámaras dentro del local, y sin solaparse entre ellas
  for (let i = 0; i < plano.camaras.length; i++) {
    const c = plano.camaras[i];
    if (!dentro(c, L)) errores.push(`la cámara ${c.nombre} queda fuera del local`);
    if (c.alto > L.altoMuro) {
      errores.push(`la cámara ${c.nombre} es más alta (${c.alto} m) que el muro (${L.altoMuro} m)`);
    }
    for (let j = i + 1; j < plano.camaras.length; j++) {
      if (solapan(c, plano.camaras[j])) {
        errores.push(`las cámaras ${c.nombre} y ${plano.camaras[j].nombre} se solapan`);
      }
    }
    const lados = ['x-', 'x+', 'z-', 'z+'];
    if (!c.puerta || !lados.includes(c.puerta.lado)) {
      errores.push(`la cámara ${c.nombre} no declara una puerta válida`);
    } else {
      const largo = ['x-', 'x+'].includes(c.puerta.lado) ? c.fondo : c.ancho;
      if (c.puerta.centro - c.puerta.ancho / 2 < 0 ||
          c.puerta.centro + c.puerta.ancho / 2 > largo) {
        errores.push(`la puerta de ${c.nombre} no cabe en su lado`);
      }
    }
  }

  // 3. equipos de azotea dentro de la azotea; equipos de cámara con cámara
  const ids = new Set(plano.camaras.map(c => c.id));
  for (const e of plano.equipos) {
    if (e.donde === 'azotea') {
      if (!dentro(e, plano.azotea)) {
        errores.push(`el equipo ${e.cod} queda fuera de la azotea`);
      }
    } else if (e.donde === 'camara') {
      if (e.camara === null) {
        avisos.push(`${e.cod}: cámara no confirmada (${e.camaraDeclarada || 'sin declarar'})`);
      } else if (!ids.has(e.camara)) {
        errores.push(`el equipo ${e.cod} apunta a la cámara '${e.camara}', que no existe`);
      }
    } else {
      errores.push(`el equipo ${e.cod} tiene 'donde' = '${e.donde}', que no se reconoce`);
    }
    if (e.camara && !ids.has(e.camara)) {
      errores.push(`el equipo ${e.cod} apunta a la cámara '${e.camara}', que no existe`);
    }
  }

  // 4. equipos de azotea solapados entre sí
  const enAzotea = plano.equipos.filter(e => e.donde === 'azotea');
  for (let i = 0; i < enAzotea.length; i++) {
    for (let j = i + 1; j < enAzotea.length; j++) {
      if (solapan(enAzotea[i], enAzotea[j])) {
        errores.push(`los equipos ${enAzotea[i].cod} y ${enAzotea[j].cod} se solapan en la azotea`);
      }
    }
  }

  if (plano.meta.estado === 'provisional') {
    avisos.push('el plano es provisional: las medidas y posiciones no son del levantamiento');
  }
  return { ok: errores.length === 0, errores, avisos };
}

/** El texto que va en la franja inferior según el estado del plano. */
export function rotuloPlano(plano = PLANO, clave = null) {
  // Por defecto manda el estado del plano ('provisional' hoy, 'real' cuando
  // llegue el levantamiento). Un paso puede pedir otra clave: el del exterior
  // pide 'exterior', porque ahí no se está enseñando la distribución.
  return plano.meta.rotulo[clave || plano.meta.estado]
      || plano.meta.rotulo[plano.meta.estado];
}
