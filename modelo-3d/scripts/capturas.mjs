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
const r2 = r;   // mismo ayudante, con otro nombre dentro de los bucles
// C7 · A2: todo se abre desde una copia sola en una carpeta temporal.
import { copiaAislada, vigilarPeticiones } from './aislado.mjs';
import { leerPNG } from './png.mjs';
/** Un mebibyte. Escrito como producto: el número entero de siete cifras
 *  lo confundía el escáner de datos personales con un teléfono. */
const MIB = 1024 * 1024;
const COPIA = await copiaAislada(r('Modelo3D_KFC_GrupoA.html'));
const ARCHIVO = COPIA.url;
/** Peticiones a archivos que no son el HTML: tiene que quedar vacía. */
const AJENAS = [];
/** La única que se espera: la navegación a la presentación (no existe aquí). */
const PERMITIDAS = [/Presentacion_Final_KFC_GrupoA\.html/];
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
  // SVG: la escala de CADA texto, no la del viewBox. El dibujo va dentro de un
  // grupo con `translate` + `scale` que lo encaja en la zona libre, y la matriz
  // de la raíz no lo incluye: medido con la de la raíz, un texto encogido se
  // daba por bueno.
  const svg = document.querySelector('.svg2d');
  if (svg && visible(svg)) {
    for (const t of svg.querySelectorAll('text')) {
      if (!t.textContent.trim()) continue;
      const m = t.getScreenCTM();
      const k = m ? Math.hypot(m.a, m.b) : 1;
      const px = parseFloat(getComputedStyle(t).fontSize) * k;
      vistos.push({ tipo: 'svg', sel: t.getAttribute('class') || 'text', px });
      if (px < 24) malos.push({ tipo: 'svg', sel: t.getAttribute('class') || 'text', px,
                                texto: t.textContent.trim().slice(0, 40) });
    }
  }
  return { malos, minimo: vistos.length ? Math.min(...vistos.map(v => v.px)) : null,
           n: vistos.length };
};

/**
 * Choques: cajas de texto contra otras cajas de texto, y cajas de texto contra
 * las tuberías del SVG de respaldo.
 *
 * La comprobación de desbordes solo miraba si un elemento se salía de SU
 * contenedor; no veía dos rótulos encima del otro, que es lo que la auditoría
 * de C1 encontró a ojo. Aquí se comparan todos contra todos.
 *
 * Para el SVG se mide la TINTA, no la caja em: `getBBox()` devuelve el alto de
 * la fuente entera, así que dos líneas seguidas de una ficha se solapaban
 * siempre aunque entre ellas hubiera aire de sobra. La tinta se saca con
 * `measureText` del canvas, que da el ascenso y el descenso reales de ese
 * texto con esa fuente.
 *
 * Para el HTML se usa el rectángulo del elemento, que es lo correcto: ahí lo
 * que no debe solaparse son las TARJETAS, que son opacas.
 */
const medirChoques = () => {
  const HOLGURA = 2;
  const cajas = [];
  const lienzo = document.createElement('canvas');
  const ctx = lienzo.getContext('2d');
  const propio = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const visible = el => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.05) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1;
  };
  const nombre = el => el.id || (typeof el.className === 'string' ? el.className : '') ||
                       el.getAttribute?.('class') || el.tagName;
  /** Solo los nodos de texto directos: un <title> dentro de un <text> no se dibuja. */
  const dibujado = el => [...el.childNodes]
    .filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();

  for (const el of document.querySelectorAll('#escenario *')) {
    if (el.ownerSVGElement || el.tagName.toLowerCase() === 'svg') continue;
    if (!propio(el) || !visible(el)) continue;
    // Los elementos EN LÍNEA se saltan: su rectángulo es la caja de línea, que
    // es más alta que la tinta y se monta con la de la línea siguiente sin que
    // se vea nada encima de nada. No pintan fondo, así que un solape suyo no es
    // un defecto. Lo que no puede solaparse son las cajas: tarjetas, rótulos y
    // bloques, que sí tienen fondo.
    if (getComputedStyle(el).display === 'inline') continue;
    // Lo que cuenta es lo que SE VE: si un antepasado recorta (overflow), la
    // caja se corta contra él. Sin esto, una ficha de la franja recortada
    // seguía midiendo entera y chocaba con el separador de al lado.
    const r = el.getBoundingClientRect();
    let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflow === 'visible' && s.overflowX === 'visible' &&
          s.overflowY === 'visible') continue;
      const rp = p.getBoundingClientRect();
      x0 = Math.max(x0, rp.left); y0 = Math.max(y0, rp.top);
      x1 = Math.min(x1, rp.right); y1 = Math.min(y1, rp.bottom);
    }
    if (x1 - x0 < 1 || y1 - y0 < 1) continue;
    cajas.push({ el, nom: nombre(el), texto: el.textContent.trim().slice(0, 30),
                 x: x0, y: y0, w: x1 - x0, h: y1 - y0, tipo: 'html' });
  }

  const svg = document.querySelector('.svg2d');
  const tubos = [], formas = [], puntos = [];
  if (svg && visible(svg)) {
    // La matriz se toma de CADA elemento: el dibujo vive dentro de un grupo con
    // `translate` + `scale` y la de la raíz no lo tiene en cuenta.
    const matriz = el => el.getScreenCTM() || svg.getScreenCTM();
    let m = matriz(svg);
    const aPantalla = (x, y) => {
      const pt = svg.createSVGPoint(); pt.x = x; pt.y = y;
      const q = pt.matrixTransform(m);
      return { x: q.x, y: q.y };
    };
    let k = Math.hypot(m.a, m.b);
    for (const t of svg.querySelectorAll('text')) {
      m = matriz(t); k = Math.hypot(m.a, m.b);
      const txt = dibujado(t);
      if (!txt || !visible(t)) continue;
      const cs = getComputedStyle(t);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const me = ctx.measureText(txt);
      // `measureText` devuelve unidades del viewBox (el font-size computado de
      // un SVG con viewBox está en unidades de usuario), así que hay que
      // llevarlas a píxeles de pantalla con la misma escala `k` que el trazo.
      const asc = me.actualBoundingBoxAscent * k, des = me.actualBoundingBoxDescent * k;
      const an = me.width * k;
      const bx = Number(t.getAttribute('x')), by = Number(t.getAttribute('y'));
      const anchor = cs.textAnchor || t.getAttribute('text-anchor') || 'start';
      const o = aPantalla(bx, by);
      const x0 = anchor === 'middle' ? o.x - an / 2 : anchor === 'end' ? o.x - an : o.x;
      cajas.push({ el: t, nom: t.getAttribute('class') || 'text', texto: txt.slice(0, 30),
                   x: x0, y: o.y - asc, w: an, h: asc + des, tipo: 'svg' });
    }
    // Las formas de los componentes y las fichas también son obstáculos: una
    // ficha opaca encima del condensador se ve igual de mal que dos textos
    // superpuestos, y la comprobación anterior no lo miraba.
    for (const f of svg.querySelectorAll('.svg2d__forma, .svg2d__bloque')) {
      m = matriz(f);
      const b = f.getBBox();
      const a1 = aPantalla(b.x, b.y), a2 = aPantalla(b.x + b.width, b.y + b.height);
      formas.push({ nom: f.dataset.que || f.getAttribute('class'),
                    x: Math.min(a1.x, a2.x), y: Math.min(a1.y, a2.y),
                    w: Math.abs(a2.x - a1.x), h: Math.abs(a2.y - a1.y) });
    }
    // Los puntos de sensor también son obstáculos: en la escena 4 pisaban los
    // rótulos «Condensador» y «Evaporador» y la comprobación no los miraba.
    for (const pt of svg.querySelectorAll('.svg2d__sensor')) {
      m = matriz(pt);
      const b = pt.getBBox();
      const a1 = aPantalla(b.x, b.y), a2 = aPantalla(b.x + b.width, b.y + b.height);
      puntos.push({ x: Math.min(a1.x, a2.x), y: Math.min(a1.y, a2.y),
                    w: Math.abs(a2.x - a1.x), h: Math.abs(a2.y - a1.y),
                    nom: (pt.textContent || 'sensor').trim() });
    }
    for (const tu of svg.querySelectorAll('.svg2d__tubo')) {
      m = matriz(tu); k = Math.hypot(m.a, m.b);
      const largo = tu.getTotalLength();
      const grosor = parseFloat(getComputedStyle(tu).strokeWidth || '10') * k / 2;
      for (let d = 0; d <= largo; d += 6) {
        const q = tu.getPointAtLength(d);
        const s = aPantalla(q.x, q.y);
        tubos.push({ x: s.x, y: s.y, r: grosor });
      }
    }
  }

  const choques = [];
  const solapan = (a, b) => a.x < b.x + b.w - HOLGURA && b.x < a.x + a.w - HOLGURA &&
                            a.y < b.y + b.h - HOLGURA && b.y < a.y + a.h - HOLGURA;
  // Las tarjetas de los rótulos tienen FONDO: una encima de otra esconde su
  // texto aunque las líneas se intercalen y ninguna caja de tinta se solape.
  // Por eso se comparan como bloques opacos, igual que las fichas del SVG.
  const opacos = [];
  for (const el of document.querySelectorAll('.rotulo__caja')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    opacos.push({ el, nom: 'tarjeta de rótulo', texto: el.textContent.trim().slice(0, 24),
                  x: r.left, y: r.top, w: r.width, h: r.height });
  }
  for (let i = 0; i < opacos.length; i++) {
    for (let j = i + 1; j < opacos.length; j++) {
      const a = opacos[i], b = opacos[j];
      if (a.x < b.x + b.w - HOLGURA && b.x < a.x + a.w - HOLGURA &&
          a.y < b.y + b.h - HOLGURA && b.y < a.y + a.h - HOLGURA) {
        choques.push({ clase: 'tarjeta de rótulo encima de otra', a: a.nom, b: b.nom,
                       ta: a.texto, tb: b.texto });
      }
    }
  }

  for (let i = 0; i < cajas.length; i++) {
    for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (solapan(a, b)) {
        choques.push({ clase: 'texto contra texto', a: a.nom, b: b.nom,
                       ta: a.texto, tb: b.texto });
      }
    }
  }
  for (const c of cajas) {
    if (c.tipo !== 'svg') continue;
    const toca = tubos.some(t => t.x > c.x - t.r && t.x < c.x + c.w + t.r &&
                                 t.y > c.y - t.r && t.y < c.y + c.h + t.r);
    if (toca) {
      choques.push({ clase: 'texto contra tubería', a: c.nom, b: 'tubería',
                     ta: c.texto, tb: '' });
    }
  }
  // Texto del SVG que se sale del propio lienzo.
  if (svg && visible(svg)) {
    const rs = svg.getBoundingClientRect();
    for (const c of cajas) {
      if (c.tipo !== 'svg') continue;
      if (c.x < rs.left - HOLGURA || c.x + c.w > rs.right + HOLGURA ||
          c.y < rs.top - HOLGURA || c.y + c.h > rs.bottom + HOLGURA) {
        choques.push({ clase: 'texto fuera del lienzo', a: c.nom, b: 'lienzo',
                       ta: c.texto, tb: '' });
      }
    }
  }
  // Texto que se sale de la ficha o del rótulo en el que está metido. No es un
  // solape, es contención: por eso no lo veía la comprobación de arriba.
  for (const b of formas) {
    if (!/ficha|rótulo/.test(b.nom)) continue;
    for (const c of cajas) {
      if (c.tipo !== 'svg') continue;
      const dentroX = c.x >= b.x - HOLGURA && c.x <= b.x + b.w + HOLGURA;
      const dentroY = c.y >= b.y - HOLGURA && c.y + c.h <= b.y + b.h + HOLGURA;
      if (!dentroX || !dentroY) continue;      // no pertenece a este bloque
      if (c.x + c.w > b.x + b.w - HOLGURA) {
        choques.push({ clase: 'texto que se sale de su bloque', a: c.nom, b: b.nom,
                       ta: c.texto, tb: '' });
      }
    }
  }
  // puntos de sensor contra los textos
  for (const c of cajas) {
    if (c.tipo !== 'svg') continue;
    for (const pt of puntos) {
      if (solapan(c, pt)) {
        choques.push({ clase: 'texto contra punto de sensor', a: c.nom, b: pt.nom,
                       ta: c.texto, tb: '' });
      }
    }
  }
  // El punto de anclaje de un rótulo no puede caer encima de un texto: se come
  // una letra y no se ve de qué cuelga el rótulo. Lo pidió la auditoría de C3.
  for (const pt of document.querySelectorAll('.rotulo__punta')) {
    if (!visible(pt)) continue;
    const r = pt.getBoundingClientRect();
    const punto = { x: r.left, y: r.top, w: r.width, h: r.height };
    for (const c of cajas) {
      if (!solapan(c, punto)) continue;
      choques.push({ clase: 'punto de anclaje encima de un texto', a: 'rotulo__punta',
                     b: c.nom,
                     ta: `[${Math.round(punto.x)},${Math.round(punto.y)}]`,
                     tb: `${c.texto} [${Math.round(c.x)},${Math.round(c.y)} ${Math.round(c.w)}x${Math.round(c.h)}]` });
    }
  }

  // Texto de FUERA tapado por una ficha o un rótulo. El texto que pertenece al
  // bloque va dentro a propósito; el que no, queda escondido detrás de un
  // rectángulo opaco. Así estaban «Compresor» y «Válvula» bajo dos fichas y no
  // lo veía ninguna comprobación.
  for (const b of formas) {
    if (!/ficha|rótulo/.test(b.nom)) continue;
    for (const c of cajas) {
      if (c.tipo !== 'svg') continue;
      const suyo = c.x >= b.x - HOLGURA && c.x + c.w <= b.x + b.w + HOLGURA &&
                   c.y >= b.y - HOLGURA && c.y + c.h <= b.y + b.h + HOLGURA;
      if (!suyo && solapan(c, b)) {
        choques.push({ clase: 'texto tapado por una ficha', a: c.nom, b: b.nom,
                       ta: c.texto, tb: b.nom });
      }
    }
  }
  // Texto contra el cuerpo de un componente. Faltaba: el rótulo «Compresor»
  // se metía dentro del círculo del compresor y ninguna comprobación lo veía
  // (las formas solo se comparaban entre ellas). Las fichas y los rótulos
  // quedan fuera: ahí el texto va dentro a propósito.
  for (const b of formas) {
    if (/ficha|rótulo/.test(b.nom)) continue;
    for (const c of cajas) {
      if (c.tipo !== 'svg') continue;
      // Un texto DENTRO del cuerpo es un rótulo puesto ahí a propósito (el
      // nombre de una zona dentro de su rectángulo). Lo que no puede pasar es
      // que lo pise a medias, como «Compresor» metiéndose en su círculo.
      const dentro = c.x >= b.x - HOLGURA && c.x + c.w <= b.x + b.w + HOLGURA &&
                     c.y >= b.y - HOLGURA && c.y + c.h <= b.y + b.h + HOLGURA;
      if (!dentro && solapan(c, b)) {
        choques.push({ clase: 'texto contra el cuerpo de un componente',
                       a: c.nom, b: b.nom, ta: c.texto, tb: b.nom });
      }
    }
  }
  // Fichas y rótulos contra las formas de los componentes. Una forma DENTRO de
  // otra no es un choque: en el plano, las tres cámaras están dentro del
  // pasillo de servicio, que es donde están de verdad.
  const contenida = (a, b) => a.x >= b.x - HOLGURA && a.y >= b.y - HOLGURA &&
                              a.x + a.w <= b.x + b.w + HOLGURA &&
                              a.y + a.h <= b.y + b.h + HOLGURA;
  for (let i = 0; i < formas.length; i++) {
    for (let j = i + 1; j < formas.length; j++) {
      const a = formas[i], b = formas[j];
      if (contenida(a, b) || contenida(b, a)) continue;
      if (solapan(a, b)) {
        choques.push({ clase: 'forma contra forma', a: a.nom, b: b.nom, ta: '', tb: '' });
      }
    }
  }
  return choques;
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
  // La ayuda no se miraba: la columna de colores se salía por abajo y como
  // tiene overflow oculto no se veía en ninguna medida, solo en la captura.
  revisar('#ayuda');
  revisar('#fdd-ve');
  revisar('#fdd-modelo');
  return fuera;
};

/**
 * El panel flota ENCIMA del 3D, así que puede tapar aquello de lo que habla el
 * paso. Se compara dónde cae cada componente protegido con dónde está el panel
 * y la franja. Lo pide la auditoría de las correcciones de C2.
 */
const medirTapados = () => {
  const z = window.__modelo.zonas ? window.__modelo.zonas() : null;
  if (!z) return [];
  const solapa = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w &&
                           a.y < b.y + b.h && b.y < a.y + a.h;
  const fuera = [];
  for (const c of z.protegidas) {
    for (const f of z.flotantes) {
      if (!solapa(c, f)) continue;
      // Cuánto del componente queda debajo
      const ancho = Math.min(c.x + c.w, f.x + f.w) - Math.max(c.x, f.x);
      const alto = Math.min(c.y + c.h, f.y + f.h) - Math.max(c.y, f.y);
      fuera.push({ componente: c.id,
                   parte: Math.round(100 * (ancho * alto) / (c.w * c.h)) });
    }
  }
  // C11 · B3: una TARJETA (rótulo flotante) no puede tapar más del 10 % de una
  // figura. Las zonas van en píxeles del lienzo; las tarjetas, en los de la
  // pantalla: se pasan a los del lienzo.
  const lz = document.getElementById('lienzo3d'), rl = lz.getBoundingClientRect(), k = lz.clientWidth / rl.width;
  const tarjetas = [...document.querySelectorAll('#capa-rotulos .rotulo__caja')]
    .filter(e => e.offsetParent && e.getBoundingClientRect().width > 0)
    .map(e => { const b = e.getBoundingClientRect();
      return { x: (b.left - rl.left) * k, y: (b.top - rl.top) * k, w: b.width * k, h: b.height * k,
               id: e.closest('.rotulo').dataset.id }; });
  for (const c of z.protegidas.filter(c => String(c.id).startsWith('figura'))) {
    for (const f of tarjetas) {
      if (!solapa(c, f)) continue;
      const ancho = Math.min(c.x + c.w, f.x + f.w) - Math.max(c.x, f.x);
      const alto = Math.min(c.y + c.h, f.y + f.h) - Math.max(c.y, f.y);
      const parte = Math.round(100 * (ancho * alto) / (c.w * c.h));
      if (parte > 10) fuera.push({ componente: `${c.id} (bajo la tarjeta «${f.id}»)`, parte });
    }
  }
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
/** Toda página nueva vigila sus peticiones (C7 · A2). */
const nuevaPagina = async (opciones) => {
  const pg = await navegador.newPage(opciones);
  vigilarPeticiones(pg, ARCHIVO, AJENAS, PERMITIDAS);
  return pg;
};
await mkdir(r('capturas'), { recursive: true });
/** Prefijo de las capturas: la compuerta que las genera. */
const COMPUERTA = 'c11';

const informe = { pasos: [], fps: {}, carga: null, tamanos: [], errores: [] };

const pagina = await nuevaPagina({ viewport: { width: 1280, height: 720 },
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

// --- un PNG por paso ------------------------------------------------------
// Todos los pasos en el tema claro, que es el de la sustentación, y además las
// escenas 1 y 4 en oscuro, para dejar constancia de que el tema funciona en
// las dos. Repetir los 24 pasos en los dos temas son 48 PNG y no aportan.
await pagina.evaluate(() => window.__modelo.animar(false));   // capturas quietas
const CON_OSCURO = new Set([1, 4]);
for (const tema of ['claro', 'oscuro']) {
  await pagina.evaluate(t => window.__modelo.tema(t), tema);
  for (let i = 0; i < n; i++) {
    await pagina.evaluate(j => window.__modelo.irAPaso(j), i);
    await pagina.waitForTimeout(260);
    const info = await pagina.evaluate(() => {
      const x = window.__modelo.lista[window.__modelo.estado.i];
      return { id: `e${x.escena.n}p${x.iPaso + 1}`, escena: x.escena.n,
               reserva: !!x.paso?.reserva };
    });
    if (tema === 'oscuro' && !CON_OSCURO.has(info.escena)) continue;
    const nombre = `${COMPUERTA}-${info.id}-${tema}.png`;
    await pagina.screenshot({ path: r('capturas/' + nombre) });
    const m = await pagina.evaluate(medirTextos);
    const d = await pagina.evaluate(medirDesbordes);
    const ch = await pagina.evaluate(medirChoques);
    const tap = await pagina.evaluate(medirTapados);
    informe.tamanos.push({ paso: info.id, tema, ...m, desbordes: d, choques: ch, tapados: tap });
    if (tema === 'claro') {
      informe.pasos.push({ id: info.id, archivo: nombre, escena: info.escena,
                           reserva: info.reserva });
    }
  }
}

// --- coste de dibujo por escena -------------------------------------------
// El presupuesto de C5: ninguna escena pasa de 150 llamadas de dibujo ni de
// 60 000 triángulos. Si se pasa, esto falla: el edificio no puede comerse los
// fotogramas de la sustentación.
const PRESUPUESTO = { llamadas: 150, triangulos: 60000 };
// C6 · D: lo que puede añadir el mobiliario a cada escena.
const MOBILIARIO = { llamadas: 25, triangulos: 15000 };
// La auditoría pide comparar cada escena con la 1. Se mide en el primer paso
// de cada escena que dibuje algo en 3D.
informe.coste = [];
for (const esc of [0, 1, 2, 3, 4]) {
  // TODOS los pasos de la escena, no solo el primero: el del exterior de la
  // escena 2 esconde el interior y daba 39 llamadas, que no es lo que cuesta
  // la escena. Se guarda el paso más caro, que es el que tiene que caber en
  // el presupuesto.
  const pasos = await pagina.evaluate(e => window.__modelo.lista
    .map((x, i) => (x.escena.n === e && x.paso) ? i : -1).filter(i => i >= 0), esc);
  if (!pasos.length) continue;
  let peor = null;
  for (const j of pasos) {
    await pagina.evaluate(k => window.__modelo.irAPaso(k), j);
    await pagina.evaluate(() => window.__modelo.animar(true));
    await pagina.waitForTimeout(260);
    const info = await pagina.evaluate(() => window.__modelo.perf.info());
    await pagina.evaluate(() => window.__modelo.animar(false));
    if (!peor || info.llamadas > peor.llamadas) peor = { ...info, paso: j };
  }
  // C6 · D: lo que cuesta el mobiliario en ese mismo paso. Se esconde
  // (muebles, luminarias, cocina y farolas), se mide y se vuelve a poner.
  await pagina.evaluate(k => window.__modelo.irAPaso(k), peor.paso);
  await pagina.evaluate(() => { window.__modelo.animar(true); window.__modelo.mobiliario(false); });
  await pagina.waitForTimeout(260);
  const sinMob = await pagina.evaluate(() => window.__modelo.perf.info());
  await pagina.evaluate(() => { window.__modelo.mobiliario(true); window.__modelo.animar(false); });
  informe.coste.push({ escena: esc, pasos: pasos.length, ...peor,
    mobLlamadas: peor.llamadas - sinMob.llamadas,
    mobTriangulos: peor.triangulos - sinMob.triangulos });
}
await pagina.evaluate(() => window.__modelo.tema('claro'));

// --- la vista 2D de respaldo y la ayuda ------------------------------------
// Antes se medía UN paso en 2D (el 5, de la escena 1) y por eso los puntos de
// sensor que pisaban «Evaporador» en la escena 4 no salían en ninguna medición.
// Ahora se recorre un paso de cada escena que tenga dibujo 2D, en los dos temas.
// Se recorren TODOS los pasos en 2D, no uno por escena: el primer paso de la
// escena 1 no saca ninguna ficha de punto, y con solo ese paso medido las
// fichas taparon los rótulos «Compresor» y «Válvula» sin que saltara nada.
const pasos2d = await pagina.evaluate(() =>
  window.__modelo.lista.map((x, i) => x.paso ? { esc: x.escena.n, i, id: x.paso.id } : null)
    .filter(Boolean));
const retratado = new Set();
for (const { esc, i, id } of pasos2d) {
  for (const tema of ['claro', 'oscuro']) {
    await pagina.evaluate(t => window.__modelo.tema(t), tema);
    await pagina.evaluate(k => window.__modelo.irAPaso(k), i);
    await pagina.evaluate(() => window.__modelo.modo2d(true));
    await pagina.waitForTimeout(280);
    const clave = `${esc}-${tema}`;
    if (!retratado.has(clave)) {
      retratado.add(clave);
      await pagina.screenshot({ path: r(`capturas/${COMPUERTA}-respaldo2d-e${esc}-${tema}.png`) });
    }
    informe.tamanos.push({ paso: `respaldo2d-${id || 'e' + esc}`, tema,
                           ...(await pagina.evaluate(medirTextos)),
                           desbordes: await pagina.evaluate(medirDesbordes),
                           choques: await pagina.evaluate(medirChoques) });
    await pagina.evaluate(() => window.__modelo.modo2d(false));
    await pagina.waitForTimeout(100);
  }
}
await pagina.evaluate(() => window.__modelo.tema('claro'));
await pagina.keyboard.press('h');
await pagina.waitForTimeout(200);
await pagina.screenshot({ path: r(`capturas/${COMPUERTA}-ayuda-claro.png`) });
informe.tamanos.push({ paso: 'ayuda', tema: 'claro', ...(await pagina.evaluate(medirTextos)),
                       desbordes: await pagina.evaluate(medirDesbordes), choques: [] });
await pagina.keyboard.press('h');

// --- la ficha de equipo (Tab para elegir, Enter para abrir) ---------------
// Esto NO es decorativo: si la ficha no aparece, la corrida falla. En C3 la
// captura de la ficha era idéntica a la del paso 1 porque no existía.
await pagina.evaluate(() => window.__modelo.irAEscena(2));
await pagina.waitForTimeout(300);
for (let i = 0; i < 4; i++) { await pagina.keyboard.press('Tab'); }
await pagina.waitForTimeout(150);
await pagina.keyboard.press('Enter');
await pagina.waitForTimeout(350);
// Las DIEZ fichas, no una: la de RF-02 se salía por abajo y con una sola
// captura no se veía. Se abre cada una y se mira si algo se sale.
informe.fichas = [];
const codigos = await pagina.evaluate(() => window.__modelo.equipos());
await pagina.evaluate(() => window.__modelo.irAEscena(2));
await pagina.waitForTimeout(150);
for (const cod of codigos) {
  await pagina.evaluate(c => { window.__modelo.elegirEquipo(c); window.__modelo.abrirFicha(); }, cod);
  await pagina.waitForTimeout(160);
  const r = await pagina.evaluate(() => {
    const f = document.querySelector('#ficha');
    const caja = f.querySelector('.ficha__caja');
    const rc = caja.getBoundingClientRect();
    const fuera = [];
    for (const h of caja.querySelectorAll('*')) {
      const r = h.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      if (r.bottom > rc.bottom + 2 || r.right > rc.right + 2) {
        fuera.push(`${h.className || h.tagName}: ${(h.textContent || '').trim().slice(0, 28)}`);
      }
      // Un texto más ancho que su casilla NO se sale de la caja de la ficha: se
      // mete encima de lo que tiene al lado, y el rectángulo no lo delata. Lo
      // delata `scrollWidth`, que es lo que el texto necesitaría.
      if (h.scrollWidth > h.clientWidth + 1 && h.clientWidth > 0) {
        fuera.push(`${h.className || h.tagName} necesita ${h.scrollWidth} px y tiene ` +
                   `${h.clientWidth}: ${(h.textContent || '').trim().slice(0, 24)}`);
      }
    }
    return { cod: f.querySelector('.ficha__t').innerText.split(' · ')[0], fuera };
  });
  informe.fichas.push(r);
  if (r.fuera.length) {
    await pagina.screenshot({ path: r2(`capturas/${COMPUERTA}-ficha-${r.cod}-MAL.png`) });
  }
  await pagina.evaluate(() => window.__modelo.cerrarFicha());
  await pagina.waitForTimeout(60);
}
// La que se captura es la de RF-01, que es la única con los ocho modos.
await pagina.evaluate(() => { window.__modelo.elegirEquipo('RF-01'); window.__modelo.abrirFicha(); });
await pagina.waitForTimeout(250);
informe.ficha = await pagina.evaluate(() => {
  const f = document.querySelector('#ficha');
  const t = f ? f.innerText : '';
  return {
    abierta: !!f && f.classList.contains('abierta'),
    equipo: (f && f.querySelector('.ficha__t')) ? f.querySelector('.ficha__t').innerText.trim() : '',
    // Lo que la auditoría exige que enseñe.
    tieneModelo: /Modelo/.test(t), tieneRefrigerante: /Refrigerante/.test(t),
    tieneCarga: /Carga/.test(t), tieneElectricos: /Eléctricos/.test(t),
    tieneFuncion: /criticidad\s+\d+/.test(t), tieneModos: /NPR\s+\d+/.test(t),
    tieneCriterio: /S.\s*=\s*S\s*−\s*1/.test(t),
    sellos: (t.match(/Placa|No disponible|Calculado/g) || []).length,
  };
});
await pagina.screenshot({ path: r(`capturas/${COMPUERTA}-ficha-claro.png`) });
informe.tamanos.push({ paso: 'ficha', tema: 'claro', ...(await pagina.evaluate(medirTextos)),
                       desbordes: await pagina.evaluate(medirDesbordes),
                       choques: await pagina.evaluate(medirChoques) });
await pagina.keyboard.press('Escape');
await pagina.waitForTimeout(150);
informe.ficha.cierraConEsc = await pagina.evaluate(() =>
  !document.querySelector('#ficha').classList.contains('abierta'));
await pagina.keyboard.press('Escape');
await pagina.waitForTimeout(100);

// La franja con un equipo elegido y con cada vista de P: ahí se cortaba el
// sello en el paso 1 («Placa Declar…»).
// --- la barra de navegación: cada botón hace lo que dice -------------------
// Se pulsan TODOS: las cinco escenas, cada número de paso de cada escena y los
// cinco casos de la escena 4. Después de cada clic se comprueba que la escena
// o el paso cambiaron de verdad, que ningún botón se quedó con el foco y que
// la pantalla no quedó con textos encima de otros.
informe.barra = { pulsados: 0, fallos: [] };
const donde = () => pagina.evaluate(() => window.__modelo.donde());
const pulsar = async sel => {
  await pagina.click(sel);
  await pagina.waitForTimeout(170);
};
const anotar = (que, cond, detalle) => {
  informe.barra.pulsados++;
  if (!cond) informe.barra.fallos.push(`${que}: ${detalle}`);
};
// 1. Las cinco escenas.
for (const n of [0, 1, 2, 3, 4]) {
  await pulsar(`#barra-escenas button[data-valor="${n}"]`);
  const d = await donde();
  anotar(`botón de la escena ${n}`, d.escena === n, `quedó en la escena ${d.escena}`);
  // El foco no se queda en el botón: si no, el anillo del foco sale en la
  // captura y la siguiente tecla iría al botón y no al recorrido.
  const foco = await pagina.evaluate(() => document.activeElement.tagName);
  anotar(`foco tras pulsar la escena ${n}`, foco !== 'BUTTON', `foco en ${foco}`);
}
// 2. Cada número de paso de cada escena.
for (const n of [0, 1, 2, 3, 4]) {
  await pulsar(`#barra-escenas button[data-valor="${n}"]`);
  const cuantos = await pagina.$$eval('#barra-pasos button', bs => bs.length);
  for (let i = 0; i < cuantos; i++) {
    await pulsar(`#barra-pasos button[data-valor="${i}"]`);
    const d = await donde();
    anotar(`escena ${n}, botón del paso ${i + 1}`,
           d.escena === n && d.paso === i, `quedó en ${d.escena}/${d.paso + 1}`);
    const marcados = await pagina.$$eval('#barra-pasos button.btn--puesto',
                                         bs => bs.map(b => b.dataset.valor));
    anotar(`escena ${n}, marca del paso ${i + 1}`,
           marcados.length === 1 && marcados[0] === String(i),
           `marcados: ${marcados.join(',') || 'ninguno'}`);
  }
  const ch = await pagina.evaluate(medirChoques);
  const de = await pagina.evaluate(medirDesbordes);
  informe.tamanos.push({ paso: `barra-e${n}`, tema: 'claro',
                         ...(await pagina.evaluate(medirTextos)),
                         desbordes: de, choques: ch });
}
// 2b. C7 · C2: las placas de la Apertura se resaltan con el ratón y llevan a
// su escena con un clic. Se busca cada placa en la pantalla con el mismo
// rayo que usa el modelo, y se pulsa ahí con el ratón de verdad.
for (const n of [1, 2, 3, 4]) {
  await pulsar('#barra-escenas button[data-valor="0"]');
  // La cámara viaja 0,9 s hasta la Apertura: se busca la placa cuando llega.
  await pagina.waitForTimeout(1100);
  // Con cuadros lentos (CPU), la cámara puede no haber llegado aún: se busca
  // la placa hasta que dos búsquedas seguidas la den en el mismo sitio.
  const buscar = () => pagina.evaluate(n => {
    // El CENTRO de la zona de la placa, no el primer punto que da: en el
    // borde, el redondeo del ratón a píxeles enteros lo sacaba de la placa.
    const c = document.getElementById('lienzo3d').getBoundingClientRect();
    let sx = 0, sy = 0, k = 0;
    for (let y = 0.95; y > -0.95; y -= 0.02) {
      for (let x = -0.95; x < 0.95; x += 0.02) {
        if (window.__modelo.placaEn(x, y) === n) { sx += x; sy += y; k++; }
      }
    }
    if (!k) return null;
    const x = sx / k, y = sy / k;
    return { x: c.left + (x + 1) / 2 * c.width, y: c.top + (1 - y) / 2 * c.height };
  }, n);
  let sitio = await buscar();
  for (let intento = 0; intento < 10; intento++) {
    await pagina.waitForTimeout(250);
    const otra = await buscar();
    const quieta = sitio && otra && Math.hypot(otra.x - sitio.x, otra.y - sitio.y) < 1;
    sitio = otra;
    if (quieta) break;
  }
  anotar(`la placa ${n} de la Apertura está en pantalla`, !!sitio, 'no se encontró');
  if (!sitio) continue;
  await pagina.mouse.move(sitio.x, sitio.y);
  await pagina.waitForTimeout(150);
  const cursor = await pagina.evaluate(() => document.getElementById('lienzo3d').style.cursor);
  anotar(`la placa ${n} se señala al pasar el ratón`, cursor === 'pointer', `cursor «${cursor}»`);
  await pagina.mouse.click(sitio.x, sitio.y);
  await pagina.waitForTimeout(200);
  const d = await donde();
  anotar(`clic en la placa ${n} lleva a la escena ${n}`, d.escena === n, `quedó en la escena ${d.escena}`);
  await pagina.mouse.move(2, 700);
}
// 2c. «Preguntas» desde la barra, y otra vez para cerrarla.
await pulsar('#barra-escenas button[data-accion="preguntas"]');
anotar('el botón «Preguntas» la abre', await pagina.evaluate(() => window.__modelo.preguntas()), 'no se abrió');
await pulsar('#barra-escenas button[data-accion="preguntas"]');
anotar('otro clic en «Preguntas» la cierra', !(await pagina.evaluate(() => window.__modelo.preguntas())), 'no se cerró');

// 3. Los cinco casos de la escena 4, con sus modificadores.
await pulsar('#barra-escenas button[data-valor="4"]');
const casos = await pagina.$$eval('#barra-extra button[data-accion="caso"]',
                                  bs => bs.map(b => b.dataset.valor));
for (const c of casos) {
  await pulsar(`#barra-extra button[data-valor="${c}"]`);
  const d = await donde();
  anotar(`botón del caso ${c}`, d.caso === c, `quedó en el caso ${d.caso}`);
}
// R y N: solo donde el paso los tiene. Se busca un paso que los traiga.
for (const [accion, campo] of [['ruido', 'ruido'], ['N', 'N']]) {
  const j = await pagina.evaluate(a => window.__modelo.lista
    .findIndex(x => x.paso && (a === 'ruido' ? x.paso.ruidoAlterna : x.paso.N)), accion);
  if (j < 0) continue;
  await pagina.evaluate(k => window.__modelo.irAPaso(k), j);
  await pagina.waitForTimeout(150);
  const antes = (await donde())[campo];
  await pulsar(`#barra-extra button[data-accion="${accion}"]`);
  const ahora = (await donde())[campo];
  anotar(`botón de ${accion}`, antes !== ahora, `siguió en ${String(ahora)}`);
}
// 4. Las tres vistas de la escena 2, con sus botones.
await pulsar('#barra-escenas button[data-valor="2"]');
await pulsar('#barra-pasos button[data-valor="1"]');      // un paso de dentro
for (const v of ['planta', 'azotea', 'ambas']) {
  await pulsar(`#barra-extra button[data-valor="${v}"]`);
  const d = await donde();
  anotar(`botón de la vista ${v}`, d.vista2 === v, `quedó en ${d.vista2}`);
}
// 5. El clic en un equipo abre su ficha. Se busca en la pantalla el punto
//    donde está un equipo y se pulsa ahí, como haría una persona.
{
  const p = await pagina.evaluate(() => {
    const m = window.__modelo;
    const z = m.zonaDe ? m.zonaDe('RF-01') : null;
    return z ? { x: z.x + z.w / 2, y: z.y + z.h / 2 } : null;
  });
  if (p) {
    const c = await pagina.$('#lienzo3d');
    const caja = await c.boundingBox();
    await pagina.mouse.click(caja.x + p.x * caja.width / 1920,
                             caja.y + p.y * caja.height / 1080);
    await pagina.waitForTimeout(220);
    const d = await donde();
    anotar('clic en el equipo RF-01', d.ficha, 'la ficha no se abrió');
    await pagina.keyboard.press('Escape');
    await pagina.waitForTimeout(120);
  } else {
    informe.barra.fallos.push('clic en el equipo RF-01: no se pudo situar en pantalla');
  }
}
await pagina.evaluate(k => window.__modelo.irAPaso(k), 0);
await pagina.waitForTimeout(150);

informe.franja = [];
for (const vista of ['ambas', 'planta', 'azotea']) {
  await pagina.evaluate(() => window.__modelo.irAEscena(2));
  // Desde la Apertura (C7 · C) la cámara viaja de lejos: se mide al llegar.
  await pagina.waitForTimeout(1100);
  await pagina.evaluate(v => { window.__modelo.elegirEquipo('AA-01'); window.__modelo.vista2(v); }, vista);
  await pagina.waitForTimeout(180);
  const d = await pagina.evaluate(medirDesbordes);
  informe.franja.push({ vista, desbordes: d.filter(x => x.donde === '#franja') });
  informe.tamanos.push({ paso: `franja-${vista}`, tema: 'claro',
                         ...(await pagina.evaluate(medirTextos)),
                         desbordes: d, choques: await pagina.evaluate(medirChoques) });
}
await pagina.evaluate(k => window.__modelo.irAPaso(k), 0);
await pagina.waitForTimeout(150);

// --- fps con las animaciones encendidas -----------------------------------
await pagina.evaluate(() => { window.__modelo.animar(true); window.__modelo.irAPaso(0); });
await pagina.waitForTimeout(400);
informe.fps['1280x720'] = await medirFps(pagina);
await pagina.setViewportSize({ width: 1920, height: 1080 });
await pagina.waitForTimeout(400);
informe.fps['1920x1080'] = await medirFps(pagina);
await pagina.close();

// --- conexión con la presentación ------------------------------------------
// La presentación no está en el repositorio, así que no se puede abrir: lo que
// se comprueba es que el modelo VA a ella, a la diapositiva 22, por los dos
// caminos, y que la portada puente se pinta antes de que el modelo cargue y
// coincide con la diapositiva medida a medida.
informe.presentacion = { fallos: [] };
const fallaP = m => informe.presentacion.fallos.push(m);
const destino = async (accion) => {
  const pg = await nuevaPagina({ viewport: { width: 1280, height: 720 } });
  await pg.goto(ARCHIVO);
  await pg.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 30000 });
  // Con las animaciones encendidas, este contenedor dibuja a 3 o 4 fotogramas
  // por segundo y el clic de Playwright se queda esperando: se apagan, como en
  // el resto de comprobaciones de la barra.
  await pg.evaluate(() => { window.__modelo.animar(false); window.__modelo.irAPaso(0); });
  await pg.waitForTimeout(250);
  // Se mira la PETICIÓN de navegación, no la URL final: aquí la presentación
  // no existe (no entra al repositorio), así que la página no llega a cargar,
  // pero el modelo sí tiene que haber pedido ir a ella, a la diapositiva 22.
  const espera = new Promise(resolve => {
    const t = setTimeout(() => resolve(false), 4000);
    pg.on('framenavigated', f => {
      if (/Presentacion_Final_KFC_GrupoA\.html#22$/.test(f.url())) { clearTimeout(t); resolve(true); }
    });
    pg.on('request', q => {
      if (/Presentacion_Final_KFC_GrupoA\.html/.test(q.url()) && q.isNavigationRequest()) {
        clearTimeout(t); resolve(true);
      }
    });
  });
  await accion(pg);
  const ok = await espera;
  await pg.close();
  return ok;
};
// La petición de navegación no lleva el «#22» (un fragmento no viaja en la
// petición), así que la diapositiva se comprueba en el destino que el modelo
// usa para los dos caminos.
{
  const pg = await nuevaPagina();
  await pg.goto(ARCHIVO);
  await pg.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 30000 });
  const d = await pg.evaluate(() => window.__modelo.presentacion);
  if (d !== 'Presentacion_Final_KFC_GrupoA.html#22') fallaP(`el destino es ${d} y no …#22`);
  await pg.close();
}
if (!await destino(pg => pg.click('#barra button[data-accion="presentacion"]'))) {
  fallaP('el botón «Presentación» no lleva a Presentacion_Final_KFC_GrupoA.html#22');
}
if (!await destino(pg => pg.keyboard.press('ArrowLeft'))) {
  fallaP('← en la Apertura (primer paso) no lleva a la presentación');
}
{
  // → en el último paso de la escena 5 enseña «Preguntas», y ← la cierra.
  const pg = await nuevaPagina({ viewport: { width: 1280, height: 720 } });
  await pg.goto(ARCHIVO);
  await pg.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 30000 });
  await pg.evaluate(() => window.__modelo.irAPaso(window.__modelo.lista.length - 1));
  await pg.waitForTimeout(150);
  await pg.keyboard.press('ArrowRight');
  await pg.waitForTimeout(150);
  const tarjeta = await pg.evaluate(() => ({
    abierta: window.__modelo.preguntas(),
    visible: !document.querySelector('#portada').hidden,
    titulo: document.querySelector('#portada-titulo').textContent }));
  if (!tarjeta.abierta || !tarjeta.visible || tarjeta.titulo !== 'Preguntas') {
    fallaP('→ en el último paso no enseña la tarjeta «Preguntas»: ' + JSON.stringify(tarjeta));
  }
  await pg.screenshot({ path: r(`capturas/${COMPUERTA}-preguntas.png`) });
  await pg.keyboard.press('ArrowLeft');
  await pg.waitForTimeout(150);
  if (await pg.evaluate(() => window.__modelo.preguntas())) fallaP('← no cierra «Preguntas»');
  await pg.close();
}
{
  // La portada puente: se pinta ANTES de que cargue el modelo, con las
  // medidas de la diapositiva, y en 0,8 s deja la escena 1, paso 1.
  const pg = await nuevaPagina({ viewport: { width: 1280, height: 720 } });
  // Mientras el navegador procesa el archivo grande, la prueba no puede
  // ejecutar nada: mirarlo «en vivo» era una carrera que a veces llegaba con
  // la portada ya fundida. El script de la portada apunta cuándo la pintó y
  // el modelo, cuándo quedó listo: se comparan esas dos marcas.
  await pg.goto(ARCHIVO + '#desde-presentacion', { waitUntil: 'commit' });
  await pg.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 60000 });
  const marcas = await pg.evaluate(() => ({ portada: window.__portadaEn, listo: window.__modelo.listoEn }));
  if (!(marcas.portada < marcas.listo)) {
    fallaP('la portada no se pintó antes de que el modelo cargara: ' + JSON.stringify(marcas));
  }
  await pg.waitForFunction(() => document.querySelector('#portada').hidden, null, { timeout: 5000 })
    .catch(() => fallaP('la portada no se fue después de cargar'));
  const final = await pg.evaluate(() => ({ i: window.__modelo.estado.i,
    barra: !document.querySelector('#barra').classList.contains('barra--fuera') }));
  if (final.i !== 0 || !final.barra) fallaP('después de la portada no queda la Apertura con la barra: ' + JSON.stringify(final));
  // Las posiciones se miden con la portada quieta (mismo HTML y CSS).
  await pg.evaluate(() => { window.__modelo.animar(false); window.__modelo.verPortada(); });
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(150);
  await pg.screenshot({ path: r(`capturas/${COMPUERTA}-portada.png`) });
  const medidas = await pg.evaluate(() => {
    const hoja = document.querySelector('.portada__hoja').getBoundingClientRect();
    const k = hoja.width / 1920;
    const m = s => { const b = document.querySelector(s).getBoundingClientRect();
      return [Math.round((b.left - hoja.left) / k), Math.round((b.top - hoja.top) / k)]; };
    return { franja: m('.portada__franja'), seccion: m('.portada__seccion'),
             titulo: m('.portada__titulo'), pie: m('.portada__pie') };
  });
  const quiero = { franja: [0, 0], seccion: [120, 56], titulo: [120, 96], pie: [120, 200] };
  for (const [k, v] of Object.entries(quiero)) {
    if (medidas[k][0] !== v[0] || medidas[k][1] !== v[1]) {
      fallaP(`portada: ${k} en ${medidas[k]} y no en ${v}`);
    }
  }
  informe.presentacion.medidas = medidas;
  await pg.close();
}
// C8 · D: el segundo plano de la visita (el puesto del supervisor). Con las
// animaciones en pausa la cámara se queda en el técnico; aquí se lanza el viaje.
{
  const pg = await nuevaPagina({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await pg.goto(ARCHIVO);
  await pg.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 60000 });
  const mal = s => informe.presentacion.fallos.push(s);
  const iv = await pg.evaluate(() => { const M = window.__modelo; M.animar(false);
    const i = M.lista.findIndex(x => x.paso && x.paso.camaraRuta); M.irAPaso(i); return i; });
  await pg.waitForTimeout(600);
  // C9 · B3: con A en pausa, el PRIMER → lleva al puesto y no cambia de paso;
  // el segundo pasa de paso.
  await pg.focus('body');
  await pg.keyboard.press('ArrowRight');
  await pg.waitForTimeout(3300);
  const tras1 = await pg.evaluate(() => ({ i: window.__modelo.estado.i, ruta: window.__modelo.ruta() }));
  if (tras1.i !== iv || !tras1.ruta || !tras1.ruta.hecho) mal('visita: con A en pausa, el primer → no lleva al puesto: ' + JSON.stringify(tras1));
  informe.presentacion.visitaConPausa = { primero: tras1 };
  await pg.screenshot({ path: r(`capturas/${COMPUERTA}-e3p6-puesto.png`) });
  const n = await pg.evaluate(() => document.querySelectorAll('#capa-rotulos .rotulo:not([style*="display: none"])').length);
  // C11 · B3: también en el plano del puesto.
  for (const tp of await pg.evaluate(medirTapados)) mal(`visita (puesto): «${tp.componente}» tapado al ${tp.parte} %`);
  if (n > 2) informe.presentacion.fallos.push(`visita: ${n} rótulos a la vez en el puesto (máximo 2)`);
  await pg.keyboard.press('ArrowRight');
  await pg.waitForTimeout(300);
  const tras2 = await pg.evaluate(() => window.__modelo.estado.i);
  if (tras2 !== iv + 1) mal(`visita: el segundo → no pasa de paso (queda en ${tras2})`);
  informe.presentacion.visitaConPausa.segundo = tras2 - iv;
  // C10 · C1: UN reloj global. No se reinicia al cambiar de paso ni de
  // escena; A lo congela; G lo devuelve a mediodía.
  const i0 = await pg.evaluate(() => window.__modelo.lista.findIndex(x => x.escena.n === 0));
  const rel = {};
  rel.noche = await pg.evaluate(([i0, iv]) => { const M = window.__modelo; M.animar(false); M.reloj(30);
    M.irAPaso(iv); M.irAPaso(i0); return M.faseDelReloj(30); }, [i0, iv]);
  await pg.waitForTimeout(400);
  rel.aperturaTrasVolver = await pg.evaluate(() => window.__modelo.faseVista());
  rel.relojQuieto = await pg.evaluate(() => window.__modelo.reloj());
  if (Math.abs(rel.aperturaTrasVolver - rel.noche) > 0.01) mal('el reloj se reinició al volver a la Apertura: ' + JSON.stringify(rel));
  if (rel.relojQuieto !== 30) mal('con A en pausa el reloj no se quedó quieto: ' + rel.relojQuieto);
  await pg.focus('body');
  await pg.keyboard.press('g'); await pg.waitForTimeout(400);
  rel.trasG = await pg.evaluate(() => ({ reloj: window.__modelo.reloj(), fase: window.__modelo.faseVista(),
    inicio: window.__modelo.inicioDia }));
  if (rel.trasG.reloj !== rel.trasG.inicio) mal('G no pone el reloj al principio del día: ' + JSON.stringify(rel.trasG));
  // C11 · A2: desde ahí, 25 s de día.
  rel.dia = await pg.evaluate(() => { const M = window.__modelo, n = s => { const h = Math.sin(M.faseDelReloj(s) * 2 * Math.PI);
    return Math.max(0, Math.min(1, (0.18 - h) / 0.36)); };
    return { a20: n((M.inicioDia + 20) % 60), a27: n((M.inicioDia + 27) % 60) }; });
  if (rel.dia.a20 !== 0 || !(rel.dia.a27 > 0)) mal('tras G no quedan 25 s de día: ' + JSON.stringify(rel.dia));
  await pg.evaluate(() => window.__modelo.animar(true)); await pg.waitForTimeout(1500);
  rel.corre = ((await pg.evaluate(() => window.__modelo.reloj())) - rel.trasG.inicio + 60) % 60;
  await pg.evaluate(() => window.__modelo.animar(false));
  if (!(rel.corre > 0.3)) mal('con animaciones el reloj no corre: ' + rel.corre);
  informe.presentacion.reloj = rel;
  await pg.close();
}
// C9 · A: el paso «El bosque del modelo» a otras horas del ciclo (el ciclo
// solo corre en ese paso), y la tarjeta de un abeto en un paso de lectura.
{
  const pg = await nuevaPagina({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await pg.goto(ARCHIVO);
  await pg.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 60000 });
  const iB = await pg.evaluate(() => { const M = window.__modelo; M.animar(false);
    const i = M.lista.findIndex(x => x.paso && x.paso.fase === 'bosque'); M.irAPaso(i); return i; });
  informe.bosque = { horas: {} };
  for (const [nombre, f] of [['atardecer', 0.49], ['noche', 0.75], ['amanecer', 1.01]]) {
    await pg.evaluate(f => window.__modelo.cielo(f), f);
    await pg.waitForTimeout(500);
    await pg.screenshot({ path: r(`capturas/${COMPUERTA}-e4-bosque-${nombre}.png`) });
    informe.bosque.horas[nombre] = await pg.evaluate(() => { const c = window.__modelo.cielo();
      return { fase: c.fase, noche: c.noche, aurora: c.aurora }; });
  }
  await pg.evaluate(() => window.__modelo.cielo(null));
  const iL = await pg.evaluate(() => window.__modelo.lista.findIndex(x => x.paso && x.paso.fase === 'lectura'));
  await pg.evaluate(i => window.__modelo.irAPaso(i), iL);
  await pg.waitForTimeout(600);
  const tj = await pg.evaluate(() => window.__modelo.tarjetaArbol(36));
  await pg.mouse.move(tj.x, tj.y);
  await pg.waitForTimeout(250);
  informe.bosque.tarjeta = await pg.evaluate(() => {
    const tj = document.querySelector('#tarjeta-arbol'), a = tj.getBoundingClientRect();
    const choca = s => { const b = document.querySelector(s).getBoundingClientRect();
      return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; };
    return { texto: tj.textContent, visible: !tj.hidden, tapa: ['#barra', '#panel', '#franja'].filter(choca) };
  });
  if (!informe.bosque.tarjeta.visible) informe.presentacion.fallos.push('la tarjeta del abeto no sale al pasar el ratón');
  if (informe.bosque.tarjeta.tapa.length) informe.presentacion.fallos.push('la tarjeta del abeto se mete en ' + informe.bosque.tarjeta.tapa.join(', '));
  await pg.screenshot({ path: r(`capturas/${COMPUERTA}-e4-tarjeta-abeto.png`) });
  informe.bosque.abetos = await pg.evaluate(() => { const a = window.__modelo.abetos();
    return { n: a.n, nMin: Math.min(...a.nodos), nMax: Math.max(...a.nodos),
             hMin: Math.min(...a.alturas), hMax: Math.max(...a.alturas) }; });
  await pg.close();
}
// C10 · C3: de noche se tienen que seguir leyendo los colores. Paso «Una
// lectura…» (siete clases), reloj a los 30 s (plena noche, con aurora), en
// los dos temas: se lee el color de cada abeto visible y de cada barra en la
// captura y se compara con el fondo nocturno (y las clases entre sí).
{
  const pg = await nuevaPagina({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await pg.goto(ARCHIVO);
  await pg.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 60000 });
  informe.noche = {};
  // Los abetos de delante votan cosas distintas en cada lectura: se recorren
  // las lecturas de los pasos con lectura (en tema claro) para ver de noche
  // todas las clases que salgan; en tema oscuro, el primer paso de lectura.
  const lecturas = await pg.evaluate(() => window.__modelo.lista
    .map((x, i) => (x.escena.n === 4 && x.paso && ['lectura', 'persistencia'].includes(x.paso.fase)) ? i : -1)
    .filter(i => i >= 0));
  for (const tema of ['claro', 'oscuro']) {
    const N = informe.noche[tema] = { arboles: [], barras: [], capturas: 0 };
    for (const i of (tema === 'claro' ? lecturas : lecturas.slice(0, 1))) {
      await pg.evaluate(([tm, i]) => { const M = window.__modelo; M.animar(false); M.tema(tm); M.irAPaso(i); M.reloj(30); },
                        [tema, i]);
      await pg.waitForTimeout(500);
      const n = (await pg.evaluate(() => window.__modelo.verLectura(0))) || { n: 1 };
      for (let k = 0; k < (n.n || 1); k++) {
        await pg.evaluate(k => window.__modelo.verLectura(k), k);
        await pg.waitForTimeout(300);
        const m = await pg.evaluate(() => ({ ...window.__modelo.muestrasNoche(), cielo: window.__modelo.cielo() }));
        const primera = N.capturas === 0;
        const buf = await pg.screenshot(primera ? { path: r(`capturas/${COMPUERTA}-e4-noche-${tema}.png`) } : {});
        const img = leerPNG(buf);
        N.capturas++;
        N.noche = Math.min(N.noche ?? 1, m.cielo.noche); N.aurora = m.cielo.aurora; N.fondo = m.fondo;
        N.arboles.push(...m.arboles.map(a => ({ clase: a.clase, color: img.color(a.x, a.y) })));
        N.barras.push(...m.barras.map(b => ({ clave: b.clave, fuera: b.fuera, color: img.color(b.x, b.y, 1) })));
      }
      await pg.evaluate(() => window.__modelo.verLectura(null));
    }
  }
  await pg.close();
}
// C11 · C2: NINGÚN SELLO NI TEXTO DE LA FRANJA SE RECORTA. Cada sello y cada
// texto, en todos los pasos, en los dos temas, con animaciones y en pausa:
// scrollWidth > clientWidth, o que se salga de la franja, es un fallo.
{
  const pg = await nuevaPagina({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await pg.goto(ARCHIVO);
  await pg.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 60000 });
  await pg.evaluate(() => document.fonts.ready);
  const n = await pg.evaluate(() => window.__modelo.lista.length);
  informe.franjaSellos = { medidas: 0, recortes: [] };
  for (const tema of ['claro', 'oscuro']) for (const animar of [false, true]) {
    for (let i = 0; i < n; i++) {
      const r = await pg.evaluate(([tm, an, i]) => {
        const M = window.__modelo; M.tema(tm); M.animar(an); M.irAPaso(i);
        const fp = document.getElementById('franja-partes'), rf = fp.getBoundingClientRect();
        const mal = [];
        if (fp.scrollWidth > fp.clientWidth + 1) mal.push('la franja entera (' + (fp.scrollWidth - fp.clientWidth) + ' px)');
        for (const e of fp.querySelectorAll('span')) {
          const b = e.getBoundingClientRect();
          if (!b.width) continue;
          // Recortado por sí mismo, o por cualquier contenedor que recorte
          // (así se recortaba «Propuesta»: dentro de la franja, pero no entero).
          let corta = null;
          for (let a = e.parentElement; a && a !== fp.parentElement; a = a.parentElement) {
            const s = getComputedStyle(a);
            if (s.overflowX !== 'visible' || s.overflow !== 'visible') {
              const ra = a.getBoundingClientRect();
              if (b.right > ra.right + 1 || b.left < ra.left - 1) { corta = a; break; }
            }
          }
          if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) mal.push(`«${e.textContent.trim().slice(0, 30)}» recortado`);
          else if (corta || b.right > rf.right + 1 || b.left < rf.left - 1) mal.push(`«${e.textContent.trim().slice(0, 30)}» cortado por su contenedor`);
        }
        return { mal, t: M.lista[i].paso ? M.lista[i].paso.titulo : '' };
      }, [tema, animar, i]);
      informe.franjaSellos.medidas++;
      for (const m of r.mal) informe.franjaSellos.recortes.push(`paso ${i} (${r.t}), ${tema}${animar ? '' : ', en pausa'}: ${m}`);
    }
  }
  for (const m of informe.franjaSellos.recortes.slice(0, 6)) informe.presentacion.fallos.push('franja: ' + m);
  await pg.evaluate(() => { window.__modelo.tema('claro'); });
  await pg.close();
}
// C10 · B8: tarjetas apagadas, un clic en un punto, y el panel plegado.
{
  const pg = await nuevaPagina({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await pg.goto(ARCHIVO);
  await pg.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 60000 });
  const mal = s => informe.presentacion.fallos.push(s);
  const iL = await pg.evaluate(() => { const M = window.__modelo; M.animar(false);
    const i = M.lista.findIndex(x => x.paso && x.paso.titulo === 'Cada condensadora con su cámara'); M.irAPaso(i); return i; });
  await pg.waitForTimeout(700);
  await pg.focus('body');
  await pg.keyboard.press('l');
  await pg.waitForTimeout(500);
  const cajasVisibles = () => pg.evaluate(() => [...document.querySelectorAll('#capa-rotulos .rotulo__caja')]
    .filter(c => c.offsetParent && c.getBoundingClientRect().width > 0).map(c => c.closest('.rotulo').dataset.id));
  const puntos = () => pg.evaluate(() => [...document.querySelectorAll('#capa-rotulos .rotulo__punta')]
    .filter(c => c.offsetParent).length);
  informe.tarjetas = { apagadas: await cajasVisibles(), puntos: await puntos() };
  if (informe.tarjetas.apagadas.length) mal('con las tarjetas apagadas se ve: ' + informe.tarjetas.apagadas);
  if (!informe.tarjetas.puntos) mal('con las tarjetas apagadas no quedan los puntos');
  await pg.screenshot({ path: r(`capturas/${COMPUERTA}-tarjetas-apagadas.png`) });
  // Un clic en el punto de RF-01 abre ESA y solo esa; otro clic la cierra.
  const pt = await pg.evaluate(() => { const e = document.querySelector('.rotulo[data-id="RF-01"] .rotulo__punta')
    .getBoundingClientRect(); return { x: e.x + e.width / 2, y: e.y + e.height / 2 }; });
  await pg.mouse.click(pt.x, pt.y); await pg.waitForTimeout(500);
  informe.tarjetas.unClic = await cajasVisibles();
  if (informe.tarjetas.unClic.join() !== 'RF-01') mal('un clic en el punto de RF-01 abre: ' + informe.tarjetas.unClic);
  await pg.screenshot({ path: r(`capturas/${COMPUERTA}-tarjetas-una.png`) });
  await pg.mouse.click(pt.x, pt.y); await pg.waitForTimeout(500);
  if ((await cajasVisibles()).length) mal('otro clic no cierra la tarjeta de RF-01');
  // El estado sigue al cambiar de paso y de escena; las declaraciones, no se esconden.
  const iF = await pg.evaluate(() => window.__modelo.lista.findIndex(x => x.paso && x.paso.fase === 'lectura'));
  await pg.evaluate(i => window.__modelo.irAPaso(i), iF); await pg.waitForTimeout(600);
  const fijos = await pg.evaluate(() => ({
    tarjetas: window.__modelo.tarjetas().encendidas,
    rotuloFijo: getComputedStyle(document.querySelector('#rotulo-fijo')).display !== 'none' &&
                document.querySelector('#rotulo-fijo').textContent.includes('no es el equipo del KFC'),
    franja: document.querySelector('#franja').offsetHeight > 0 && document.querySelectorAll('#franja .sello').length > 0,
    leyenda: !document.querySelector('#leyenda-bosque').hidden }));
  informe.tarjetas.fijos = fijos;
  if (fijos.tarjetas) mal('las tarjetas se encendieron solas al cambiar de escena');
  if (!fijos.rotuloFijo || !fijos.franja || !fijos.leyenda) mal('con las tarjetas apagadas falta una declaración: ' + JSON.stringify(fijos));
  // Con las tarjetas ENCENDIDAS, un clic en un punto cierra la suya.
  await pg.evaluate(i => { window.__modelo.tarjetas(true); window.__modelo.irAPaso(i); }, iL);
  await pg.waitForTimeout(600);
  const antes = (await cajasVisibles()).length;
  const pt2 = await pg.evaluate(() => { const e = document.querySelector('.rotulo[data-id="EV-02"] .rotulo__punta')
    .getBoundingClientRect(); return { x: e.x + e.width / 2, y: e.y + e.height / 2 }; });
  await pg.mouse.click(pt2.x, pt2.y); await pg.waitForTimeout(500);
  const despues = await cajasVisibles();
  if (despues.includes('EV-02') || despues.length !== antes - 1) mal('con las tarjetas encendidas, el clic no cierra la de EV-02');
  // Panel plegado: el 3D ocupa el ancho libre.
  await pg.keyboard.press('j'); await pg.waitForTimeout(700);
  const pl = await pg.evaluate(() => { const P = document.querySelector('#panel'), z = window.__modelo.panel().zona;
    return { ancho: P.offsetWidth, izq: P.offsetLeft, zonaFin: z.x + z.w, lienzo: document.querySelector('#lienzo3d').clientWidth }; });
  informe.tarjetas.panel = pl;
  if (pl.ancho > 100 || pl.zonaFin < pl.izq - 30) mal('con el panel plegado, el 3D no ocupa el ancho libre: ' + JSON.stringify(pl));
  await pg.screenshot({ path: r(`capturas/${COMPUERTA}-panel-plegado.png`) });
  await pg.keyboard.press('j'); await pg.waitForTimeout(300);
  // En la vista 2D (escena 1, paso de los puntos): apagadas y un clic.
  const iP = await pg.evaluate(() => window.__modelo.lista.findIndex(x => x.escena.n === 1 && x.paso &&
    (x.paso.rotulos || []).some(r => r.id === 'p4')));
  await pg.evaluate(i => { window.__modelo.tarjetas(false); window.__modelo.modo2d(true); window.__modelo.irAPaso(i); }, iP);
  await pg.waitForTimeout(500);
  const fichas2d = () => pg.evaluate(() => document.querySelectorAll('#lienzo2d [data-que^="ficha p"]').length);
  const n0 = await fichas2d();
  await pg.evaluate(() => document.querySelector('#lienzo2d [data-punto="p1"]')
    .dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await pg.waitForTimeout(300);
  const n1 = await fichas2d();
  informe.tarjetas.vista2d = { apagadas: n0, unClic: n1 };
  if (n0 !== 0 || n1 !== 1) mal(`vista 2D: ${n0} fichas apagadas y ${n1} tras un clic`);
  await pg.screenshot({ path: r(`capturas/${COMPUERTA}-tarjetas-2d.png`) });
  await pg.close();
}
await navegador.close();

// C9 · A6: la paleta de las clases, medida con CIEDE2000 en los dos temas.
{
  const { TEMAS } = await import('../src/datos/tema.js');
  const lab = h => {
    const f = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const [R, G, B] = [1, 3, 5].map(i => f(parseInt(h.slice(i, i + 2), 16) / 255));
    const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B,
          Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
    const g = v => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
    return [116 * g(Y) - 16, 500 * (g(X) - g(Y)), 200 * (g(Y) - g(Z))];
  };
  const rad = Math.PI / 180;
  const de = (a, b) => {
    const [L1, a1, b1] = a, [L2, a2, b2] = b;
    const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
    const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
    const a1p = (1 + G) * a1, a2p = (1 + G) * a2, C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
    const h1 = (Math.atan2(b1, a1p) / rad + 360) % 360, h2 = (Math.atan2(b2, a2p) / rad + 360) % 360;
    let dh = h2 - h1; if (C1p * C2p === 0) dh = 0; else if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
    const dL = L2 - L1, dC = C2p - C1p, dH = 2 * Math.sqrt(C1p * C2p) * Math.sin(dh * rad / 2);
    const Lm = (L1 + L2) / 2, Cmp = (C1p + C2p) / 2;
    const hm = Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : (h1 + h2 + 360) / 2;
    const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
    const Sl = 1 + 0.015 * (Lm - 50) ** 2 / Math.sqrt(20 + (Lm - 50) ** 2), Sc = 1 + 0.045 * Cmp, Sh = 1 + 0.015 * Cmp * T;
    const Rt = -2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
    return Math.sqrt((dL / Sl) ** 2 + (dC / Sc) ** 2 + (dH / Sh) ** 2 + Rt * (dC / Sc) * (dH / Sh));
  };
  informe.paleta = {};
  for (const [nombre, T] of Object.entries(TEMAS)) {
    const cl = { ...T.clases, 'sin lectura': T.arbolSinLectura };
    const pares = [];
    const ks = Object.keys(cl);
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++)
      pares.push([de(lab(cl[ks[i]]), lab(cl[ks[j]])), ks[i], ks[j]]);
    pares.sort((a, b) => a[0] - b[0]);
    const contraFondo = ks.map(k => [de(lab(cl[k]), lab(T.panel)), k]).sort((a, b) => a[0] - b[0]);
    informe.paleta[nombre] = { peores: pares.slice(0, 3), sanoCarga: de(lab(cl.sano), lab(cl.carga_baja)),
                               fondo: contraFondo[0], verde: T.clases.sano, carga: T.clases.carga_baja };
  }
  // C10 · C3: la noche medida. Por clase, la mediana de los colores leídos;
  // contra el horizonte y el cielo nocturnos, y entre clases.
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mediana = cs0 => { const cs = cs0.filter(c => /^#[0-9a-f]{6}$/.test(c)); const m = [0, 1, 2].map(k => { const v = cs.map(c => rgb(c)[k]).sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)]; }); return '#' + m.map(v => v.toString(16).padStart(2, '0')).join(''); };
  const css = s => { const m = String(s).match(/\d+/g); return m ? '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('') : s; };
  for (const [tm, N] of Object.entries(informe.noche)) {
    const fondo = { horizonte: css(N.fondo.horizonte), cielo: css(N.fondo.cielo) };
    const porClase = {};
    for (const a of N.arboles) (porClase[a.clase] ||= []).push(a.color);
    const clases = Object.entries(porClase).map(([k, cs]) => ({ clase: k, n: cs.length, color: mediana(cs),
      contraHorizonte: de(lab(mediana(cs)), lab(fondo.horizonte)), contraCielo: de(lab(mediana(cs)), lab(fondo.cielo)) }));
    let entre = [Infinity, '', ''];
    for (let i = 0; i < clases.length; i++) for (let j = i + 1; j < clases.length; j++) {
      const d = de(lab(clases[i].color), lab(clases[j].color));
      if (d < entre[0]) entre = [d, clases[i].clase, clases[j].clase];
    }
    const barras = ['dentro', 'fuera'].map(q => { const cs = N.barras.filter(b => (q === 'fuera') === !!b.fuera).map(b => b.color);
      return cs.length ? { q, n: cs.length, color: mediana(cs), contraHorizonte: de(lab(mediana(cs)), lab(fondo.horizonte)) } : null; }).filter(Boolean);
    N.medida = { fondo, clases, entre, barras };
    const minFondo = Math.min(...clases.map(c => Math.min(c.contraHorizonte, c.contraCielo)), ...barras.map(b => b.contraHorizonte));
    N.medida.minFondo = minFondo;
    if (!(N.noche > 0.99)) informe.presentacion.fallos.push(`noche ${tm}: el cielo no llegó a noche (${N.noche})`);
    if (minFondo < 10) informe.presentacion.fallos.push(`noche ${tm}: un color se confunde con el fondo nocturno (ΔE ${minFondo.toFixed(1)})`);
    if (entre[0] < 5) informe.presentacion.fallos.push(`noche ${tm}: ${entre[1]} y ${entre[2]} se confunden (ΔE ${entre[0].toFixed(1)})`);
  }
}

// --- informe ---------------------------------------------------------------
const bytes = (await readFile(r('Modelo3D_KFC_GrupoA.html'))).length;
const malos = informe.tamanos.flatMap(t => t.malos.map(m => ({ ...m, paso: t.paso, tema: t.tema })));
const desbordes = informe.tamanos.flatMap(t =>
  (t.desbordes || []).map(d => ({ ...d, paso: t.paso, tema: t.tema })));
const choques = informe.tamanos.flatMap(t =>
  (t.choques || []).map(c => ({ ...c, paso: t.paso, tema: t.tema })));
const tapados = informe.tamanos.flatMap(t =>
  (t.tapados || []).map(c => ({ ...c, paso: t.paso, tema: t.tema })));
const minimoGlobal = Math.min(...informe.tamanos.filter(t => t.minimo).map(t => t.minimo));
const com = x => String(x).replace('.', ',');
const numMil0 = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');

const fichasMal = (informe.fichas || []).filter(f => f.fuera.length);
const F = informe.ficha || {};
const fichaMal = !F.abierta || !F.cierraConEsc || !F.tieneModelo || !F.tieneRefrigerante ||
                 !F.tieneCarga || !F.tieneElectricos || !F.tieneFuncion || !F.tieneModos ||
                 !F.tieneCriterio || !(F.sellos > 3) || fichasMal.length > 0;

const md = `# Mediciones — compuerta ${COMPUERTA.toUpperCase()}

Medido con Chromium y Playwright sobre \`Modelo3D_KFC_GrupoA.html\` abierto por
\`file://\`, sin servidor y sin red. Lo genera \`scripts/capturas.mjs\`.

## Tamaño del archivo

| | |
|---|---|
| \`Modelo3D_KFC_GrupoA.html\` | ${bytes.toLocaleString('es').replace(/ | /g, ' ')} bytes (${com((bytes / MIB).toFixed(2))} MB) |
| three.js incrustado | r184, del proyecto de referencia |
| Fuentes incrustadas | 5 archivos woff2, subconjunto latin (84 kB) |

## Carga

| | |
|---|---|
| Tiempo hasta que la escena responde | **${informe.carga} ms** |
| Presupuesto del prompt | menos de 3 000 ms |
| Veredicto | ${informe.carga < 3000 ? '**cumple**' : '**NO cumple**'} |

## La barra de navegación

${informe.barra.pulsados} comprobaciones: se pulsan las cinco escenas, cada
número de paso de cada escena, los cinco casos de la escena 4, ruido, N y las
tres vistas de la escena 2, y se mira que el estado haya cambiado, que la marca
quede en el botón que toca y que ningún botón se quede con el foco. Además se
pulsa **en el 3D**, encima de RF-01, para ver que abre su ficha.

**Resultado: ${informe.barra.fallos.length === 0 ? 'todas pasan' : informe.barra.fallos.length + ' FALLAN'}.**
${informe.barra.fallos.map(f => '- ' + f).join('\n')}

## Coste de dibujo por escena

La escena 1 es la referencia que midió la auditoría de C1. Las escenas 2 a 4 no
deben bajar de 30 fps en la laptop de la sustentación; aquí se comparan sus
llamadas de dibujo y sus triángulos, que es lo que se puede medir sin GPU.

Presupuesto de C5: **${PRESUPUESTO.llamadas} llamadas de dibujo** y
**${PRESUPUESTO.triangulos.toLocaleString('es').replace(/\u202f|\u00a0/g, ' ')} triángulos**
por escena. El medidor falla si una escena se pasa.

Se mide el paso MÁS CARO de cada escena, con las animaciones encendidas.

| escena | pasos | llamadas de dibujo | triángulos | geometrías | dentro del presupuesto |
|---|---|---|---|---|---|
${informe.coste.map(c => `| ${c.escena} | ${c.pasos} | ${c.llamadas} | ${c.triangulos.toLocaleString('es').replace(/\u202f|\u00a0/g, ' ')} | ${c.geometrias} | ${c.llamadas <= PRESUPUESTO.llamadas && c.triangulos <= PRESUPUESTO.triangulos ? 'sí' : '**NO**'} |`).join('\n')}

## Coste del mobiliario (C6 · D)

Muebles, luminarias, cocina y las dos farolas del estacionamiento. Se mide en
el paso más caro de cada escena: con el mobiliario y sin él. Tope: **+25
llamadas de dibujo** y **+15.000 triángulos** por escena. La escena 4 no lleva
mobiliario en el edificio de fondo.

| escena | llamadas del mobiliario | triángulos del mobiliario | dentro del tope |
|---|---|---|---|
${informe.coste.map(c => `| ${c.escena} | ${c.mobLlamadas} | ${c.mobTriangulos.toLocaleString('es').replace(/\u202f|\u00a0/g, ' ')} | ${c.mobLlamadas <= MOBILIARIO.llamadas && c.mobTriangulos <= MOBILIARIO.triangulos ? 'sí' : '**NO**'} |`).join('\n')}

## Fotogramas por segundo

| resolución | fps |
|---|---|
| 1280 × 720 | **${informe.fps['1280x720']}** |
| 1920 × 1080 | **${informe.fps['1920x1080']}** |

Medidos durante 2 s con las animaciones encendidas, en el paso 1 de la escena 1.
Chromium sin aceleración por hardware en este contenedor, así que en la laptop
con Chrome deberían ser iguales o mejores.

Este número **varía entre corridas del mismo archivo** según lo cargado que esté
el contenedor: en C2 dio 12 y en las correcciones de C2 dio entre 7 y 9, con las
mismas llamadas de dibujo y los mismos triángulos. No es un cambio de la escena;
por eso la comparación entre escenas se hace con la tabla de arriba, que no
depende de la máquina.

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

## Ficha de equipo

Se revisan las **${(informe.fichas || []).length}** fichas, una por equipo:
${fichasMal.length ? fichasMal.map(f => `- **${f.cod}**: se sale ${f.fuera.join('; ')}`).join('\n')
                   : 'ninguna se sale de su caja.'}

### La que se captura

Se abre con Tab (elegir) y Enter, y se cierra con Esc. La corrida FALLA si no
aparece o si le falta algo de lo que tiene que enseñar.

| | |
|---|---|
| Se abrió | **${F.abierta ? 'sí' : 'NO'}** |
| Equipo | ${F.equipo || '—'} |
| Modelo, refrigerante, carga y datos eléctricos | ${F.tieneModelo && F.tieneRefrigerante && F.tieneCarga && F.tieneElectricos ? 'sí' : 'NO'} |
| Función y criticidad (tabla 7.3) | ${F.tieneFuncion ? 'sí' : 'NO'} |
| Modos del AMEF con su NPR (tabla 8.5) | ${F.tieneModos ? 'sí' : 'NO'} |
| Criterio del núcleo de la 8.5 | ${F.tieneCriterio ? 'sí' : 'NO'} |
| Sellos de origen a la vista | ${F.sellos} |
| Cierra con Esc | ${F.cierraConEsc ? 'sí' : 'NO'} |

## La franja con un equipo elegido

| vista | desbordes |
|---|---|
${(informe.franja || []).map(f => `| ${f.vista} | ${f.desbordes.length} |`).join('\n')}

## Componentes tapados por el panel flotante

El panel flota encima del 3D, así que puede taparle al público justo aquello de
lo que se está hablando. En cada paso se compara dónde cae cada componente que
el paso declara como protegido con dónde están el panel y la franja.

| | |
|---|---|
| Componentes tapados | **${tapados.length}** |
${tapados.length ? tapados.map(t => `- ${t.paso} (${t.tema}): «${t.componente}» tapado al ${t.parte} %`).join('\n') : 'Ninguno.'}

## Choques entre textos y contra las tuberías

Se comparan todas las cajas de texto visibles entre sí, y las del SVG de
respaldo contra el trazo de las tuberías, muestreado cada 6 unidades. Se
ignoran los pares padre/hijo y se deja 2 px de holgura.

| | |
|---|---|
| Choques | ${choques.length === 0 ? '**ninguno**' : `**${choques.length}**`} |

${choques.length === 0 ? 'Cumple.' :
  '| pantalla | tema | tipo | uno | otro |\n|---|---|---|---|---|\n' +
  choques.map(c => `| ${c.paso} | ${c.tema} | ${c.clase} | \`${c.a}\` ${c.ta} | \`${c.b}\` ${c.tb} |`).join('\n')}

## Validador del plano

| | |
|---|---|
| Consistente | ${informe.plano.ok ? '**sí**' : '**NO**'} |
| Errores | ${informe.plano.errores.length} |
| Avisos | ${informe.plano.avisos.length} |

${informe.plano.avisos.map(a => '- ' + a).join('\n')}

## Reloj de día y noche y visita con A en pausa (C10 · C1, C9 · B3)

- C10 · C1, reloj global de 60 s: puesto a los 30 s (fase ${com(informe.presentacion.reloj.noche.toFixed(3))}, de noche),
  se va a la escena 3 y se vuelve: la Apertura sigue en ${com(informe.presentacion.reloj.aperturaTrasVolver.toFixed(3))}
  (no se reinicia). Con A, el reloj se queda en ${com(informe.presentacion.reloj.relojQuieto)} s. G (C11 · A): reloj
  ${com(informe.presentacion.reloj.trasG.reloj)} s, el principio del día (fase ${com(informe.presentacion.reloj.trasG.fase.toFixed(3))}, justo
  después del amanecer); 20 s después, noche ${com(informe.presentacion.reloj.dia.a20)}; 27 s después, noche
  ${com(informe.presentacion.reloj.dia.a27.toFixed(2))} (atardece). Con animaciones, en 1,5 s avanza
  ${com(informe.presentacion.reloj.corre.toFixed(2))} s (en este contenedor, más lento que el real).
- Visita, paso con segundo plano, animaciones en pausa: el primer → deja el paso
  ${informe.presentacion.visitaConPausa && informe.presentacion.visitaConPausa.primero.ruta &&
    informe.presentacion.visitaConPausa.primero.ruta.hecho ? 'donde estaba y lleva la cámara al puesto' : '**MAL**'};
  el segundo avanza ${informe.presentacion.visitaConPausa ? informe.presentacion.visitaConPausa.segundo : '?'} paso.
- La portada en el iframe se mide en \`prueba-iframe\` con marcas de tiempo
  del propio modelo (ver su salida).

## El bosque del modelo (C9 · A)

- Abetos: ${informe.bosque.abetos.n} (uno por árbol del modelo), de ${numMil0(informe.bosque.abetos.nMin)} a
  ${numMil0(informe.bosque.abetos.nMax)} nodos; altura de ${com(informe.bosque.abetos.hMin.toFixed(2))} a
  ${com(informe.bosque.abetos.hMax.toFixed(2))} unidades (proporcional a los nodos).
- El ciclo del cielo, en el paso «El bosque del modelo»:
${Object.entries(informe.bosque.horas).map(([k, v]) => `  - ${k}: fase ${com(v.fase.toFixed(2))}, noche ${com(v.noche.toFixed(2))}, aurora ${v.aurora ? 'sí' : 'no'} (\`${COMPUERTA}-e4-bosque-${k}.png\`)`).join('\n')}
- Tarjeta de un abeto al pasar el ratón: «${informe.bosque.tarjeta.texto}» (\`${COMPUERTA}-e4-tarjeta-abeto.png\`).

### Paleta de las clases (CIEDE2000)

| tema | par más cercano | 2.º | 3.º | sano / carga baja | contra el panel |
|---|---|---|---|---|---|
${Object.entries(informe.paleta).map(([n, P]) => `| ${n} | ${P.peores.map(x => `${x[1]} / ${x[2]}: ${com(x[0].toFixed(1))}`).join(' | ')} | ${com(P.sanoCarga.toFixed(1))} | ${P.fondo[1]}: ${com(P.fondo[0].toFixed(1))} |`).join('\n')}

Sano es ${informe.paleta.claro.verde} (verde de abeto) y carga baja ${informe.paleta.claro.carga} (terracota).

## Legibilidad de noche (C10 · C3)

Reloj a los 30 s (plena noche, con aurora). En tema claro, todas las lecturas de
los pasos de lectura y de persistencia (${informe.noche.claro.capturas} capturas); en oscuro, la del
primer paso. En cada captura, una rejilla sobre la zona libre: donde lo primero
que se ve es una copa, se lee el color del píxel; por clase, la mediana. Lo
mismo con las barras. Contra el fondo nocturno y entre clases, en CIEDE2000. Se
exige 10 o más contra el fondo y 5 o más entre clases.

${Object.entries(informe.noche).map(([tm, N]) => `### Tema ${tm} (\`${COMPUERTA}-e4-noche-${tm}.png\`)

Fondo: horizonte ${N.medida.fondo.horizonte}, cielo ${N.medida.fondo.cielo}.

| qué | muestras | color leído | ΔE contra el horizonte | ΔE contra el cielo |
|---|---|---|---|---|
${N.medida.clases.map(c => `| ${c.clase} | ${c.n} | ${c.color} | ${com(c.contraHorizonte.toFixed(1))} | ${com(c.contraCielo.toFixed(1))} |`).join('\n')}
${N.medida.barras.map(b => `| barras ${b.q} de su banda | ${b.n} | ${b.color} | ${com(b.contraHorizonte.toFixed(1))} | — |`).join('\n')}

Mínimo contra el fondo: **${com(N.medida.minFondo.toFixed(1))}**. Par de clases más cercano: ${N.medida.entre[1]} / ${N.medida.entre[2]}, **${com(N.medida.entre[0].toFixed(1))}**.`).join('\n\n')}

## Franja: ningún sello recortado (C11 · C)

Cada sello y cada texto de la franja, en ${informe.franjaSellos.medidas} medidas (todos los pasos, los dos
temas, con animaciones y en pausa): ${informe.franjaSellos.recortes.length ? informe.franjaSellos.recortes.length + ' recortados' : '**ninguno recortado**'}
(scrollWidth contra clientWidth, y dentro de la franja). Si no cabe, se acorta
la nota de la derecha («Provisional, no a escala», «En pausa»…) y, si aun así no
cabe, los sellos bajan a una segunda línea; el sello, nunca.

## Tarjetas y panel (C10 · B)

- Tarjetas apagadas (L), escena 2 paso 5: tarjetas a la vista ${informe.tarjetas.apagadas.length}, puntos ${informe.tarjetas.puntos} (\`${COMPUERTA}-tarjetas-apagadas.png\`).
- Un clic en el punto de RF-01: se abre «${informe.tarjetas.unClic.join(', ')}» y solo esa; otro clic la cierra (\`${COMPUERTA}-tarjetas-una.png\`).
- Al pasar a la escena 4 siguen apagadas; rótulo fijo ${informe.tarjetas.fijos.rotuloFijo ? 'a la vista' : '**NO**'}, franja con sellos ${informe.tarjetas.fijos.franja ? 'a la vista' : '**NO**'}, leyenda del bosque ${informe.tarjetas.fijos.leyenda ? 'a la vista' : '**NO**'}.
- Panel plegado (J): mide ${informe.tarjetas.panel.ancho} px de diseño; la zona libre llega a ${informe.tarjetas.panel.zonaFin} (el panel empieza en ${informe.tarjetas.panel.izq}) (\`${COMPUERTA}-panel-plegado.png\`).
- Vista 2D: ${informe.tarjetas.vista2d.apagadas} fichas con las tarjetas apagadas y ${informe.tarjetas.vista2d.unClic} tras un clic en el punto 1 (\`${COMPUERTA}-tarjetas-2d.png\`).

## Errores de consola

${informe.errores.length === 0 ? 'Ninguno.' :
  informe.errores.map(e => '- `' + e + '`').join('\n')}

## Capturas

${informe.pasos.length} pasos en tema claro, las escenas 1 y 4 también en oscuro, más la
vista 2D de respaldo (2 temas) y la ayuda. Todas a 1280 × 720, en \`capturas/\`.

${informe.pasos.map(p => `- \`${p.archivo}\`${p.reserva ? ' (paso de reserva)' : ''}`).join('\n')}
- las escenas 1 y 4, además, en tema oscuro (\`-oscuro.png\`)
- \`${COMPUERTA}-respaldo2d-e1-claro.png\` y las de las escenas 2, 3 y 4 (sin WebGL)
- \`${COMPUERTA}-ayuda-claro.png\`
`;
await writeFile(r('MEDICIONES.md'), md, 'utf8');

console.log(`carga ${informe.carga} ms · fps 1280=${informe.fps['1280x720']} ` +
            `1920=${informe.fps['1920x1080']} · archivo ${(bytes / MIB).toFixed(2)} MB`);
console.log(`texto más pequeño: ${minimoGlobal.toFixed(1)} px · por debajo de ${MINIMO}: ${malos.length}`);
if (malos.length) {
  for (const m of malos.slice(0, 12)) {
    console.log(`  ${m.paso}/${m.tema} ${m.sel} ${m.px.toFixed(1)}px "${m.texto}"`);
  }
}
console.log(`desbordes: ${desbordes.length} · choques: ${choques.length} · ` +
            `componentes tapados por el panel: ${tapados.length}`);
if (tapados.length) {
  for (const t of tapados.slice(0, 8)) {
    console.log(`  ${t.paso}/${t.tema} «${t.componente}» tapado al ${t.parte} %`);
  }
}
if (choques.length) {
  for (const c of choques.slice(0, 10)) {
    console.log(`  ${c.paso}/${c.tema} ${c.clase}: "${c.ta}" vs "${c.tb}"`);
  }
}
if (desbordes.length) {
  for (const d of desbordes.slice(0, 8)) {
    console.log(`  ${d.paso}/${d.tema} ${d.donde} ${d.que} +${d.por}px "${d.texto}"`);
  }
}
console.log(`ficha de equipo: ${fichaMal ? 'NO CUMPLE' : 'bien'} · ${F.equipo || 'no se abrió'} · ` +
            `${(informe.fichas || []).length} fichas revisadas, ${fichasMal.length} con contenido fuera`);
for (const f of fichasMal) console.log(`  ${f.cod}: ${f.fuera.join(' | ')}`);
if (fichaMal) {
  for (const [k, v] of Object.entries(F)) if (v === false) console.log(`  falta: ${k}`);
}
const caros = informe.coste.filter(c =>
  c.llamadas > PRESUPUESTO.llamadas || c.triangulos > PRESUPUESTO.triangulos);
console.log('coste por escena: ' + informe.coste
  .map(c => `e${c.escena} ${c.llamadas}/${c.triangulos}`).join(' · ') +
  ` · presupuesto ${PRESUPUESTO.llamadas}/${PRESUPUESTO.triangulos}` +
  (caros.length ? ' · SE PASA' : ''));
for (const c of caros) {
  console.log(`  escena ${c.escena}: ${c.llamadas} llamadas, ${c.triangulos} triángulos`);
}
const mobCaros = informe.coste.filter(c =>
  c.mobLlamadas > MOBILIARIO.llamadas || c.mobTriangulos > MOBILIARIO.triangulos);
console.log('mobiliario por escena: ' + informe.coste
  .map(c => `e${c.escena} +${c.mobLlamadas}/+${c.mobTriangulos}`).join(' · ') +
  ` · tope +${MOBILIARIO.llamadas}/+${MOBILIARIO.triangulos}` +
  (mobCaros.length ? ' · SE PASA' : ''));
console.log(`presentación: ${informe.presentacion.fallos.length ? 'FALLA' : 'bien'} · ` +
            `portada ${JSON.stringify(informe.presentacion.medidas || {})}`);
for (const f of informe.presentacion.fallos) console.log('  ' + f);
console.log(`barra: ${informe.barra.pulsados} comprobaciones · ` +
            `${informe.barra.fallos.length ? 'FALLA' : 'bien'}`);
for (const f of informe.barra.fallos.slice(0, 10)) console.log('  ' + f);
console.log(`plano: ${informe.plano.ok ? 'consistente' : 'INCONSISTENTE'} · ` +
            `errores de consola: ${informe.errores.length}`);
if (informe.errores.length) for (const e of informe.errores.slice(0, 6)) console.log('  ' + e);
// --- bloqueo de datos personales ---------------------------------------------
// Al final de todo, con las capturas ya escritas: también se leen sus
// metadatos. Si salta, la medición falla.
let datosPersonales = 0;
try {
  const { execFileSync } = await import('node:child_process');
  const salida = execFileSync('python3', ['-I', '-B', r('scripts/buscar_datos_personales.py'),
                                         '--modo', 'arbol'], { encoding: 'utf8' });
  console.log(salida.trim().split('\n').filter(l => !l.startsWith('aviso')).join('\n'));
} catch (e) {
  datosPersonales = 1;
  console.log('DATOS PERSONALES: el escáner ha saltado');
  console.log(String(e.stdout || '').split('\n').filter(l => l.startsWith('BLOQUEA')).join('\n'));
}

console.log(`peticiones ajenas al HTML: ${AJENAS.length}` +
            (AJENAS.length ? ' · ' + [...new Set(AJENAS)].slice(0, 5).join(' | ') : ''));
await COPIA.borrar();
process.exit(AJENAS.length === 0 && datosPersonales === 0 &&
             malos.length === 0 && desbordes.length === 0 && choques.length === 0 &&
             tapados.length === 0 && informe.errores.length === 0 && informe.plano.ok &&
             caros.length === 0 && mobCaros.length === 0 && informe.barra.fallos.length === 0 &&
             informe.presentacion.fallos.length === 0 &&
             !fichaMal ? 0 : 1);
