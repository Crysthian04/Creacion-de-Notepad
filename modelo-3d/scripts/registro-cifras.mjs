// Genera REGISTRO_CIFRAS.md: cada número que aparece en pantalla, con su valor,
// unidad, origen, tabla o sección del informe, escena y paso.
//
// Se genera desde src/datos/, no a mano: si una cifra cambia en los datos,
// cambia aquí, y si alguien escribe un número suelto en una escena, no aparece
// en este registro y la auditoría lo ve.
//
// Uso:  node scripts/registro-cifras.mjs

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ESCENAS, pasosPlanos } from '../src/datos/guion.js';
import { CICLO_RF01, BALANCE_RF01, COMPONENTES_RF01, SUPUESTOS_RF01, METODO_RF01,
         FDD_CIFRAS, AVISO_ENFRIADORA, num, numMil } from '../src/datos/cifras.js';
import { ORIGENES } from '../src/datos/tema.js';
import { PLANO, validarPlano, escalaInterior } from '../src/datos/plano.js';
import { EQUIPOS, CRITICIDAD, MODOS_F1 } from '../src/datos/equipos.js';
import { ANTES, DESPUES, TRAZABILIDAD } from '../src/datos/respuesta.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

// C9 · A4: los árboles del modelo, LEÍDOS del motor FDD 1.0.1 (en un contexto
// aparte, sin modificar nada): cuántos, cuántos nodos y qué profundidad.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { BOSQUE_MODELO, ESCALA_BANCO } from '../src/datos/bosqueModelo.js';
const ARBOLES = (() => {
  const ctx = vm.createContext({});
  vm.runInContext(readFileSync(join(raiz, '../proyecto-fdd/entrega_3d/fdd-modelo.js'), 'utf8') +
                  '\n;globalThis.__D = FDD_DATOS;', ctx);
  return ctx.__D.modelo.arboles.map(a => {
    let hondo = 0; const pila = [[0, 0]];
    while (pila.length) { const [n, d] = pila.pop(); hondo = Math.max(hondo, d);
      if (a.izq[n] !== -1) pila.push([a.izq[n], d + 1], [a.der[n], d + 1]); }
    return { nodos: a.izq.length, profundidad: hondo };
  });
})();
const sello = k => ORIGENES[k] ? ORIGENES[k].etiqueta : k;

const filas = [];
const anota = (valor, unidad, origen, fuente, donde, que) =>
  filas.push({ que, valor, unidad, origen: sello(origen), fuente, donde });

// --- los cuatro estados del ciclo -----------------------------------------
const pasoDePunto = { 1: '1 · pasos 2 a 6', 2: '1 · pasos 3 a 6', 3: '1 · pasos 4 a 6',
                      4: '1 · pasos 5 y 6' };
for (const p of CICLO_RF01.puntos) {
  anota(numMil(p.P, 1), 'kPa abs.', CICLO_RF01.origen, CICLO_RF01.fuente,
        `escena ${pasoDePunto[p.n]}`, `Punto ${p.n} · presión (${p.donde})`);
  anota(num(p.T, 2), '°C', CICLO_RF01.origen, CICLO_RF01.fuente,
        `escena ${pasoDePunto[p.n]}`, `Punto ${p.n} · temperatura`);
  anota(numMil(p.h, 3), 'kJ/kg', CICLO_RF01.origen, CICLO_RF01.fuente,
        `escena ${pasoDePunto[p.n]}`, `Punto ${p.n} · entalpía`);
}

// --- el balance ------------------------------------------------------------
const B = BALANCE_RF01;
anota(numMil(B.q_evaporador.valor, 3), B.q_evaporador.unidad, B.q_evaporador.origen,
      B.q_evaporador.fuente, 'escena 1 · paso 6', 'Calor absorbido en el evaporador');
anota(numMil(B.w_compresion.valor, 3), B.w_compresion.unidad, B.w_compresion.origen,
      B.w_compresion.fuente, 'escena 1 · paso 6', 'Trabajo de compresión');
anota(numMil(B.q_condensador.valor, 2), B.q_condensador.unidad, B.q_condensador.origen,
      B.q_condensador.fuente, 'escena 1 · paso 4', 'Calor rechazado en el condensador');
anota(num(B.COP.valor, 2), B.COP.unidad, B.COP.origen, B.COP.fuente,
      'escena 1 · paso 6', 'COP frigorífico');
anota(num(B.COP_carnot.valor, 2), B.COP_carnot.unidad, B.COP_carnot.origen,
      B.COP_carnot.fuente, 'escena 1 · paso 6', 'COP de Carnot');
anota(num(B.rel_presiones.valor, 2), B.rel_presiones.unidad, B.rel_presiones.origen,
      B.rel_presiones.fuente, 'escena 1 · paso 3', 'Relación de presiones');

// --- escena 4: las cifras del FDD -----------------------------------------
const DONDE_FDD = {
  f1_balanceada: 'escena 4 · caso W, paso 4',
  malla_con_ruido: 'escena 4 · caso E, paso 4',
  malla_limpia: 'escena 4 · caso E, paso 4',
  deteccion_incip: 'escena 4 · caso E, paso 4',
  diagnostico_incip: 'escena 4 · caso E, paso 4',
  falsa_alarma_1: 'escena 4 · caso Q, paso 3',
  falsa_alarma_3: 'escena 4 · caso Q, paso 3',
};
for (const [k, v] of Object.entries(FDD_CIFRAS)) {
  anota(num(v.valor, 4), v.unidad, v.origen, v.fuente, DONDE_FDD[k] || 'escena 4', v.que);
}

// --- escena 2: los equipos, la criticidad y los modos ----------------------
for (const [cod, e] of Object.entries(EQUIPOS)) {
  anota('—', '—', e.origen, e.fuente, 'escena 2 · pasos 3 y 4',
        `${cod} · ${e.modelo} · ${e.refrigerante}`);
}
for (const c of CRITICIDAD) {
  anota(String(c.criticidad), '—', 'calculado', 'tabla 7.3', 'escena 2 · paso 5',
        `${c.f} ${c.nombre} (${c.equipos}): ${c.clase}`);
}
for (const m of MODOS_F1) {
  anota(String(m.npr), 'NPR', 'calculado', 'tabla 8.5', 'escena 2 · paso 6',
        `${m.cod} · ${m.que} (S ${m.s} · O ${m.o} · D ${m.d})`);
}

// --- escena 3: los tiempos de la respuesta --------------------------------
for (const h of ANTES.hechos) {
  anota('—', '—', h.origen, h.fuente, 'escena 3 · paso 1', h.texto);
}
for (const h of DESPUES.hitos) {
  anota(String(h.t), 'min', h.origen, h.fuente, 'escena 3 · pasos 2 a 4',
        `${h.titulo}: ${h.detalle}`);
}
anota(String(DESPUES.margen.minutos), 'min', DESPUES.margen.origen, DESPUES.margen.fuente,
      'escena 3 · paso 4',
      `Margen del protocolo con cama de hielo, de las ${DESPUES.margen.deQuien}`);
anota('—', '—', DESPUES.congelado.origen, DESPUES.congelado.fuente, 'escena 3 · paso 4',
      DESPUES.congelado.texto);
anota(TRAZABILIDAD.indicador.meta, '—', TRAZABILIDAD.indicador.origen,
      TRAZABILIDAD.indicador.fuente, 'escena 3 · paso 5',
      `Meta del indicador «${TRAZABILIDAD.indicador.nombre}»`);
anota('—', '—', TRAZABILIDAD.hoy.origen, TRAZABILIDAD.hoy.fuente, 'escena 3 · paso 5',
      TRAZABILIDAD.hoy.texto);

// --- escena 5: el cierre ---------------------------------------------------
anota('—', '—', 'propuesta', 'propuesta del grupo', 'escena 5 · paso 2',
      'Uso del modelo: ver antes de intervenir: planificar la visita del ' +
      'contratista y capacitar al personal nuevo');

// --- lo que no es cifra pero lleva sello ----------------------------------
for (const c of COMPONENTES_RF01) {
  anota('—', '—', c.origen, c.fuente, 'escena 1 · todos los pasos (vista 2D)',
        `${c.nombre}: ${c.detalle}`);
}

const md = `# Registro de cifras — compuerta C2

Cada número que aparece en pantalla, con su origen. Lo genera
\`scripts/registro-cifras.mjs\` a partir de \`src/datos/\`; **no se escribe a
mano**. Si una cifra no está en esta tabla, es que no sale de los datos, y eso
es un fallo que la auditoría debe marcar.

Todas las cifras de la escena 1 salen del **informe final del proyecto**
(tabla 5.2 y sección 5). El informe en Word **no** está en este repositorio y no
debe subirse.

## Las cifras

| magnitud | valor | unidad | origen | tabla o sección | dónde aparece |
|---|---|---|---|---|---|
${filas.map(f => `| ${f.que} | ${f.valor} | ${f.unidad} | ${f.origen} | ${f.fuente} | ${f.donde} |`).join('\n')}

## Comprobación interna

El balance del informe se puede rehacer desde la propia tabla 5.2, y cuadra:

| | de la tabla 5.2 | lo que dice el informe |
|---|---|---|
| q evaporador = h₁ − h₄ | ${numMil(CICLO_RF01.puntos[0].h - CICLO_RF01.puntos[3].h, 3)} kJ/kg | ${numMil(B.q_evaporador.valor, 3)} kJ/kg |
| w compresión = h₂ − h₁ | ${numMil(CICLO_RF01.puntos[1].h - CICLO_RF01.puntos[0].h, 3)} kJ/kg | ${numMil(B.w_compresion.valor, 3)} kJ/kg |
| q condensador = h₂ − h₃ | ${numMil(CICLO_RF01.puntos[1].h - CICLO_RF01.puntos[2].h, 3)} kJ/kg | ${numMil(B.q_condensador.valor, 2)} kJ/kg |
| COP = q evaporador / w | ${num((CICLO_RF01.puntos[0].h - CICLO_RF01.puntos[3].h) / (CICLO_RF01.puntos[1].h - CICLO_RF01.puntos[0].h), 4)} | ${num(B.COP.valor, 2)} |
| P₂ / P₁ | ${num(CICLO_RF01.puntos[1].P / CICLO_RF01.puntos[0].P, 2)} | ${num(B.rel_presiones.valor, 2)} |

## Supuestos del ciclo (tabla 5.1)

No aparecen en pantalla en C1; se listan porque son el origen de los estados y
la escena 1 los menciona en una de sus frases.

| supuesto | valor | origen | fuente |
|---|---|---|---|
${SUPUESTOS_RF01.map(s => `| ${s.que} | ${s.valor === null ? '**no disponible**' : s.valor} | ${sello(s.origen)} | ${s.fuente} |`).join('\n')}

## Método

${METODO_RF01.herramienta}. ${METODO_RF01.nota}
Origen: ${sello(METODO_RF01.origen)} · ${METODO_RF01.fuente}.

## Las cifras que la escena 4 calcula EN VIVO

Estas no están en ninguna tabla: las produce el motor FDD 1.0.1 en el navegador
cada vez que se abre un paso, y por eso no se pueden listar con un valor fijo.

| qué | de dónde sale |
|---|---|
| residuos con ruido fuera de su banda | \`FDD.simular(...).residuos[].con_ruido\` y \`fuera_de_banda\` |
| banda p95 de cada residuo | \`FDD.banda()\`, medida en los nodos sanos de la malla |
| votos de los 100 árboles | \`diagnosticar(...).diagnostico.votos\` (votos duros, suman 100) |
| confianza | \`diagnostico.confianza\`: media de las distribuciones de los árboles, no una probabilidad de acierto |
| decisión con N lecturas | \`FDD.diagnosticarN(sim, {}, N)\` |
| tiempo de cálculo | medido con \`performance.now()\` alrededor de la llamada |

## El bosque del modelo (C9 · A)

Los abetos detrás de la máquina SON los árboles del modelo: uno por árbol de
\`FDD_DATOS.modelo.arboles\`. Lo que sigue se lee del motor FDD 1.0.1, que no
se modifica.

| qué | valor | origen | fuente |
|---|---|---|---|
| árboles del modelo (= abetos) | ${ARBOLES.length} | Calculado · motor FDD | \`FDD_DATOS.modelo.arboles.length\` |
| nodos del árbol más pequeño | ${numMil(Math.min(...ARBOLES.map(a => a.nodos)), 0)} | Calculado · motor FDD | \`arboles[i].izq.length\` |
| nodos del árbol más grande | ${numMil(Math.max(...ARBOLES.map(a => a.nodos)), 0)} | Calculado · motor FDD | \`arboles[i].izq.length\` |
| profundidad máxima | ${[...new Set(ARBOLES.map(a => a.profundidad))].join(', ')} (en todos) | Calculado · motor FDD | recorrido de \`izq\`/\`der\` desde la raíz |
| altura de cada abeto | nodos × ${num(BOSQUE_MODELO.metrosPorNodo, 4)} m (de ${num(Math.min(...ARBOLES.map(a => a.nodos)) * BOSQUE_MODELO.metrosPorNodo, 2)} a ${num(Math.max(...ARBOLES.map(a => a.nodos)) * BOSQUE_MODELO.metrosPorNodo, 2)} m; × ${num(ESCALA_BANCO, 1)} u/m en el dibujo) | Calculado · motor FDD (los nodos); el factor es dibujo | \`src/datos/bosqueModelo.js\` |
| voto de cada abeto | el de su árbol en la lectura a la vista | Calculado · motor FDD | \`votosPorArbol\` en \`src/datos/fdd.js\`, con la regla de \`recorrerBosque\` del motor; la prueba de la escena 4 comprueba que suman el \`votos\` del motor |

Como la profundidad es la misma en todos, **no** se usa para la altura. El
sitio de cada abeto (reparto de Poisson con semilla fija ${BOSQUE_MODELO.semilla}),
la especie, la nieve, el cielo y la hora del día son **ilustrativos**: no miden
nada. La hora del día no toca la máquina, ni los residuos, ni los votos.

La máquina de la escena 4 **no es la del local**: ${AVISO_ENFRIADORA} El rótulo
fijo lo dice en todos los pasos de esa escena.

**El F1 de 0,5835 en prevalencia realista no aparece en la escena 4**: es de la
variante del bosque con pesos por clase, que no corre en el navegador. En esa
escena solo se citan cifras del bosque que está votando en pantalla.

## Medidas del exterior del edificio

Estas medidas **no salen como número en pantalla**: su sello es «Estimado» y lo
que hacen es dar la proporción y el encaje del volumen. Se tomaron con la
herramienta «Medir distancia» de Google Maps sobre la vista satelital, así que
son aproximadas. Las imágenes de referencia (satelital y Street View) **no se
incrustan, no se usan como textura y no están en este repositorio**.

| medida | valor | unidad | origen | fuente | para qué se usa |
|---|---|---|---|---|---|
${['largo', 'fondo', 'estacionamiento', 'retiroCalle'].map(k => {
  const e = PLANO.exterior[k];
  return `| ${e.que} | ${num(e.m, 2)} | m | ${sello(PLANO.exterior.origen)} | ` +
         `${PLANO.exterior.fuenteMedidas} | volumen del edificio en 3D y 2D |`;
}).join('\n')}
${['altura', 'pretil'].map(k => {
  const e = PLANO.exterior[k];
  return `| ${e.que} (NO medida) | ${num(e.m, 2)} | m | ${sello('estimado')} | ` +
         `supuesto del grupo: una planta con pretil | alto del volumen |`;
}).join('\n')}

La distribución interior sigue siendo **provisional**. Para que quepa dentro del
edificio medido se reescala entera, con un solo factor
(\`escalaInterior()\` = ${num(escalaInterior(), 4)}); los equipos **no** se
deforman: conservan su tamaño en metros.

## Cifras que NO aparecen en C2

- Todo lo de las escenas 2, 3 y 5: llegan en C3 y C4.
- El plano está en estado \`${PLANO.meta.estado}\`, así que **ninguna medida del
  local se muestra como dato**. La franja lo dice en cada pantalla.
${validarPlano().avisos.map(a => `- ${a}`).join('\n')}
`;

await writeFile(join(raiz, 'REGISTRO_CIFRAS.md'), md, 'utf8');
console.log(`REGISTRO_CIFRAS.md: ${filas.length} filas`);
