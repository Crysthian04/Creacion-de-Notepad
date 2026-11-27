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

const $ = s => document.querySelector(s);

const estado = {
  tema: 'claro',
  i: 0,                    // índice en la lista plana de pasos
  animar: true,
  modo2d: false,
  ayuda: false,
  fps: 0,
};

const lista = pasosPlanos(ESCENAS);
const escenario = $('#escenario');
const escalado = montarEscalado(escenario);

const ui = crearUI({
  titulo: $('#panel-titulo'), frases: $('#panel-frases'),
  posicion: $('#franja-posicion'), leyenda: $('#franja-leyenda'),
  notaPlano: $('#franja-plano'), ayuda: $('#ayuda'), aviso: $('#aviso'),
  rotuloFijo: $('#rotulo-fijo'), panelSellos: $('#panel-sellos'),
});

const rotulos = crearRotulos($('#capa-rotulos'));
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
let visor = null, escena1 = null;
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
  if (visor) { visor.aplicarLuz(actual().escena.luz || 'dia', t); visor.invalidar(); }
  vista2d.pintar(actual(), t);
}

function actual() { return lista[estado.i]; }

function aplicarModo() {
  $('#lienzo3d').style.display = estado.modo2d ? 'none' : '';
  $('#lienzo2d').style.display = estado.modo2d ? '' : 'none';
  $('#capa-rotulos').style.display = estado.modo2d ? 'none' : '';
  $('#indicador-2d').style.display = estado.modo2d ? '' : 'none';
  // en 2D el rótulo fijo se dibuja dentro del SVG, así que el de HTML sobra
  $('#rotulo-fijo').style.display = estado.modo2d ? 'none' : '';
  if (estado.modo2d) vista2d.pintar(actual(), tema());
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

  if (e.pendiente) {
    rotulos.definir([]);
    if (escena1) escena1.raiz.visible = false;
  } else if (e.escena.n === 1) {
    if (visor) visor.invalidar();
    if (escena1) {
      escena1.raiz.visible = true;
      escena1.mostrar(e.paso.muestra || {});
    }
    rotulos.definir(e.paso.rotulos || []);
  } else {
    rotulos.definir([]);
    if (escena1) escena1.raiz.visible = false;
  }

  if (visor) {
    const destino = CAMARAS[e.paso?.camara] || CAMARAS.general;
    if (saltarCamara) visor.colocarYa(destino); else visor.irA(destino);
    visor.aplicarLuz(e.escena.luz || 'dia', tema());
  }
  if (estado.modo2d) vista2d.pintar(e, tema());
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
  if (SIGUIENTE.includes(k)) { irAPaso(estado.i + 1); ev.preventDefault(); return; }
  if (ANTERIOR.includes(k)) { irAPaso(estado.i - 1); ev.preventDefault(); return; }
  if (/^[1-5]$/.test(k)) { irAEscena(Number(k)); ev.preventDefault(); return; }
  switch (k.toLowerCase()) {
    case 'h':
      estado.ayuda = !estado.ayuda; ui.mostrarAyuda(estado.ayuda); break;
    case 'a':
      estado.animar = !estado.animar;
      $('#indicador-anim').style.display = estado.animar ? 'none' : '';
      // al apagar las animaciones hay que dibujar una última vez el estado
      // quieto; al encenderlas, el bucle vuelve solo.
      if (visor) visor.invalidar();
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
    dibujo = visor.dibujar(ahora, estado.animar);
    if (dibujo) {
      const c = $('#lienzo3d');
      rotulos.colocar(visor.camara, escena1 ? escena1.anclas : {},
                      c.clientWidth, c.clientHeight);
    }
  }
  if (dibujo) marcos++;
  if (ahora - ultimoFps >= 1000) {
    estado.fps = Math.round(marcos * 1000 / (ahora - ultimoFps));
    marcos = 0; ultimoFps = ahora;
    $('#franja-fps').textContent = estado.animar ? estado.fps + ' fps' : 'en pausa';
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
