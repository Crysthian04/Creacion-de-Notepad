// Comprueba que la lista MODOS_F1 es EXACTAMENTE el núcleo de la tabla 8.5 con
// el criterio declarado: S' = S - 1; entra si S' x O x D >= 150 o S' >= 9.
//
// Aquí van los 23 modos «en Acción» de la tabla 8.5 con su S, O y D, para que
// la selección se pueda repetir sin abrir el Word. Si alguien cambia la lista
// de la escena 2 sin cambiar el criterio, esto falla.
//
// Uso:  node scripts/prueba-modos.mjs

import { MODOS_F1, CRITERIO_MODOS, pasaCriterio } from '../src/datos/equipos.js';

/** [código, S, O, D] de la tabla 8.5 (modos en «Acción»). */
const TABLA_8_5 = [
  ['M12', 9, 6, 9], ['M26', 9, 6, 9], ['M02', 8, 3, 9], ['M25', 10, 2, 9],
  ['M22', 9, 2, 9], ['M27', 9, 2, 9], ['M28', 9, 2, 9], ['M04', 8, 2, 9],
  ['M05', 8, 2, 9], ['M30', 10, 1, 9], ['M31', 10, 1, 9], ['M01', 8, 2, 5],
  ['M03', 8, 2, 5], ['M09', 9, 1, 7], ['M16', 7, 5, 9], ['M17', 5, 5, 9],
  ['M21', 5, 4, 9], ['M24', 4, 5, 8], ['M37', 5, 4, 8], ['M13', 5, 3, 9],
  ['M20', 5, 4, 6], ['M35', 3, 5, 8], ['M18', 4, 3, 9],
];

const esperado = TABLA_8_5
  .filter(([, s, o, d]) => pasaCriterio({ s, o, d }))
  .map(([cod]) => cod).sort();
const enLaEscena = MODOS_F1.map(m => m.cod).sort();

let fallos = 0;
const comprobar = (que, ok, extra = '') => {
  console.log(`  ${ok ? 'OK ' : 'MAL'}  ${que}${extra ? '  ' + extra : ''}`);
  if (!ok) fallos++;
};

console.log(`Criterio: ${CRITERIO_MODOS.texto}\n`);
comprobar('la escena usa el mismo conjunto que da el criterio',
          JSON.stringify(esperado) === JSON.stringify(enLaEscena),
          `criterio: ${esperado.join(' ')} · escena: ${enLaEscena.join(' ')}`);
comprobar('M28 queda fuera (NPR 162, pero S′×O×D = 144)', !enLaEscena.includes('M28'));
comprobar('M21 queda fuera (NPR 180, pero S′×O×D = 144)', !enLaEscena.includes('M21'));
comprobar('M25, M30 y M31 entran por severidad (S′ = 9)',
          ['M25', 'M30', 'M31'].every(c => enLaEscena.includes(c)));
// Los valores que la escena enseña tienen que ser los de la tabla.
for (const m of MODOS_F1) {
  const fila = TABLA_8_5.find(f => f[0] === m.cod);
  comprobar(`${m.cod}: S, O y D iguales a la tabla`,
            !!fila && fila[1] === m.s && fila[2] === m.o && fila[3] === m.d);
  comprobar(`${m.cod}: NPR = S × O × D`, m.npr === m.s * m.o * m.d, `${m.npr}`);
}

console.log(fallos ? `\n${fallos} COMPROBACIONES FALLAN` : '\nTODAS LAS COMPROBACIONES PASAN');
process.exit(fallos ? 1 : 0);
