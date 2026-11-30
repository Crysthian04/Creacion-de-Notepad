// Genera GUION_OPERACION.md: cómo se opera el modelo en la sustentación.
//
// Sale de `src/datos/guion.js`, no se escribe a mano: lo que el archivo dice
// que hay en pantalla es lo que hay. Si cambia un paso, cambia el guion.
//
// Lleva, por paso: qué se ve, qué se dice de viva voz (las frases que no caben
// en pantalla) y qué teclas hacen falta.
//
// Uso:  node scripts/guion-operacion.mjs

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ESCENAS } from '../src/datos/guion.js';
import { CASOS } from '../src/datos/fdd.js';

/** De qué caso del motor es cada tecla, para los pasos de reserva. */
const TECLA_DE = Object.fromEntries(CASOS.map(c => [c.id, c.tecla]));

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

/** «2:30» a segundos y al revés, para repartir el tiempo entre los pasos. */
const aSeg = t => { const [m, s] = String(t).split(':').map(Number); return m * 60 + s; };
const aMin = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** El N que se enseña por defecto, y lo que pasa al pulsar N. */
const conN = t => String(t).replace(/\{N\}/g, 'tres (cinco con N)');

/**
 * Cuánto pesa un paso. El tiempo NO se reparte en partes iguales: un paso con
 * cuatro frases y la tecla R lleva mucho más que uno de dos líneas. El peso
 * cuenta lo que hay que decir y lo que hay que hacer.
 */
function peso(p) {
  let w = 1;
  w += 0.45 * (p.frases || []).length;
  w += 0.55 * (p.dice || []).length;
  if (p.ruidoAlterna) {
    // Hay que pulsar R, esperar, contar lo que cambia y volver.
    w += 1.6;
    w += 0.45 * (p.frasesSinRuido || []).length;
    w += 0.55 * (p.diceSinRuido || []).length;
  }
  if (p.N) w += 0.5;
  return w;
}

const total = ESCENAS.reduce((a, e) => a + aSeg(e.duracion), 0);

let reloj = 0;
const bloques = [];

for (const e of ESCENAS) {
  const delRecorrido = e.pasos.filter(p => !p.reserva);
  const reserva = e.pasos.filter(p => p.reserva);
  // C9 · A7: un paso puede traer su tiempo (`segundos`); el resto de la
  // escena se reparte por pesos entre los demás.
  const fijos = delRecorrido.reduce((a, p) => a + (p.segundos || 0), 0);
  const pesos = delRecorrido.map(p => (p.segundos ? 0 : peso(p)));
  const suma = pesos.reduce((a, b) => a + b, 0) || 1;
  const segundos = delRecorrido.map((p, i) => p.segundos || (aSeg(e.duracion) - fijos) * pesos[i] / suma);
  bloques.push(`\n## ${e.n === 0 ? e.titulo : `Escena ${e.n} · ${e.titulo}`}\n\n` +
    `**Desde ${aMin(reloj)}**, ${e.duracion} en total, ${delRecorrido.length} ` +
    `paso${delRecorrido.length === 1 ? '' : 's'}` +
    `${reserva.length ? ` (y ${reserva.length} de reserva)` : ''}.` +
    `${e.usaPlano ? ' La franja avisa de que la disposición es provisional.' : ''}\n`);

  delRecorrido.forEach((p, i) => {
    const t0 = reloj + segundos.slice(0, i).reduce((a, b) => a + b, 0);
    const teclas = [];
    if (i === 0 && e.n === 0) teclas.push('Se llega desde la portada puente; **0** o «Inicio» vuelven aquí; cada placa se puede clicar');
    else if (i === 0) teclas.push(`**${e.n}** o la placa «${e.n} ${e.corto}» para entrar en la escena`);
    else if (i > 0) teclas.push('**→**');
    if (p.ruidoAlterna) teclas.push('**R** para quitar y poner el ruido');
    if (p.N) teclas.push('**N** para pasar de tres lecturas a cinco');
    if (e.n === 2 && i === 0) teclas.push('**Tab** elige equipo y **Enter** abre su ficha; **P** cambia de vista');
    const lineas = [`### ${aMin(t0)} · ${conN(p.titulo)}  ·  ${Math.round(segundos[i])} s`,
                    '', '**En pantalla:**'];
    lineas.push(...(p.frases || []).map(f => `- ${conN(f)}`));
    if (p.dice && p.dice.length) {
      lineas.push('', '**Se dice:**', ...p.dice.map(f => `- ${conN(f)}`));
    }
    if (p.frasesSinRuido) {
      lineas.push('', '**Con R (sin ruido), en pantalla:**',
                  ...p.frasesSinRuido.map(f => `- ${conN(f)}`));
      if (p.diceSinRuido) {
        lineas.push('', '**y se dice:**', ...p.diceSinRuido.map(f => `- ${conN(f)}`));
      }
    }
    lineas.push('', `**Teclas:** ${teclas.length ? teclas.join(' · ') : '**→**'}`);
    bloques.push(lineas.join('\n') + '\n');
  });

  if (reserva.length) {
    bloques.push('**De reserva** (no van en el recorrido; se llega con su tecla, ' +
      'para preguntas):\n' +
      reserva.map(p => `- ${conN(p.titulo)}${p.caso && TECLA_DE[p.caso] ? ` — tecla **${TECLA_DE[p.caso]}**` : ''}`).join('\n') + '\n');
  }
  reloj += aSeg(e.duracion);
}

const md = `# GUION DE OPERACIÓN

Cómo se opera el modelo en la sustentación. **Total: ${aMin(total)}**, que deja
**${aMin(600 - total)} de margen** sobre los diez minutos.

Se genera con \`node scripts/guion-operacion.mjs\` desde \`src/datos/guion.js\`:
lo que aquí dice que hay en pantalla es lo que el archivo pone en pantalla.

El tiempo de cada paso **no es a partes iguales**: se reparte según lo que hay
que decir y lo que hay que hacer en él, así que un paso con cuatro frases y la
tecla R lleva el doble que uno de dos líneas. Son tiempos **propuestos**: se
ajustan con los que mida el ensayo.

## Antes de empezar

1. Poner la presentación y el modelo (\`Modelo3D_KFC_GrupoA.html\`) en la
   **misma carpeta** y abrir la presentación: el modelo va dentro de ella. No
   necesita internet. (Respaldo: abrir el modelo solo, con doble clic.)
2. Pantalla completa desde la presentación; dentro del modelo, ⛶ o **F** se
   la piden a ella. El tema claro ya viene puesto; **K** lo cambia.
3. Comprobar que la primera escena se mueve. Si la máquina va justa, **A** apaga
   las animaciones y **D** enseña los fotogramas por segundo. Con **A** en
   pausa, en «Y la visita deja rastro» el primer → lleva la cámara al puesto
   del supervisor y el segundo pasa de paso.
4. Si no hay 3D, el modelo pasa solo a la vista 2D; **V** la fuerza.
5. Si las tarjetas tapan lo que se explica, **L** (o «Tarjetas») las apaga
   todas y deja sus puntos; un clic en un punto abre solo esa. **J** (o
   «Panel») pliega el panel de la derecha. Las dos cosas se mantienen al
   cambiar de paso. El rótulo fijo, la franja y la leyenda del bosque no se
   esconden nunca.
6. En la Apertura y en la escena 4 corre un reloj de día y noche de 60 s
   (unos 25 s de día, 5 de atardecer, 25 de noche con aurora, 5 de amanecer)
   que no se reinicia al cambiar de paso. Para explicar números con claridad:
   **G** (o «Día», en la barra de la escena 4) pone al instante el principio
   del día: quedan 25 s de día.
   **A** lo congela donde esté. La hora no cambia la máquina ni los datos.

## Entrar y salir de la presentación

**Modo principal: el modelo dentro de la presentación, en una sola ventana.**
La pantalla completa se pone una vez y se mantiene todo el rato.

- La presentación crea el modelo en un iframe desde la diapositiva 19, así que
  cuando llega su turno ya está cargado. Mientras espera, el modelo enseña la
  portada puente, opaca, y no dibuja nada.
- **Entrar**: en la diapositiva del modelo, la presentación le manda
  \`activar\`. La portada se queda quieta 0,6 s y se funde en 0,8 s a la
  Apertura, mientras baja la barra; la presentación funde el iframe en 0,5 s.
  La Apertura siempre empieza **de día**, con el local a plena luz.
- **Salir**: el botón «Presentación» de la barra, o **←** en la Apertura,
  mandan \`volver\`: la presentación vuelve a la **diapositiva 20 (enlace
  #22)**.
- **Pantalla completa**: el botón ⛶ o **F** se la piden a la presentación
  (\`pantalla-completa\`), que es la que la pone.
- **Al final**, **→** en el último paso de la escena 4 (o el botón «Preguntas»)
  enseña la tarjeta «Preguntas», con el estilo de la portada, el edificio
  girando detrás y lo que antes decía el cierre. **←** la cierra.

**Respaldo: el modelo como archivo aparte.** Si el iframe fallara, se abre
\`Modelo3D_KFC_GrupoA.html\` con doble clic (o desde el enlace de la
presentación, con \`#desde-presentacion\`, que enseña la misma portada puente
y se funde a la Apertura). El botón «Presentación» o **←** en la Apertura
abren la presentación en la **diapositiva 20 (enlace #22)**; tiene que estar
en la **misma carpeta**, con el nombre \`Presentacion_Final_KFC_GrupoA.html\`.
Al cambiar de archivo, el navegador sale de la pantalla completa: **F** otra
vez.

## El recorrido

| escena | título | duración | pasos |
|---|---|---|---|
${ESCENAS.map(e => `| ${e.n} | ${e.titulo} | ${e.duracion} | ${e.pasos.filter(p => !p.reserva).length} |`).join('\n')}
| | **total** | **${aMin(total)}** | **${ESCENAS.reduce((a, e) => a + e.pasos.filter(p => !p.reserva).length, 0)}** |
${bloques.join('\n')}
## Errores que no se deben cometer

- La enfriadora de la escena 4 **no es el equipo del KFC**: es una máquina
  simulada de 100 TR con R-134a. El rótulo lo dice en cada paso; conviene
  repetirlo de viva voz la primera vez.
- El margen de 4 horas **no es del congelador**: es de las cámaras de media
  temperatura, con cama de hielo. El congelado se traslada a otra sucursal.
- En la escena 4 no se cita el F1 de prevalencia realista: esa cifra es de otra
  variante del modelo y no tiene nada que ver con lo que se enseña ahí.
- Lo que el informe no da se queda en «no disponible». No se completa en voz.

## Si algo falla

| qué pasa | qué hacer |
|---|---|
| El 3D no arranca o se pierde | **V**: la vista 2D tiene los mismos pasos y las mismas cifras |
| Va a tirones | **A** apaga las animaciones; **D** enseña los fps |
| Se pierde la cámara | **C** la recentra en el paso actual |
| Preguntan por una tecla | **H** abre la ayuda, con las teclas, los sellos y los colores |
| Preguntan por un equipo | Escena 2: **Tab** lo elige y **Enter** abre su ficha |
`;

await writeFile(join(raiz, 'GUION_OPERACION.md'), md, 'utf8');
console.log(`GUION_OPERACION.md: ${aMin(total)} en total`);
