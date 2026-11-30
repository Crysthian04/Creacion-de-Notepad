// Escena 4: los sensores vivos (C7 · E2, C8 · C3). Tres llamadas de dibujo:
// las bases de las filas, las barras y las flechas.
//
// C9 · A: la cuadrícula de 100 conos de C7 · E1 se quitó. El bosque del modelo
// es ahora `abetos.js`: un abeto por árbol de decisión, detrás de la máquina.
//
// LOS SENSORES VIVOS. Sobre cada componente, una barra vertical por cada
// uno de los once residuos: la altura es el residuo dividido entre su banda
// p95 (en valor absoluto), verde dentro de la banda y ámbar fuera, con una
// flecha ▲ o ▼ según el signo. Los valores son EXACTAMENTE los del panel (los mismos
// `con_ruido` o `sin_ruido` del motor), y con R cambian con él.

import * as THREE from 'three';
import { fusionar } from '../app/fusionar.js';
import { conLuzPropia } from '../app/luzPropia.js';

/** Sobre qué componente va cada residuo. Los que combinan varios sensores
 *  van sobre el componente principal (condensador o evaporador). */
export const COMPONENTE_DE_RESIDUO = {
  res_SH_total: 'compresor', res_SH_des: 'compresor', res_rp: 'compresor',
  res_SC: 'condensador', res_split_cond: 'condensador', res_dT_air_cd: 'condensador',
  res_SH_evap: 'evaporador', res_approach_ev: 'evaporador', res_dT_agua_ev: 'evaporador',
  res_COP: 'evaporador', res_kW_TR: 'evaporador',
};

// C8 · C3: barras dos o tres veces más gruesas y altas (a 720p casi no se
// veían).
const ALTO_BANDA = 0.34;         // altura de la barra cuando el cociente es 1
const TOPE = 4;                  // cociente máximo dibujado (la barra se corta)
const ANCHO_BARRA = 0.26, HUECO_BARRA = 0.38;

/**
 * `sitios`: dónde se plantan las filas de barras de cada componente, en
 * coordenadas de la escena 4 (las mismas que sus anclas, sin el
 * desplazamiento del banco).
 */
export function crearBosque(sitios) {
  const raiz = new THREE.Group();
  raiz.name = 'barras';

  const escalones = [];
  const m4 = new THREE.Matrix4();
  // La base de cada fila de barras (C8 · C3), las tres en una geometría.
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
  const luzBases = conLuzPropia(matGrada);
  const bases = new THREE.Mesh(fusionar(escalones), matGrada);
  raiz.add(bases);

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

  let estado = { barras: [] };
  let tema = null;
  const c = new THREE.Color();
  const q = new THREE.Quaternion(), qAbajo = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);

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
    /**
     * Los once residuos de la lectura en pantalla: [{clave, valor, p95}].
     * Vacío = sin lectura.
     */
    residuos(lista) {
      estado.barras = (lista || []).map(r => ({ clave: r.clave, valor: r.valor,
        p95: r.p95, cociente: r.valor / r.p95 }));
      pintarBarras();
    },
    /** C10 · C3: las bases, con luz propia de noche (las barras ya son planas). */
    luzPropia(n) { luzBases.value = 0.5 * n; },
    aplicarTema(t) {
      tema = t;
      matBarra.color.setRGB(1, 1, 1);
      matFlecha.color.setRGB(1, 1, 1);
      matGrada.color.set(t.aislante);
      // Crea los colores por instancia antes del primer dibujo.
      for (let i = 0; i < claves.length; i++) {
        barras.setColorAt(i, c.set(t.cerrado));
        flechas.setColorAt(i, c.set(t.cerrado));
      }
      pintarBarras();
    },
    /** Para las pruebas: la altura de cada barra. */
    info() {
      return {
        barras: claves.map((k, i) => {
          barras.getMatrixAt(i, m4);
          const e = new THREE.Vector3(); m4.decompose(new THREE.Vector3(), new THREE.Quaternion(), e);
          const b = estado.barras.find(x => x.clave === k);
          return { clave: k, alto: e.y, cociente: b ? b.cociente : null,
                   centro: [base[k].x, base[k].y + e.y / 2, base[k].z + ANCHO_BARRA / 2],
                   fuera: b ? Math.abs(b.cociente) > 1 : null,
                   esperado: b ? Math.min(Math.abs(b.cociente), TOPE) * ALTO_BANDA : 0 };
        }),
        altoBanda: ALTO_BANDA, tope: TOPE,
      };
    },
  };
}
