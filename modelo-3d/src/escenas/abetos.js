// C9 · A: EL BOSQUE DEL MODELO. Detrás de la enfriadora, en un claro, un abeto
// por cada árbol de decisión de `FDD_DATOS.modelo.arboles`: ni uno más.
//
//   - Cuántos: los del modelo (100). La extensión del bosque sale de cómo se
//     reparten, no de añadir árboles.
//   - Altura: PROPORCIONAL al número de nodos de su árbol (713 a 1 259). La
//     profundidad no se usa: todos llegan a 16.
//   - Color: el de la clase que vota ESE árbol en la lectura a la vista (lo
//     calcula `votosPorArbol` de fdd.js con la regla del motor). Sin lectura,
//     gris verdoso apagado.
//   - Dónde: reparto de Poisson (disco) con semilla fija, de unos 3 a unos
//     25 m detrás del bastidor, sin pisar el edificio. Es dibujo: no mide nada.
//
// Una especie: abeto de tres pisos cónicos, tronco corto y nieve en la punta
// de cada piso. Tres llamadas de dibujo: copas (color por instancia), troncos
// y nieve. Sin sombras: no cuestan llamadas de más.

import * as THREE from 'three';
import { fusionar } from '../app/fusionar.js';
import { conLuzPropia } from '../app/luzPropia.js';
import { BOSQUE_MODELO as B, ESCALA_BANCO } from '../datos/bosqueModelo.js';

/** Generador con semilla (mulberry32): el bosque es siempre el mismo. */
function generador(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Reparto de Poisson por lanzamiento de dardos: se prueban puntos al azar
 * (con semilla) y se acepta el que queda a `r` o más de todos los demás y
 * fuera del hueco del edificio. Para en cuanto hay `n`.
 */
export function repartir(n, { x0, x1, z0, z1 }, r, fuera, azar) {
  const pts = [];
  for (let intento = 0; intento < 200000 && pts.length < n; intento++) {
    const x = x0 + azar() * (x1 - x0), z = z0 + azar() * (z1 - z0);
    if (fuera(x, z)) continue;
    if (pts.every(p => (p.x - x) ** 2 + (p.z - z) ** 2 >= r * r)) pts.push({ x, z });
  }
  if (pts.length < n) throw new Error(`el claro solo admite ${pts.length} abetos de ${n}`);
  return pts;
}

/** Geometría de un abeto de altura 1: troncos, copas y nieve, por separado. */
function geometrias() {
  const C = B.copa;
  const tronco = new THREE.CylinderGeometry(0.035, 0.05, C.tronco + C.pisos[0][0], 6, 1, true);
  tronco.translate(0, (C.tronco + C.pisos[0][0]) / 2, 0);
  const copas = [], nieves = [];
  for (const [base, alto, radio] of C.pisos) {
    const r = C.radio * radio;
    const y0 = C.tronco + base;
    const cono = new THREE.ConeGeometry(r, alto, 8, 1, false);
    cono.translate(0, y0 + alto / 2, 0);
    copas.push(cono);
    // La nieve: la punta del mismo cono, un poco más ancha, sin base (queda
    // dentro de la copa).
    const k = C.nieve;
    const punta = new THREE.ConeGeometry(r * k * 1.08, alto * k * 1.02, 8, 1, true);
    punta.translate(0, y0 + alto - (alto * k) / 2 + 0.004, 0);
    nieves.push(punta);
  }
  return { tronco: fusionar([tronco]), copa: fusionar(copas), nieve: fusionar(nieves) };
}

/**
 * `arboles`: [{nodos, profundidad}] de cada árbol del modelo, en su orden.
 * `fondo`: z (local de la escena 4) de la cara de atrás del bastidor.
 * `hueco`: {x0, x1, z0, z1} del edificio (local), con su margen.
 */
export function crearAbetos({ arboles, fondo, hueco }) {
  const raiz = new THREE.Group();
  raiz.name = 'bosque-del-modelo';
  const N = arboles.length;
  const U = ESCALA_BANCO;
  const zona = {
    x0: -B.anchoM / 2 * U, x1: B.anchoM / 2 * U,
    z0: fondo - B.hastaM * U, z1: fondo - B.desdeM * U,
  };
  const enHueco = (x, z) => x > hueco.x0 && x < hueco.x1 && z > hueco.z0 && z < hueco.z1;
  const azar = generador(B.semilla);
  const sitios = repartir(N, zona, B.separacionM * U, enHueco, azar);

  const g = geometrias();
  const mats = {
    copa: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }),
    tronco: new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }),
    nieve: new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0 }),
  };
  // C10 · C3: luz propia de noche, del color de cada copa.
  const luz = { copa: conLuzPropia(mats.copa), tronco: conLuzPropia(mats.tronco), nieve: conLuzPropia(mats.nieve) };
  const copas = new THREE.InstancedMesh(g.copa, mats.copa, N);
  const troncos = new THREE.InstancedMesh(g.tronco, mats.tronco, N);
  const nieves = new THREE.InstancedMesh(g.nieve, mats.nieve, N);
  copas.name = 'abetos-copas';

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), arriba = new THREE.Vector3(0, 1, 0);
  const datos = arboles.map((a, i) => {
    const alto = a.nodos * B.metrosPorNodo * U;     // proporcional a los nodos
    const s = sitios[i];
    q.setFromAxisAngle(arriba, azar() * Math.PI * 2);
    m4.compose(new THREE.Vector3(s.x, 0, s.z), q, new THREE.Vector3(alto, alto, alto));
    for (const im of [copas, troncos, nieves]) im.setMatrixAt(i, m4);
    return { i, x: s.x, z: s.z, alto, altoM: alto / U, nodos: a.nodos, profundidad: a.profundidad };
  });
  for (const im of [copas, troncos, nieves]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    im.castShadow = false; im.receiveShadow = false;
  }
  raiz.add(troncos, copas, nieves);

  let tema = null;
  let votos = null;            // índice de clase por árbol, o null
  let clases = null;
  const c = new THREE.Color();

  function pintar() {
    if (!tema) return;
    for (let i = 0; i < N; i++) {
      copas.setColorAt(i, c.set(votos ? tema.clases[clases[votos[i]]] : tema.arbolSinLectura));
    }
    copas.instanceColor.needsUpdate = true;
  }

  const rayo = new THREE.Raycaster(), punto = new THREE.Vector2();
  const caja = new THREE.Box3();
  for (const d of datos) {
    caja.expandByPoint(new THREE.Vector3(d.x, 0, d.z));
    caja.expandByPoint(new THREE.Vector3(d.x, d.alto, d.z));
  }

  return {
    raiz, datos,
    /** La caja del bosque, en coordenadas locales de la escena 4. */
    caja: caja.clone(),
    /** El voto de cada árbol (índices de clase) y los nombres de las clases; null = sin lectura. */
    votos(porArbol, nombres) { votos = porArbol; clases = nombres; pintar(); },
    /** C10 · C3: de noche (n de 0 a 1), las copas no bajan de su color. */
    luzPropia(n) { luz.copa.value = 0.85 * n; luz.tronco.value = 0.4 * n; luz.nieve.value = 0.3 * n; },
    aplicarTema(t) {
      tema = t;
      mats.copa.color.setRGB(1, 1, 1);
      mats.tronco.color.set(t.troncoAbeto);
      mats.nieve.color.set(t.nieve);
      pintar();
    },
    /**
     * C10 · C3: qué copa se ve de verdad en (x, y): lo primero que encuentra
     * el rayo en TODA la escena (ni la máquina delante, ni un tronco, ni la
     * nieve de la punta). null si no es una copa.
     */
    queSeVe(x, y, camara, escena) {
      punto.set(x, y);
      rayo.setFromCamera(punto, camara);
      rayo.params.Points = { threshold: 1e-6 };
      const h = rayo.intersectObjects(escena.children, true)
        .find(o => o.object.visible && !o.object.isSprite && !o.object.isPoints);
      return h && h.object === copas ? h.instanceId : null;
    },
    /** El abeto bajo el ratón (coordenadas normalizadas), o null. */
    arbolEn(x, y, camara) {
      if (!raiz.visible || !raiz.parent || !raiz.parent.visible) return null;
      punto.set(x, y);
      rayo.setFromCamera(punto, camara);
      const h = rayo.intersectObject(copas, false)[0] || rayo.intersectObject(troncos, false)[0];
      return h ? h.instanceId : null;
    },
    /** Para las pruebas: el color de cada abeto, su voto, su altura y sus nodos. */
    info() {
      return {
        n: N,
        votos: votos ? votos.slice() : null,
        clases: votos ? votos.map(k => clases[k]) : null,
        colores: Array.from({ length: N }, (_, i) => { copas.getColorAt(i, c); return '#' + c.getHexString(); }),
        alturas: datos.map(d => d.alto), nodos: datos.map(d => d.nodos),
        sitios: datos.map(d => [d.x, d.z]),
        zona, hueco,
      };
    },
  };
}
