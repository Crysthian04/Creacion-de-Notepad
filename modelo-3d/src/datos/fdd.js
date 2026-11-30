// Puente con el motor FDD 1.0.1. El motor va pegado en línea y crea tres
// globales: FDD_DATOS, FDD y FDD_ESCENARIOS. Aquí NO se reimplementa nada de
// lo que hace el motor: se le pregunta.
//
// QUÉ SE CALCULA EN VIVO Y QUÉ VIENE PRECALCULADO (se declara en pantalla):
//   en vivo   el recorrido de los 100 árboles y el recuento de votos, la
//             elección de la realización de ruido y las comprobaciones de
//             dominio;
//   precalculado  todo el estado termodinámico y los residuos, que se
//             resolvieron en Python con CoolProp y viajan dentro del paquete.

const motor = () => {
  if (typeof FDD === 'undefined') throw new Error('el motor FDD no está cargado');
  return FDD;
};

/** Los cinco casos del recorrido, cada uno atado a un escenario del motor. */
export const CASOS = [
  { tecla: 'Q', id: 'sano_nominal', titulo: 'Máquina sana',
    componente: null,
    queEs: 'La enfriadora está sana. Una sola lectura dice que no.' },
  { tecla: 'W', id: 'condensador_sucio_claro', titulo: 'Condensador sucio',
    componente: 'condensador',
    queEs: 'Defecto desarrollado. Las tres lecturas coinciden y aciertan.' },
  { tecla: 'E', id: 'incipiente_con_ruido', titulo: 'Defecto incipiente',
    componente: 'condensador', conRuidoAlterna: 'incipiente_sin_ruido',
    queEs: 'Condensador sucio naciente. Con ruido no se detecta.' },
  { tecla: 'T', id: 'fuera_de_dominio', titulo: 'Carga 0,30',
    componente: null,
    queEs: 'Fuera de lo que el modelo aprendió. Se niega a diagnosticar.' },
  { tecla: 'Y', id: 'persistencia_discrepante', titulo: 'Lecturas que discrepan',
    componente: null, reserva: true,
    queEs: 'Las lecturas no se ponen de acuerdo: no se emite diagnóstico.' },
];

export function escenario(id) {
  const e = FDD_ESCENARIOS.find(x => x.id === id);
  if (!e) throw new Error('escenario desconocido: ' + id);
  return e;
}

/** Una lectura: simula y clasifica. Devuelve también cuánto tardó. */
export function leer(id, { ruido = true } = {}) {
  const e = escenario(id);
  const F = motor();
  const sim = F.simular(e.entradas);
  const t0 = performance.now();
  const d = F.diagnosticar(sim, { ruido });
  let ms = performance.now() - t0;
  // El reloj del navegador en un archivo local no baja de ~0,1 ms, así que una
  // sola llamada daba 0 y la tarjeta tenía que escribir «menos de 0,01 ms».
  // Cuando la medida cae por debajo de lo que el reloj resuelve, se repite el
  // diagnóstico 50 veces y se divide: el número que se muestra es una medida,
  // no un redondeo. `diagnosticar` no cambia nada, así que repetirlo es seguro.
  let repeticiones = 1;
  if (ms < 0.05) {
    const K = 50, t1 = performance.now();
    for (let i = 0; i < K; i++) F.diagnosticar(sim, { ruido });
    ms = (performance.now() - t1) / K;
    repeticiones = K;
  }
  return { escenario: e, sim, diag: d, ms, repeticiones };
}

/**
 * C9 · A5: EL VOTO DE CADA ÁRBOL. El motor devuelve el recuento (`votos`), no
 * qué vota cada árbol. Aquí se recorre cada árbol con EXACTAMENTE la misma
 * regla que `recorrerBosque` del motor 1.0.1, leyendo sus datos sin tocarlos:
 *   - el vector de entrada son los residuos en el orden de
 *     `FDD_DATOS.modelo.columnas_entrada`, pasados a float32 (`Math.fround`);
 *   - en cada nodo, `x[feature] <= umbral` va a la izquierda;
 *   - hoja pura (`tipo_hoja === 1`): vota `clase_pura`; hoja impura: vota el
 *     argmax de su distribución, con `>` estricto (gana la primera).
 * El mapa de hojas impuras se guarda aquí (WeakMap), no en el árbol del motor.
 * La prueba de la escena 4 comprueba que la suma de estos votos es, clase a
 * clase, el `votos` del motor en las 21 lecturas del recorrido.
 */
const impurasDe = new WeakMap();
export function votosPorArbol(residuosMapa) {
  const MO = FDD_DATOS.modelo, COLS = MO.columnas_entrada, nC = MO.clases.length;
  const x = COLS.map(c => Math.fround(residuosMapa[c]));
  return MO.arboles.map(a => {
    let nodo = 0;
    while (a.izq[nodo] !== -1) nodo = x[a.feature[nodo]] <= a.umbral[nodo] ? a.izq[nodo] : a.der[nodo];
    const h = a.hoja[nodo];
    if (a.tipo_hoja[h] === 1) return a.clase_pura[h];
    let m = impurasDe.get(a);
    if (!m) { m = {}; for (const e of a.impuras) m[e.h] = e.v; impurasDe.set(a, m); }
    const v = m[h];
    let mejor = 0;
    for (let k = 0; k < nC; k++) if (v[k] > v[mejor]) mejor = k;
    return mejor;
  });
}

/** Nodos y profundidad máxima de cada árbol del modelo (se leen, no se escriben). */
export function estructuraArboles() {
  return FDD_DATOS.modelo.arboles.map(a => {
    let hondo = 0;
    const pila = [[0, 0]];
    while (pila.length) {
      const [n, d] = pila.pop();
      if (d > hondo) hondo = d;
      if (a.izq[n] !== -1) pila.push([a.izq[n], d + 1], [a.der[n], d + 1]);
    }
    return { nodos: a.izq.length, profundidad: hondo };
  });
}

/** Los residuos (con ruido) de la lectura de una realización dada. */
export function residuosDeRealizacion(id, realizacion) {
  const e = escenario(id);
  return motor().simular({ ...e.entradas, semilla: realizacion }).residuosMapa;
}

/** N lecturas del mismo punto. Solo emite si todas coinciden. */
export function persistencia(id, N) {
  const e = escenario(id);
  const F = motor();
  const sim = F.simular(e.entradas);
  if (sim.rechazo) return { rechazo: sim.rechazo, lecturas: [], decision: null, N };
  return F.diagnosticarN(sim, {}, N);
}

/**
 * Nombres cortos de los residuos para la tarjeta. Los largos que da el motor
 * («Coeficiente de desempeño del sistema») ocupan tres líneas a 36 px y dejan
 * sitio para un solo residuo. El nombre largo va en el título emergente.
 */
export const RESIDUO_CORTO = {
  res_SH_evap: 'SH evaporador',
  res_SH_total: 'SH succión',
  res_SC: 'Subenfriamiento',
  res_SH_des: 'SH descarga',
  res_rp: 'Relación de presiones',
  res_COP: 'COP',
  res_kW_TR: 'Consumo específico',
  res_approach_ev: 'Approach evaporador',
  res_dT_agua_ev: 'ΔT del agua',
  res_split_cond: 'Split condensador',   // en dos palabras: en la tarjeta del
                                         // panel flotante, con «del» partía en dos líneas
  res_dT_air_cd: 'ΔT del aire',
};

/**
 * Los residuos que se salen de su banda, que es lo que el modelo ve.
 *
 * Con `ruido` falso se usan los residuos LIMPIOS, que es lo que mira la tecla R:
 * la banda p95 sigue siendo la referencia, porque mide cuánto puede moverse un
 * residuo solo por el ruido; pasarla sin ruido significa que el movimiento es
 * del defecto y no del instrumento.
 */
export function residuosFuera(sim, claseVerdadera, ruido = true) {
  if (!sim || !sim.residuos) return [];
  const firma = (FDD.clases()[claseVerdadera] || {}).firma || {};
  const valor = r => ruido ? r.con_ruido : r.sin_ruido;
  return sim.residuos.filter(r => {
    const v = valor(r);
    return typeof v === 'number' && isFinite(v) && Math.abs(v) > r.banda_p95;
  }).sort(
    // de mayor a menor exceso sobre su banda: si no caben todos, los que se
    // quedan fuera de la tarjeta son los que menos dicen.
    (a, b) => Math.abs(valor(b)) / b.banda_p95 - Math.abs(valor(a)) / a.banda_p95
  ).map(r => {
    const v = valor(r);
    const esperado = Object.prototype.hasOwnProperty.call(firma, r.clave) ? firma[r.clave] : null;
    const observado = v > 0 ? 1 : v < 0 ? -1 : 0;
    return {
      clave: r.clave, nombre: r.nombre, unidad: r.unidad,
      corto: RESIDUO_CORTO[r.clave] || r.nombre,
      valor: v, p95: r.banda_p95,
      // `de_la_firma` dice si la física de la clase verdadera predice un signo
      // para este residuo. Sirve para no afirmar que «ninguno delata» cuando
      // alguno sí está en la firma.
      de_la_firma: esperado !== null && esperado !== 0,
      flecha: observado > 0 ? '▲' : observado < 0 ? '▼' : '—',
      // ✓ solo si la clase verdadera predice un signo y coincide
      coincide: esperado === null || esperado === 0 ? null : esperado === observado,
      sensores: r.sensores,
    };
  });
}

/** Los sensores que forman algún residuo fuera de banda: esos se encienden. */
export function sensoresEncendidos(sim, ruido = true) {
  const s = new Set();
  for (const r of (sim?.residuos || [])) {
    const v = ruido ? r.con_ruido : r.sin_ruido;
    if (typeof v === 'number' && isFinite(v) && Math.abs(v) > r.banda_p95) {
      for (const k of r.sensores) s.add(k);
    }
  }
  return s;
}

/**
 * Qué componente del dibujo corresponde a cada clase. Las tres clases de
 * inventario de refrigerante y la restricción de línea no tienen un cuerpo que
 * iluminar: no se ilumina nada y se dice la clase por su nombre.
 */
export const COMPONENTE_DE_CLASE = {
  sano: null,
  condensador_sucio: 'condensador',
  incondensables: 'condensador',
  incrustacion_evaporador: 'evaporador',
  caudal_agua_bajo: 'evaporador',
  compresor_desgastado: 'compresor',
  txv_restringida: 'valvula',
  txv_sobrealimenta: 'valvula',
  carga_baja: null,
  sobrecarga: null,
  restriccion_linea_liquido: null,
};

/**
 * Nombres cortos de las clases, para la lista de lecturas. Los largos («Válvula
 * de expansión sobrealimentando») ocupan dos líneas a 36 px, y con cinco
 * lecturas la tarjeta se desborda. El nombre largo sigue saliendo entero en la
 * decisión, que es el titular, y en el título emergente de cada lectura.
 */
export const CLASE_CORTA = {
  sano: 'Sano',
  condensador_sucio: 'Condensador sucio',
  incrustacion_evaporador: 'Incrust. evaporador',
  caudal_agua_bajo: 'Caudal de agua bajo',
  carga_baja: 'Carga baja',
  sobrecarga: 'Sobrecarga',
  txv_restringida: 'Válvula restringida',
  txv_sobrealimenta: 'Válvula sobrealim.',
  compresor_desgastado: 'Compresor desgast.',
  incondensables: 'Incondensables',
  restriccion_linea_liquido: 'Restricción de línea',
};

/**
 * Nombres aún más cortos, solo para la leyenda del bosque (C7 · E): con los de
 * CLASE_CORTA, la leyenda de ocho clases llegaba hasta el propio bosque. El
 * nombre largo va en el título emergente de cada muestra.
 */
export const CLASE_LEYENDA = {
  sano: 'Sano',
  condensador_sucio: 'Cond. sucio',
  incrustacion_evaporador: 'Incrust. evap.',
  caudal_agua_bajo: 'Caudal agua',
  carga_baja: 'Carga baja',
  sobrecarga: 'Sobrecarga',
  txv_restringida: 'Válv. restring.',
  txv_sobrealimenta: 'Válv. sobrealim.',
  compresor_desgastado: 'Compr. desgast.',
  incondensables: 'Incondens.',
  restriccion_linea_liquido: 'Restr. línea',
};

export function metaSensores() { return motor().sensores(); }
export function nombreClase(k) {
  const c = motor().clases()[k];
  return c ? c.nombre : k;
}
export function dominio() { return motor().dominio(); }
export function version() { return motor().version; }
export function equipo() { return motor().equipo; }

/** La única cifra de resumen que se puede citar: la del bosque que corre aquí. */
export const CIFRA_RESUMEN = {
  f1: 0.7543,
  texto: 'F1 macro 0,7543 en la prueba balanceada',
  fuente: 'tabla 12.7',
  origen: 'simulado',
  // El 0,5835 de prevalencia es de la variante con pesos por clase, que NO
  // corre en el navegador. Por eso no aparece en esta escena.
};
