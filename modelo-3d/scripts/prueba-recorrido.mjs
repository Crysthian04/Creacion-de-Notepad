// C8 · A: las dos tuberías de RF-01 a EV-02 van paralelas y nunca se cruzan.
// C10 · A: y lo mismo las de RF-02 y RF-03 (mismo trazador), que se ven en los
// pasos de las líneas: ningún cruce entre NINGUNO de los tres circuitos, y
// ningún tramo oblicuo en ninguna tubería.
// Proyectadas en planta (x, z), ningún tramo del líquido toca un tramo de la
// succión, y en los tramos que comparten la separación entre ejes está entre
// 0,10 y 0,25 m. Se mide en los pasos que dibujan el circuito (escena 1) y en
// el de las líneas de la escena 2, sobre una copia aislada del HTML.
// Uso:  node scripts/prueba-recorrido.mjs

import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { copiaAislada, vigilarPeticiones } from './aislado.mjs';

const exigir = createRequire(import.meta.url);
const { chromium } = exigir(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const COPIA = await copiaAislada(join(raiz, 'Modelo3D_KFC_GrupoA.html'));

let fallos = 0;
const comprobar = (que, ok, detalle = '') => {
  if (!ok) fallos++;
  console.log(`  ${ok ? 'OK  ' : 'MAL '}${que}${detalle ? '  ' + detalle : ''}`);
};

// --- geometría en planta ---------------------------------------------------
const planta = p => [p[0], p[2]];
const tramos = pts => {
  const t = [];
  for (let i = 0; i + 1 < pts.length; i++) t.push([planta(pts[i]), planta(pts[i + 1])]);
  return t;
};
const resta = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cruz = (a, b) => a[0] * b[1] - a[1] * b[0];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Distancia de un punto a un tramo (en planta). */
function puntoTramo(p, [a, b]) {
  const ab = resta(b, a), l2 = ab[0] ** 2 + ab[1] ** 2;
  if (l2 < 1e-12) return dist(p, a);
  const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / l2));
  return dist(p, [a[0] + u * ab[0], a[1] + u * ab[1]]);
}
/** Distancia mínima entre dos tramos (0 si se cortan). */
function tramoTramo(s1, s2) {
  const [a, b] = s1, [c, d] = s2;
  const r = resta(b, a), s = resta(d, c), den = cruz(r, s);
  if (Math.abs(den) > 1e-12) {
    const t = cruz(resta(c, a), s) / den, u = cruz(resta(c, a), r) / den;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return 0;
  }
  return Math.min(puntoTramo(a, s2), puntoTramo(b, s2), puntoTramo(c, s1), puntoTramo(d, s1));
}
const aPolilinea = (p, pts) => Math.min(...tramos(pts).map(t => puntoTramo(p, t)));

// --- los pasos ---------------------------------------------------------------
const navegador = await chromium.launch();
const p = await navegador.newPage({ viewport: { width: 1280, height: 720 } });
const errores = [], ajenas = [];
p.on('pageerror', e => errores.push(e.message));
vigilarPeticiones(p, COPIA.url, ajenas);
await p.goto(COPIA.url, { waitUntil: 'load', timeout: 60000 });
await p.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 60000 });
await p.evaluate(() => window.__modelo.animar(false));

const pasos = await p.evaluate(() => window.__modelo.lista.map((x, i) => ({ i, e: x.escena.n,
  c: !!(x.paso && x.paso.muestra && x.paso.muestra.local && x.paso.muestra.local.circuito),
  l: !!(x.paso && x.paso.muestra && x.paso.muestra.lineas) }))
  .filter(x => x.c || (x.e === 2 && x.l)));
comprobar('hay pasos que dibujan el circuito', pasos.length > 0, `${pasos.length} pasos`);

for (const paso of pasos) {
  await p.evaluate(k => window.__modelo.irAPaso(k), paso.i);
  await p.waitForTimeout(150);
  const todo = await p.evaluate(() => window.__modelo.circuito());
  const nombre = `escena ${paso.e}, paso ${paso.i}`;
  if (!todo) { comprobar(`${nombre}: hay circuito`, false); continue; }
  // En los pasos de las líneas se ven los tres; en los del ciclo, solo RF-01.
  const circuitos = [todo, ...(paso.l ? todo.otros : [])];
  if (paso.l) {
    comprobar(`${nombre}: se dibujan RF-01, RF-02 y RF-03`, todo.otrosVisibles && circuitos.length === 3,
              circuitos.map(c => c.equipo).join(', '));
    comprobar(`${nombre}: solo RF-01 está confirmado (los otros, en tono apagado)`,
              circuitos.map(c => c.confirmado).join() === 'true,false,false');
  }
  for (const info of circuitos) {
    const quien = `${nombre}, ${info.equipo}`;
    // 1. En planta, ningún tramo del líquido toca uno de la succión. Se exige
    // una holgura mínima (la suma de los radios ya da 0,135 m; aquí, 5 cm).
    let minimo = Infinity, donde = '';
    tramos(info.liquido).forEach((a, i) => tramos(info.succion).forEach((b, j) => {
      const d = tramoTramo(a, b);
      if (d < minimo) { minimo = d; donde = `líquido ${i} / succión ${j}`; }
    }));
    comprobar(`${quien}: en planta no se cruzan`, minimo > 0.05,
              `distancia mínima ${minimo.toFixed(3)} m (${donde})`);
    // 2. En los tramos compartidos, separación entre 0,10 y 0,25 m, medida en
    // el punto medio de cada tramo del líquido. En los vértices de las
    // esquinas no: de esquina a esquina hay 0,20 × √2, y eso no es separación.
    const muestras = [];
    info.liquidoComun.forEach((v, i) => {
      if (i + 1 < info.liquidoComun.length) {
        const w = info.liquidoComun[i + 1];
        muestras.push([(v[0] + w[0]) / 2, (v[2] + w[2]) / 2]);
      }
    });
    const seps = muestras.map(m => aPolilinea(m, info.succionComun));
    const sMin = Math.min(...seps), sMax = Math.max(...seps);
    comprobar(`${quien}: separación en los tramos comunes entre 0,10 y 0,25 m`,
              sMin >= 0.10 && sMax <= 0.25, `de ${sMin.toFixed(3)} a ${sMax.toFixed(3)} m`);
    // 3. Ningún tramo oblicuo: ni en los comunes ni en el resto (C10 · A1).
    const oblicuos = [];
    for (const [nom, pts] of [['líquido', info.liquido], ['succión', info.succion]]) {
      for (let i = 0; i + 1 < pts.length; i++) {
        const d = [0, 1, 2].filter(k => Math.abs(pts[i + 1][k] - pts[i][k]) > 1e-6);
        if (d.length > 1) oblicuos.push(`${nom} ${i}`);
      }
    }
    comprobar(`${quien}: todos los tramos en ángulo recto`, oblicuos.length === 0, oblicuos.join(','));
  }
  // 4. Entre circuitos distintos, ningún cruce en planta.
  let entre = Infinity, cual = '';
  for (let a = 0; a < circuitos.length; a++) for (let b = a + 1; b < circuitos.length; b++) {
    for (const ta of tramos(circuitos[a].liquido).concat(tramos(circuitos[a].succion)))
      for (const tb of tramos(circuitos[b].liquido).concat(tramos(circuitos[b].succion))) {
        const d = tramoTramo(ta, tb);
        if (d < entre) { entre = d; cual = `${circuitos[a].equipo} / ${circuitos[b].equipo}`; }
      }
  }
  if (circuitos.length > 1) {
    comprobar(`${nombre}: ningún circuito cruza a otro en planta`, entre > 0.05,
              `distancia mínima ${entre.toFixed(3)} m (${cual})`);
  }
}

comprobar('sin errores de consola', errores.length === 0, errores.join(' | '));
comprobar('ningún archivo pedido además del HTML', ajenas.length === 0, ajenas.join(' | '));
await navegador.close();
await COPIA.borrar();
console.log('\n' + (fallos === 0 ? 'TODAS LAS COMPROBACIONES PASAN' : fallos + ' FALLAN'));
process.exit(fallos === 0 ? 0 : 1);
