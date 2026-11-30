// Escena 4 con más fuerza (C7 · E): el bosque de 100 árboles y los sensores
// vivos. Cuatro llamadas de dibujo en total: árboles, su grada, barras y
// flechas.
//
// E1 · EL BOSQUE. 100 arbolitos en cuadrícula de 10 × 10, junto a la
// enfriadora. Cada uno se pinta del color de la clase que vota (VOTO DURO, el
// mismo de las 100 casillas del panel). El motor devuelve cuántos árboles
// votan cada clase, no cuál vota cuál: por eso los árboles van ORDENADOS POR
// CLASE, en el mismo orden que las casillas, y la leyenda lo dice. Sin
// lectura, todos en gris. La proporción de árboles NO es la confianza: la
// confianza es predict_proba (la media de las distribuciones de los árboles),
// y eso solo lo dice el panel.
//
// E2 · LOS SENSORES VIVOS. Sobre cada componente, una barra vertical por cada
// uno de los once residuos: la altura es el residuo dividido entre su banda
// p95 (en valor absoluto), verde dentro de la banda y ámbar fuera, con una
// flecha ▲ o ▼ según el signo. Los valores son EXACTAMENTE los del panel (los mismos
// `con_ruido` o `sin_ruido` del motor), y con R cambian con él.

import * as THREE from 'three';
import { fusionar } from '../app/fusionar.js';

/** Sobre qué componente va cada residuo. Los que combinan varios sensores
 *  van sobre el componente principal (condensador o evaporador). */
export const COMPONENTE_DE_RESIDUO = {
  res_SH_total: 'compresor', res_SH_des: 'compresor', res_rp: 'compresor',
  res_SC: 'condensador', res_split_cond: 'condensador', res_dT_air_cd: 'condensador',
  res_SH_evap: 'evaporador', res_approach_ev: 'evaporador', res_dT_agua_ev: 'evaporador',
  res_COP: 'evaporador', res_kW_TR: 'evaporador',
};

const LADO = 10;                 // 10 × 10 árboles
// C8 · C2: árboles un poco más separados; C8 · C3: barras dos o tres veces
// más gruesas y altas (a 720p casi no se veían).
const PASO = 0.32;               // separación entre árboles, en unidades
const ALTO_BANDA = 0.34;         // altura de la barra cuando el cociente es 1
const TOPE = 4;                  // cociente máximo dibujado (la barra se corta)
const ANCHO_BARRA = 0.26, HUECO_BARRA = 0.38;

/**
 * `sitios`: dónde se plantan las filas de barras de cada componente y el
 * bosque, en coordenadas de la escena 4 (las mismas que sus anclas, sin el
 * desplazamiento del banco).
 */
export function crearBosque(sitios) {
  const raiz = new THREE.Group();
  raiz.name = 'bosque-y-barras';

  // --- E1: los árboles (tronco y copa fusionados en una geometría) --------
  // Un cono sobre un tronco corto y más oscuro: se lee como árbol, no como
  // pincho. El tronco oscurece el color de la clase con un color por vértice.
  const tronco = new THREE.CylinderGeometry(0.024, 0.03, 0.08, 6);
  tronco.translate(0, 0.04, 0);
  const copa = new THREE.ConeGeometry(0.11, 0.22, 10);
  copa.translate(0, 0.08 + 0.11, 0);
  const pintar = (g, k) => g.setAttribute('color', new THREE.Float32BufferAttribute(
    new Array(g.getAttribute('position').count * 3).fill(k), 3));
  pintar(tronco, 0.35); pintar(copa, 1.0);
  const geoArbol = fusionar([tronco, copa]);
  const matArbol = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, vertexColors: true });
  const arboles = new THREE.InstancedMesh(geoArbol, matArbol, LADO * LADO);
  const m4 = new THREE.Matrix4();
  // En GRADA: cada fila, más atrás y más alta que la anterior. La cámara de
  // la escena 4 está a media unidad del suelo y una cuadrícula plana se veía
  // de canto, como una sola fila.
  const SUBE = 0.06;
  for (let i = 0; i < LADO * LADO; i++) {
    const fila = Math.floor(i / LADO), col = i % LADO;
    m4.makeTranslation(sitios.bosque.x + (col - (LADO - 1) / 2) * PASO,
                       sitios.bosque.y + fila * SUBE,
                       sitios.bosque.z + ((LADO - 1) / 2 - fila) * PASO);
    arboles.setMatrixAt(i, m4);
  }
  raiz.add(arboles);
  // La grada: un escalón por fila, en una sola geometría.
  const escalones = [];
  for (let f = 0; f < LADO; f++) {
    const g = new THREE.BoxGeometry(LADO * PASO + 0.1, sitios.bosque.y + f * SUBE + 0.001, PASO);
    g.translate(sitios.bosque.x, (sitios.bosque.y + f * SUBE) / 2,
                sitios.bosque.z + ((LADO - 1) / 2 - f) * PASO);
    escalones.push(g);
  }
  // Y la base de cada fila de barras (C8 · C3), en la misma geometría: no
  // cuesta ninguna llamada más.
  const nPorComp = {};
  for (const k of Object.keys(COMPONENTE_DE_RESIDUO)) {
    nPorComp[COMPONENTE_DE_RESIDUO[k]] = (nPorComp[COMPONENTE_DE_RESIDUO[k]] || 0) + 1;
  }
  for (const [comp, n] of Object.entries(nPorComp)) {
    const g = new THREE.BoxGeometry(n * HUECO_BARRA + 0.12, 0.07, ANCHO_BARRA + 0.2);
    g.translate(sitios[comp].x, sitios[comp].y - 0.035, sitios[comp].z);
    escalones.push(g);
  }
  const matGrada = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
  const grada = new THREE.Mesh(fusionar(escalones), matGrada);
  raiz.add(grada);

  // --- E2: barras y flechas (11 de cada) --------------------------------
  const claves = Object.keys(COMPONENTE_DE_RESIDUO);
  const geoBarra = new THREE.BoxGeometry(ANCHO_BARRA, 1, ANCHO_BARRA);
  geoBarra.translate(0, 0.5, 0);
  const matBarra = new THREE.MeshBasicMaterial();
  const barras = new THREE.InstancedMesh(geoBarra, matBarra, claves.length);
  const geoFlecha = new THREE.ConeGeometry(0.17, 0.28, 4);
  const matFlecha = new THREE.MeshBasicMaterial();
  const flechas = new THREE.InstancedMesh(geoFlecha, matFlecha, claves.length);
  raiz.add(barras, flechas);

  // Dónde va la base de cada barra: en fila sobre su componente.
  const base = {};
  const porComp = {};
  for (const k of claves) (porComp[COMPONENTE_DE_RESIDUO[k]] ||= []).push(k);
  for (const [comp, lista] of Object.entries(porComp)) {
    lista.forEach((k, j) => {
      base[k] = new THREE.Vector3(sitios[comp].x + (j - (lista.length - 1) / 2) * HUECO_BARRA,
                                  sitios[comp].y, sitios[comp].z);
    });
  }

  let estado = { votos: null, barras: [] };
  let tema = null;
  const c = new THREE.Color();
  const q = new THREE.Quaternion(), qAbajo = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);

  /** Árbol i → índice de la clase que vota, en el orden de las casillas. */
  function claseDeCadaArbol(votos) {
    const sal = [];
    votos.forEach((n, k) => { for (let j = 0; j < n; j++) sal.push(k); });
    return sal;
  }

  function pintarArboles() {
    if (!tema) return;
    const cls = estado.votos ? claseDeCadaArbol(estado.votos.votos) : null;
    for (let i = 0; i < LADO * LADO; i++) {
      const nombre = cls ? estado.votos.clases[cls[i]] : null;
      arboles.setColorAt(i, c.set(nombre ? tema.clases[nombre] : tema.linea));
    }
    arboles.instanceColor.needsUpdate = true;
  }

  function pintarBarras() {
    if (!tema) return;
    const porClave = Object.fromEntries(estado.barras.map(b => [b.clave, b]));
    claves.forEach((k, i) => {
      const b = porClave[k];
      const p = base[k];
      if (!b) {
        // Sin lectura: barras a cero y sin flecha.
        m4.compose(p, q, new THREE.Vector3(1, 0.0001, 1));
        barras.setMatrixAt(i, m4);
        flechas.setMatrixAt(i, m4.makeScale(0, 0, 0));
        return;
      }
      const h = Math.min(Math.abs(b.cociente), TOPE) * ALTO_BANDA;
      m4.compose(p, q, new THREE.Vector3(1, Math.max(h, 0.002), 1));
      barras.setMatrixAt(i, m4);
      const fuera = Math.abs(b.cociente) > 1;
      barras.setColorAt(i, c.set(fuera ? tema.alarma : tema.cerrado));
      // ▲ si el residuo es positivo, ▼ si es negativo, encima de la barra.
      m4.compose(new THREE.Vector3(p.x, p.y + h + 0.2, p.z), b.valor < 0 ? qAbajo : q,
                 new THREE.Vector3(1, 1, 1));
      flechas.setMatrixAt(i, m4);
      flechas.setColorAt(i, c.set(fuera ? tema.alarma : tema.cerrado));
    });
    for (const im of [barras, flechas]) {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
  }

  return {
    raiz,
    /** Votos duros de UNA lectura: {clases, votos}; null = sin lectura (gris). */
    votos(v) { estado.votos = v; pintarArboles(); },
    /**
     * Los once residuos de la lectura en pantalla: [{clave, valor, p95}].
     * Vacío = sin lectura.
     */
    residuos(lista) {
      estado.barras = (lista || []).map(r => ({ clave: r.clave, valor: r.valor,
        p95: r.p95, cociente: r.valor / r.p95 }));
      pintarBarras();
    },
    aplicarTema(t) {
      tema = t;
      matArbol.color.setRGB(1, 1, 1);
      matBarra.color.setRGB(1, 1, 1);
      matFlecha.color.setRGB(1, 1, 1);
      matGrada.color.set(t.aislante);
      // Crea los colores por instancia antes del primer dibujo.
      for (let i = 0; i < claves.length; i++) {
        barras.setColorAt(i, c.set(t.cerrado));
        flechas.setColorAt(i, c.set(t.cerrado));
      }
      pintarArboles();
      pintarBarras();
    },
    /** Para las pruebas: el color de cada árbol y la altura de cada barra. */
    info() {
      const cls = estado.votos ? claseDeCadaArbol(estado.votos.votos) : null;
      return {
        arboles: cls ? cls.map(k => estado.votos.clases[k]) : null,
        colores: Array.from({ length: LADO * LADO }, (_, i) => {
          arboles.getColorAt(i, c); return '#' + c.getHexString();
        }),
        barras: claves.map((k, i) => {
          barras.getMatrixAt(i, m4);
          const e = new THREE.Vector3(); m4.decompose(new THREE.Vector3(), new THREE.Quaternion(), e);
          const b = estado.barras.find(x => x.clave === k);
          return { clave: k, alto: e.y, cociente: b ? b.cociente : null,
                   esperado: b ? Math.min(Math.abs(b.cociente), TOPE) * ALTO_BANDA : 0 };
        }),
        altoBanda: ALTO_BANDA, tope: TOPE,
      };
    },
  };
}
