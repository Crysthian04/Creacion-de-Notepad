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
    refrigerante: 'R-410A, 9,1 kg',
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
    refrigerante: 'R-410A (15 lb 8 oz + 11 lb 2 oz)',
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
    refrigerante: 'R-410A, 5,0 kg',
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
    electricos: '208–230 V, 3 fases; RLA 6,3 A; LRA 52 A; MCA 24 A; MOPD 25 A; ' +
                'cárter 50 W; deshielo máx. 19 A; ventilador del evaporador máx. 9 A',
    capacidad: '−40 a 0 °F',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'RF-02': {
    nombre: 'Condensadora de media temperatura',
    modelo: 'Heatcraft MOH010X63CFMT',
    serie: 'T10H13706',
    servicio: 'Cámara de vegetales',
    anio: '2010',
    refrigerante: 'R-404A',
    electricos: '208–230 V, 3 fases; cárter 45 W; deshielo máx. 15 A',
    capacidad: '25 a 30 °F',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'RF-03': {
    nombre: 'Condensadora de media temperatura',
    modelo: 'Heatcraft MOH010X63CFMT',
    serie: 'T10H13705',
    servicio: 'Cámara de pollo',
    anio: '2010',
    refrigerante: 'R-404A',
    electricos: '208–230 V, 3 fases; RLA 4,2 A; LRA 31 A; MCA 20 A; MOPD 20 A; ' +
                'cárter 45 W; deshielo máx. 15 A',
    capacidad: '25 a 30 °F',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'EV-01': {
    nombre: 'Evaporador de cámara',
    modelo: 'Climate Control LSC090AEWMC6K',
    serie: 'T10J10429',
    servicio: 'Vegetales o pollo (no confirmado)',
    anio: '2010',
    refrigerante: 'R-404A (circuito)',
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
    refrigerante: 'R-404A (circuito)',
    electricos: 'no disponible',
    capacidad: 'no disponible',
    nota: 'Placa cubierta de escarcha, no legible',
    origen: 'placa', fuente: 'tabla 3.1 y anexo A',
  },
  'EV-03': {
    nombre: 'Evaporador de cámara',
    modelo: 'Friga-Bohn FBADT120·C',
    serie: 'M22… (≈ 2022)',
    servicio: 'Vegetales o pollo (no confirmado)',
    anio: '≈ 2022',
    refrigerante: 'R-404A (placa: R-22 / R-404A)',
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
    refrigerante: '—',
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
 * Tabla 8.5, los seis modos de mayor NPR de la función F1, que es la que tiene
 * AMEF. No están los 35: en pantalla caben seis a 36 px, y son los que el
 * recorrido nombra. Los 35 están en el anexo E del informe.
 */
export const MODOS_F1 = [
  { cod: 'M12', que: 'Circuito: fuga en uniones o válvula de servicio',
    s: 9, o: 6, d: 9, npr: 486, prior: 'P1', tarea: 'Detector de fugas y registro de recargas', cada: 'Mensual' },
  { cod: 'M26', que: 'Paneles de cámara: humedad o pérdida de aislamiento',
    s: 9, o: 6, d: 9, npr: 486, prior: 'P1', tarea: 'Inspeccionar y sellar', cada: 'Semestral' },
  { cod: 'M16', que: 'Ventiladores de EV-02: motor detenido',
    s: 7, o: 5, d: 9, npr: 315, prior: 'P2', tarea: 'Verificar giro y rejillas', cada: 'Trimestral' },
  { cod: 'M17', que: 'Resistencia de deshielo: abierta',
    s: 5, o: 5, d: 9, npr: 225, prior: 'P2', tarea: 'Corriente durante el deshielo', cada: 'Trimestral' },
  { cod: 'M02', que: 'Compresor: golpe de líquido',
    s: 8, o: 3, d: 9, npr: 216, prior: 'P1', tarea: 'Sobrecalentamiento y revisión de escarcha', cada: 'Mensual' },
  { cod: 'M28', que: 'Alarma de alta temperatura: no existe',
    s: 9, o: 2, d: 9, npr: 162, prior: 'P1', tarea: 'Prueba funcional con registro', cada: 'Trimestral' },
];

/** De dónde sale cada bloque, para el registro de cifras y los sellos. */
export const FUENTE_EQUIPOS = {
  equipos: { origen: 'placa', fuente: 'tabla 3.1 y anexo A' },
  criticidad: { origen: 'calculado', fuente: 'tabla 7.3' },
  modos: { origen: 'calculado', fuente: 'tabla 8.5' },
};
