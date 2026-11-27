// Capturas de cada paso a 1280 x 720, medición de fps y comprobación del
// tamaño de letra. Escribe MEDICIONES.md.
//
// La regla del prompt es que TODO el texto mida 24 px o más EN LA CAPTURA A
// 1280 x 720. Aquí no se razona sobre ella: se mide en el navegador.
//
// Uso:  node scripts/capturas.mjs

// Playwright está instalado en el contenedor, fuera de este node_modules, así
// que se resuelve por su ruta en lugar de por nombre: un `import 'playwright'`
// se para en el node_modules local y no sigue buscando.
import { createRequire } from 'node:module';
const exigir = createRequire(import.meta.url);
const rutaPW = process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright';
const { chromium } = exigir(rutaPW);
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const r = p => join(raiz, p);
const ARCHIVO = 'file://' + r('Modelo3D_KFC_GrupoA.html');
const MINIMO = 24;

/** Tamaño de letra efectivo de cada texto visible, en píxeles de la captura. */
const medirTextos = () => {
  const esc = Number(document.getElementById('escenario').dataset.escala || 1);
  const malos = [], vistos = [];
  const visible = el => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0.05;
  };
  // HTML. Los nodos de dentro de un <svg> se saltan aquí: su escala lleva
  // además la del viewBox, y se miden más abajo. (En SVG, `className` es un
  // SVGAnimatedString, no una cadena; por eso el nombre se saca con getAttribute.)
  const nombre = el => el.id || (typeof el.className === 'string' ? el.className : '') ||
                       el.getAttribute?.('class') || el.tagName;
  for (const el of document.querySelectorAll('#escenario *')) {
    if (el.ownerSVGElement || el.tagName.toLowerCase() === 'svg') continue;
    const propio = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!propio || !visible(el)) continue;
    const px = parseFloat(getComputedStyle(el).fontSize) * esc;
    vistos.push({ tipo: 'html', sel: nombre(el), px });
    if (px < 24) malos.push({ tipo: 'html', sel: nombre(el), px,
                              texto: el.textContent.trim().slice(0, 40) });
  }
  // SVG: su escala es la del escenario por la del viewBox
  const svg = document.querySelector('.svg2d');
  if (svg && visible(svg)) {
    const vb = svg.viewBox.baseVal;
    const cr = svg.getBoundingClientRect();
    const k = Math.min(cr.width / vb.width, cr.height / vb.height);
    for (const t of svg.querySelectorAll('text')) {
      if (!t.textContent.trim()) continue;
      const px = parseFloat(getComputedStyle(t).fontSize) * k;
      vistos.push({ tipo: 'svg', sel: t.getAttribute('class') || 'text', px });
      if (px < 24) malos.push({ tipo: 'svg', sel: t.getAttribute('class') || 'text', px,
                                texto: t.textContent.trim().slice(0, 40) });
    }
  }
  return { malos, minimo: vistos.length ? Math.min(...vistos.map(v => v.px)) : null,
           n: vistos.length };
};

/** Contenido que se sale de su caja: el panel, la franja y la zona 3D. */
const medirDesbordes = () => {
  const fuera = [];
  const revisar = (sel, holgura = 2) => {
    const c = document.querySelector(sel);
    if (!c) return;
    const rc = c.getBoundingClientRect();
    for (const h of c.querySelectorAll('*')) {
      const r = h.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      const s = getComputedStyle(h);
      if (s.display === 'none' || s.visibility === 'hidden') continue;
      if (r.bottom > rc.bottom + holgura || r.right > rc.right + holgura ||
          r.top < rc.top - holgura || r.left < rc.left - holgura) {
        fuera.push({ donde: sel, que: h.id || h.className || h.tagName,
                     texto: (h.textContent || '').trim().slice(0, 34),
                     por: Math.round(Math.max(r.bottom - rc.bottom, r.right - rc.right,
                                              rc.top - r.top, rc.left - r.left)) });
      }
    }
  };
  revisar('#panel');
  revisar('#franja');
  return fuera;
};

const medirFps = async (pagina, ms = 2000) => pagina.evaluate(async d => {
  let n = 0;
  const t0 = performance.now();
  await new Promise(res => {
    const paso = () => {
      n++;
      if (performance.now() - t0 >= d) res(); else requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  });
  return Math.round(n * 1000 / (performance.now() - t0));
}, ms);

const navegador = await chromium.launch();
await mkdir(r('capturas'), { recursive: true });
const informe = { pasos: [], fps: {}, carga: null, tamanos: [], errores: [] };

const pagina = await navegador.newPage({ viewport: { width: 1280, height: 720 },
                                         deviceScaleFactor: 1 });
pagina.on('pageerror', e => informe.errores.push('pageerror: ' + e.message));
pagina.on('console', m => { if (m.type() === 'error') informe.errores.push('console: ' + m.text()); });

const t0 = Date.now();
await pagina.goto(ARCHIVO, { waitUntil: 'load', timeout: 60000 });
await pagina.waitForFunction('window.__modelo && window.__modelo.listo', { timeout: 60000 });
informe.carga = Date.now() - t0;

const n = await pagina.evaluate(() => window.__modelo.lista.length);
const plano = await pagina.evaluate(() => window.__modelo.chequeoPlano);
informe.plano = plano;

// --- un PNG por paso, en los dos temas (C1 lo pide así) --------------------
await pagina.evaluate(() => window.__modelo.animar(false));   // capturas quietas
for (const tema of ['claro', 'oscuro']) {
  await pagina.evaluate(t => window.__modelo.tema(t), tema);
  for (let i = 0; i < n; i++) {
    await pagina.evaluate(j => window.__modelo.irAPaso(j), i);
    await pagina.waitForTimeout(260);
    const id = await pagina.evaluate(() => {
      const x = window.__modelo.lista[window.__modelo.estado.i];
      return `e${x.escena.n}p${x.iPaso + 1}`;
    });
    const nombre = `c1-${id}-${tema}.png`;
    await pagina.screenshot({ path: r('capturas/' + nombre) });
    const m = await pagina.evaluate(medirTextos);
    const d = await pagina.evaluate(medirDesbordes);
    informe.tamanos.push({ paso: id, tema, ...m, desbordes: d });
    if (tema === 'claro') informe.pasos.push({ id, archivo: nombre });
  }
}

// --- la vista 2D de respaldo y la ayuda ------------------------------------
await pagina.evaluate(() => window.__modelo.tema('claro'));
await pagina.evaluate(() => window.__modelo.irAPaso(5));
await pagina.evaluate(() => window.__modelo.modo2d(true));
await pagina.waitForTimeout(260);
await pagina.screenshot({ path: r('capturas/c1-respaldo2d-claro.png') });
informe.tamanos.push({ paso: 'respaldo2d', tema: 'claro', ...(await pagina.evaluate(medirTextos)) });
await pagina.evaluate(() => window.__modelo.tema('oscuro'));
await pagina.waitForTimeout(200);
await pagina.screenshot({ path: r('capturas/c1-respaldo2d-oscuro.png') });
informe.tamanos.push({ paso: 'respaldo2d', tema: 'oscuro', ...(await pagina.evaluate(medirTextos)) });
await pagina.evaluate(() => window.__modelo.modo2d(false));
await pagina.evaluate(() => window.__modelo.tema('claro'));
await pagina.keyboard.press('h');
await pagina.waitForTimeout(200);
await pagina.screenshot({ path: r('capturas/c1-ayuda-claro.png') });
informe.tamanos.push({ paso: 'ayuda', tema: 'claro', ...(await pagina.evaluate(medirTextos)) });
await pagina.keyboard.press('h');

// --- fps con las animaciones encendidas -----------------------------------
await pagina.evaluate(() => { window.__modelo.animar(true); window.__modelo.irAPaso(0); });
await pagina.waitForTimeout(400);
informe.fps['1280x720'] = await medirFps(pagina);
await pagina.setViewportSize({ width: 1920, height: 1080 });
await pagina.waitForTimeout(400);
informe.fps['1920x1080'] = await medirFps(pagina);
await pagina.close();
await navegador.close();

// --- informe ---------------------------------------------------------------
const bytes = (await readFile(r('Modelo3D_KFC_GrupoA.html'))).length;
const malos = informe.tamanos.flatMap(t => t.malos.map(m => ({ ...m, paso: t.paso, tema: t.tema })));
const desbordes = informe.tamanos.flatMap(t =>
  (t.desbordes || []).map(d => ({ ...d, paso: t.paso, tema: t.tema })));
const minimoGlobal = Math.min(...informe.tamanos.filter(t => t.minimo).map(t => t.minimo));
const com = x => String(x).replace('.', ',');

const md = `# Mediciones — compuerta C1

Medido con Chromium y Playwright sobre \`Modelo3D_KFC_GrupoA.html\` abierto por
\`file://\`, sin servidor y sin red. Lo genera \`scripts/capturas.mjs\`.

## Tamaño del archivo

| | |
|---|---|
| \`Modelo3D_KFC_GrupoA.html\` | ${bytes.toLocaleString('es').replace(/ | /g, ' ')} bytes (${com((bytes / 1048576).toFixed(2))} MB) |
| three.js incrustado | r184, del proyecto de referencia |
| Fuentes incrustadas | 5 archivos woff2, subconjunto latin (84 kB) |

## Carga

| | |
|---|---|
| Tiempo hasta que la escena responde | **${informe.carga} ms** |
| Presupuesto del prompt | menos de 3 000 ms |
| Veredicto | ${informe.carga < 3000 ? '**cumple**' : '**NO cumple**'} |

## Fotogramas por segundo

| resolución | fps |
|---|---|
| 1280 × 720 | **${informe.fps['1280x720']}** |
| 1920 × 1080 | **${informe.fps['1920x1080']}** |

Medidos durante 2 s con las animaciones encendidas, en el paso 1 de la escena 1.
Chromium sin aceleración por hardware en este contenedor, así que en la laptop
con Chrome deberían ser iguales o mejores.

## Tamaño de letra en la captura a 1280 × 720

La regla es que ningún texto baje de ${MINIMO} px en la captura a 1280 × 720.
Medido en el navegador, no deducido del CSS: se recorre cada elemento con texto
visible y se multiplica su \`font-size\` por la escala del escenario (y por la del
\`viewBox\` en el SVG de respaldo).

| | |
|---|---|
| Textos medidos | ${informe.tamanos.reduce((a, t) => a + t.n, 0)} en ${informe.tamanos.length} pantallas |
| Texto más pequeño encontrado | **${com(minimoGlobal.toFixed(1))} px** |
| Por debajo de ${MINIMO} px | ${malos.length === 0 ? '**ninguno**' : `**${malos.length}**`} |

${malos.length === 0 ? 'Cumple.' : '### Los que fallan\n\n' +
  '| pantalla | tema | elemento | px | texto |\n|---|---|---|---|---|\n' +
  malos.map(m => `| ${m.paso} | ${m.tema} | \`${m.sel}\` | ${com(m.px.toFixed(1))} | ${m.texto} |`).join('\n')}

## Contenido que se sale de su caja

Se recorre cada hijo del panel y de la franja y se compara con el rectángulo de
su contenedor. Un texto cortado por el borde no se ve en la sustentación.

| | |
|---|---|
| Elementos desbordados | ${desbordes.length === 0 ? '**ninguno**' : `**${desbordes.length}**`} |

${desbordes.length === 0 ? 'Cumple.' :
  '| pantalla | tema | contenedor | elemento | se sale (px) | texto |\n|---|---|---|---|---|---|\n' +
  desbordes.map(d => `| ${d.paso} | ${d.tema} | \`${d.donde}\` | \`${d.que}\` | ${d.por} | ${d.texto} |`).join('\n')}

## Validador del plano

| | |
|---|---|
| Consistente | ${informe.plano.ok ? '**sí**' : '**NO**'} |
| Errores | ${informe.plano.errores.length} |
| Avisos | ${informe.plano.avisos.length} |

${informe.plano.avisos.map(a => '- ' + a).join('\n')}

## Errores de consola

${informe.errores.length === 0 ? 'Ninguno.' :
  informe.errores.map(e => '- `' + e + '`').join('\n')}

## Capturas

${informe.pasos.length} pasos × 2 temas, más la vista 2D de respaldo (2 temas) y
la ayuda. Todas a 1280 × 720, en \`capturas/\`.

${informe.pasos.map(p => `- \`${p.archivo}\` y su pareja \`-oscuro\``).join('\n')}
- \`c1-respaldo2d-claro.png\`, \`c1-respaldo2d-oscuro.png\`
- \`c1-ayuda-claro.png\`
`;
await writeFile(r('MEDICIONES.md'), md, 'utf8');

console.log(`carga ${informe.carga} ms · fps 1280=${informe.fps['1280x720']} ` +
            `1920=${informe.fps['1920x1080']} · archivo ${(bytes / 1048576).toFixed(2)} MB`);
console.log(`texto más pequeño: ${minimoGlobal.toFixed(1)} px · por debajo de ${MINIMO}: ${malos.length}`);
if (malos.length) {
  for (const m of malos.slice(0, 12)) {
    console.log(`  ${m.paso}/${m.tema} ${m.sel} ${m.px.toFixed(1)}px "${m.texto}"`);
  }
}
console.log(`desbordes: ${desbordes.length}`);
if (desbordes.length) {
  for (const d of desbordes.slice(0, 8)) {
    console.log(`  ${d.paso}/${d.tema} ${d.donde} ${d.que} +${d.por}px "${d.texto}"`);
  }
}
console.log(`plano: ${informe.plano.ok ? 'consistente' : 'INCONSISTENTE'} · ` +
            `errores de consola: ${informe.errores.length}`);
if (informe.errores.length) for (const e of informe.errores.slice(0, 6)) console.log('  ' + e);
process.exit(malos.length === 0 && desbordes.length === 0 &&
             informe.errores.length === 0 && informe.plano.ok ? 0 : 1);
