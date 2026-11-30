// Escena 3, paso 6 (C7 · D): «Y la visita deja rastro», DENTRO del local.
//
// Lo que dice el informe (sección 9 y anexos F y H): el contratista deja una
// orden de trabajo por equipo intervenido, con sus lecturas; el supervisor de
// mantenimiento la recibe, archiva las lecturas en la hoja de vida del equipo
// y compara cada lectura con la anterior. La visita sin orden completa no se
// recibe.
//
// Lo que se DIBUJA es ilustrativo y se rotula así:
//   - dos figuras humanas genéricas, sin rostro: el técnico junto a EV-02, con
//     una tableta, y el supervisor en un puesto con computadora;
//   - el puesto va en el pasillo de servicio con «ubicación ilustrativa»: el
//     informe no dice dónde está la oficina;
//   - una línea animada lleva la orden de la tableta a la computadora.
// En la pantalla, tres renglones y ninguna cifra inventada.

import * as THREE from 'three';
import { PLANO, escalaInterior } from '../datos/plano.js';

const U = PLANO.meta.unidadesPorMetro;
const K = escalaInterior();
const mp = v => v * U * K;     // planta (se estira con el local)
const mv = v => v * U;         // tamaños reales y alturas

/** Los tres renglones de la pantalla. Sin cifras inventadas. */
export const RENGLONES_PANTALLA = [
  'Orden de trabajo · anexo F',
  'Hoja de vida · anexo H',
  'Visitas con orden completa',
  'meta 100 % (tabla 12.6)',
];

export function crearVisita() {
  const raiz = new THREE.Group();
  raiz.name = 'visita';
  raiz.visible = false;

  const L = PLANO.local;
  const ser = PLANO.zonas.find(z => z.id === 'servicio');
  // Del plano al mundo, igual que la escena 2 (el local centrado en el origen).
  const enMundoX = x => mp(x) - mp(L.ancho / 2);
  const enMundoZ = z => mp(z) - mp(L.fondo / 2);

  const mats = {
    figura: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 }),
    cabeza: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 }),
    mueble: new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.2 }),
    pantalla: new THREE.MeshBasicMaterial(),
    tableta: new THREE.MeshBasicMaterial(),
    linea: new THREE.MeshBasicMaterial({ transparent: true }),
    orden: new THREE.MeshBasicMaterial(),
  };

  // --- dos figuras: cuerpo (cápsula) y cabeza lisa, sin rostro ----------
  const geoCuerpo = new THREE.CapsuleGeometry(mv(0.22), mv(1.05), 4, 10);
  geoCuerpo.translate(0, mv(0.22 + 1.05 / 2), 0);
  const geoCabeza = new THREE.SphereGeometry(mv(0.13), 14, 10);
  geoCabeza.translate(0, mv(1.62), 0);
  const cuerpos = new THREE.InstancedMesh(geoCuerpo, mats.figura, 2);
  const cabezas = new THREE.InstancedMesh(geoCabeza, mats.cabeza, 2);
  raiz.add(cuerpos, cabezas);

  // --- el puesto: mesa, monitor y su pantalla ---------------------------
  const CAJA = new THREE.BoxGeometry(1, 1, 1);
  CAJA.translate(0, 0.5, 0);
  const mueble = new THREE.InstancedMesh(CAJA, mats.mueble, 5);
  raiz.add(mueble);
  const lienzo = document.createElement('canvas');
  lienzo.width = 1024; lienzo.height = 576;
  const texPantalla = new THREE.CanvasTexture(lienzo);
  texPantalla.colorSpace = THREE.SRGBColorSpace;
  mats.pantalla.map = texPantalla;
  // C8 · D: un monitor grande (1,0 × 0,56 m), para que la pantalla se lea en
  // el plano corto.
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(mv(1.0), mv(0.56)), mats.pantalla);
  raiz.add(pantalla);
  // La tableta del técnico. C11 · B2: más grande y clara, sostenida a la
  // altura del pecho y de cara a la cámara, con un marco oscuro y dos manos:
  // la cápsula sola no decía qué hacía.
  const tableta = new THREE.Mesh(new THREE.BoxGeometry(mv(0.36), mv(0.26), mv(0.025)), mats.tableta);
  raiz.add(tableta);
  const marco = new THREE.Mesh(new THREE.BoxGeometry(mv(0.40), mv(0.30), mv(0.02)), mats.figura);
  raiz.add(marco);
  const manos = new THREE.InstancedMesh(new THREE.SphereGeometry(mv(0.055), 10, 8), mats.cabeza, 2);
  raiz.add(manos);

  // --- la línea que lleva la orden, y la orden que viaja por ella -------
  let tubo = null, curva = null;
  const orden = new THREE.Mesh(new THREE.BoxGeometry(mv(0.18), mv(0.24), mv(0.02)), mats.orden);
  raiz.add(orden);
  /** Una franja que corre: la orden va hacia la computadora. */
  const texLinea = (() => {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 4;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 4);
    g.clearRect(36, 0, 28, 4);
    const tx = new THREE.CanvasTexture(c);
    tx.wrapS = THREE.RepeatWrapping;
    return tx;
  })();
  mats.linea.map = texLinea;

  const anclas = {};
  const m4 = new THREE.Matrix4();
  const figuras = {};
  const _c = new THREE.Vector3();
  /**
   * C11 · B1 y B3: la caja en pantalla de una figura (cuerpo, cabeza y
   * tableta), en píxeles del lienzo. `id`: 'figuraTecnico' o 'figuraSupervisor'.
   */
  function caja(id, camara, ancho, alto) {
    const f = id === 'figuraTecnico' ? figuras.tecnico : id === 'figuraSupervisor' ? figuras.supervisor : null;
    if (!f || !raiz.visible) return null;
    // La silueta: puntos del eje (del suelo a lo alto de la cabeza) y, en
    // cada uno, el radio hacia la derecha y la izquierda de la cámara. Las
    // esquinas de una caja 3D tan cerca de la cámara la ensanchaban de más.
    const r = mv(0.24), h = mv(1.76);
    const derecha = new THREE.Vector3().setFromMatrixColumn(camara.matrixWorld, 0);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) {
      _c.set(f.x, h * i / 8, f.z);
      raiz.localToWorld(_c).addScaledVector(derecha, s * r).project(camara);
      const px = (_c.x * 0.5 + 0.5) * ancho, py = (-_c.y * 0.5 + 0.5) * alto;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, id };
  }

  /** Coloca todo a partir de EV-02 (de la escena 2) y del plano. */
  function situar(ev) {
    if (!ev) return;
    // `ev` es el ancla del rótulo de EV-02: 0,8 m por encima del equipo. El
    // técnico se pone delante de él, de pie en el suelo de la cámara.
    const tx = ev.x, tz = ev.z - mv(0.75);
    // El puesto, en el pasillo de servicio, delante de la cámara de pollo y a
    // la derecha de la de congelados (zona libre del plano).
    const px = enMundoX(ser.x + ser.ancho * 0.78), pz = enMundoZ(ser.z + 1.7);

    cuerpos.setMatrixAt(0, m4.makeTranslation(tx, 0, tz));
    cabezas.setMatrixAt(0, m4.makeTranslation(tx, 0, tz));
    // El supervisor, de pie al costado de la mesa y del lado de la pantalla:
    // detrás del monitor no se le veía.
    cuerpos.setMatrixAt(1, m4.makeTranslation(px + mv(0.95), 0, pz - mv(0.35)));
    cabezas.setMatrixAt(1, m4.makeTranslation(px + mv(0.95), 0, pz - mv(0.35)));
    cuerpos.instanceMatrix.needsUpdate = true;
    cabezas.instanceMatrix.needsUpdate = true;

    const pieza = (i, x, y, z, an, al, fo) => {
      m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(),
                 new THREE.Vector3(an, al, fo));
      mueble.setMatrixAt(i, m4);
    };
    pieza(0, px, mv(0.72), pz, mv(1.2), mv(0.04), mv(0.6));              // tablero
    pieza(1, px - mv(0.56), 0, pz, mv(0.05), mv(0.72), mv(0.58));        // lateral
    pieza(2, px + mv(0.56), 0, pz, mv(0.05), mv(0.72), mv(0.58));        // lateral
    pieza(3, px, mv(0.76), pz + mv(0.1), mv(0.06), mv(0.2), mv(0.06));   // pie del monitor
    pieza(4, px, mv(0.94), pz + mv(0.1), mv(1.06), mv(0.62), mv(0.04));  // monitor
    mueble.instanceMatrix.needsUpdate = true;
    // La pantalla mira al pasillo (z negativo), por delante del monitor.
    pantalla.position.set(px, mv(1.25), pz + mv(0.1) - mv(0.025));
    pantalla.rotation.y = Math.PI;

    // Delante del pecho (el cuerpo mide 0,22 m de radio), inclinada hacia
    // quien la mira desde arriba, como cuando se escribe en ella.
    tableta.position.set(tx, mv(1.22), tz - mv(0.36));
    tableta.rotation.x = -0.35;
    marco.position.copy(tableta.position).add(new THREE.Vector3(0, 0, mv(0.012)));
    marco.rotation.x = tableta.rotation.x;
    for (const [k, lado] of [[0, -1], [1, 1]]) {
      manos.setMatrixAt(k, m4.makeTranslation(tx + lado * mv(0.2), mv(1.17), tz - mv(0.34)));
    }
    manos.instanceMatrix.needsUpdate = true;
    // C11 · B1: las figuras, para que ningún rótulo las tape (y medirlo).
    figuras.tecnico = { x: tx, z: tz };
    figuras.supervisor = { x: px + mv(0.95), z: pz - mv(0.35) };

    // La línea: un arco de la tableta a la pantalla, por encima de los dos.
    // La orden llega por ARRIBA del monitor: atravesando la pantalla, tapaba
    // sus renglones.
    const a = tableta.position.clone(), b = pantalla.position.clone().add(new THREE.Vector3(0, mv(0.4), mv(0.05)));
    const medio = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, mv(1.4), 0));
    curva = new THREE.QuadraticBezierCurve3(a, medio, b);
    if (tubo) { raiz.remove(tubo); tubo.geometry.dispose(); }
    tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 64, mv(0.035), 6, false), mats.linea);
    texLinea.repeat.set(Math.max(1, curva.getLength() / mv(0.6)), 1);
    raiz.add(tubo);

    anclas.tecnico = new THREE.Vector3(tx, mv(1.95), tz);
    // El centro del cuerpo del técnico: de él cuelga la cámara del plano corto.
    anclas.tecnicoCuerpo = new THREE.Vector3(tx, mv(1.1), tz);
    anclas.puesto = new THREE.Vector3(px + mv(0.75), mv(1.1), pz);
    // El rótulo del puesto cuelga de la esquina de la pantalla que da al
    // pasillo y abre hacia fuera: centrado, tapaba los renglones.
    anclas.pantalla = pantalla.position.clone().add(new THREE.Vector3(-mv(0.55), mv(0.3), 0));
    anclas.pantallaCentro = pantalla.position.clone();
    anclas.meta = pantalla.position.clone().add(new THREE.Vector3(0, mv(-0.12), 0));
    anclas.visita = a.clone().lerp(b, 0.5);
    ponerOrden(0.5);
  }

  function ponerOrden(u) {
    if (!curva) return;
    orden.position.copy(curva.getPoint(u));
  }

  function pintarPantalla(tema) {
    const g = lienzo.getContext('2d');
    const W = lienzo.width, H = lienzo.height;
    g.fillStyle = tema.tarjeta; g.fillRect(0, 0, W, H);
    g.fillStyle = tema.tarjetaTexto;
    g.textBaseline = 'middle';
    // Todos los renglones al MISMO cuerpo (el que quepa para el más largo).
    let cuerpo = 74;
    g.font = `600 ${cuerpo}px Manrope, sans-serif`;
    while (Math.max(...RENGLONES_PANTALLA.map(r => g.measureText(r).width)) > W - 60 && cuerpo > 24) {
      cuerpo -= 2; g.font = `600 ${cuerpo}px Manrope, sans-serif`;
    }
    RENGLONES_PANTALLA.forEach((r, i) => {
      g.font = `600 ${cuerpo}px Manrope, sans-serif`;
      g.fillText(r, 30, H * (i + 0.62) / RENGLONES_PANTALLA.length);
    });
    texPantalla.needsUpdate = true;
  }

  return {
    raiz, anclas, situar, caja,
    aplicarTema(tema) {
      mats.figura.color.set(tema.metalOscuro);
      mats.cabeza.color.set(tema.metal);
      mats.mueble.color.set(tema.edificioOscuro);
      mats.tableta.color.set(tema.pantallaMenu);
      // C11 · B2: la pantalla de la tableta, clara y sin sombrear.
      mats.linea.color.set(tema.baja);
      mats.orden.color.set(tema.pantallaMenu);
      pintarPantalla(tema);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => pintarPantalla(tema));
    },
    /** La orden viaja de la tableta a la pantalla, una y otra vez. */
    actualizar(t, animar) {
      if (!raiz.visible) return;
      if (!animar) { ponerOrden(0.5); return; }
      texLinea.offset.x -= 0.02;
      ponerOrden((t / 3) % 1);
    },
  };
}
