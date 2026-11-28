// La escena 3: lo que pasa hoy cuando una cámara se desvía de noche, y lo que
// pasaría con el monitoreo propuesto. Cada dato con su origen y su tabla.
//
// CUIDADO con el margen de 4 horas: el informe lo da para las cámaras de MEDIA
// temperatura (vegetales y pollo), con el protocolo de cama de hielo. El
// producto CONGELADO no se queda con cama de hielo: se traslada a otra
// sucursal. Atribuirle el margen al congelador sería falso.

/** Hoy. Cualitativo: no hay ni un dato de temperatura del local. */
export const ANTES = {
  titulo: 'Hoy, de noche',
  hechos: [
    { texto: 'La temperatura solo se lee en un indicador exterior, sin registro.',
      origen: 'declarado', fuente: 'sección 3' },
    { texto: 'No hay alarma de temperatura en ninguna cámara.',
      origen: 'declarado', fuente: 'sección 3 y modo M28' },
    { texto: 'Entre las 12:00 a. m. y las 8:00 a. m. no hay nadie en el local.',
      origen: 'declarado', fuente: 'sección 3' },
    { texto: 'Una falla nocturna se descubre al día siguiente.',
      origen: 'declarado', fuente: 'sección 3' },
  ],
  // El dibujo de esta parte NO lleva curva ni temperaturas: no existe ningún
  // registro del que sacarlas.
  aviso: 'Ilustrativo, sin datos: el local no registra temperatura.',
  origenDibujo: 'ilustrativo',
};

/** Con el monitoreo propuesto. Los tiempos son los del informe. */
export const DESPUES = {
  titulo: 'Con monitoreo',
  // El reloj del protocolo, en minutos desde que empieza la desviación.
  hitos: [
    // El instante es ilustrativo: la tabla 12.5 da el CRITERIO de alarma
    // (corriente cero), no la hora a la que empieza la desviación.
    { t: 0, titulo: 'Empieza la desviación',
      detalle: 'Los ventiladores de EV-02 se detienen: corriente cero con el ' +
               'compresor en marcha y fuera de deshielo.',
      origen: 'propuesta', fuente: 'tabla 12.5, modo M16' },
    { t: 30, titulo: 'Sale el aviso',
      detalle: 'Retardo general de 30 minutos antes de avisar, para no disparar ' +
               'con cada apertura de puerta.',
      origen: 'propuesta', fuente: 'tabla 12.5 (valor de referencia, Danfoss, 2018)' },
    { t: 90, titulo: 'Confirmación y contención',
      detalle: 'Meta de respuesta de 60 minutos: la confirmación y la contención ' +
               'caben en la primera hora y media.',
      origen: 'propuesta', fuente: 'sección 12.6' },
    { t: 150, titulo: 'El contratista, en sitio a más tardar',
      detalle: 'Máximo 2 horas después del reporte.',
      origen: 'declarado', fuente: 'anexo C' },
  ],
  // El margen de las cámaras de MEDIA temperatura.
  margen: {
    minutos: 240,
    deQuien: 'cámaras de vegetales y pollo',
    texto: 'El protocolo con cama de hielo da 4 horas en las cámaras de media ' +
           'temperatura. Respondiendo en 90 minutos quedan unas 2,5 horas de ese margen.',
    origen: 'declarado', fuente: 'sección 3 y sección 12.6',
  },
  congelado: {
    texto: 'El producto congelado no se queda con cama de hielo: se traslada a ' +
           'otra sucursal.',
    origen: 'declarado', fuente: 'sección 9.10',
  },
};

/** P1: la visita del contratista deja rastro. Tabla 12.6 y metas de la 12.6. */
export const TRAZABILIDAD = {
  cadena: [
    { paso: 'Orden de trabajo', detalle: 'Formato del anexo F, con las lecturas mínimas.',
      origen: 'propuesta', fuente: 'tabla 12.5' },
    { paso: 'Bitácora', detalle: 'La visita queda registrada con sus lecturas.',
      origen: 'propuesta', fuente: 'tabla 12.5' },
    { paso: 'Indicador', detalle: 'Visitas con orden de trabajo completa.',
      origen: 'propuesta', fuente: 'tabla 12.6' },
  ],
  indicador: {
    nombre: 'Visitas con orden de trabajo completa',
    calculo: 'Visitas del contratista con orden y lecturas ÷ visitas del mes × 100 %',
    meta: '100 %',
    origen: 'propuesta', fuente: 'tabla 12.6 y metas de la sección 12.6',
  },
  hoy: {
    texto: 'Hoy la empresa externa no entrega informes técnicos: no deja ' +
           'mediciones, hallazgos ni registro de lo que hizo.',
    origen: 'declarado', fuente: 'sección 3',
  },
};
