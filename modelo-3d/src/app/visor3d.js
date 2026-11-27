// El visor 3D: renderizador, cámara, luces y transición suave entre pasos.
// Se dibuja a la resolución real de la pantalla, con densidad limitada a 2.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LUZ } from '../datos/tema.js';

export function hayWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext &&
              (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (_) {
    return false;
  }
}

/** Interpolación suave: lenta al salir y al llegar. */
const suave = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function crearVisor(lienzo, { alPerderContexto } = {}) {
  const renderizador = new THREE.WebGLRenderer({
    canvas: lienzo, antialias: true, powerPreference: 'high-performance',
  });
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderizador.shadowMap.enabled = true;
  // PCF a secas: PCFSoftShadowMap deja avisos en la consola con esta versión
  // de three.js, y a este tamaño de sombra la diferencia no se ve.
  renderizador.shadowMap.type = THREE.PCFShadowMap;

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  camara.position.set(7.2, 4.6, 9.0);

  const controles = new OrbitControls(camara, lienzo);
  controles.enableDamping = true;
  controles.dampingFactor = 0.08;
  controles.enablePan = false;
  controles.minDistance = 3;
  controles.maxDistance = 40;
  controles.maxPolarAngle = Math.PI * 0.495;

  // --- luces ------------------------------------------------------------
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  escena.add(hemi);
  const sol = new THREE.DirectionalLight(0xffffff, 1);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.camera.left = -14; sol.shadow.camera.right = 14;
  sol.shadow.camera.top = 14; sol.shadow.camera.bottom = -14;
  sol.shadow.camera.far = 60;
  escena.add(sol);
  const relleno = new THREE.DirectionalLight(0xffffff, 0.25);
  relleno.position.set(-8, 6, -6);
  escena.add(relleno);

  let momento = 'dia';
  function aplicarLuz(nombre, tema) {
    momento = nombre;
    const L = LUZ[nombre] || LUZ.dia;
    hemi.color.set(L.cielo);
    hemi.groundColor.set(L.suelo);
    hemi.intensity = L.hemi;
    sol.color.set(L.solColor);
    sol.intensity = L.sol;
    sol.position.set(...L.solPos);
    escena.background = new THREE.Color(tema.fondo3d);
    escena.fog = new THREE.FogExp2(tema.fondo3d, L.niebla);
    pendiente = true;
  }

  // --- pérdida de contexto ----------------------------------------------
  lienzo.addEventListener('webglcontextlost', ev => {
    ev.preventDefault();
    if (alPerderContexto) alPerderContexto();
  });

  // --- transición de cámara ---------------------------------------------
  let viaje = null;
  // `pendiente` marca que hay algo que redibujar aunque no haya animación: un
  // cambio de paso, de tema o de luz. Permite que con las animaciones apagadas
  // el visor no dibuje nada, que es la salida si la laptop va justa.
  let pendiente = true;
  function irA(destino, ms = 900) {
    const desdePos = camara.position.clone();
    const desdeMira = controles.target.clone();
    const haciaPos = new THREE.Vector3(...destino.pos);
    const haciaMira = new THREE.Vector3(...destino.mira);
    if (desdePos.distanceTo(haciaPos) < 1e-4 && desdeMira.distanceTo(haciaMira) < 1e-4) return;
    viaje = { desdePos, desdeMira, haciaPos, haciaMira, t0: performance.now(), ms };
    pendiente = true;
  }
  function colocarYa(destino) {
    viaje = null;
    pendiente = true;
    camara.position.set(...destino.pos);
    controles.target.set(...destino.mira);
    controles.update();
  }

  function medir() {
    const r = lienzo.getBoundingClientRect();
    // El lienzo vive dentro del escenario escalado: su rect ya viene escalado,
    // así que se usa el tamaño en píxeles del DISEÑO (clientWidth/Height) y se
    // deja que el navegador lo estire. El 3D se dibuja a la densidad real.
    const ancho = lienzo.clientWidth || r.width || 1;
    const alto = lienzo.clientHeight || r.height || 1;
    if (camara.aspect !== ancho / alto) {
      camara.aspect = ancho / alto;
      camara.updateProjectionMatrix();
    }
    const k = api.escalaDibujo || 1;
    renderizador.setSize(Math.round(ancho * k), Math.round(alto * k), false);
    if (k !== 1) { lienzo.style.width = ancho + 'px'; lienzo.style.height = alto + 'px'; }
  }

  const api = {
    escalaDibujo: 1,
    escena, camara, controles, renderizador,
    aplicarLuz, irA, colocarYa, medir,
    /** Pide un redibujado: hay algo nuevo que mostrar. */
    invalidar() { pendiente = true; },
    get momento() { return momento; },
    /**
     * Un fotograma. Con `animando` falso y nada pendiente no dibuja: devuelve
     * false y el bucle no gasta relleno. Devuelve true si dibujó.
     */
    dibujar(ahora, animando = true) {
      const movio = controles.update();      // true si el amortiguado sigue
      if (!animando && !pendiente && !viaje && !movio) return false;
      if (viaje) {
        const u = Math.min(1, (ahora - viaje.t0) / viaje.ms);
        const k = suave(u);
        camara.position.lerpVectors(viaje.desdePos, viaje.haciaPos, k);
        controles.target.lerpVectors(viaje.desdeMira, viaje.haciaMira, k);
        if (u >= 1) viaje = null;
      }
      medir();
      renderizador.render(escena, camara);
      pendiente = false;
      return true;
    },
    dispose() {
      controles.dispose();
      renderizador.dispose();
    },
  };
  return api;
}
