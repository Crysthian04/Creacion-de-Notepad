// fdd-motor.js — motor de diagnóstico FDD para el modelo 3D de la sustentación.
// Versión 1.0.1.
//
// Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC.
//
// Crea UN SOLO nombre global: FDD.   Requiere que FDD_DATOS ya esté cargado.
// Script clásico: sin import/export, sin fetch, sin workers, sin Math.random,
// sin dependencias. Se puede cargar con <script src> o pegado dentro del HTML.
//
// QUÉ SE CALCULA EN VIVO Y QUÉ SALE DE LA MALLA PRECALCULADA
// ----------------------------------------------------------
// EN VIVO, en el navegador:
//   * la interpolación entre nodos de la malla (bilineal o vecino más próximo);
//   * la selección de la realización de ruido (semilla % 6);
//   * el recorrido de los 100 árboles del bosque y el recuento de votos;
//   * las comprobaciones de dominio, de malla y de estado estacionario.
// PRECALCULADO en Python, viaja dentro de fdd-modelo.js:
//   * TODO el estado termodinámico: presiones, temperaturas, caudales, COP.
//     El ciclo se resolvió con CoolProp y scipy; aquí no se resuelve nada.
//   * los 11 residuos limpios y sus 6 realizaciones con ruido;
//   * lo que el gemelo sano predice para cada sensor.
// Es decir: este motor NO simula termodinámica. Interpola un mapa de 4 620
// estados ya resueltos y clasifica. Fuera de ese mapa se niega a responder.

var FDD = (function () {
  "use strict";

  if (typeof FDD_DATOS === "undefined") {
    throw new Error("fdd-motor.js necesita que fdd-modelo.js se cargue antes.");
  }
  var D = FDD_DATOS;
  var M = D.malla, MO = D.modelo, FI = D.fisica, META = D.meta;
  var COLS = MO.columnas_entrada;
  var MAPA_R = M.residuo_ruidoso;          // res_X -> res_ruidoso_X
  var UNID = M.unidades_residuos;
  var DOM = M.dominio_entrenamiento;
  var MARG = M.margen_extrapolacion;
  var REAL = M.realizaciones_ruido;        // {n, indice, campos}
  var N_REAL = REAL ? REAL.n : 1;
  var SENSORES = Object.keys(META.sensores);
  var BANDA = META.banda_ruido.por_residuo;

  var MOTIVOS = {
    fuera_de_rango: "fuera del dominio de entrenamiento: el clasificador no vio " +
                    "ningún punto en esta región y un bosque aleatorio extrapola " +
                    "devolviendo la hoja más parecida con toda la confianza del mundo",
    fuera_de_malla: "fuera de la malla: la consulta se sale más de un paso de nodo " +
                    "del dominio del mapa de operación y no hay estado que interpolar",
    sin_estado_estacionario: "sin estado estacionario: el modelo físico no tiene " +
                    "solución en este punto, así que no hay residuos que clasificar",
    residuos_no_disponibles: "sin residuos con ruido en este punto: la referencia " +
                    "sana del gemelo desafinado no converge en esta condición",
    entrada_invalida: "entrada inválida: algún residuo no es un número finito"
  };

  // ------------------------------------------------------------------
  // Índices y malla
  // ------------------------------------------------------------------
  function buscarCelda(eje, v, limites) {
    var n = eje.length;
    var fuera = (v < eje[0]) ? -1 : (v > eje[n - 1]) ? 1 : 0;
    var distancia = (fuera === -1) ? eje[0] - v : (fuera === 1) ? v - eje[n - 1] : 0.0;
    var rechazado = (fuera !== 0) && !!limites && (v < limites[0] || v > limites[1]);
    if (v <= eje[0]) return {i: 0, t: 0.0, fuera: fuera, distancia: distancia, rechazado: rechazado};
    if (v >= eje[n - 1]) return {i: n - 2, t: 1.0, fuera: fuera, distancia: distancia, rechazado: rechazado};
    var i = 0;
    while (i < n - 2 && eje[i + 1] < v) i++;
    return {i: i, t: (v - eje[i]) / (eje[i + 1] - eje[i]),
            fuera: 0, distancia: 0.0, rechazado: false};
  }

  function indiceSeveridad(f) {
    var sev = M.severidades, mejor = 0, d = Infinity;
    for (var k = 0; k < sev.length; k++) {
      var dk = Math.abs(sev[k] - f);
      if (dk < d) { d = dk; mejor = k; }
    }
    return mejor;
  }

  function indicePlano(iT, iQ, iClase, iSev) {
    return ((iT * M.nCargas + iQ) * M.nClases + iClase) * M.nSeveridades + iSev;
  }

  var _siempreVecino = null;
  function esSiempreVecino(c) {
    if (_siempreVecino === null) {
      _siempreVecino = {};
      var lst = M.campos_siempre_vecino || [];
      for (var k = 0; k < lst.length; k++) _siempreVecino[lst[k]] = true;
    }
    return _siempreVecino[c] === true;
  }

  // Estado crudo en un punto: interpola la malla y devuelve también el índice
  // del nodo vecino, que es el que indexa las realizaciones de ruido.
  function consultar(tAire, carga, clase, severidad) {
    var cT = buscarCelda(M.temperaturas_C, tAire, MARG.temperaturas_C);
    var cQ = buscarCelda(M.cargas, carga, MARG.cargas);
    var iC = M.clases.indexOf(clase);
    if (iC < 0) throw new Error("clase desconocida: " + clase);
    if (!(typeof severidad === "number" && severidad >= 0 && severidad <= 1)) {
      throw new Error("severidad fuera de [0, 1]: " + severidad);
    }
    if (cT.rechazado || cQ.rechazado) return null;
    var iS = (clase === "sano") ? 0 : indiceSeveridad(severidad);

    var e = [indicePlano(cT.i, cQ.i, iC, iS), indicePlano(cT.i + 1, cQ.i, iC, iS),
             indicePlano(cT.i, cQ.i + 1, iC, iS), indicePlano(cT.i + 1, cQ.i + 1, iC, iS)];
    var vecino = e[(cT.t < 0.5 ? 0 : 1) + (cQ.t < 0.5 ? 0 : 2)];
    var conv = M.discretos.convergio;
    var todosConv = conv[e[0]] && conv[e[1]] && conv[e[2]] && conv[e[3]];
    var idxCelda = ((cT.i * (M.cargas.length - 1) + cQ.i) * M.nClases + iC) * M.nSeveridades + iS;
    var uniforme = M.celda_bilineal[idxCelda] === 1;
    var bilineal = uniforme && todosConv;

    var ejesMalla = [];
    if (cT.fuera !== 0) ejesMalla.push({eje: "tAire", lado: cT.fuera, distancia: cT.distancia});
    if (cQ.fuera !== 0) ejesMalla.push({eje: "carga", lado: cQ.fuera, distancia: cQ.distancia});

    var fueraEnt = [];
    if (tAire < DOM.T_amb_C[0] || tAire > DOM.T_amb_C[1]) {
      fueraEnt.push({eje: "tAire", valor: tAire, rango: DOM.T_amb_C});
    }
    if (carga < DOM.Q_load_frac[0] || carga > DOM.Q_load_frac[1]) {
      fueraEnt.push({eje: "carga", valor: carga, rango: DOM.Q_load_frac});
    }

    var salida = {
      _nodo: vecino, _esquinas: e, _tT: cT.t, _tQ: cQ.t,
      _interpolacion: bilineal ? "bilineal" : "vecino",
      _regimen: M.regimenes[M.discretos.regimen_cod[vecino]],
      _extrapolado: ejesMalla.length > 0, _fuera_de_malla: ejesMalla,
      _fuera_de_entrenamiento: fueraEnt.length > 0, _fuera_de_entrenamiento_ejes: fueraEnt
    };
    var campos = M.datos, c;
    for (c in campos) {
      if (!Object.prototype.hasOwnProperty.call(campos, c)) continue;
      var v = campos[c];
      if (bilineal && !esSiempreVecino(c)) {
        salida[c] = (1 - cT.t) * (1 - cQ.t) * v[e[0]] + cT.t * (1 - cQ.t) * v[e[1]]
                  + (1 - cT.t) * cQ.t * v[e[2]] + cT.t * cQ.t * v[e[3]];
      } else {
        salida[c] = v[vecino];
      }
    }
    for (c in M.discretos) {
      if (!Object.prototype.hasOwnProperty.call(M.discretos, c)) continue;
      salida[c] = M.discretos[c][vecino];
    }
    return salida;
  }

  // Residuo con ruido de la realización r en el nodo dado. La realización 0
  // coincide, bit a bit, con `datos.res_ruidoso_*`.
  function residuoRuidoso(col, nodo, r) {
    if (!REAL) return null;
    return REAL.campos[MAPA_R[col]][nodo * N_REAL + r];
  }

  function realizacionDe(semilla) {
    if (semilla === undefined || semilla === null) return 0;
    var s = Math.floor(Math.abs(Number(semilla)));
    if (!isFinite(s)) return 0;
    return s % N_REAL;
  }

  // ------------------------------------------------------------------
  // Bosque
  // ------------------------------------------------------------------
  function indiceImpuras(arbol) {
    if (arbol._mapa) return arbol._mapa;
    var mapa = {};
    for (var k = 0; k < arbol.impuras.length; k++) mapa[arbol.impuras[k].h] = arbol.impuras[k].v;
    arbol._mapa = mapa;
    return mapa;
  }

  function recorrer(arbol, x) {
    var nodo = 0;
    while (arbol.izq[nodo] !== -1) {
      nodo = (x[arbol.feature[nodo]] <= arbol.umbral[nodo]) ? arbol.izq[nodo] : arbol.der[nodo];
    }
    return nodo;
  }

  function vectorEntrada(residuos) {
    var x = new Array(COLS.length);
    for (var i = 0; i < COLS.length; i++) {
      var v = residuos[COLS[i]];
      if (typeof v !== "number" || !isFinite(v)) {
        throw new Error("residuo no finito en `" + COLS[i] + "`: " + v);
      }
      // float32, como hace scikit-learn antes de recorrer los árboles.
      x[i] = Math.fround(v);
    }
    return x;
  }

  // Devuelve las probabilidades (media de las distribuciones de los árboles,
  // igual que RandomForestClassifier.predict_proba) y los VOTOS DUROS (cuántos
  // árboles tienen a cada clase como su argmax). NO son lo mismo: ver `clasificar`.
  function recorrerBosque(residuos) {
    var nC = MO.clases.length, nA = MO.arboles.length;
    var x = vectorEntrada(residuos);
    var acum = new Array(nC), votos = new Array(nC), k;
    for (k = 0; k < nC; k++) { acum[k] = 0.0; votos[k] = 0; }

    for (var a = 0; a < nA; a++) {
      var arbol = MO.arboles[a];
      var nodo = recorrer(arbol, x);
      var h = arbol.hoja[nodo];
      if (arbol.tipo_hoja[h] === 1) {
        acum[arbol.clase_pura[h]] += 1.0;      // hoja pura: exactamente 1,0
        votos[arbol.clase_pura[h]] += 1;
      } else {
        var v = indiceImpuras(arbol)[h];
        var mejor = 0;
        for (k = 0; k < nC; k++) {
          acum[k] += v[k];
          if (v[k] > v[mejor]) mejor = k;
        }
        votos[mejor] += 1;
      }
    }
    for (k = 0; k < nC; k++) acum[k] /= nA;
    return {probabilidades: acum, votos: votos, n_arboles: nA};
  }

  function clasificar(residuos) {
    var r = recorrerBosque(residuos);
    var pr = r.probabilidades, mejor = 0;
    for (var k = 1; k < pr.length; k++) if (pr[k] > pr[mejor]) mejor = k;
    var porClase = {};
    for (k = 0; k < MO.clases.length; k++) {
      porClase[MO.clases[k]] = {
        probabilidad: pr[k],
        votos: r.votos[k],
        nombre: META.clases[MO.clases[k]] ? META.clases[MO.clases[k]].nombre : MO.clases[k]
      };
    }
    return {
      clase: MO.clases[mejor],
      clase_nombre: META.clases[MO.clases[mejor]].nombre,
      clase_id: mejor,
      confianza: pr[mejor],
      probabilidades: pr,
      votos: r.votos,
      n_arboles: r.n_arboles,
      por_clase: porClase,
      nota_confianza: "`confianza` es la probabilidad de la clase ganadora, es decir " +
        "la MEDIA de las distribuciones de clase de los 100 árboles, igual que " +
        "RandomForestClassifier.predict_proba. NO es la fracción de votos: un árbol " +
        "que termina en una hoja impura aporta su distribución completa, no un voto " +
        "entero. `votos` sí son votos duros (el argmax de cada árbol) y suman 100."
    };
  }

  // ------------------------------------------------------------------
  // API pública
  // ------------------------------------------------------------------
  function dominio() {
    return {
      entrenamiento: {
        tAire_C: DOM.T_amb_C.slice(),
        hr_pct: DOM.HR_amb_pct.slice(),
        carga: DOM.Q_load_frac.slice(),
        fuente: DOM.fuente,
        ejes_comprobados: DOM.ejes_comprobados.slice()
      },
      malla: {
        tAire_C: [M.temperaturas_C[0], M.temperaturas_C[M.temperaturas_C.length - 1]],
        carga: [M.cargas[0], M.cargas[M.cargas.length - 1]],
        nodos_tAire: M.temperaturas_C.slice(),
        nodos_carga: M.cargas.slice(),
        severidades: M.severidades.slice(),
        margen_extrapolacion: {tAire_C: MARG.temperaturas_C.slice(),
                               carga: MARG.cargas.slice()},
        hr_fija_pct: M.HR_fija_pct,
        nota_hr: "Con condensador de aire la humedad no entra en el ciclo: la malla " +
                 "la fija al " + M.HR_fija_pct + " % y `hr` se valida pero no cambia " +
                 "el resultado."
      },
      clases: M.clases.slice(),
      n_realizaciones_ruido: N_REAL,
      ruido: M.ruido_malla,
      equipo: D.equipo,
      version: D.version
    };
  }

  function sensores() { return META.sensores; }
  function residuosMeta() { return META.residuos; }
  function clasesMeta() { return META.clases; }

  function rechazo(motivo, detalle) {
    return {motivo: motivo, texto: MOTIVOS[motivo], detalle: detalle || null};
  }

  function simular(opciones) {
    var o = opciones || {};
    var tAire = Number(o.tAire), carga = Number(o.carga);
    var falla = o.falla === undefined ? "sano" : o.falla;
    var severidad = (falla === "sano") ? 0 : Number(o.severidad === undefined ? 0.55 : o.severidad);
    var hr = (o.hr === undefined || o.hr === null) ? M.HR_fija_pct : Number(o.hr);
    var r = realizacionDe(o.semilla);

    var avisos = [];
    if (hr < DOM.HR_amb_pct[0] || hr > DOM.HR_amb_pct[1]) {
      avisos.push("hr = " + hr + " % está fuera del rango de entrenamiento [" +
                  DOM.HR_amb_pct[0] + ", " + DOM.HR_amb_pct[1] + "]; con condensador " +
                  "de aire no cambia el resultado, pero conviene saberlo.");
    }

    var e = consultar(tAire, carga, falla, severidad);
    var entradas = {tAire: tAire, hr: hr, carga: carga, falla: falla,
                    severidad: severidad, semilla: o.semilla === undefined ? null : o.semilla,
                    realizacion: r};

    if (e === null) {
      return {entradas: entradas, estado: null, sensores: [], residuos: [],
              residuosMapa: null, residuosLimpiosMapa: null,
              avisos: avisos, rechazo: rechazo("fuera_de_malla",
                {margen_tAire_C: MARG.temperaturas_C, margen_carga: MARG.cargas})};
    }
    if (e._extrapolado) {
      avisos.push("consulta fuera de la malla pero dentro de un paso de nodo: se sirve " +
                  "el valor del nodo del borde (" +
                  e._fuera_de_malla.map(function (x) { return x.eje; }).join(", ") + ").");
    }
    if (e.ciclado === 1) {
      avisos.push("nodo marcado como `ciclado`: zona de carga baja con defecto abierto " +
                  "documentado; la fracción de marcha de esta zona no es fiable.");
    }
    if (e.capacidad_saturada === 1) {
      avisos.push("capacidad saturada: la máquina está a plena capacidad y no alcanza " +
                  "el setpoint.");
    }
    if (e.retorno_liquido === 1) {
      avisos.push("retorno de líquido al compresor: el evaporador está sobrealimentado.");
    }

    var rech = null;
    if (e.convergio === 0) rech = rechazo("sin_estado_estacionario");
    else if (e._fuera_de_entrenamiento) {
      rech = rechazo("fuera_de_rango", {ejes: e._fuera_de_entrenamiento_ejes});
    }

    // Sensores: medido, sano predicho y desviación.
    var lista = [], i, k;
    for (i = 0; i < SENSORES.length; i++) {
      k = SENSORES[i];
      var meta = META.sensores[k];
      var medido = e["med_" + k], sano = e["sano_" + k];
      var dev = (typeof medido === "number" && typeof sano === "number") ? medido - sano : null;
      var sigma = meta.sigma_tipo === "absoluto" ? meta.sigma
                : (typeof medido === "number" ? meta.sigma * Math.abs(medido) : null);
      lista.push({
        clave: k, nombre: meta.nombre, unidad: meta.unidad, ubicacion: meta.ubicacion,
        medido: medido, sano_predicho: sano, desviacion: dev,
        sigma: sigma,
        fuera_del_ruido: (dev !== null && sigma !== null) ? Math.abs(dev) > 2 * sigma : null,
        criterio_fuera_del_ruido: "|medido − sano| > 2σ del instrumento"
      });
    }

    // Residuos: con ruido, sin ruido, signo esperado por la física.
    var firma = (META.clases[falla] && META.clases[falla].firma) || {};
    var mapa = {}, mapaLimpio = {}, resLista = [], faltan = [];
    for (i = 0; i < COLS.length; i++) {
      var col = COLS[i];
      var conRuido = REAL ? residuoRuidoso(col, e._nodo, r) : e[MAPA_R[col]];
      var sinRuido = e[col];
      if (typeof conRuido !== "number" || !isFinite(conRuido)) faltan.push(col);
      mapa[col] = conRuido;
      mapaLimpio[col] = sinRuido;
      var esperado = Object.prototype.hasOwnProperty.call(firma, col) ? firma[col] : null;
      var obs = (typeof sinRuido === "number" && isFinite(sinRuido))
              ? (sinRuido > 0 ? 1 : (sinRuido < 0 ? -1 : 0)) : null;
      var rm = META.residuos[col], bn = BANDA[col];
      var fueraBanda = (typeof conRuido === "number" && isFinite(conRuido))
                     ? Math.abs(conRuido) > bn.p95 : null;
      resLista.push({
        clave: col, nombre: rm.nombre, unidad: UNID[col],
        banda_p95: bn.p95, banda_sigma: bn.sigma,
        fuera_de_banda: fueraBanda,
        criterio_fuera_de_banda: "|residuo| > p95 del residuo en puntos sanos " +
          "(" + bn.p95.toFixed(4) + " " + (UNID[col] || "—") + "); por encima de ahi " +
          "el residuo ya no se explica por el ruido de instrumento",
        formula_variable: rm.formula_variable, sensores: rm.sensores.slice(),
        con_ruido: conRuido, sin_ruido: sinRuido,
        signo_esperado: esperado, signo_observado: obs,
        coincide: (esperado === null || obs === null) ? null
                : (esperado === 0 ? null : esperado === obs),
        caracteristico: META.clases[falla] &&
                        META.clases[falla].residuo_caracteristico === col
      });
    }
    if (rech === null && faltan.length > 0) {
      rech = rechazo("residuos_no_disponibles", {columnas: faltan});
    }

    return {
      entradas: entradas,
      estado: {
        regimen: e._regimen,
        interpolacion: e._interpolacion,
        convergio: e.convergio === 1,
        ciclado: e.ciclado === 1,
        capacidad_saturada: e.capacidad_saturada === 1,
        retorno_liquido: e.retorno_liquido === 1,
        y_capacidad: e.y_capacidad,
        T_evaporacion_C: e.T4_C,
        // T_condensacion_C es la saturación del refrigerante a P_descarga,
        // calculada con CoolProp en Python. La versión 1.0.0 ponía aquí
        // e.T3_C, que es la temperatura del LÍQUIDO subenfriado: unos 5 K por
        // debajo, y a solo 4,8 K del aire, que ningún condensador de aire da.
        T_condensacion_C: e.T_cond_sat_C,
        // La que el solver resuelve para el refrigerante. Coincide con la
        // anterior en 10 de las 11 clases; en `incondensables` es menor (unos
        // 3 K a severidad 0,55) porque el aire aporta presión parcial sin que
        // el refrigerante condense más caliente. Esa diferencia ES el síntoma.
        T_condensacion_refrigerante_C: e.T_cond_ref_C,
        T_liquido_C: e.T3_C,
        P_succion_kPa: e.P1_kPa, P_descarga_kPa: e.P2_kPa,
        T_agua_entrada_C: e.T_sec_in_ev, T_agua_salida_C: e.T_sec_out_ev,
        caudal_refrigerante_kg_s: e.m_r, caudal_agua_kg_s: e.caudal_sec_ev,
        W_elec_W: e.W_elec_W, Q_evaporador_W: e.Q_L_W, COP: e.COP,
        fraccion_marcha: e.fraccion_marcha,
        desviacion_setpoint_K: e.desviacion_setpoint,
        fuera_de_entrenamiento: e._fuera_de_entrenamiento,
        extrapolado: e._extrapolado
      },
      sensores: lista,
      residuos: resLista,
      residuosMapa: mapa,
      residuosLimpiosMapa: mapaLimpio,
      avisos: avisos,
      rechazo: rech
    };
  }

  // `entrada` puede ser el objeto que devuelve simular() —y entonces se aplican
  // todos los rechazos— o un mapa suelto {res_X: número}, y entonces solo se
  // comprueba que los once sean finitos.
  function diagnosticar(entrada, opciones) {
    var o = opciones || {};
    var conRuido = o.ruido === undefined ? true : !!o.ruido;
    var esSalida = entrada && typeof entrada === "object" && entrada.residuosMapa !== undefined;

    if (esSalida) {
      if (entrada.rechazo) {
        return {diagnostico: null, rechazo: entrada.rechazo, ruido: conRuido,
                realizacion: entrada.entradas.realizacion, entradas: entrada.entradas};
      }
      var mapa = conRuido ? entrada.residuosMapa : entrada.residuosLimpiosMapa;
      var res = clasificar(mapa);
      return {diagnostico: res, rechazo: null, ruido: conRuido,
              realizacion: conRuido ? entrada.entradas.realizacion : null,
              entradas: entrada.entradas, residuos: mapa};
    }
    try {
      var r2 = clasificar(entrada);
      return {diagnostico: r2, rechazo: null, ruido: conRuido,
              realizacion: null, residuos: entrada};
    } catch (err) {
      return {diagnostico: null, ruido: conRuido,
              rechazo: rechazo("entrada_invalida", {mensaje: String(err.message || err)})};
    }
  }

  // Persistencia: exige que las N lecturas coincidan en la misma clase.
  // Las N lecturas son las N realizaciones de ruido del MISMO punto: entre dos
  // lecturas de la misma máquina en el mismo punto de operación solo cambia el
  // ruido de instrumento. La discrepancia modelo-planta NO cambia: es un error
  // de calibración del gemelo, no ruido, así que no se promedia al repetir.
  function diagnosticarN(entrada, opciones, N) {
    var o = opciones || {};
    var n = Math.max(1, Math.min(Number(N) || 1, N_REAL));
    var base = (entrada && entrada.entradas) ? entrada.entradas : null;
    if (!base) throw new Error("diagnosticarN necesita la salida de simular()");
    if (entrada.rechazo) {
      return {N: n, decision: null, coinciden: false, rechazo: entrada.rechazo,
              lecturas: []};
    }
    // Arranca en la realización que corresponde a la semilla pedida y avanza
    // en círculo: así la LECTURA 1 es siempre, exactamente, la que devuelve
    // diagnosticar() con esa misma semilla. La versión 1.0.0 usaba 0..N-1 e
    // ignoraba la semilla, de modo que la primera lectura de diagnosticarN no
    // era la que el usuario acababa de ver.
    var r0 = realizacionDe(base.semilla);
    var lecturas = [], clases = {}, i;
    for (i = 0; i < n; i++) {
      var sim = simular({tAire: base.tAire, hr: base.hr, carga: base.carga,
                         falla: base.falla, severidad: base.severidad,
                         semilla: (r0 + i) % N_REAL});
      if (sim.rechazo) {
        return {N: n, decision: null, coinciden: false, rechazo: sim.rechazo, lecturas: []};
      }
      var d = clasificar(sim.residuosMapa);
      lecturas.push({realizacion: (r0 + i) % N_REAL, clase: d.clase, clase_nombre: d.clase_nombre,
                     confianza: d.confianza, votos: d.votos});
      clases[d.clase] = (clases[d.clase] || 0) + 1;
    }
    var primera = lecturas[0].clase;
    var todas = lecturas.every(function (l) { return l.clase === primera; });
    return {
      N: n,
      lecturas: lecturas,
      coinciden: todas,
      decision: todas ? primera : null,
      decision_nombre: todas ? META.clases[primera].nombre : null,
      conteo_por_clase: clases,
      rechazo: null,
      politica: "se emite diagnóstico solo si las " + n + " lecturas coinciden en la " +
                "misma clase; si no, no se emite (se mantiene la observación)",
      realizacion_inicial: r0,
      nota: "las " + n + " lecturas son " + n + " realizaciones de ruido del mismo " +
            "punto, empezando en la que marca la semilla (" + r0 + ") y avanzando " +
            "en círculo. La lectura 1 coincide con diagnosticar() a esa semilla. " +
            "Máximo " + N_REAL + "."
    };
  }

  return {
    version: D.version,
    equipo: D.equipo,
    dominio: dominio,
    simular: simular,
    diagnosticar: diagnosticar,
    diagnosticarN: diagnosticarN,
    sensores: sensores,
    residuos: residuosMeta,
    clases: clasesMeta,
    banda: function () { return META.banda_ruido; },
    motivos: MOTIVOS,
    // utilidades de bajo nivel, por si el modelo 3D las necesita
    _consultar: consultar,
    _clasificar: clasificar,
    _nRealizaciones: N_REAL
  };
})();

if (typeof window !== "undefined") { window.FDD = FDD; }
if (typeof module !== "undefined" && module.exports) { module.exports = FDD; }
