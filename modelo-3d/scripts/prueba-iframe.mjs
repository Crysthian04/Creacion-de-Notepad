// C7 · B3: el modelo dentro de un iframe, como lo cargará la presentación.
// Copia el HTML y la página de prueba a una carpeta temporal (sin nada más) y
// comprueba el protocolo kfc3d de los dos lados.
// Uso:  node scripts/prueba-iframe.mjs

import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { copyFile } from 'node:fs/promises';
import { copiaAislada, vigilarPeticiones } from './aislado.mjs';

const exigir = createRequire(import.meta.url);
const { chromium } = exigir(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

const COPIA = await copiaAislada(join(raiz, 'Modelo3D_KFC_GrupoA.html'));
await copyFile(join(raiz, 'scripts/prueba-iframe.html'), join(COPIA.dir, 'prueba-iframe.html'));
const PRUEBA = pathToFileURL(join(COPIA.dir, 'prueba-iframe.html')).href;

let fallos = 0;
const comprobar = (que, ok, detalle = '') => {
  if (!ok) fallos++;
  console.log(`  ${ok ? 'OK  ' : 'MAL '}${que}${detalle ? '  ' + detalle : ''}`);
};

const navegador = await chromium.launch();
const p = await navegador.newPage({ viewport: { width: 1280, height: 720 } });
const errores = [], ajenas = [];
p.on('pageerror', e => errores.push(e.message));
// Se permiten la página de prueba y el propio modelo; nada más.
vigilarPeticiones(p, PRUEBA, ajenas, [/\/Modelo3D_KFC_GrupoA\.html(#.*)?$/]);
await p.goto(PRUEBA, { waitUntil: 'load', timeout: 60000 });
const marco = () => p.frames().find(f => /Modelo3D_KFC_GrupoA\.html/.test(f.url()));
await p.waitForFunction(() => window.recibidos.includes('listo'), null, { timeout: 60000 });
const m = marco();
const estado = () => m.evaluate(() => window.__modelo.iframe());

console.log('1. Arranque dentro del iframe');
let e = await estado();
comprobar('sabe que está dentro de un iframe', e.dentro === true);
comprobar('manda «listo» al terminar de cargar', (await p.evaluate(() => window.recibidos)).includes('listo'));
comprobar('arranca PAUSADO: no dibuja hasta «activar»', e.activo === false);
const foco = await p.evaluate(() => document.activeElement && document.activeElement.id);
comprobar('no roba el foco al cargar', foco !== 'modelo', 'foco en: ' + foco);
const marcos0 = await m.evaluate(() => window.__modelo.estado.fps || 0);
comprobar('sin fotogramas mientras está pausado', marcos0 === 0, 'fps=' + marcos0);

// C8 · F: en reposo, la portada puente opaca, sin barra a la vista.
const reposo = await m.evaluate(() => {
  const po = document.getElementById('portada');
  const fondo = getComputedStyle(po.querySelector('.portada__fondo'));
  return { visible: !po.hidden, opaca: fondo.opacity === '1',
           barraFuera: document.getElementById('barra').classList.contains('barra--fuera') };
});
comprobar('en reposo, la portada puente opaca y la barra fuera',
          reposo.visible && reposo.opaca && reposo.barraFuera, JSON.stringify(reposo));

console.log('2. «activar»');
// C10 · C1: el reloj de día y noche vuelve a mediodía con «activar».
await m.evaluate(() => window.__modelo.reloj(30));
await p.evaluate(() => window.mandar('activar'));
await p.waitForTimeout(250);
const aun = await m.evaluate(() => {
  const po = document.getElementById('portada');
  return !po.hidden && !po.classList.contains('portada--abre');
});
comprobar('a los 0,25 s de «activar», la portada sigue opaca', aun);
e = await estado();
comprobar('se activa y dibuja', e.activo === true);
comprobar('recibió «activar»', e.mensajes.some(x => x.llega === 'activar'));
const portada = await m.evaluate(() => !document.getElementById('portada').hidden);
comprobar('enseña la portada puente', portada);
await p.waitForTimeout(2500);
const portadaFin = await m.evaluate(() => document.getElementById('portada').hidden);
comprobar('la portada se funde y desaparece', portadaFin);
// (Se lee DESPUÉS de mirar la portada: leerlo antes retrasaba esas medidas,
// que dependen del tiempo. Se lee la marca que dejó «activar».)
const relojTras = (await estado()).marcas.reloj;   // lo que puso «activar»
const inicioDia = await m.evaluate(() => window.__modelo.inicioDia);
comprobar('«activar» pone el reloj de día y noche al principio del día', relojTras === inicioDia,
          relojTras.toFixed(2) + ' s');
// C9 · B4: con marcas de tiempo del propio modelo. El fundido empieza cuando
// se añade la clase; hasta entonces la opacidad es 1. Se exige que eso pase
// 0,3 s o más después de «activar» (el diseño dice 0,6 s).
const marcas = (await estado()).marcas;
const espera = marcas.fundido - marcas.activar;
comprobar('el fundido empieza 0,3 s o más después de «activar» (opacidad 1 hasta entonces)',
          espera >= 300, `${Math.round(espera)} ms (primer cuadro a ${Math.round(marcas.cuadro - marcas.activar)} ms; ` +
          `de ahí al fundido ${Math.round(marcas.fundido - marcas.cuadro)} ms)`);
const d = await m.evaluate(() => window.__modelo.donde());
comprobar('queda en el primer paso del recorrido', d.i === 0, JSON.stringify({ escena: d.escena, i: d.i }));

console.log('3. Del modelo a la presentación');
await m.evaluate(() => window.__modelo.animar(false));
await m.click('#barra button[data-accion="presentacion"]');
await p.waitForTimeout(200);
comprobar('«Presentación» manda «volver» (y no navega)',
          (await p.evaluate(() => window.recibidos)).includes('volver') &&
          /Modelo3D_KFC_GrupoA\.html/.test(marco().url()));
await p.evaluate(() => { window.recibidos.length = 0; });
await m.evaluate(() => window.__modelo.irAPaso(0));
await m.focus('body');
await p.keyboard.press('ArrowLeft');
await p.waitForTimeout(200);
comprobar('← en el primer paso manda «volver»', (await p.evaluate(() => window.recibidos)).includes('volver'));
await p.keyboard.press('f');
await p.waitForTimeout(200);
comprobar('F manda «pantalla-completa»', (await p.evaluate(() => window.recibidos)).includes('pantalla-completa'));
await p.evaluate(() => { window.recibidos.length = 0; });
await m.click('#barra button[data-accion="pantalla"]');
await p.waitForTimeout(200);
comprobar('⛶ manda «pantalla-completa»', (await p.evaluate(() => window.recibidos)).includes('pantalla-completa'));

console.log('4. «pausar»');
await p.evaluate(() => window.mandar('pausar'));
await p.waitForTimeout(250);
comprobar('se pausa', (await estado()).activo === false);
await p.evaluate(() => window.mandar('activar'));
await p.waitForTimeout(250);
comprobar('y vuelve con «activar»', (await estado()).activo === true);

console.log('5. Formato y limpieza');
const todos = (await estado()).mensajes;
comprobar('solo mensajes del formato kfc3d conocidos',
  todos.every(x => ['listo', 'volver', 'pantalla-completa', 'activar', 'pausar']
    .includes(x.va || x.llega)), JSON.stringify(todos));
comprobar('sin errores de consola', errores.length === 0, errores.join(' | '));
comprobar('ningún archivo pedido además de la prueba y el HTML', ajenas.length === 0,
          [...new Set(ajenas)].join(' | '));

await navegador.close();
await COPIA.borrar();
console.log('\n' + (fallos === 0 ? 'TODAS LAS COMPROBACIONES PASAN' : fallos + ' FALLAN'));
process.exit(fallos === 0 ? 0 : 1);
