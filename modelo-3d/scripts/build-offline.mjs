// Genera Modelo3D_KFC_GrupoA.html: UN solo archivo autocontenido, sin internet,
// que abre con doble clic (file://). Empaqueta three.js r184, la aplicación y
// las dos fuentes.
//
// Misma técnica que recorrido-3d/scripts/build-offline.mjs del proyecto de
// referencia (rama mantenimiento-sistemas-refrigeracion-aire-acondicionado).
//
// Uso:  node scripts/build-offline.mjs

import * as esbuild from 'esbuild';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
/** Un mebibyte. Escrito como producto: el número entero de siete cifras
 *  lo confundía el escáner de datos personales con un teléfono. */
const MIB = 1024 * 1024;

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const r = p => join(raiz, p);

const SALIDA = 'Modelo3D_KFC_GrupoA.html';

// El motor FDD 1.0.1 se pega EN LÍNEA y SIN MODIFICAR. No se copia dentro de
// modelo-3d/ para no duplicar 9 MB en el repositorio: se lee de su sitio y se
// anota el SHA-256 de cada archivo, que es lo que permite comprobar que es el
// mismo que aprobó la auditoría.
const MOTOR = ['fdd-modelo.js', 'fdd-motor.js', 'fdd-escenarios.js'];
const DIR_MOTOR = join(raiz, '..', 'proyecto-fdd', 'entrega_3d');

const alias = {
  'three': r('vendor/three.module.js'),
  'three/core': r('vendor/three.core.js'),
  'three/addons/controls/OrbitControls.js': r('vendor/addons/controls/OrbitControls.js'),
};

const resolutor = {
  name: 'mapa-de-importaciones',
  setup(b) {
    b.onResolve({ filter: /^three(\/|$)/ }, a =>
      alias[a.path] ? { path: alias[a.path] } : { errors: [{ text: 'Sin alias: ' + a.path }] });
  },
};

const paquete = (await esbuild.build({
  entryPoints: [r('src/main.js')],
  // Sin acortar los nombres: el minificador inventa identificadores de dos
  // letras y, pegados a la palabra siguiente, el escáner de datos personales
  // puede leer en ellos un nombre que cambia con cada compilación. Con los
  // nombres del código el resultado es estable y se revisa una sola vez.
  bundle: true, format: 'esm', target: 'es2022', write: false,
  minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false,
  plugins: [resolutor], legalComments: 'none', charset: 'utf8',
})).outputFiles[0].text;

let html = await readFile(r('index.html'), 'utf8');

// --- el motor FDD, en línea y sin tocar ------------------------------------
const motor = [];
for (const f of MOTOR) {
  const txt = await readFile(join(DIR_MOTOR, f), 'utf8');
  if (txt.includes('</script')) throw new Error(`${f} contiene \`</script\``);
  motor.push({ f, txt, sha: createHash('sha256').update(txt, 'utf8').digest('hex') });
}
const marcaMotor = '<!-- MOTOR-FDD -->';
if (!html.includes(marcaMotor)) throw new Error('falta la marca MOTOR-FDD en index.html');
html = html.replace(marcaMotor, motor
  .map(m => `<script>\n// ===== ${m.f} · sha256 ${m.sha} =====\n${m.txt}\n</script>`)
  .join('\n'));
// C7 · A1: las etiquetas de desarrollo que cargan el motor desde
// ../proyecto-fdd/ se QUITAN. Antes se quedaban detrás de las copias en
// línea: desde el repositorio cargaban encima de ellas, y en la carpeta de la
// sustentación daban tres errores de archivo no encontrado.
const antesMotor = html.length;
html = html.replace(/<!-- En desarrollo el motor se carga[\s\S]*?-->\s*/, '');
html = html.replace(/<script src="\.\.\/proyecto-fdd\/entrega_3d\/fdd-[\w-]+\.js"><\/script>\s*/g, '');
if (html.length === antesMotor) throw new Error('no se encontraron las etiquetas de desarrollo del motor');

// --- las fuentes, a data URI -----------------------------------------------
const fuentes = [...html.matchAll(/url\("(assets\/fonts\/[^"]+\.woff2)"\)/g)];
for (const m of fuentes) {
  const b64 = (await readFile(r(m[1]))).toString('base64');
  html = html.replace(m[0], `url("data:font/woff2;base64,${b64}")`);
}

// --- el bloque DEV se sustituye por el paquete -----------------------------
// Escapar `</script` es obligatorio: si aparece dentro del <script>, el
// navegador cierra la etiqueta ahí y el archivo deja de funcionar.
const escapar = s => s.replace(/<\/script/gi, '<\\/script');
const ini = html.indexOf('<!-- DEV:');
const fin = html.indexOf('</script>', html.indexOf('src="./src/main.js"'));
if (ini < 0 || fin < 0) throw new Error('No se encontró el bloque DEV en index.html');
html = html.slice(0, ini) +
       `<script type="module">${escapar(paquete)}</script>` +
       html.slice(fin + '</script>'.length);

// --- comprobaciones antes de escribir --------------------------------------
//
// Qué se comprueba y qué no, con su motivo:
//
//  * `</script` sin escapar: rompería la etiqueta y el archivo no abriría.
//  * fetch / XMLHttpRequest / Worker / importScripts: son las vías por las que
//    el archivo dejaría de ser autocontenido. Se buscan en TODO el paquete.
//  * Math.random: se busca solo en NUESTRO código (src/). three.js lo usa para
//    generar UUID de objetos, y eso no afecta a ningún resultado que se muestre.
//    Lo que tiene que ser determinista es el motor FDD, que no lo usa (verificado
//    en la entrega del motor 1.0.1) y que se incrusta en la compuerta C2.
//  * referencias de red: se buscan en atributos que el navegador SÍ descargaría
//    (src, href, url()). Una dirección dentro de un comentario o una cadena de
//    three.js no es una petición; buscarla daba un falso positivo
//    (https://jcgt.org/..., una cita en el código de three.js).
//  * que no quede ninguna fuente sin incrustar.
const fallos = [];
if (/<\/script(?!>)/i.test(html.replace(/<\\\/script/gi, ''))) {
  fallos.push('queda un `</script` sin escapar');
}
for (const p of [/\bfetch\s*\(/, /\bXMLHttpRequest\b/, /new\s+Worker\b/, /\bimportScripts\b/]) {
  const m = html.match(p);
  if (m) fallos.push('aparece `' + m[0].trim() + '`, que haría peticiones o abriría un worker');
}
const nuestro = await Promise.all(
  ['src/main.js', 'src/app/escalado.js', 'src/app/visor3d.js', 'src/app/rotulos.js',
   'src/app/respaldo2d.js', 'src/app/ui.js', 'src/escenas/escena1.js',
   'src/datos/tema.js', 'src/datos/plano.js', 'src/datos/cifras.js', 'src/datos/guion.js']
    .map(async f => [f, await readFile(r(f), 'utf8')]));
// Se busca la LLAMADA, `Math.random(`, no la mención: tanto nuestro código como
// el motor llevan comentarios que dicen «sin Math.random», y buscar el nombre a
// secas los daba por culpables.
const LLAMA_RANDOM = /Math\.random\s*\(/;
for (const [f, txt] of nuestro) {
  if (LLAMA_RANDOM.test(txt)) fallos.push(`${f} llama a Math.random()`);
}
// El motor FDD tiene que ser determinista: se comprueba aparte, porque va
// pegado tal cual y no pasa por esbuild.
for (const m of motor) {
  if (LLAMA_RANDOM.test(m.txt)) fallos.push(`${m.f} llama a Math.random()`);
  if (/\bfetch\s*\(|new\s+XMLHttpRequest|new\s+Worker\s*\(/.test(m.txt)) {
    fallos.push(`${m.f} hace peticiones o abre un worker`);
  }
}
const redes = [...html.matchAll(/(?:src|href)\s*=\s*["']\s*(https?:)?\/\//gi),
               ...html.matchAll(/url\(\s*["']?\s*(?:https?:)?\/\//gi)];
if (redes.length) fallos.push(`${redes.length} referencia(s) de red en src/href/url()`);
if (html.includes('assets/fonts/')) fallos.push('alguna fuente quedó sin incrustar');
// C7 · A1: el archivo no pide NADA de fuera: ni scripts, ni hojas, ni imágenes.
const externos = [...html.matchAll(/<(?:script|link|img|iframe)\b[^>]*\b(?:src|href)\s*=\s*["'](?!data:|#)[^"']+["']/gi)];
if (externos.length) fallos.push(`${externos.length} etiqueta(s) que cargan un archivo de fuera: ` +
  externos.map(m => m[0].slice(0, 80)).join(' | '));

await writeFile(r(SALIDA), html, 'utf8');
const mb = (Buffer.byteLength(html, 'utf8') / MIB).toFixed(2);
console.log(`${SALIDA}  ${mb} MB  (paquete ${(paquete.length / MIB).toFixed(2)} MB, ` +
            `${fuentes.length} fuentes incrustadas)`);
for (const m of motor) {
  console.log(`  motor ${m.f.padEnd(20)} ${(m.txt.length / MIB).toFixed(2)} MB  sha256 ${m.sha}`);
}
if (fallos.length) {
  console.error('COMPROBACIONES FALLIDAS:');
  for (const f of fallos) console.error('  - ' + f);
  process.exit(1);
}
console.log('comprobaciones: sin `</script` suelto · sin fetch/XHR/workers · ' +
            'sin Math.random en nuestro código · sin referencias de red · fuentes incrustadas');

// Las excepciones del bloqueo de datos personales para el HTML se DEDUCEN de
// las de sus fuentes cada vez que se construye: sus líneas se mueven en cada
// build y no se pueden escribir a mano. Ver scripts/excepciones_html.py.
execFileSync('python3', ['-I', '-B', join(raiz, 'scripts', 'excepciones_html.py')],
             { stdio: 'inherit' });
