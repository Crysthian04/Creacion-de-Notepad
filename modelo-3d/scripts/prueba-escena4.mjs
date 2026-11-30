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
// C9 · A7: 15, con «El bosque del modelo».
comprobar('la cuenta de pasos no incluye los de reserva',
          /paso 5 de 15/.test(await texto('#franja-partes')),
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

console.log('\n5. El bosque del modelo y las barras (C9 · A): en cada paso de los cinco casos, y con R');
// Recorrido de CADA árbol escrito aquí otra vez, a partir de la descripción
// del motor 1.0.1, sin usar el código del modelo: si el modelo se equivocara,
// esta copia no se equivocaría igual.
await p.evaluate(() => {
  window.__votoArbol = (residuos) => {
    const MO = FDD_DATOS.modelo, nC = MO.clases.length;
    const x = MO.columnas_entrada.map(c => Math.fround(residuos[c]));
    return MO.arboles.map(a => {
      let n = 0;
      while (a.izq[n] !== -1) n = (x[a.feature[n]] <= a.umbral[n]) ? a.izq[n] : a.der[n];
      const h = a.hoja[n];
      if (a.tipo_hoja[h] === 1) return a.clase_pura[h];
      const v = a.impuras.find(e => e.h === h).v;
      let m = 0; for (let k = 1; k < nC; k++) if (v[k] > v[m]) m = k;
      return m;
    });
  };
});
/**
 * En el paso que está en pantalla, para la lectura a la vista: el voto de cada
 * árbol (recorrido aquí), que su color sea el de ese voto, que la suma por
 * clase sea EXACTAMENTE el `votos` del motor, que las casillas del panel sean
 * esas, y las barras y el panel como antes.
 */
const revisarBosque = (k = 0) => p.evaluate((k) => {
  const M = window.__modelo;
  const e = M.lista[M.estado.i];
  const paso = e.paso;
  const info = M.bosque(), ab = M.abetos();
  const pal = M.paleta();
  const fallos = [];
  const conLectura = !['falla', 'rechazo', 'bosque'].includes(paso.fase);
  if (!conLectura) {
    if (ab.votos !== null) fallos.push('sin lectura pero hay votos');
    if (ab.colores.some(c => c !== pal.sinLectura.toLowerCase())) fallos.push('sin lectura pero hay abetos de color');
    if (info.barras.some(b => b.alto > 0.001)) fallos.push('sin lectura pero hay barras');
    return { fallos, arboles: 0, barras: 0, panel: 0, sumas: 0 };
  }
  const ruido = paso.ruidoAlterna ? M.estado.ruido : true;
  const esc = FDD_ESCENARIOS.find(x => x.id === paso.caso);
  const sim = FDD.simular(esc.entradas);
  const dg = FDD.diagnosticar(sim, { ruido });
  const d = dg.diagnostico;
  const clases = FDD_DATOS.modelo.clases;
  // La lectura a la vista: la k de diagnosticarN en los pasos con N y ruido;
  // si no, la del panel.
  let votosMotor = d.votos, residuos = dg.residuos;
  const conN = ['persistencia', 'veredicto'].includes(paso.fase) && ruido;
  if (conN) {
    const pN = FDD.diagnosticarN(sim, {}, M.estado.N);
    votosMotor = pN.lecturas[k].votos;
    residuos = FDD.simular({ ...esc.entradas, semilla: pN.lecturas[k].realizacion }).residuosMapa;
  }
  const porArbol = window.__votoArbol(residuos);
  const suma = new Array(clases.length).fill(0);
  porArbol.forEach(c => suma[c]++);
  let sumas = 0;
  if (suma.some((n, i) => n !== votosMotor[i])) fallos.push(`la suma de los votos por árbol no es la del motor: ${suma} / ${votosMotor}`);
  else sumas = 1;
  let arboles = 0;
  porArbol.forEach((c, i) => {
    if (ab.colores[i] !== pal.clases[clases[c]].toLowerCase()) fallos.push(`abeto ${i + 1}: ${ab.colores[i]} y vota ${clases[c]}`);
    else if (ab.votos[i] !== c) fallos.push(`abeto ${i + 1}: el modelo dice ${ab.votos[i]} y el recorrido ${c}`);
    else arboles++;
  });
  if (M.lecturasArboles().some(l => l.ordenados)) fallos.push('el bosque cayó a «ordenados por clase»');
  // Las 100 casillas: las de esta lectura, cada una del color de su clase.
  const cas = [...document.querySelectorAll('#fdd-modelo .fdd__voto')];
  const cuenta = new Array(clases.length).fill(0);
  cas.forEach(c => { const i = clases.indexOf(c.dataset.clase); cuenta[i]++;
    if (getComputedStyle(c).backgroundColor !== (() => { const h = pal.clases[c.dataset.clase];
      return `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})`; })())
      fallos.push('casilla de otro color: ' + c.dataset.clase); });
  if (cas.length !== 100 || cuenta.some((n, i) => n !== votosMotor[i])) fallos.push(`casillas ${cuenta} y la lectura ${votosMotor}`);
  // El empate: se avisa si y solo si los votos más altos empatan.
  const max = Math.max(...votosMotor), empata = votosMotor.filter(v => v === max).length > 1;
  const linea = document.querySelector('#fdd-modelo .fdd__empate');
  if (!linea || linea.hidden === empata) fallos.push(`empate ${empata} y la línea ${linea && !linea.hidden}`);
  let barras = 0;
  for (const b of info.barras) {
    const r = sim.residuos.find(x => x.clave === b.clave);
    const v = ruido ? r.con_ruido : r.sin_ruido;
    const alto = Math.min(Math.abs(v / r.banda_p95), info.tope) * info.altoBanda;
    if (Math.abs(b.alto - Math.max(alto, 0.002)) > 1e-6) fallos.push(`barra ${b.clave}: ${b.alto} y el residuo da ${alto}`);
    else barras++;
  }
  // Los residuos que enseña el panel son los mismos que dan altura a las barras.
  let panel = 0;
  for (const li of document.querySelectorAll('#fdd-ve .fdd__res')) {
    const r = sim.residuos.find(x => li.title.startsWith(x.nombre + ' ·'));
    if (!r) { fallos.push('residuo del panel sin pareja: ' + li.title.slice(0, 30)); continue; }
    const v = ruido ? r.con_ruido : r.sin_ruido;
    const txt = li.querySelector('.fdd__res-v').textContent
      .replace(/[▲▼—✓\s  ]/g, '').replace('−', '-').replace(/[A-Za-z%]+$/, '').replace(',', '.');
    const b = info.barras.find(x => x.clave === r.clave);
    if (Math.abs(parseFloat(txt) - v) > 0.0006) fallos.push(`panel ${r.clave}: ${txt} y el motor ${v}`);
    else if (Math.abs(b.cociente - v / r.banda_p95) > 1e-9) fallos.push(`barra ${r.clave} no usa el valor del panel`);
    else panel++;
  }
  return { fallos, arboles, barras, panel, sumas, empata };
}, k);
const pasos4 = await p.evaluate(() => window.__modelo.lista
  .map((x, i) => (x.escena.n === 4 && x.paso && x.paso.caso) ? i : -1).filter(i => i >= 0));
let nArb = 0, nBar = 0, nPan = 0, nPasos = 0, nSum = 0, nEmp = 0;
const malos = [];
for (const j of pasos4) {
  await p.evaluate(k => window.__modelo.irAPaso(k), j);
  await p.waitForTimeout(120);
  for (const conR of [false, true]) {
    const alterna = await p.evaluate(() => {
      const M = window.__modelo; return !!M.lista[M.estado.i].paso.ruidoAlterna; });
    if (conR && !alterna) continue;
    if (conR) { await p.keyboard.press('r'); await p.waitForTimeout(300); }
    const r = await revisarBosque(0);
    nPasos++; nArb += r.arboles; nBar += r.barras; nPan += r.panel; nSum += r.sumas;
    if (r.fallos.length) malos.push(`paso ${j}${conR ? ' con R' : ''}: ${r.fallos.slice(0, 3).join(' | ')}`);
    if (conR) { await p.keyboard.press('r'); await p.waitForTimeout(250); }
  }
}
// C8 · C4 y C9 · A5: en los pasos con N lecturas, el bosque recorre las
// lecturas; en CADA una, árbol por árbol.
let nLect = 0;
const malosLect = [];
for (const j of pasos4) {
  await p.evaluate(k => window.__modelo.irAPaso(k), j);
  await p.waitForTimeout(120);
  const info = await p.evaluate(() => window.__modelo.verLectura(0));
  if (!info || info.n < 2) continue;
  for (let k = 0; k < info.n; k++) {
    await p.evaluate(k => window.__modelo.verLectura(k), k);
    const r = await revisarBosque(k);
    const extra = await p.evaluate(() => ({
      titulo: document.querySelector('#leyenda-bosque .rotulo__titulo').textContent,
      cual: (document.querySelector('#fdd-modelo .fdd__cual') || {}).textContent,
      vista: [...document.querySelectorAll('#fdd-modelo .fdd__lecturas li')]
        .findIndex(li => li.classList.contains('fdd__lectura--vista')) }));
    nLect++; nSum += r.sumas; if (r.empata) nEmp++;
    if (r.fallos.length) malosLect.push(`paso ${j}, lectura ${k + 1}: ${r.fallos.slice(0, 2).join(' | ')}`);
    if (!extra.titulo.includes(`lectura ${k + 1} de ${info.n}`)) malosLect.push(`paso ${j}: la leyenda dice «${extra.titulo}»`);
    if (extra.cual !== `lectura ${k + 1} de ${info.n}`) malosLect.push(`paso ${j}: las casillas dicen «${extra.cual}»`);
    if (extra.vista !== k) malosLect.push(`paso ${j}, lectura ${k + 1}: el panel resalta la ${extra.vista + 1}`);
  }
  await p.evaluate(() => window.__modelo.verLectura(null));
}
comprobar(`cada lectura del recorrido, árbol por árbol: voto, color, casillas y leyenda (${nLect} lecturas)`,
          nLect > 0 && malosLect.length === 0, malosLect.slice(0, 3).join(' || '));
comprobar(`la suma de los votos de los árboles es el «votos» del motor (${nSum} lecturas, ${nEmp} con empate)`,
          nSum === nLect + nPasos - (await p.evaluate(() => window.__modelo.lista.filter(x => x.escena.n === 4 && x.paso &&
            ['falla', 'rechazo', 'bosque'].includes(x.paso.fase)).length)) && malos.length === 0 && malosLect.length === 0,
          `${nSum} de ${nLect} + pasos con lectura`);
comprobar(`abetos del color de su propio voto (${nArb} revisados en ${nPasos} pasos)`,
          malos.length === 0 && nArb > 0, malos.slice(0, 3).join(' || '));
comprobar(`barras a la altura de su residuo ÷ banda p95 (${nBar} revisadas)`, nBar > 0 && malos.length === 0);
comprobar(`los residuos del panel son los de las barras (${nPan} revisados)`, nPan > 0 && malos.length === 0);

console.log('\n6. El bosque: cuántos, qué altura, dónde (C9 · A1 a A4)');
const ab = await p.evaluate(() => {
  const M = window.__modelo, a = M.abetos();
  const arboles = FDD_DATOS.modelo.arboles;
  const k = a.alturas.map((h, i) => h / a.nodos[i]);
  let dMin = Infinity;
  for (let i = 0; i < a.n; i++) for (let j = i + 1; j < a.n; j++)
    dMin = Math.min(dMin, Math.hypot(a.sitios[i][0] - a.sitios[j][0], a.sitios[i][1] - a.sitios[j][1]));
  const fuera = a.sitios.filter(([x, z]) => x < a.zona.x0 || x > a.zona.x1 || z < a.zona.z0 || z > a.zona.z1).length;
  const enHueco = a.sitios.filter(([x, z]) => x > a.hueco.x0 && x < a.hueco.x1 && z > a.hueco.z0 && z < a.hueco.z1).length;
  const firma = a.sitios.reduce((s, [x, z], i) => s + (i + 1) * (x * 7.13 + z * 3.71), 0);
  return { n: a.n, modelo: arboles.length, nodosBien: a.nodos.every((n, i) => n === arboles[i].izq.length),
           kMin: Math.min(...k), kMax: Math.max(...k), nMin: Math.min(...a.nodos), nMax: Math.max(...a.nodos),
           dMin, fuera, enHueco, firma, zona: a.zona };
});
comprobar('un abeto por árbol del modelo, ni uno más', ab.n === ab.modelo && ab.n === 100, `${ab.n} y ${ab.modelo}`);
comprobar('cada abeto con los nodos de su árbol', ab.nodosBien, `${ab.nMin} a ${ab.nMax} nodos`);
comprobar('altura proporcional a los nodos (altura ÷ nodos constante)', Math.abs(ab.kMax - ab.kMin) < 1e-9,
          `${ab.kMin.toFixed(6)} a ${ab.kMax.toFixed(6)} u por nodo`);
comprobar('todos dentro del claro, detrás de la máquina, y ninguno en el edificio', ab.fuera === 0 && ab.enHueco === 0 &&
          ab.zona.z1 < 0, JSON.stringify(ab.zona));
comprobar('separación mínima entre abetos (Poisson)', ab.dMin >= 3 - 1e-9, ab.dMin.toFixed(2) + ' u');
// Semilla fija: el mismo reparto en otra carga.
const p2 = await navegador.newPage({ viewport: { width: 1280, height: 720 } });
await p2.goto(COPIA.url);
await p2.waitForFunction(() => window.__modelo && window.__modelo.listo, null, { timeout: 60000 });
const firma2 = await p2.evaluate(() => window.__modelo.abetos().sitios
  .reduce((s, [x, z], i) => s + (i + 1) * (x * 7.13 + z * 3.71), 0));
await p2.close();
comprobar('semilla fija: el mismo bosque en otra carga', firma2 === ab.firma, `${ab.firma} / ${firma2}`);

console.log('\n7. El paisaje y el cielo (C9 · A12)');
const iB = await p.evaluate(() => window.__modelo.lista.findIndex(x => x.paso && x.paso.fase === 'bosque'));
const iL = await p.evaluate(() => window.__modelo.lista.findIndex(x => x.paso && x.paso.fase === 'lectura'));
comprobar('«El bosque del modelo» va justo antes de «Una lectura, y una avería que no existe»',
          iB >= 0 && iL === iB + 1);
// C10 · C: un solo reloj global de 60 s para todos los pasos con el paisaje.
const F = s => p.evaluate(s => window.__modelo.faseDelReloj(s), s);
await p.evaluate(k => { const M = window.__modelo; M.animar(false); M.irAPaso(k); M.reloj(10); }, iB);
await p.waitForTimeout(300);
await p.evaluate(k => window.__modelo.irAPaso(k), iL);
await p.waitForTimeout(400);
const cS = await p.evaluate(() => window.__modelo.cielo());
comprobar('el reloj no se reinicia al cambiar de paso (y con A se queda quieto)',
          cS.reloj === 10 && Math.abs(cS.fase - (await F(10))) < 1e-9, JSON.stringify({ reloj: cS.reloj, fase: cS.fase }));
await p.evaluate(() => window.__modelo.reloj(30)); await p.waitForTimeout(400);
const cN = await p.evaluate(() => window.__modelo.cielo());
comprobar('en un paso de lectura también llega la noche, con aurora', cN.noche > 0.99 && cN.aurora,
          JSON.stringify({ noche: cN.noche, aurora: cN.aurora }));
const reparto = await p.evaluate(() => { const M = window.__modelo, n = [];
  for (let s = 0; s < 60; s += 0.25) { const f = M.faseDelReloj(s), h = Math.sin(f * 2 * Math.PI);
    n.push(Math.max(0, Math.min(1, (0.18 - h) / 0.36))); }
  return { dia: n.filter(v => v === 0).length / 4, noche: n.filter(v => v === 1).length / 4 }; });
comprobar('el ciclo dura 60 s: unos 25 de día y 25 de noche (5 y 5 de paso)',
          Math.abs(reparto.dia - 25) <= 0.5 && Math.abs(reparto.noche - 25) <= 0.5, JSON.stringify(reparto));
await p.evaluate(() => window.__modelo.reloj(30));
await p.click('#barra button[data-accion="dia"]'); await p.waitForTimeout(400);
const ini = await p.evaluate(() => window.__modelo.inicioDia);
const cD = await p.evaluate(() => window.__modelo.cielo());
comprobar('el botón «Día» pone el reloj al principio del día, al instante', cD.reloj === ini && cD.noche === 0,
          JSON.stringify({ reloj: cD.reloj, noche: cD.noche }));
await p.evaluate(() => window.__modelo.reloj(30)); await p.focus('body'); await p.keyboard.press('g');
await p.waitForTimeout(400);
comprobar('G también', (await p.evaluate(() => window.__modelo.reloj())) === ini);
// C11 · A2: tras G, 25 s enteros de día: a los 20 s sigue de día, a los 27 s atardece.
const tras = async s => { await p.evaluate(s => window.__modelo.reloj(s), (ini + s) % 60); await p.waitForTimeout(300);
  return p.evaluate(() => window.__modelo.cielo()); };
const a20 = await tras(20), a27 = await tras(27);
comprobar('tras G, a los 20 s sigue siendo de día (noche = 0)', a20.noche === 0, `noche ${a20.noche}, fase ${a20.fase.toFixed(3)}`);
comprobar('tras G, a los 27 s ya atardece', a27.noche > 0 && a27.noche < 1, `noche ${a27.noche.toFixed(2)}, fase ${a27.fase.toFixed(3)}`);
const cL = await p.evaluate(() => window.__modelo.cielo());
comprobar('la nevada no cae sobre la máquina (solo detrás del bastidor)', cL.coposZMax < -1.71, cL.coposZMax.toFixed(2));
comprobar('la nieve del suelo empieza en el borde del bosque, no en el banco', cL.sueloDesde < -1.71, cL.sueloDesde.toFixed(2));
const rotulo = await texto('#rotulo-fijo');
const vistoP = await p.evaluate(() => getComputedStyle(document.querySelector('#rotulo-fijo')).display !== 'none');
comprobar('el rótulo del paisaje dice que es ilustrativo, con su sello', vistoP && rotulo.includes(cL.texto) && /Ilustrativo/.test(rotulo));

console.log('\n8. La tarjeta de un abeto (C9 · A8)');
// Se apunta al abeto 37; si otro lo tapa, la tarjeta es la del que está
// delante, y se comprueba con SUS datos.
const tj = await p.evaluate(() => {
  const M = window.__modelo, r = M.tarjetaArbol(36);
  const m = r.texto && r.texto.match(/^Árbol (\d+) de 100 · /);
  const i = m ? +m[1] - 1 : -1, a = M.abetos();
  return { ...r, i, nodos: a.nodos[i], clase: a.clases ? a.clases[i] : null };
});
const nombreDe = await p.evaluate(c => (window.__modelo.nombreClase ? window.__modelo.nombreClase(c) : null), tj.clase);
comprobar('al pasar el ratón: «Árbol k de 100 · n nodos · profundidad 16 · vota: … (lectura 1 de 1)», con los datos de ese abeto',
          !!tj.texto && tj.i >= 0 &&
          new RegExp(`^Árbol ${tj.i + 1} de 100 · ${String(tj.nodos).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009')} nodos · ` +
                     `profundidad 16 · vota: ${nombreDe} \\(lectura 1 de 1\\)$`).test(tj.texto),
          tj.texto);
comprobar('la tarjeta mide 24 px o más a 1280 × 720', tj.tam >= 23.95, tj.tam.toFixed(1) + ' px');

console.log('\nerrores de consola: ' + (errores.length || 'ninguno'));
if (errores.length) fallos += errores.length;
comprobar('el navegador no pide ningún archivo además del HTML (copia aislada)',
          AJENAS.length === 0, [...new Set(AJENAS)].slice(0, 5).join(' | '));
await navegador.close();
await COPIA.borrar();
console.log('\n' + (fallos === 0 ? 'TODAS LAS COMPROBACIONES PASAN' : fallos + ' FALLAN'));
process.exit(fallos === 0 ? 0 : 1);
