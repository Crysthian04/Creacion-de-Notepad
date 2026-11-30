// Escena 4: la enfriadora de 100 TR con R-134a del motor FDD.
//
// ENFRIADORA DE 100 TR CON R-134a, SIMULADA; NO ES EL EQUIPO DEL KFC.
//
// Geometría ILUSTRATIVA, con los componentes que describe el §10 del informe
// del motor: compresor de tornillo, condensador enfriado por aire con
// ventiladores, evaporador de carcasa y tubos con su circuito de agua, y
// válvula de expansión. Sin marca.
//
// Los trece sensores van montados donde dice `FDD.sensores()[k].ubicacion`:
// ese texto es el contrato, y aquí solo se le da una posición en el espacio.

import * as THREE from 'three';
import { crearBosque } from './bosque.js';
import { conLuzPropia } from '../app/luzPropia.js';
import { crearAbetos } from './abetos.js';
import { crearPaisaje } from './paisaje.js';
import { PLANO } from '../datos/plano.js';
import { BOSQUE_MODELO, ESCALA_BANCO } from '../datos/bosqueModelo.js';
import { estructuraArboles } from '../datos/fdd.js';
import { fusionar, cajaEn } from '../app/fusionar.js';

const R_TUBO = 0.075;
const R_AGUA = 0.11;

// Dónde está cada componente.
const SITIO = {
  compresor:   new THREE.Vector3(-2.7, 0.15, 0),
  condensador: new THREE.Vector3(0.3, 1.75, 0),
  valvula:     new THREE.Vector3(2.7, 0.15, 0),
  evaporador:  new THREE.Vector3(0.0, -1.6, 0),
};

/**
 * Los trece sensores, con el punto donde se montan.
 * `ubicacion` NO se escribe aquí: se lee del motor, para que no puedan
 * divergir. Lo de aquí es solo la posición en el dibujo.
 */
const PUNTOS_SENSOR = {
  P_suc:         [-2.70, -0.75, 0.30],
  T_suc:         [-2.70, -0.45, 0.30],
  P_des:         [-2.70, 0.95, 0.30],
  T_des:         [-2.70, 1.25, 0.30],
  T_ev_out:      [-1.35, -1.25, 0.30],
  T_liq:         [2.70, 1.15, 0.30],
  I_avg:         [-3.25, 0.15, 0.25],
  W_elec:        [-3.55, 0.75, 0.00],
  T_agua_in_ev:  [1.85, -1.95, 0.00],
  T_agua_out_ev: [-1.85, -1.95, 0.00],
  V_agua_ev:     [1.85, -2.45, 0.00],
  T_air_in_cd:   [0.30, 1.25, 0.00],
  T_air_out_cd:  [0.30, 2.45, 0.00],
};

function curva(puntos, tension = 0.4) {
  return new THREE.CatmullRomCurve3(puntos, false, 'catmullrom', tension);
}

/**
 * Dónde se planta el banco de pruebas: FUERA del edificio, detrás de él, a 10
 * unidades del centro de la parcela. La enfriadora no está en el KFC y no
 * puede verse dentro: aquí se ve al lado, con el edificio de fondo y un
 * bordillo que separa las dos cosas.
 *
 * OJO con la escala: el edificio está a 0,195 unidades por metro y esta
 * máquina está dibujada mucho más grande, para que sus trece sensores se
 * puedan leer. No son comparables, y por eso el banco va aparte, con su
 * bordillo, y el rótulo fijo dice en cada paso que es otra máquina.
 */
const SITIO_BANCO = new THREE.Vector3(6.3, 0, 8);
/** La cara de atrás del bastidor (su travesaño, 0,22 de grueso, en z = −1,6). */
const FONDO_BANCO = -1.6 - 0.11;

/**
 * C9 · A: el hueco del edificio en el suelo del bosque, en coordenadas locales
 * de la escena 4. Sale del plano (el edificio está centrado en el origen, a
 * 0,195 u/m) y del sitio del banco: no hay coordenadas a mano.
 */
function huecoDelEdificio() {
  const E = PLANO.exterior, u = PLANO.meta.unidadesPorMetro;
  const m = BOSQUE_MODELO.margenEdificioM * ESCALA_BANCO;
  return {
    x0: -E.largo.m / 2 * u - SITIO_BANCO.x - m, x1: E.largo.m / 2 * u - SITIO_BANCO.x + m,
    z0: -E.fondo.m / 2 * u - SITIO_BANCO.z - m, z1: E.fondo.m / 2 * u - SITIO_BANCO.z + m,
  };
}

export function crearEscena4() {
  const raiz = new THREE.Group();
  raiz.position.copy(SITIO_BANCO);
  raiz.name = 'escena4';
  raiz.visible = false;

  const mats = {
    metal: new THREE.MeshStandardMaterial({ metalness: 0.4, roughness: 0.5 }),
    oscuro: new THREE.MeshStandardMaterial({ metalness: 0.45, roughness: 0.45 }),
    aletas: new THREE.MeshStandardMaterial({ metalness: 0.2, roughness: 0.85 }),
    alta: new THREE.MeshStandardMaterial({ metalness: 0.3, roughness: 0.4 }),
    baja: new THREE.MeshStandardMaterial({ metalness: 0.3, roughness: 0.4 }),
    agua: new THREE.MeshStandardMaterial({ metalness: 0.1, roughness: 0.6 }),
    suelo: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    // Aletas del condensador: se ensucian, no se pintan de alarma.
    aletasSucias: new THREE.MeshStandardMaterial({ metalness: 0.05, roughness: 0.95 }),
    gris: new THREE.MeshStandardMaterial({ metalness: 0, roughness: 1 }),
    // El tablero del banco: tiene que distinguirse del fondo, o se lee como
    // el piso del local y es justo lo que no es.
    banco: new THREE.MeshStandardMaterial({ metalness: 0.1, roughness: 0.85 }),
  };

  // --- BANCO DE PRUEBAS -----------------------------------------------
  // La enfriadora NO está en el KFC: es una máquina simulada. Para que eso se
  // vea y no solo se lea, va montada en un bastidor de banco de pruebas: dos
  // montantes y un travesaño detrás de la máquina. Un tablero por debajo no
  // servía: el suelo del escenario tapa todo lo que queda por debajo de él y
  // la mitad baja de esta máquina ya está ahí.
  // C7 · E3: el bastidor y el bordillo son ESTÁTICOS y comparten material:
  // van fusionados en UNA geometría (una llamada de dibujo en lugar de cinco),
  // para que el bosque y las barras quepan en el presupuesto de 150.
  const banco = new THREE.Mesh(fusionar([
    cajaEn(0.22, 3.1, 0.22, -3.9, 1.5, -1.6),            // montante izquierdo
    cajaEn(0.22, 3.1, 0.22, 3.9, 1.5, -1.6),             // montante derecho
    cajaEn(8.0, 0.22, 0.22, 0, 2.94, -1.6),              // travesaño
    cajaEn(8.0, 0.16, 0.16, 0, 0.1, -1.6),               // riostra
    // El BORDE: un bordillo entre la parcela del edificio y la del banco. Es
    // lo que dice, sin una palabra, que son dos sitios distintos.
    cajaEn(0.5, 0.34, 18.0, -4.6, 0.1, -1.0),
  ]), mats.banco);
  banco.castShadow = true;
  raiz.add(banco);

  const piso = new THREE.Mesh(new THREE.CircleGeometry(6.8, 48), mats.suelo);
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = -2.9;
  piso.receiveShadow = true;
  raiz.add(piso);

  // --- compresor de tornillo: dos cilindros en línea, eje horizontal -------
  const compresor = new THREE.Group();
  compresor.position.copy(SITIO.compresor);
  const tornillo = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.25, 28), mats.metal);
  tornillo.rotation.z = Math.PI / 2;
  tornillo.position.x = 0.35;
  tornillo.castShadow = true;
  compresor.add(tornillo);
  const motorElec = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.95, 24), mats.oscuro);
  motorElec.rotation.z = Math.PI / 2;
  motorElec.position.x = -0.6;
  motorElec.castShadow = true;
  compresor.add(motorElec);
  // Nervios del estátor (para que se lea como motor y no como un tubo), patín
  // y tablero eléctrico (donde van la pinza y el analizador). Estáticos y del
  // mismo material: C7 · E3 los fusiona en UNA geometría (doce llamadas a una).
  const piezasOscuras = [];
  for (let i = 0; i < 10; i++) {
    const g = new THREE.TorusGeometry(0.365, 0.016, 6, 20);
    g.rotateY(Math.PI / 2);
    g.translate(-1.03 + i * 0.095, 0, 0);
    piezasOscuras.push(g);
  }
  piezasOscuras.push(cajaEn(2.3, 0.14, 0.75, -0.15, -0.5, 0));     // patín
  piezasOscuras.push(cajaEn(0.42, 0.62, 0.3, -0.85, 0.6, 0));      // tablero
  const oscurasCompresor = new THREE.Mesh(fusionar(piezasOscuras), mats.oscuro);
  compresor.add(oscurasCompresor);
  raiz.add(compresor);

  // --- condensador de aire: serpentín con aletas y dos ventiladores arriba --
  const condensador = new THREE.Group();
  condensador.position.copy(SITIO.condensador);
  // El marco va como DOS LARGUEROS, arriba y abajo, no como una caja cerrada:
  // una caja envolvía el serpentín y desde fuera solo se veía un bloque oscuro,
  // sin aletas.
  for (const y of [0.42, -0.42]) {
    const larguero = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.3), mats.oscuro);
    larguero.position.y = y;
    larguero.castShadow = true;
    condensador.add(larguero);
  }
  for (const x of [-1.56, 1.56]) {
    const montante = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 1.3), mats.oscuro);
    montante.position.x = x;
    condensador.add(montante);
  }
  const bloque = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.72, 1.0), mats.aletas);
  bloque.castShadow = true;
  condensador.add(bloque);
  const aletasCd = [];
  for (let i = 0; i < 30; i++) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.76, 1.08), mats.oscuro);
    a.position.x = (i / 29 - 0.5) * 2.92;
    condensador.add(a);
    aletasCd.push(a);
  }
  const ventiladores = [];
  for (const x of [-0.8, 0.8]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.05, 10, 26), mats.oscuro);
    aro.position.set(x, 0.46, 0);
    aro.rotation.x = Math.PI / 2;
    condensador.add(aro);
    const aspas = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.015, 0.16), mats.metal);
      p.rotation.y = (i * Math.PI * 2) / 5;
      p.rotation.z = 0.28;
      aspas.add(p);
    }
    aspas.position.set(x, 0.46, 0);
    condensador.add(aspas);
    ventiladores.push(aspas);
  }
  raiz.add(condensador);

  // --- evaporador de carcasa y tubos ---------------------------------------
  const evaporador = new THREE.Group();
  evaporador.position.copy(SITIO.evaporador);
  const carcasa = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 3.4, 30), mats.metal);
  carcasa.rotation.z = Math.PI / 2;
  carcasa.castShadow = true;
  evaporador.add(carcasa);
  for (const x of [-1.72, 1.72]) {
    const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.22, 30), mats.oscuro);
    tapa.rotation.z = Math.PI / 2;
    tapa.position.x = x;
    evaporador.add(tapa);
  }
  // bocas de agua: entrada por la derecha (retorno del edificio), salida por la
  // izquierda (suministro). Es lo que dicen las ubicaciones de los sensores.
  for (const [x, s] of [[1.85, 1], [-1.85, -1]]) {
    const boca = new THREE.Mesh(new THREE.CylinderGeometry(R_AGUA, R_AGUA, 0.7, 16), mats.agua);
    boca.rotation.z = Math.PI / 2;
    boca.position.set(x + s * 0.2, 0, 0);
    evaporador.add(boca);
    const codo = new THREE.Mesh(
      new THREE.TubeGeometry(curva([
        new THREE.Vector3(x + s * 0.5, 0, 0),
        new THREE.Vector3(x + s * 0.9, -0.1, 0),
        new THREE.Vector3(x + s * 0.95, -0.85, 0),
      ]), 20, R_AGUA, 10, false), mats.agua);
    evaporador.add(codo);
  }
  raiz.add(evaporador);

  // --- válvula de expansión -------------------------------------------------
  const valvula = new THREE.Group();
  valvula.position.copy(SITIO.valvula);
  const cuerpoV = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.36), mats.metal);
  cuerpoV.castShadow = true;
  valvula.add(cuerpoV);
  const capsula = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.22, 24), mats.oscuro);
  capsula.position.y = 0.32;
  valvula.add(capsula);
  raiz.add(valvula);

  // --- tuberías de refrigerante --------------------------------------------
  const tramos = [
    { id: 'succion',   lado: 'baja', puntos: [
        new THREE.Vector3(-1.5, -1.6, 0), new THREE.Vector3(-2.7, -1.6, 0),
        new THREE.Vector3(-2.7, -1.0, 0), new THREE.Vector3(-2.7, -0.3, 0)] },
    { id: 'descarga',  lado: 'alta', puntos: [
        new THREE.Vector3(-2.7, 0.62, 0), new THREE.Vector3(-2.7, 1.75, 0),
        new THREE.Vector3(-2.0, 1.75, 0), new THREE.Vector3(-1.32, 1.75, 0)] },
    { id: 'liquido',   lado: 'alta', puntos: [
        new THREE.Vector3(1.92, 1.75, 0), new THREE.Vector3(2.7, 1.75, 0),
        new THREE.Vector3(2.7, 0.9, 0), new THREE.Vector3(2.7, 0.4, 0)] },
    { id: 'expansion', lado: 'baja', puntos: [
        new THREE.Vector3(2.7, -0.12, 0), new THREE.Vector3(2.7, -1.6, 0),
        new THREE.Vector3(2.1, -1.6, 0), new THREE.Vector3(1.52, -1.6, 0)] },
  ];
  for (const t of tramos) {
    const g = new THREE.TubeGeometry(curva(t.puntos), 48, R_TUBO, 12, false);
    const m = new THREE.Mesh(g, t.lado === 'alta' ? mats.alta : mats.baja);
    m.castShadow = true;
    raiz.add(m);
  }
  // circuito de agua helada: dos tramos que salen de las bocas del evaporador
  for (const s of [1, -1]) {
    const g = new THREE.TubeGeometry(curva([
      new THREE.Vector3(s * 1.85, -2.45, 0),
      new THREE.Vector3(s * 1.85, -2.75, 0),
      new THREE.Vector3(s * 3.2, -2.75, 0),
    ]), 24, R_AGUA, 10, false);
    raiz.add(new THREE.Mesh(g, mats.agua));
  }

  // --- los trece sensores ---------------------------------------------------
  const sensores = {};
  const geoSensor = new THREE.SphereGeometry(0.085, 14, 10);
  for (const [k, p] of Object.entries(PUNTOS_SENSOR)) {
    const m = new THREE.Mesh(geoSensor, mats.gris.clone());
    m.position.set(...p);
    m.userData.encendido = false;
    raiz.add(m);
    sensores[k] = m;
  }

  // --- lo que SEÑALA el modelo: un anillo, no un color de relleno ----------
  const RADIO_ANILLO = { compresor: 1.25, condensador: 1.95, evaporador: 1.95, valvula: 0.6 };
  const anillos = {};
  const matAnillo = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95 });
  for (const [id, r] of Object.entries(RADIO_ANILLO)) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 10, 64), matAnillo);
    a.position.copy(SITIO[id]);
    a.visible = false;
    raiz.add(a);
    anillos[id] = a;
  }

  const GRUPO = { compresor, condensador, evaporador, valvula };

  // C10 · C3: luz propia de la máquina (todo menos el suelo), para la noche.
  const luces = Object.entries(mats).filter(([k]) => k !== 'suelo').map(([, m]) => conLuzPropia(m));

  // C7 · E: el bosque de 100 árboles y las barras de los residuos. Van FUERA
  // de los grupos de los componentes: las barras se pintan de ámbar cuando un
  // residuo se sale, y ningún componente debe quedar en ámbar.
  const bosque = crearBosque({
    // Las barras, en fila encima de su componente. El evaporador queda por
    // debajo del suelo del banco: sus barras van en el suelo, justo encima.
    compresor:   SITIO.compresor.clone().add(new THREE.Vector3(0, 0.62, 0)),
    condensador: SITIO.condensador.clone().add(new THREE.Vector3(0, 0.62, 0.25)),
    evaporador:  new THREE.Vector3(SITIO.evaporador.x, 0.07, 1.3),
  });
  raiz.add(bosque.raiz);

  // C9 · A: el bosque del modelo, detrás de la máquina, y su paisaje.
  const hueco = huecoDelEdificio();
  const abetos = crearAbetos({ arboles: estructuraArboles(), fondo: FONDO_BANCO, hueco });
  raiz.add(abetos.raiz);
  const paisaje = crearPaisaje({ fondo: FONDO_BANCO, hueco, zonaBosque: abetos.info().zona });
  raiz.add(paisaje.raiz);
  const centroBosque = abetos.caja.getCenter(new THREE.Vector3()).setY(0);
  let suciedad = 0;          // 0 = limpio, 1 = serpentín tapado

  // Las anclas se proyectan en coordenadas de MUNDO, así que llevan el
  // desplazamiento del banco: si no, las zonas protegidas se medirían donde
  // la máquina estaba antes de mudarse.
  const anclas = Object.fromEntries(Object.entries({
    compresor:   new THREE.Vector3(-2.7, 0.75, 0),
    condensador: new THREE.Vector3(0.3, 2.35, 0),
    evaporador:  new THREE.Vector3(0.0, -2.3, 0),
    valvula:     new THREE.Vector3(2.7, 0.62, 0),
    agua:        new THREE.Vector3(2.9, -2.75, 0),
    banco:       new THREE.Vector3(-3.9, 3.1, -1.6),
    barras:      new THREE.Vector3(-2.7, 1.35, 0),
    // C9 · A7: el centro del bosque del modelo, y el punto que mira la cámara
    // que lo enseña: entre la máquina y ese centro, cerca del suelo, para que
    // entren la máquina, el bosque entero y el cielo.
    bosque:      centroBosque.clone(),
    bosqueVista: centroBosque.clone().multiplyScalar(0.4).setY(1),
  }).map(([k, v]) => [k, v.add(SITIO_BANCO)]));

  const _v = new THREE.Vector3(), _d = new THREE.Vector3();

  return {
    raiz, anclas, sensores, ventiladores, bosque, abetos, paisaje,

    /**
     * Dónde cae un componente en la pantalla, en píxeles del lienzo. Con el 3D
     * a pantalla completa hace falta para comprobar que el panel flotante no
     * tapa aquello de lo que se está hablando. Mismo cálculo que en la escena 1.
     */
    zona(id, camara, ancho, alto) {
      // C7 · E: el bosque, para que su leyenda no se le ponga encima.
      if (id === 'bosque') {
        const caja = abetos.caja.clone().translate(SITIO_BANCO);
        if (caja.isEmpty()) return null;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let i = 0; i < 8; i++) {
          _v.set(i & 1 ? caja.max.x : caja.min.x, i & 2 ? caja.max.y : caja.min.y,
                 i & 4 ? caja.max.z : caja.min.z).project(camara);
          const px = (_v.x * 0.5 + 0.5) * ancho, py = (-_v.y * 0.5 + 0.5) * alto;
          x0 = Math.min(x0, px); x1 = Math.max(x1, px);
          y0 = Math.min(y0, py); y1 = Math.max(y1, py);
        }
        return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, id };
      }
      const centro = SITIO[id];
      const r = RADIO_ANILLO[id];
      if (!centro || !r) return null;
      _v.copy(centro).project(camara);
      const cx = (_v.x * 0.5 + 0.5) * ancho;
      const cy = (-_v.y * 0.5 + 0.5) * alto;
      camara.getWorldDirection(_d);
      _d.cross(camara.up).normalize().multiplyScalar(r);
      _v.copy(centro).add(_d).project(camara);
      const rx = Math.abs((_v.x * 0.5 + 0.5) * ancho - cx);
      return { x: cx - rx, y: cy - rx, w: rx * 2, h: rx * 2, id };
    },

    aplicarTema(tema) {
      mats.metal.color.set(tema.metal);
      mats.oscuro.color.set(tema.metalOscuro);
      mats.aletas.color.set(tema.aislante);
      mats.alta.color.set(tema.alta);
      mats.baja.color.set(tema.baja);
      mats.agua.color.set(tema.baja);
      mats.suelo.color.set(tema.suelo);
      mats.gris.color.set(tema.textoTenue);
      mats.banco.color.set(tema.metalOscuro);
      mats.suelo.color.set(tema.suelo);
      bosque.aplicarTema(tema);
      abetos.aplicarTema(tema);
      paisaje.aplicarTema(tema);
      for (const k of Object.keys(sensores)) {
        const m = sensores[k];
        m.material.color.set(m.userData.encendido ? tema.alarma : tema.textoTenue);
        m.material.emissive.set(m.userData.encendido ? tema.alarma : '#000000');
        m.material.emissiveIntensity = m.userData.encendido ? 0.7 : 0;
      }
      mats.aletasSucias.color.set(tema.metalOscuro);
      for (const a of Object.values(anillos)) {
        if (a.material !== matAnillo) a.material.color.set(tema.senalado);
      }
    },

    /** Enciende en ámbar los sensores de la lista; apaga el resto. */
    encenderSensores(claves, tema) {
      for (const k of Object.keys(sensores)) {
        const on = claves && claves.has(k);
        sensores[k].userData.encendido = on;
        sensores[k].material.color.set(on ? tema.alarma : tema.textoTenue);
        sensores[k].material.emissive.set(on ? tema.alarma : '#000000');
        sensores[k].material.emissiveIntensity = on ? 0.7 : 0;
        sensores[k].scale.setScalar(on ? 1.5 : 1);
      }
    },

    /**
     * Lo que el modelo SEÑALA: un anillo alrededor del componente, en su color
     * propio. Verde si la clase señalada es la que falla de verdad.
     */
    senalar(ids, tema, acierta = false) {
      const col = acierta ? tema.cerrado : tema.senalado;
      for (const [id, a] of Object.entries(anillos)) {
        a.visible = !!(ids && ids.includes(id));
        a.material = a.material === matAnillo ? matAnillo.clone() : a.material;
        a.material.color.set(col);
      }
    },

    /**
     * La falla, mostrada como lo que es y no como un color de alarma.
     * `condensador_sucio` ensucia las aletas y frena los ventiladores, en
     * proporción a la severidad. Las demás clases del recorrido no tienen un
     * cuerpo que ensuciar (sobrecarga de refrigerante, por ejemplo), así que
     * no se dibuja nada: quien dice cuál es la falla es el panel.
     */
    mostrarFalla(clase, severidad, tema) {
      suciedad = clase === 'condensador_sucio' ? (severidad || 0) : 0;
      const limpio = new THREE.Color(tema.metalOscuro);
      const sucio = new THREE.Color(tema.suciedad);
      for (const a of aletasCd) {
        a.material = a.material === mats.oscuro ? mats.aletasSucias : a.material;
      }
      mats.aletasSucias.color.copy(limpio).lerp(sucio, Math.min(1, suciedad * 1.1));
      mats.aletasSucias.roughness = 0.6 + 0.35 * suciedad;
    },

    /** Todo en gris: el motor se niega a diagnosticar. */
    apagar(gris, tema) {
      raiz.traverse(o => {
        if (!o.material || !o.material.color) return;
        o.material.userData = o.material.userData || {};
      });
      mats.alta.color.set(gris ? tema.textoTenue : tema.alta);
      mats.baja.color.set(gris ? tema.textoTenue : tema.baja);
      mats.agua.color.set(gris ? tema.textoTenue : tema.baja);
      mats.metal.color.set(gris ? tema.aislante : tema.metal);
    },

    /** Cuántas mallas de los componentes están pintadas del color de alarma. */
    cuantosEnAmbar(tema) {
      const amb = new THREE.Color(tema.alarma);
      let n = 0;
      for (const g of Object.values(GRUPO)) {
        g.traverse(o => {
          if (o.isMesh && o.material && o.material.color &&
              o.material.color.getHex() === amb.getHex()) n++;
        });
      }
      return n;
    },

    /**
     * C10 · C3: de noche (n de 0 a 1), la máquina, las barras y los abetos
     * llevan luz propia. Las barras ya son de color plano (no las apaga nada).
     */
    luzPropia(n) {
      for (const u of luces) u.value = 0.55 * n;
      abetos.luzPropia(n);
      bosque.luzPropia(n);
    },

    actualizar(t, animar) {
      paisaje.actualizar(t, animar);
      if (!animar) return;
      // Los ventiladores del condensador van MÁS LENTOS cuando está sucio: es
      // parte de la falla (menos caudal de aire), no un adorno.
      const freno = 1 - 0.55 * suciedad;
      for (const v of ventiladores) v.rotation.y = t * 2.6 * freno;
    },

    dispose() {
      raiz.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
      });
    },
  };
}
