// Los diez equipos del local, su criticidad y los modos del AMEF que la escena
// 2 enseña. Todo sale del Word: tabla 3.1 (inventario), anexo A (ficha
// técnica), tabla 7.3 (criticidad por función) y tabla 8.5 (modos en
// «Acción»). Ningún número se escribe aquí que no esté en esas tablas; lo que
// el informe da como «no disponible» se escribe «no disponible» y no se
// completa.
//
// El Word NO está en el repositorio: se lee desde el adjunto, fuera de la rama.

/** Tabla 3.1 e inventario del anexo A. `serie` solo donde la placa se leyó. */
export const EQUIPOS = {
  'AA-01': {
    nombre: 'Unidad paquete de azotea',
    modelo: 'Carrier WeatherMaker 50TC-A12A1A5A0A0A0',
    serie: '1915P65443',
    servicio: 'Cocina',
    anio: '2015 (por la serie)',
    refrigerante: 'R-410A',
    carga: '9,1 kg',
    electricos: '208/230 V, 3 fases; RLA 30,1 A; LRA 225 A; MCA 48 A; MOCP 60 A',
    capacidad: '117 000 BTU/h; EER 11,2',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'AA-02': {
    nombre: 'Unidad paquete de azotea',
    modelo: 'Lennox LCM120U4EN1Y',
    serie: '5622L02943',
    servicio: 'Comedor',
    anio: '2022',
    refrigerante: 'R-410A',
    carga: '15 lb 8 oz + 11 lb 2 oz',
    electricos: '208/230 V, 3 fases; compresores de 13,5 y 18,0 A',
    capacidad: '114 000 BTU/h; EER 12,2; IEER 21',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'AA-03': {
    nombre: 'Unidad inverter',
    modelo: 'Lennox LPH060-1G0Y432',
    serie: 'B3224F00283',
    servicio: 'Área de juegos',
    anio: '2024',
    refrigerante: 'R-410A',
    carga: '5,0 kg',
    electricos: '220–240 V, 3 fases; 32 A; 11,0 kW de entrada',
    capacidad: '21,0 kW frío; 22,0 kW calor',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'RF-01': {
    nombre: 'Condensadora de baja temperatura',
    modelo: 'Heatcraft MOH019L63CF',
    serie: 'T10J19067',
    servicio: 'Cámara de congelados',
    anio: '2010',
    refrigerante: 'R-404A',
    carga: 'no disponible',
    electricos: '208–230 V, 3 fases; RLA 6,3 A; LRA 52 A; MCA 24 A; MOPD 25 A; ' +
                'cárter 50 W; deshielo máx. 19 A; ventilador del evaporador máx. 9 A',
    capacidad: 'no disponible',
    rango: '−40 a 0 °F',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'RF-02': {
    nombre: 'Condensadora de media temperatura',
    modelo: 'Heatcraft MOH010X63CFMT',
    serie: 'T10H13706',
    servicio: 'Cámara de vegetales',
    anio: '2010',
    refrigerante: 'R-404A',
    carga: 'no disponible',
    electricos: '208–230 V, 3 fases; cárter 45 W; deshielo máx. 15 A',
    capacidad: 'no disponible',
    rango: '25 a 30 °F',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'RF-03': {
    nombre: 'Condensadora de media temperatura',
    modelo: 'Heatcraft MOH010X63CFMT',
    serie: 'T10H13705',
    servicio: 'Cámara de pollo',
    anio: '2010',
    refrigerante: 'R-404A',
    carga: 'no disponible',
    electricos: '208–230 V, 3 fases; RLA 4,2 A; LRA 31 A; MCA 20 A; MOPD 20 A; ' +
                'cárter 45 W; deshielo máx. 15 A',
    capacidad: 'no disponible',
    rango: '25 a 30 °F',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'EV-01': {
    nombre: 'Evaporador de cámara',
    modelo: 'Climate Control LSC090AEWMC6K',
    serie: 'T10J10429',
    servicio: 'Vegetales o pollo (no confirmado)',
    anio: '2010',
    refrigerante: 'R-404A (circuito)',
    carga: 'no disponible',
    electricos: '115 V, 1 fase; 2 × 1/15 HP; FLA 0,9 A por motor; MCA 2 A; ' +
                'MOPD 20 A; motores EC',
    capacidad: 'no disponible',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'EV-02': {
    nombre: 'Evaporador del congelador',
    modelo: 'Climate Control (por descarte)',
    serie: 'no obtenida',
    servicio: 'Cámara de congelados',
    anio: 'no disponible',
    refrigerante: 'R-404A',
    // El refrigerante NO es un dato perdido: es el del circuito de RF-01, que
    // sí se leyó de su placa. Por eso lleva su propio origen y no el del
    // equipo, que es «no disponible» porque su placa está cubierta de escarcha.
    refrigeranteOrigen: 'placa',
    refrigeranteFuente: 'de RF-01',
    refrigeranteNota: 'mismo circuito',
    carga: 'no disponible',
    electricos: 'no disponible',
    capacidad: 'no disponible',
    nota: 'placa cubierta de escarcha, no legible; identificado por descarte',
    origen: 'nd', fuente: 'tabla 3.1 y anexo A',
  },
  'EV-03': {
    nombre: 'Evaporador de cámara',
    modelo: 'Friga-Bohn FBADT120·C',
    serie: 'M22… (≈ 2022)',
    servicio: 'Vegetales o pollo (no confirmado)',
    anio: '≈ 2022',
    refrigerante: 'R-404A (placa: R-22 / R-404A)',
    carga: 'no disponible',
    electricos: '208–230 V, 1 fase; 2 × 1/15 HP; FLA 0,4 A; MOPD 10 A; sin deshielo eléctrico',
    capacidad: 'no disponible',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'EXT-01': {
    nombre: 'Extractor de la campana',
    modelo: 'No identificado (extractor tipo hongo)',
    serie: '—',
    servicio: 'Cocina',
    anio: 'no disponible',
    // El Word pone «—» en las dos columnas: no es que falte el dato, es que un
    // extractor no lleva refrigerante.
    refrigerante: 'no aplica',
    carga: 'no aplica',
    electricos: 'no disponible',
    capacidad: 'no disponible',
    nota: 'Sin placa accesible',
    origen: 'nd', fuente: 'tabla 3.1 y anexo A',
  },
};

/**
 * Tabla 7.3: criticidad por función (valores centrales). `cm` es consecuencia
 * y `criticidad` el producto por la frecuencia, tal como los da la tabla.
 */
export const CRITICIDAD = [
  { f: 'F1', nombre: 'Congelador', equipos: 'RF-01 + EV-02',
    cm: 19, criticidad: 57, clase: 'Crítico', decision: 'RCM completo' },
  { f: 'F7', nombre: 'Extracción', equipos: 'EXT-01',
    cm: 22, criticidad: 44, clase: 'Crítico (veto)', decision: 'RCM como adición futura' },
  { f: 'F2', nombre: 'Cámara de media temperatura', equipos: 'RF-02 o RF-03 + EV-01',
    cm: 13, criticidad: 26, clase: 'Semicrítico', decision: 'Preventivo reforzado' },
  { f: 'F3', nombre: 'Cámara de media temperatura', equipos: 'RF-03 o RF-02 + EV-03',
    cm: 13, criticidad: 26, clase: 'Semicrítico', decision: 'Preventivo reforzado' },
  { f: 'F4', nombre: 'Aire acondicionado', equipos: 'AA-01',
    cm: 11, criticidad: 22, clase: 'No crítico', decision: 'Preventivo' },
  { f: 'F5', nombre: 'Aire acondicionado', equipos: 'AA-02',
    cm: 11, criticidad: 11, clase: 'No crítico', decision: 'Preventivo' },
  { f: 'F6', nombre: 'Aire acondicionado', equipos: 'AA-03',
    cm: 11, criticidad: 11, clase: 'No crítico', decision: 'Preventivo' },
];

/**
 * El NÚCLEO de la tabla 8.5: los modos de la función F1 que pasan el criterio
 * del informe. No es «los de mayor NPR»: ordenar por NPR dejaba fuera a M25,
 * M30 y M31, que entran por severidad, y metía a M28, que no pasa el umbral.
 *
 * CRITERIO (se escribe aquí y se enseña en la ficha):
 *   S' = S - 1;  entra el modo si  S' x O x D >= 150  o  S' >= 9.
 *
 * `donde` es NUESTRA lectura del nombre del componente, no una columna de la
 * tabla: la 8.5 no reparte los modos por equipo. Sirve para la ficha.
 */
export const CRITERIO_MODOS = {
  texto: 'S′ = S − 1; entra si S′ × O × D ≥ 150 o S′ ≥ 9',
  umbral: 150,
  origen: 'calculado', fuente: 'tabla 8.5',
};

export const MODOS_F1 = [
  { cod: 'M12', que: 'Circuito: fuga en uniones o válvula de servicio', donde: 'circuito',
    s: 9, o: 6, d: 9, npr: 486, prior: 'P1', tarea: 'Detector de fugas y registro de recargas', cada: 'Mensual' },
  { cod: 'M26', que: 'Paneles de cámara: humedad o pérdida de aislamiento', donde: 'cámara',
    s: 9, o: 6, d: 9, npr: 486, prior: 'P1', tarea: 'Inspeccionar y sellar', cada: 'Semestral' },
  { cod: 'M16', que: 'Ventiladores de EV-02: motor detenido', donde: 'EV-02',
    s: 7, o: 5, d: 9, npr: 315, prior: 'P2', tarea: 'Verificar giro y rejillas', cada: 'Trimestral' },
  { cod: 'M17', que: 'Resistencia de deshielo: abierta', donde: 'EV-02',
    s: 5, o: 5, d: 9, npr: 225, prior: 'P2', tarea: 'Corriente durante el deshielo', cada: 'Trimestral' },
  { cod: 'M02', que: 'Compresor: golpe de líquido', donde: 'RF-01',
    s: 8, o: 3, d: 9, npr: 216, prior: 'P1', tarea: 'Sobrecalentamiento y revisión de escarcha', cada: 'Mensual' },
  { cod: 'M25', que: 'Liberador interno de puerta: no abre desde adentro', donde: 'cámara',
    s: 10, o: 2, d: 9, npr: 180, prior: 'P1', tarea: 'Prueba funcional', cada: 'Mensual' },
  { cod: 'M30', que: 'Contactor y bornes: contactos pegados o calientes', donde: 'RF-01',
    s: 10, o: 1, d: 9, npr: 90, prior: 'P1', tarea: 'Termografía y reapriete', cada: 'Semestral' },
  { cod: 'M31', que: 'Desconectador de azotea: no abre o corroído', donde: 'RF-01',
    s: 10, o: 1, d: 9, npr: 90, prior: 'P1', tarea: 'Inspeccionar y probar al bloquear', cada: 'Semestral' },
];

/** Comprueba que cada modo de la lista pasa el criterio, y ninguno más. */
export function pasaCriterio(m) {
  const s = m.s - 1;
  return s * m.o * m.d >= CRITERIO_MODOS.umbral || s >= 9;
}

/**
 * Qué tiene cada función en vez del AMEF completo. Lo dice la sección 8.6 del
 * informe; la ficha de un equipo que no es de F1 enseña la frase que le toca.
 */
export const SIN_AMEF = {
  'F2': 'Sin RCM completo: reutilizan los modos de F1, salvo M17, M18, M21 y ' +
        'M37 (sección 8.6). Preventivo reforzado (tabla 7.3).',
  'F3': 'Sin RCM completo: reutilizan los modos de F1, salvo M17, M18, M21 y ' +
        'M37 (sección 8.6). Preventivo reforzado (tabla 7.3).',
  'F4': 'Lista básica de diez modos, A01 a A10 (sección 8.6). Preventivo.',
  'F5': 'Lista básica de diez modos, A01 a A10 (sección 8.6). Preventivo.',
  'F6': 'Lista básica de diez modos, A01 a A10 (sección 8.6). Preventivo.',
  'F7': 'RCM como adición futura (tabla 7.3).',
};

/** De dónde sale cada bloque, para el registro de cifras y los sellos. */
export const FUENTE_EQUIPOS = {
  equipos: { origen: 'placa', fuente: 'tabla 3.1 y anexo A' },
  criticidad: { origen: 'calculado', fuente: 'tabla 7.3' },
  modos: { origen: 'calculado', fuente: 'tabla 8.5' },
};
