// El visor 3D: renderizador, cámara, luces y transición suave entre pasos.
// Se dibuja a la resolución real de la pantalla, con densidad limitada a 2.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LUZ, luzDe } from '../datos/tema.js';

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

  // --- entorno: fondo en degradado y suelo grande ------------------------
  // Con el 3D a pantalla completa, un color plano detrás se lee como un
  // rectángulo beige. El fondo es un degradado vertical entre los dos tonos
  // del tema, y debajo hay un suelo grande del tono de abajo que la niebla
  // funde con el horizonte: así no se ve dónde acaba el suelo.
  const lienzoFondo = document.createElement('canvas');
  lienzoFondo.width = 4; lienzoFondo.height = 256;
  const texturaFondo = new THREE.CanvasTexture(lienzoFondo);
  texturaFondo.colorSpace = THREE.SRGBColorSpace;
  const _m1 = new THREE.Color(), _m2 = new THREE.Color();
  const mezclaCss = (a, b, k) => _m1.set(a).lerp(_m2.set(b), k).getStyle();
  function pintarFondo(tema, L) {
    const g = lienzoFondo.getContext('2d');
    const d = g.createLinearGradient(0, 0, 0, lienzoFondo.height);
    // De noche el entorno también es de noche: con el fondo claro del tema, la
    // escena «antes» quedaba con las cámaras negras sobre un cielo de día.
    // C9 · A12: el paisaje de la escena 4 trae su propio cielo de invierno.
    const arriba = L.propio ? L.cieloAlto : L.nocturna ? L.cielo : (tema.fondo3dAlto || tema.fondo3d);
    const abajo = L.propio ? L.horizonte : L.nocturna ? L.suelo : (tema.fondo3dBajo || tema.fondo3d);
    // El degradado llega al tono de abajo antes del horizonte (que según la
    // cámara cae entre el 25 % y el 40 % del alto): así el borde del suelo no
    // se recorta contra un cielo de otro color y no se ve la línea. El cielo de
    // invierno baja más despacio: lo tapan las montañas y el bosque.
    d.addColorStop(0, arriba);
    if (L.propio) {
      // C10 · C5: el azul baja hasta media altura y aclara hacia el horizonte.
      d.addColorStop(0.42, mezclaCss(arriba, abajo, 0.45));
      d.addColorStop(0.7, abajo);
    } else {
      d.addColorStop(0.3, abajo);
    }
    d.addColorStop(1, abajo);
    g.fillStyle = d;
    g.fillRect(0, 0, lienzoFondo.width, lienzoFondo.height);
    texturaFondo.needsUpdate = true;
  }
  // Recibe sombras: es el único suelo que se ve, porque está por encima de los
  // discos propios de cada escena.
  const matSueloGrande = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  const sueloGrande = new THREE.Mesh(new THREE.CircleGeometry(60, 48), matSueloGrande);
  sueloGrande.receiveShadow = true;
  sueloGrande.rotation.x = -Math.PI / 2;
  sueloGrande.position.y = -0.04;      // por debajo del piso de cada escena
  sueloGrande.renderOrder = -1;
  escena.add(sueloGrande);

  let momento = 'dia';
  function aplicarLuz(nombre, tema) {
    momento = nombre;
    ultimaNoche = -1;      // el ciclo de la Apertura vuelve a pintar su cielo
    const L = luzDe(nombre, tema);
    hemi.color.set(L.cielo);
    hemi.groundColor.set(L.suelo);
    hemi.intensity = L.hemi;
    sol.color.set(L.solColor);
    sol.intensity = L.sol;
    sol.position.set(...L.solPos);
    pintarFondo(tema, L);
    escena.background = texturaFondo;
    const horizonte = L.propio ? L.horizonte : L.nocturna ? L.suelo : (tema.fondo3dBajo || tema.fondo3d);
    // Con el paisaje, el suelo de la máquina es el de siempre: la nieve es del
    // bosque, no del banco.
    matSueloGrande.color.set(L.propio ? (tema.fondo3dBajo || tema.fondo3d) : horizonte);
    escena.fog = new THREE.FogExp2(horizonte, L.niebla);
    pendiente = true;
  }

  /**
   * C7 · C1: el ciclo de día y noche de la Apertura. `fase` de 0 a 1 (0,25 es
   * mediodía, 0,75 medianoche). Mezcla las dos luces del tema (día y noche),
   * mueve el sol por su arco y repinta el cielo solo cuando cambia de verdad.
   * Devuelve cuánto es de noche, de 0 a 1.
   */
  let ultimaNoche = -1;
  let fondoVisto = null;          // C10 · C3: para medir el contraste de noche
  const _c1 = new THREE.Color(), _c2 = new THREE.Color();
  function cicloLuz(fase, tema, nombres = ['dia', 'noche']) {
    const D = luzDe(nombres[0], tema), N = luzDe(nombres[1], tema);
    const alto = Math.sin(fase * Math.PI * 2);              // altura del sol
    const n = Math.max(0, Math.min(1, (0.18 - alto) / 0.36));
    const mezcla = (a, b) => _c1.set(a).lerp(_c2.set(b), n);
    hemi.color.copy(mezcla(D.cielo, N.cielo));
    hemi.groundColor.copy(mezcla(D.suelo, N.suelo));
    hemi.intensity = D.hemi + (N.hemi - D.hemi) * n;
    sol.color.copy(mezcla(D.solColor, N.solColor));
    sol.intensity = D.sol + (N.sol - D.sol) * n;
    // El sol (o la luna) da la vuelta de este a oeste; nunca baja del todo,
    // para que las sombras no se estiren hasta el infinito.
    const ang = fase * Math.PI * 2;
    sol.position.set(Math.cos(ang) * 22, 6 + Math.abs(alto) * 16, 10);
    if (D.propio && Math.abs(n - ultimaNoche) > 0.02) {
      // C9 · A12: el cielo del paisaje, con un horizonte cálido al atardecer
      // y al amanecer (cuando el sol cruza el horizonte, n ≈ 0,5).
      ultimaNoche = n;
      const arriba = mezcla(D.cieloAlto, N.cieloAlto).getStyle();
      const hz = _c1.set(D.horizonte).lerp(_c2.set(N.horizonte), n);
      const tarde = Math.max(0, 1 - Math.abs(n - 0.5) * 2.6);
      if (D.atardecer) hz.lerp(_c2.set(D.atardecer), tarde * 0.75);
      const abajoCss = hz.getStyle();
      const nieblaColor = hz.getHex();
      pintarFondo(tema, { propio: true, cieloAlto: arriba, horizonte: abajoCss });
      fondoVisto = { cielo: arriba, horizonte: abajoCss };
      escena.background = texturaFondo;
      matSueloGrande.color.set(tema.fondo3dBajo || tema.fondo3d).lerp(_c2.set(N.suelo), n * 0.8);
      escena.fog = new THREE.FogExp2(nieblaColor, D.niebla + (N.niebla - D.niebla) * n);
    } else if (!D.propio && Math.abs(n - ultimaNoche) > 0.02) {
      ultimaNoche = n;
      const arriba = mezcla(tema.fondo3dAlto || tema.fondo3d, N.cielo).getStyle();
      const abajo = _c1.set(tema.fondo3dBajo || tema.fondo3d).lerp(_c2.set(N.suelo), n);
      const abajoCss = abajo.getStyle();
      pintarFondo(tema, { nocturna: true, cielo: arriba, suelo: abajoCss });
      escena.background = texturaFondo;
      matSueloGrande.color.copy(abajo);
      escena.fog = new THREE.FogExp2(abajo.getHex(), D.niebla + (N.niebla - D.niebla) * n);
    }
    momento = n > 0.5 ? 'noche' : 'dia';
    pendiente = true;
    return n;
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
  /**
   * C7 · A4: el zoom mínimo era fijo en 3 unidades y recortaba en silencio
   * cualquier cámara más cercana (la de EV-02 se quedaba lejos). Ahora el
   * mínimo nunca pasa de la distancia que pide el paso.
   */
  function ajustarMinimo(destino) {
    const d = Math.hypot(destino.pos[0] - destino.mira[0], destino.pos[1] - destino.mira[1],
                         destino.pos[2] - destino.mira[2]);
    controles.minDistance = Math.min(3, d * 0.95);
    // C9 · A7: la cámara que enseña el bosque entero está más lejos que el
    // tope de siempre (40); el tope se abre lo justo para ella.
    controles.maxDistance = Math.max(40, d * 1.05);
  }
  function irA(destino, ms = 900) {
    ajustarMinimo(destino);
    const desdePos = camara.position.clone();
    const desdeMira = controles.target.clone();
    const haciaPos = new THREE.Vector3(...destino.pos);
    const haciaMira = new THREE.Vector3(...destino.mira);
    if (desdePos.distanceTo(haciaPos) < 1e-4 && desdeMira.distanceTo(haciaMira) < 1e-4) return;
    viaje = { desdePos, desdeMira, haciaPos, haciaMira, t0: performance.now(), ms };
    pendiente = true;
  }
  function colocarYa(destino) {
    ajustarMinimo(destino);
    viaje = null;
    pendiente = true;
    camara.position.set(...destino.pos);
    controles.target.set(...destino.mira);
    controles.update();
  }

  // Desplazamiento del centro de la cámara. Con el panel flotando a la derecha,
  // lo que se mira tiene que caer en la zona libre: `setViewOffset` corre el
  // tronco de visión sin deformar nada y los rótulos, que se proyectan con la
  // misma cámara, se mueven con él.
  let despX = 0, despY = 0, despZ = 1;
  function desplazar(x, y, z = 1) {
    if (x === despX && y === despY && z === despZ) return;
    despX = x; despY = y; despZ = z;
    pendiente = true;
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
    // La ventana que se dibuja es más grande que el lienzo (abre el tronco de
    // visión: lo que se ve cabe en menos sitio) y está corrida, de modo que el
    // centro de la cámara cae en la zona libre y no debajo del panel. Con solo
    // correrla, sin abrirla, los planos cercanos se salían por la izquierda.
    if (despX || despY || despZ !== 1) {
      camara.setViewOffset(ancho, alto, despX, despY, ancho * despZ, alto * despZ);
    } else if (camara.view && camara.view.enabled) {
      camara.clearViewOffset();
    }
    const k = api.escalaDibujo || 1;
    renderizador.setSize(Math.round(ancho * k), Math.round(alto * k), false);
    if (k !== 1) { lienzo.style.width = ancho + 'px'; lienzo.style.height = alto + 'px'; }
  }

  const api = {
    escalaDibujo: 1,
    escena, camara, controles, renderizador,
    aplicarLuz, cicloLuz, irA, colocarYa, medir, desplazar,
    fondoVisto: () => fondoVisto,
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
