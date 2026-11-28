// Genera GUION_HABLADO.md: lo que se VE en cada paso y lo que se DICE.
//
// La distribución «escenario completo» deja sitio para una o dos frases por
// paso en la escena 4, porque el panel lleva además las dos tarjetas del FDD.
// Lo que no cabe en pantalla no se encoge ni se borra: se dice. Este archivo es
// esa parte hablada, sacada de `dice` en src/datos/guion.js, y es la base del
// GUION_OPERACION.md de C4.
//
// Uso:  node scripts/guion-hablado.mjs

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ESCENAS, pasosPlanos } from '../src/datos/guion.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const lista = pasosPlanos(ESCENAS);

const bloques = [];
let escenaActual = null;
let nPasos = 0, nNotas = 0;

for (const x of lista) {
  if (x.escena !== escenaActual) {
    escenaActual = x.escena;
    bloques.push(`\n## Escena ${x.escena.n} · ${x.escena.titulo}\n`);
  }
  if (!x.paso) { bloques.push(`_${x.escena.pendiente || 'pendiente'}_\n`); continue; }
  nPasos++;
  const p = x.paso;
  const linea = [`### ${p.titulo}`];
  if (p.reserva) linea.push('_Paso de reserva: no está en el recorrido._');
  linea.push('**En pantalla:**');
  linea.push(...(p.frases || []).map(f => `- ${f}`));
  if (p.dice && p.dice.length) {
    nNotas += p.dice.length;
    linea.push('', '**Se dice:**');
    linea.push(...p.dice.map(f => `- ${f}`));
  }
  if (p.frasesSinRuido) {
    linea.push('', '**Con la tecla R (sin ruido de instrumento), en pantalla:**');
    linea.push(...p.frasesSinRuido.map(f => `- ${f}`));
    if (p.diceSinRuido) {
      nNotas += p.diceSinRuido.length;
      linea.push('', '**y se dice:**');
      linea.push(...p.diceSinRuido.map(f => `- ${f}`));
    }
  }
  bloques.push(linea.join('\n') + '\n');
}

const md = `# GUION HABLADO

Lo que se ve en cada paso y lo que se dice encima. Se genera con
\`node scripts/guion-hablado.mjs\` desde \`src/datos/guion.js\`; no se escribe a
mano, así que no puede desviarse de lo que muestra el modelo.

En la escena 4 el panel lleva además las dos tarjetas del FDD, así que en
pantalla caben una o dos frases por paso. Lo que no cabe está aquí, en «se
dice»: no se ha borrado ni se ha encogido la letra.

| | |
|---|---|
| Pasos | **${nPasos}** |
| Frases habladas | **${nNotas}** |
${bloques.join('\n')}`;

await writeFile(join(raiz, 'GUION_HABLADO.md'), md, 'utf8');
console.log(`GUION_HABLADO.md: ${nPasos} pasos, ${nNotas} frases habladas`);
