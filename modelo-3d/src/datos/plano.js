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
    estado: 'provisional',          // 'provisional' | 'real'
    escala: 1.0,                    // metros por unidad del modelo
    origen: 'Disposición genérica propuesta por el grupo para poder montar el ' +
            'modelo. No se infiere de las fotografías ni del levantamiento.',
    // Lo que la franja inferior dice en cada estado.
    rotulo: {
      provisional: 'Disposición provisional, no a escala',
      real: 'Plano del supervisor de mantenimiento (declarado), medidas aprox.',
    },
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
export function rotuloPlano(plano = PLANO) {
  return plano.meta.rotulo[plano.meta.estado];
}
