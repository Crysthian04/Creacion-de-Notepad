// Ensamblado: teclas, pasos, temas, respaldo 2D y el validador del plano.

import { TEMAS } from './datos/tema.js';
import { PLANO, validarPlano } from './datos/plano.js';
import { ESCENAS, CAMARAS, pasosPlanos } from './datos/guion.js';
import { montarEscalado, DISENO } from './app/escalado.js';
import { crearVisor, hayWebGL } from './app/visor3d.js';
import { crearRotulos } from './app/rotulos.js';
import { crear2D } from './app/respaldo2d.js';
import { crearUI } from './app/ui.js';
import { crearEscena1 } from './escenas/escena1.js';
import { crearEscena4 } from './escenas/escena4.js';
import { crearPanelFDD } from './app/panelfdd.js';
// `escenario` ya es el div del escenario, así que el del motor entra con otro
// nombre.
import { CASOS, escenario as escenarioFDD, leer, persistencia,
         sensoresEncendidos, COMPONENTE_DE_CLASE } from './datos/fdd.js';

const $ = s => document.querySelector(s);

const estado = {
  tema: 'claro',
  i: 0,                    // índice en la lista plana de pasos
  animar: true,
  modo2d: false,
  ayuda: false,
  verFps: false,     // el contador es instrumentación: se enciende con D
  fps: 0,
  // escena 4
  ruido: true,       // R alterna, solo en el caso incipiente
  N: 3,              // N alterna entre 3 y 5
};

const lista = pasosPlanos(ESCENAS);
const escenario = $('#escenario');
const escalado = montarEscalado(escenario);

const ui = crearUI({
  titulo: $('#panel-titulo'), frases: $('#panel-frases'),
  franjaPartes: $('#franja-partes'), ayuda: $('#ayuda'), aviso: $('#aviso'),
  rotuloFijo: $('#rotulo-fijo'), panelSellos: $('#panel-sellos'),
});

const rotulos = crearRotulos($('#capa-rotulos'));
const panelFDD = crearPanelFDD($('#fdd'));
const vista2d = crear2D($('#lienzo2d'));

// --- el plano se valida al cargar; si falla, se ve --------------------------
const chequeo = validarPlano(PLANO);
if (!chequeo.ok) {
  ui.mostrarAviso(
    `El plano no es consistente (${chequeo.errores.length} ${chequeo.errores.length === 1 ? 'error' : 'errores'}): ` +
    chequeo.errores.slice(0, 3).join('; ') +
    (chequeo.errores.length > 3 ? '; …' : '') + '. Revisa src/datos/plano.js.');
}
console.info('[plano]', chequeo.ok ? 'consistente' : 'INCONSISTENTE',
             '· avisos:', chequeo.avisos);

// --- 3D, si se puede -------------------------------------------------------
let visor = null, escena1 = null, escena4 = null;
const puedeWebGL = hayWebGL();
if (!puedeWebGL) {
  estado.modo2d = true;
  ui.mostrarAviso('Esta máquina no tiene WebGL: se usa la vista 2D de respaldo, ' +
                  'con los mismos datos y las mismas teclas.', 'nota');
} else {
  visor = crearVisor($('#lienzo3d'), {
    alPerderContexto: () => {
      estado.modo2d = true;
      aplicarModo();
      ui.mostrarAviso('Se perdió el contexto 3D: se pasa a la vista 2D de respaldo. ' +
                      'V vuelve a intentarlo.', 'nota');
    },
  });
  escena1 = crearEscena1();
  visor.escena.add(escena1.raiz);
  escena4 = crearEscena4();
  visor.escena.add(escena4.raiz);
}

function tema() { return TEMAS[estado.tema]; }

function aplicarTema() {
  const t = tema();
  const r = document.documentElement;
  for (const [k, v] of Object.entries(t)) {
    if (typeof v === 'string' && v.startsWith('#')) r.style.setProperty('--' + k, v);
  }
  r.dataset.tema = estado.tema;
  if (escena1) escena1.aplicarTema(t);
  if (escena4) escena4.aplicarTema(t);
  if (visor) { visor.aplicarLuz(actual().escena.luz || 'dia', t); visor.invalidar(); }
  vista2d.pintar(actual(), t, ultimoFDD);
}

function actual() { return lista[estado.i]; }

function aplicarModo() {
  $('#lienzo3d').style.display = estado.modo2d ? 'none' : '';
  $('#lienzo2d').style.display = estado.modo2d ? '' : 'none';
  $('#capa-rotulos').style.display = estado.modo2d ? 'none' : '';
  // Los distintivos de modo viven en la franja, no encima del 3D.
  ui.modos = [
    estado.modo2d ? 'Vista 2D de respaldo' : '',
    estado.animar ? '' : 'Animaciones en pausa',
  ].filter(Boolean);
  // en 2D el rótulo fijo se dibuja dentro del SVG, así que el de HTML sobra
  const rf = $('#rotulo-fijo');
  rf.style.display = (!estado.modo2d && rf.dataset.hay) ? '' : 'none';
  if (estado.modo2d) vista2d.pintar(actual(), tema(), ultimoFDD);
}

/** Lo último que se pintó de la escena 4, para que la vista 2D lo dibuje. */
let ultimoFDD = null;

/**
 * Pinta la escena 4 en el paso actual. Los cuatro tiempos de cada caso:
 *   falla        se ilumina el componente afectado; el modelo no ha leído nada
 *   lectura      UNA lectura: residuos fuera de banda y votos. No es diagnóstico
 *   persistencia N lecturas; solo si coinciden se emite
 *   veredicto    ¿acertó? Se iluminan el real y, si se señaló otro, el señalado
 *   rechazo      el motor se niega: nada de casillas ni de clase
 */
function pintarFDD(paso) {
  // OJO: las tarjetas se pintan SIEMPRE, haya 3D o no. El prompt pide que el
  // diagnóstico funcione sin WebGL, y `escena4` solo existe si hay 3D: salir
  // antes dejaba las dos tarjetas en blanco justo en el caso para el que se
  // hicieron en HTML.
  const t = tema();
  const datosCaso = escenarioFDD(paso.caso);
  const real = datosCaso.entradas.falla;
  const idRuido = (paso.ruidoAlterna && !estado.ruido && CASOS.find(c => c.id === paso.caso)
                   ?.conRuidoAlterna) || paso.caso;

  if (escena4) {
    escena4.raiz.visible = true;
    escena4.apagar(paso.fase === 'rechazo', t);
  }
  if (escena1) escena1.raiz.visible = false;
  const marcar = (ids) => { if (escena4) escena4.marcar(ids, t); };
  const encender = (claves) => { if (escena4) escena4.encenderSensores(claves, t); };

  ultimoFDD = { encendidos: new Set(), marca: [], real, fase: paso.fase };

  if (paso.fase === 'rechazo') {
    const { sim } = leer(paso.caso);
    encender(new Set());
    marcar([]);
    // En la tarjeta va el titular; el texto entero del motor queda en el
    // título emergente, porque a 36 px son cinco líneas.
    const corto = 'No hay lectura: la carga 0,30 está por debajo de 0,40, ' +
                  'que es el límite de lo que el modelo aprendió.';
    panelFDD.pintarVe(null, real,
      { rechazo: corto, detalle: sim.rechazo ? sim.rechazo.texto : null });
    panelFDD.pintarModelo(null, { rechazo: sim.rechazo ? sim.rechazo.texto : null });
    return;
  }

  if (paso.fase === 'falla') {
    // El público ve la falla; el modelo todavía no ha leído nada.
    encender(new Set());
    const m = COMPONENTE_DE_CLASE[real] ? [COMPONENTE_DE_CLASE[real]] : [];
    marcar(m);
    ultimoFDD.marca = m;
    panelFDD.pintarVe(null, real, { rechazo: 'Todavía no se ha tomado ninguna lectura.' });
    panelFDD.pintarModelo(null, { rechazo: 'El modelo aún no ha visto nada.' });
    return;
  }

  const { sim, diag, ms } = leer(idRuido, { ruido: estado.ruido || !paso.ruidoAlterna });
  const encendidos = sensoresEncendidos(sim);
  encender(encendidos);
  ultimoFDD = { sim, encendidos, marca: [], real, fase: paso.fase };

  if (paso.fase === 'lectura') {
    marcar([]);
    panelFDD.pintarVe(sim, real);
    panelFDD.pintarModelo(diag, { ms });
    return;
  }

  const p = persistencia(paso.caso, estado.N);
  panelFDD.pintarVe(sim, real);
  panelFDD.pintarModelo(diag, { ms, persist: p });

  if (paso.fase === 'persistencia') {
    marcar([]);
  } else {           // veredicto
    const marca = [];
    if (COMPONENTE_DE_CLASE[real]) marca.push(COMPONENTE_DE_CLASE[real]);
    if (p.decision && p.decision !== real && COMPONENTE_DE_CLASE[p.decision]) {
      marca.push(COMPONENTE_DE_CLASE[p.decision]);
    }
    marcar(marca);
    ultimoFDD.marca = marca;
  }
}


function irAPaso(i, { saltarCamara = false } = {}) {
  estado.i = Math.max(0, Math.min(i, lista.length - 1));
  const e = actual();
  const nPasos = e.escena.pasos.length || 1;
  // Qué sellos de origen aparecen en este paso: los de sus rótulos, el del
  // rótulo fijo de la escena y los de los componentes que estén a la vista.
  const origenes = new Set();
  for (const r of (e.paso?.rotulos || [])) if (r.origen) origenes.add(r.origen);
  for (const k of (e.paso?.sellos || [])) origenes.add(k);
  if (e.escena.rotuloFijo?.origen) origenes.add(e.escena.rotuloFijo.origen);
  ui.pintarPaso(e, nPasos, origenes);

  const esFDD = e.escena.n === 4 && !e.pendiente;
  $('#zona3d').classList.toggle('zona3d--fdd', esFDD);
  escenario.classList.toggle('escenario--fdd', esFDD);
  if (e.escena.n !== 4 || e.pendiente) panelFDD.limpiar();

  if (e.pendiente) {
    rotulos.definir([]);
    if (escena1) escena1.raiz.visible = false;
    if (escena4) escena4.raiz.visible = false;
  } else if (e.escena.n === 4) {
    rotulos.definir([]);
    if (visor) visor.invalidar();
    pintarFDD(e.paso);
  } else if (e.escena.n === 1) {
    if (visor) visor.invalidar();
    if (escena1) {
      escena1.raiz.visible = true;
      escena1.mostrar(e.paso.muestra || {});
    }
    if (escena4) escena4.raiz.visible = false;
    rotulos.definir(e.paso.rotulos || []);
  } else {
    rotulos.definir([]);
    if (escena1) escena1.raiz.visible = false;
    if (escena4) escena4.raiz.visible = false;
  }

  if (visor) {
    const destino = CAMARAS[e.paso?.camara] || CAMARAS.general;
    if (saltarCamara) visor.colocarYa(destino); else visor.irA(destino);
    visor.aplicarLuz(e.escena.luz || 'dia', tema());
  }
  if (estado.modo2d) vista2d.pintar(e, tema(), ultimoFDD);
  aplicarModo();      // el rótulo fijo depende del paso Y del modo
}

/** El siguiente paso que no sea de reserva, en la dirección dada. */
function siguienteVisible(desde, dir) {
  let j = desde + dir;
  while (j >= 0 && j < lista.length && lista[j].paso?.reserva) j += dir;
  return (j < 0 || j >= lista.length) ? desde : j;
}

function irAEscena(n) {
  const i = lista.findIndex(x => x.escena.n === n);
  if (i >= 0) irAPaso(i);
}

// --- teclas ---------------------------------------------------------------
const SIGUIENTE = ['ArrowRight', ' ', 'Spacebar', 'PageDown'];
const ANTERIOR = ['ArrowLeft', 'PageUp'];

window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const k = ev.key;
  // El avance salta los pasos de reserva: están ahí para las preguntas, no
  // para el recorrido. Y a ellos se llega con su tecla.
  if (SIGUIENTE.includes(k)) { irAPaso(siguienteVisible(estado.i, +1)); ev.preventDefault(); return; }
  if (ANTERIOR.includes(k)) { irAPaso(siguienteVisible(estado.i, -1)); ev.preventDefault(); return; }
  if (/^[1-5]$/.test(k)) { irAEscena(Number(k)); ev.preventDefault(); return; }
  // Q W E T Y saltan a un caso de la escena 4; R y N son sus modificadores.
  const caso = CASOS.find(c => c.tecla === k.toUpperCase());
  if (caso) {
    const j = lista.findIndex(x => x.paso && x.paso.caso === caso.id);
    if (j >= 0) { irAPaso(j); ev.preventDefault(); }
    return;
  }
  if (k.toLowerCase() === 'r') {
    if (actual().paso?.ruidoAlterna) {
      estado.ruido = !estado.ruido;
      irAPaso(estado.i, { saltarCamara: true });
    }
    ev.preventDefault(); return;
  }
  if (k.toLowerCase() === 'n') {
    if (actual().paso?.N) {
      estado.N = estado.N === 3 ? 5 : 3;
      irAPaso(estado.i, { saltarCamara: true });
    }
    ev.preventDefault(); return;
  }
  switch (k.toLowerCase()) {
    case 'h':
      estado.ayuda = !estado.ayuda; ui.mostrarAyuda(estado.ayuda); break;
    case 'a':
      estado.animar = !estado.animar;
      // al apagar las animaciones hay que dibujar una última vez el estado
      // quieto; al encenderlas, el bucle vuelve solo.
      if (visor) visor.invalidar();
      irAPaso(estado.i, { saltarCamara: true });
      break;
    case 'f':
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
      break;
    case 'v':
      if (!puedeWebGL) break;          // sin WebGL no hay nada que alternar
      estado.modo2d = !estado.modo2d; aplicarModo(); break;
    case 'k':
      estado.tema = estado.tema === 'claro' ? 'oscuro' : 'claro';
      aplicarTema(); break;
    case 'c':
      if (visor) visor.irA(CAMARAS[actual().paso?.camara] || CAMARAS.general, 500);
      break;
    case 'd':
      estado.verFps = !estado.verFps;
      $('#franja-fps').style.display = estado.verFps ? 'inline' : 'none';
      $('#franja-fps').textContent = estado.verFps ? '—' : '';
      break;
    default: return;
  }
  ev.preventDefault();
});

// --- bucle ----------------------------------------------------------------
let t0 = performance.now(), marcos = 0, ultimoFps = t0;
function bucle(ahora) {
  let dibujo = false;
  if (!estado.modo2d && visor) {
    const t = (ahora - t0) / 1000;
    if (escena1 && escena1.raiz.visible) escena1.actualizar(t, estado.animar);
    if (escena4 && escena4.raiz.visible) escena4.actualizar(t, estado.animar);
    dibujo = visor.dibujar(ahora, estado.animar);
    if (dibujo) {
      const c = $('#lienzo3d');
      const prot = (actual().paso?.protege || [])
        .map(id => escena1 && escena1.zona(id, visor.camara, c.clientWidth, c.clientHeight))
        .filter(Boolean);
      rotulos.colocar(visor.camara, escena1 ? escena1.anclas : {},
                      c.clientWidth, c.clientHeight, prot);
    }
  }
  if (dibujo) marcos++;
  if (ahora - ultimoFps >= 1000) {
    estado.fps = Math.round(marcos * 1000 / (ahora - ultimoFps));
    marcos = 0; ultimoFps = ahora;
    if (estado.verFps) {
      $('#franja-fps').textContent = estado.animar ? estado.fps + ' fps' : 'en pausa';
    }
  }
  requestAnimationFrame(bucle);
}

// --- arranque -------------------------------------------------------------
aplicarTema();
aplicarModo();
irAPaso(0, { saltarCamara: true });
requestAnimationFrame(bucle);

// para las capturas y las mediciones automáticas
window.__modelo = {
  estado, lista,
  irAPaso: i => irAPaso(i, { saltarCamara: true }),
  irAEscena,
  tema: n => { estado.tema = n; aplicarTema(); },
  modo2d: si => { estado.modo2d = si; aplicarModo(); },
  animar: si => { estado.animar = si; },
  chequeoPlano: chequeo,
  diseno: DISENO,
  listo: true,
  // Ganchos para medir de dónde sale el coste de dibujo. Los usa
  // scripts/capturas.mjs y sirven a quien audite para repetir la medición.
  perf: {
    sombras: si => { if (visor) visor.renderizador.shadowMap.enabled = si; },
    densidad: k => { if (visor) visor.renderizador.setPixelRatio(k); },
    escala: k => { if (visor) visor.escalaDibujo = k; },
    info: () => visor ? {
      llamadas: visor.renderizador.info.render.calls,
      triangulos: visor.renderizador.info.render.triangles,
      geometrias: visor.renderizador.info.memory.geometries,
      sombras: visor.renderizador.shadowMap.enabled,
    } : null,
  },
};
