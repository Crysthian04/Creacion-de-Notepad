// Comprueba las reglas de la escena 4 que no se ven en una captura.
// Uso:  node scripts/prueba-escena4.mjs

import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const exigir = createRequire(import.meta.url);
const { chromium } = exigir(process.env.PLAYWRIGHT_PATH ||
                            '/opt/node-tools/node_modules/playwright');
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
// C7 · A2: sobre una copia sola en una carpeta temporal.
import { copiaAislada, vigilarPeticiones } from './aislado.mjs';
const COPIA = await copiaAislada(join(raiz, 'Modelo3D_KFC_GrupoA.html'));
const ARCHIVO = COPIA.url;
const AJENAS = [];

let fallos = 0;
const comprobar = (que, ok, detalle = '') => {
  if (!ok) fallos++;
  console.log(`  ${ok ? 'OK  ' : 'MAL '}${que}${detalle ? '  ' + detalle : ''}`);
};

const navegador = await chromium.launch();
const p = await navegador.newPage({ viewport: { width: 1280, height: 720 },
                                    deviceScaleFactor: 1 });
const errores = [];
p.on('pageerror', e => errores.push(e.message));
vigilarPeticiones(p, ARCHIVO, AJENAS);
await p.goto(ARCHIVO, { waitUntil: 'load', timeout: 60000 });
await p.waitForFunction('window.__modelo && window.__modelo.listo', { timeout: 60000 });
await p.evaluate(() => window.__modelo.animar(false));

const texto = sel => p.evaluate(s => {
  const el = document.querySelector(s);
  return el ? el.textContent.replace(/\s+/g, ' ').trim() : null;
}, sel);
const irA = async (tecla, avances = 0) => {
  await p.keyboard.press(tecla);
  await p.waitForTimeout(220);
  for (let i = 0; i < avances; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200); }
  await p.waitForTimeout(220);
};

console.log('1. Los pasos de «falla» no muestran la tarjeta del rechazo');
for (const [tecla, nombre] of [['q', 'sano'], ['w', 'condensador sucio'], ['e', 'incipiente']]) {
  await irA(tecla);
  const t = await texto('#fdd-modelo');
  comprobar(`${nombre}: dice que no hay lectura`, /Todavía no hay lectura/.test(t));
  comprobar(`${nombre}: NO dice «fuera de lo que el modelo aprendió»`,
            !/fuera de lo que el modelo aprendió/.test(t), t.slice(0, 48));
  // El texto de debajo tiene que decir lo mismo que el panel de al lado: en el
  // paso de la máquina sana no hay ninguna falla que anunciar.
  comprobar(`${nombre}: el texto concuerda con el estado real`,
            nombre === 'sano' ? /está sana/.test(t) && !/ya falla/.test(t)
                              : /ya falla/.test(t), t.slice(0, 64));
}
await irA('t');
comprobar('carga 0,30: ahí SÍ sale el rechazo',
          /No diagnostica/.test(await texto('#fdd-modelo')));

console.log('\n2. Con R cambia TODO lo visible a la vez');
await irA('e', 1);                       // paso de lectura del incipiente
const antes = {
  ve: await texto('#fdd-ve'), modelo: await texto('#fdd-modelo'),
  panel: await texto('#panel'), franja: await texto('#franja'),
};
await p.keyboard.press('r'); await p.waitForTimeout(450);
const despues = {
  ve: await texto('#fdd-ve'), modelo: await texto('#fdd-modelo'),
  panel: await texto('#panel'), franja: await texto('#franja'),
};
comprobar('la tarjeta de residuos cambia', antes.ve !== despues.ve);
comprobar('dice «sin ruido» y ya no «con ruido»',
          /sin ruido/i.test(despues.ve) && !/con ruido/i.test(despues.ve));
comprobar('los votos cambian', antes.modelo !== despues.modelo);
comprobar('el panel cambia', antes.panel !== despues.panel);
comprobar('el panel ya no dice que está sana', !/está sana/i.test(despues.panel));
comprobar('queda marca visible en la franja', /Sin ruido de instrumento/.test(despues.franja));
await p.keyboard.press('r'); await p.waitForTimeout(400);
comprobar('R otra vez lo devuelve todo', (await texto('#fdd-ve')) === antes.ve);

console.log('\n5. El texto usa el N activo');
await irA('w', 2);                       // persistencia del condensador sucio
const n3 = await texto('#panel');
comprobar('con N = 3 dice «tres»', /tres/i.test(n3), n3.slice(0, 40));
await p.keyboard.press('n'); await p.waitForTimeout(400);
const n5 = await texto('#panel');
comprobar('con N = 5 dice «cinco» y no «tres»',
          /cinco/i.test(n5) && !/tres lecturas/i.test(n5), n5.slice(0, 40));
comprobar('la tarjeta también dice 5', /5 lecturas/.test(await texto('#fdd-modelo')));
await p.keyboard.press('n'); await p.waitForTimeout(300);

console.log('\n6. Menores');
const conMs = await p.evaluate(() => {
  const t = document.querySelector('#fdd-modelo .fdd__cuenta');
  return t ? t.textContent : '';
});
comprobar('el tiempo no se muestra como «0,00 ms»', !/\b0,00 ms/.test(conMs), conMs);
await irA('q', 3);
// 14 y no 13: en C5b la escena 4 gana el paso que sitúa en el local lo que el
// plan propone medir, antes de enseñar la máquina simulada. El paso de reserva
// (el caso Y) sigue sin contar, que es lo que comprueba esta línea.
comprobar('la cuenta de pasos no incluye los de reserva',
          /paso 5 de 14/.test(await texto('#franja-partes')),
          await texto('#franja-partes'));
await irA('y');
comprobar('un paso de reserva se rotula como tal',
          /paso de reserva/.test(await texto('#franja-partes')));
await irA('e', 1);
const rp = await p.evaluate(() => {
  const f = [...document.querySelectorAll('.fdd__res')]
    .find(x => /Relación de presiones/.test(x.textContent));
  return f ? f.textContent.replace(/\s+/g, ' ').trim() : null;
});
comprobar('la relación de presiones va sin unidad', rp !== null && !/—/.test(rp), rp);

console.log('\n4. La falla se ve como falla y lo señalado lleva anillo');
await irA('w', 3);                       // veredicto del condensador sucio
const marcas = await p.evaluate(() => window.__modelo.marcasFDD());
comprobar('hay suciedad en el condensador', marcas.suciedad > 0, 'suciedad=' + marcas.suciedad);
comprobar('hay un anillo señalando', marcas.anillos.length === 1, JSON.stringify(marcas.anillos));
comprobar('el anillo es verde porque acertó', marcas.acierta === true);
comprobar('ningún componente se pinta de ámbar', marcas.enAmbar === 0);

console.log('\nerrores de consola: ' + (errores.length || 'ninguno'));
if (errores.length) fallos += errores.length;
comprobar('el navegador no pide ningún archivo además del HTML (copia aislada)',
          AJENAS.length === 0, [...new Set(AJENAS)].slice(0, 5).join(' | '));
await navegador.close();
await COPIA.borrar();
console.log('\n' + (fallos === 0 ? 'TODAS LAS COMPROBACIONES PASAN' : fallos + ' FALLAN'));
process.exit(fallos === 0 ? 0 : 1);
