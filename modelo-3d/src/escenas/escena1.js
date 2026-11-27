// Escena 1: el ciclo de compresión de vapor del congelador RF-01 + EV-02.
//
// Geometría ILUSTRATIVA: el circuito se dibuja como un lazo rectangular para que
// se entienda, no con las medidas del equipo. Las CIFRAS sí son del informe
// (tabla 5.2); vienen de src/datos/cifras.js y nunca están escritas aquí.
//
// Recorrido, en sentido antihorario:
//   evaporador (abajo) -> compresor (izquierda) -> condensador (arriba)
//   -> válvula (derecha) -> evaporador
//
// Lado de BAJA presión: del evaporador al compresor (azul).
// Lado de ALTA presión: del compresor a la válvula (rojo).

import * as THREE from 'three';

const RADIO_TUBO = 0.085;

/** Posiciones de los cuatro componentes. Cuadran con CAMARAS en guion.js. */
const SITIO = {
  compresor:   new THREE.Vector3(-2.6, 0.0, 0.0),
  condensador: new THREE.Vector3(0.0, 1.7, 0.0),
  valvula:     new THREE.Vector3(2.6, 0.0, 0.0),
  evaporador:  new THREE.Vector3(0.0, -1.6, 0.0),
};

function curvaRedondeada(puntos, tension = 0.0) {
  return new THREE.CatmullRomCurve3(puntos, false, 'catmullrom', tension);
}

/** Textura de guiones para animar el flujo moviendo su offset. */
function texturaFlujo() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 8;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 64, 8);
  g.fillStyle = '#000000';
  // tres guiones por repetición: se leen como avance sin parecer rayas
  g.fillRect(4, 0, 14, 8);
  g.fillRect(26, 0, 14, 8);
  g.fillRect(48, 0, 12, 8);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(1, 1);
  return t;
}

function aletas(grupo, ancho, alto, n, mat, ejeX = true) {
  const g = new THREE.BoxGeometry(ejeX ? 0.02 : ancho, alto, ejeX ? ancho : 0.02);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(g, mat);
    const t = (i / (n - 1) - 0.5);
    if (ejeX) m.position.x = t * ancho; else m.position.z = t * ancho;
    grupo.add(m);
  }
}

export function crearEscena1() {
  const raiz = new THREE.Group();
  raiz.name = 'escena1';

  // --- materiales (el tema los pinta después) ---------------------------
  const mats = {
    metal: new THREE.MeshStandardMaterial({ metalness: 0.35, roughness: 0.55 }),
    metalOscuro: new THREE.MeshStandardMaterial({ metalness: 0.45, roughness: 0.45 }),
    aletas: new THREE.MeshStandardMaterial({ metalness: 0.2, roughness: 0.8 }),
    alta: new THREE.MeshStandardMaterial({ metalness: 0.3, roughness: 0.4 }),
    baja: new THREE.MeshStandardMaterial({ metalness: 0.3, roughness: 0.4 }),
    suelo: new THREE.MeshStandardMaterial({ roughness: 1.0, metalness: 0.0 }),
  };
  const texAlta = texturaFlujo();
  const texBaja = texturaFlujo();
  // Opacidad baja a propósito: el color del tubo tiene que leerse como "alta" o
  // "baja" presión; el guion solo dice "se mueve y hacia dónde". Con opacidad
  // alta parecían bastones de caramelo y el color perdía su significado.
  const matFlujoAlta = new THREE.MeshBasicMaterial({
    alphaMap: texAlta, transparent: true, opacity: 0.38, depthWrite: false });
  const matFlujoBaja = new THREE.MeshBasicMaterial({
    alphaMap: texBaja, transparent: true, opacity: 0.38, depthWrite: false });

  // --- piso de referencia ----------------------------------------------
  // Un piso pequeño: solo para que la sombra tenga dónde caer. Uno grande se
  // comía la mitad del encuadre y no aporta nada: esto es un esquema del ciclo,
  // no una sala.
  const piso = new THREE.Mesh(new THREE.CircleGeometry(6.4, 48), mats.suelo);
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = -2.55;
  piso.receiveShadow = true;
  raiz.add(piso);

  // --- compresor: cilindro vertical con domo y base ----------------------
  const compresor = new THREE.Group();
  compresor.position.copy(SITIO.compresor);
  const cuerpoC = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.0, 32), mats.metal);
  cuerpoC.castShadow = true;
  compresor.add(cuerpoC);
  const domo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.metal);
  domo.position.y = 0.5;
  compresor.add(domo);
  const baseC = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 32), mats.metalOscuro);
  baseC.position.y = -0.56;
  compresor.add(baseC);
  // caja de bornes, para que se lea como compresor y no como un tanque
  const bornes = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.22), mats.metalOscuro);
  bornes.position.set(0, 0.1, 0.56);
  compresor.add(bornes);
  raiz.add(compresor);

  // --- condensador: serpentín con aletas y dos ventiladores --------------
  const condensador = new THREE.Group();
  condensador.position.copy(SITIO.condensador);
  const marcoCd = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.78, 1.15), mats.metalOscuro);
  marcoCd.castShadow = true;
  condensador.add(marcoCd);
  const bloqueCd = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.62, 0.9), mats.aletas);
  condensador.add(bloqueCd);
  const aletasCd = new THREE.Group();
  aletas(aletasCd, 2.76, 0.6, 30, mats.aletas, true);
  condensador.add(aletasCd);
  const ventiladores = [];
  for (const x of [-0.75, 0.75]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 10, 28), mats.metalOscuro);
    aro.position.set(x, 0.42, 0);
    aro.rotation.x = Math.PI / 2;
    condensador.add(aro);
    const aspas = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.015, 0.14), mats.metal);
      a.rotation.y = (i * Math.PI) / 2;
      a.rotation.z = 0.25;
      aspas.add(a);
    }
    aspas.position.set(x, 0.42, 0);
    condensador.add(aspas);
    ventiladores.push(aspas);
  }
  raiz.add(condensador);

  // --- válvula de expansión: cuerpo, vástago y bulbo ---------------------
  const valvula = new THREE.Group();
  valvula.position.copy(SITIO.valvula);
  const cuerpoV = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.34), mats.metal);
  cuerpoV.castShadow = true;
  valvula.add(cuerpoV);
  const capsula = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 24), mats.metalOscuro);
  capsula.position.y = 0.3;
  valvula.add(capsula);
  const vastago = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 12), mats.metalOscuro);
  vastago.position.y = -0.3;
  valvula.add(vastago);
  // Sin bulbo ni capilar: el informe no dice que la válvula sea termostática
  // (la tabla 5.1 solo fija el sobrecalentamiento como supuesto), y dibujarlos
  // afirmaba un tipo de válvula que no está en los datos. Además el bulbo
  // quedaba en la ENTRADA del evaporador, cuando ese sensor va a la salida.
  raiz.add(valvula);

  // --- evaporador: serpentín con aletas y dos ventiladores ---------------
  const evaporador = new THREE.Group();
  evaporador.position.copy(SITIO.evaporador);
  const marcoEv = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.7, 1.0), mats.metalOscuro);
  marcoEv.castShadow = true;
  evaporador.add(marcoEv);
  const bloqueEv = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.56, 0.78), mats.aletas);
  evaporador.add(bloqueEv);
  const aletasEv = new THREE.Group();
  aletas(aletasEv, 2.28, 0.54, 26, mats.aletas, true);
  evaporador.add(aletasEv);
  for (const x of [-0.62, 0.62]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.04, 10, 24), mats.metalOscuro);
    aro.position.set(x, 0, -0.52);
    aro.rotation.x = Math.PI / 2;
    evaporador.add(aro);
    const aspas = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.015, 0.12), mats.metal);
      a.rotation.y = (i * Math.PI) / 2;
      a.rotation.z = 0.25;
      aspas.add(a);
    }
    aspas.position.set(x, 0, -0.52);
    aspas.rotation.x = Math.PI / 2;
    evaporador.add(aspas);
    ventiladores.push(aspas);
  }
  raiz.add(evaporador);

  // --- las cuatro tuberías ----------------------------------------------
  // Cada tramo es un tubo del color de su lado, con una copia encima que lleva
  // la textura de guiones: esa copia es la que se mueve.
  const tramos = [
    { id: 't1', lado: 'baja', puntos: [
        new THREE.Vector3(-1.25, -1.6, 0.0),
        new THREE.Vector3(-2.6, -1.6, 0.0),
        new THREE.Vector3(-2.6, -1.0, 0.0),
        new THREE.Vector3(-2.6, -0.62, 0.0),
      ] },
    { id: 't2', lado: 'alta', puntos: [
        new THREE.Vector3(-2.6, 0.52, 0.0),
        new THREE.Vector3(-2.6, 1.7, 0.0),
        new THREE.Vector3(-2.0, 1.7, 0.0),
        new THREE.Vector3(-1.52, 1.7, 0.0),
      ] },
    { id: 't3', lado: 'alta', puntos: [
        new THREE.Vector3(1.52, 1.7, 0.0),
        new THREE.Vector3(2.6, 1.7, 0.0),
        new THREE.Vector3(2.6, 0.9, 0.0),
        new THREE.Vector3(2.6, 0.25, 0.0),
      ] },
    { id: 't4', lado: 'baja', puntos: [
        new THREE.Vector3(2.6, -0.48, 0.0),
        new THREE.Vector3(2.6, -1.6, 0.0),
        new THREE.Vector3(1.9, -1.6, 0.0),
        new THREE.Vector3(1.26, -1.6, 0.0),
      ] },
  ];
  const flujos = [];
  for (const tr of tramos) {
    const curva = curvaRedondeada(tr.puntos, 0.4);
    const geo = new THREE.TubeGeometry(curva, 64, RADIO_TUBO, 14, false);
    const tubo = new THREE.Mesh(geo, tr.lado === 'alta' ? mats.alta : mats.baja);
    tubo.castShadow = true;
    tubo.name = tr.id;
    raiz.add(tubo);
    const geoF = new THREE.TubeGeometry(curva, 64, RADIO_TUBO * 1.12, 14, false);
    const mov = new THREE.Mesh(geoF, tr.lado === 'alta' ? matFlujoAlta : matFlujoBaja);
    mov.name = tr.id + '-flujo';
    raiz.add(mov);
    flujos.push({ lado: tr.lado, malla: mov });
  }
  // la textura se repite a lo largo del tubo: más repeticiones, guiones más finos
  texAlta.repeat.set(6, 1);
  texBaja.repeat.set(6, 1);

  // --- anclas de los rótulos: dónde "pincha" cada etiqueta ---------------
  const anclas = {
    p1: new THREE.Vector3(-2.6, -0.95, 0.0),
    p2: new THREE.Vector3(-2.6, 0.95, 0.0),
    p3: new THREE.Vector3(2.6, 1.25, 0.0),
    p4: new THREE.Vector3(2.6, -1.1, 0.0),
    compresor: new THREE.Vector3(-2.6, 0.65, 0.0),
    condensador: new THREE.Vector3(0.0, 2.3, 0.0),
    valvula: new THREE.Vector3(2.6, 0.5, 0.0),
    evaporador: new THREE.Vector3(0.0, -2.25, 0.0),
    // separadas para que las tres cajas del paso del balance no se pisen:
    // el COP arriba en el centro, el calor junto al evaporador y el trabajo
    // junto al compresor.
    cop: new THREE.Vector3(0.0, 0.95, 0.0),
    qe: new THREE.Vector3(0.75, -1.95, 0.0),
    w: new THREE.Vector3(-2.6, -0.55, 0.0),
  };

  // --- marcas de los puntos 1 a 4 ---------------------------------------
  const marcas = {};
  for (const id of ['p1', 'p2', 'p3', 'p4']) {
    const alta = id === 'p2' || id === 'p3';
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 20, 14),
      new THREE.MeshStandardMaterial({ emissiveIntensity: 0.6, roughness: 0.3 }));
    m.position.copy(anclas[id]);
    m.visible = false;
    m.userData.lado = alta ? 'alta' : 'baja';
    raiz.add(m);
    marcas[id] = m;
  }

  // Esferas que envuelven cada componente, para poder pedir «no tapes esto».
  const BULTO = {
    compresor:   { c: SITIO.compresor,   r: 0.95 },
    condensador: { c: SITIO.condensador, r: 1.65 },
    valvula:     { c: SITIO.valvula,     r: 0.50 },
    evaporador:  { c: SITIO.evaporador,  r: 1.35 },
  };
  const _v = new THREE.Vector3(), _d = new THREE.Vector3();

  let visibles = new Set();

  return {
    raiz,
    anclas,
    ventiladores,

    /**
     * Rectángulo en pantalla que ocupa un componente, para que los rótulos no
     * se le echen encima. Se proyecta el centro y un punto a una distancia de
     * un radio hacia la derecha de la cámara: la diferencia da el radio en
     * píxeles, que es lo que hace falta.
     */
    zona(id, camara, ancho, alto) {
      const b = BULTO[id];
      if (!b) return null;
      _v.copy(b.c).project(camara);
      const cx = (_v.x * 0.5 + 0.5) * ancho;
      const cy = (-_v.y * 0.5 + 0.5) * alto;
      camara.getWorldDirection(_d);
      _d.cross(camara.up).normalize().multiplyScalar(b.r);
      _v.copy(b.c).add(_d).project(camara);
      const rx = Math.abs((_v.x * 0.5 + 0.5) * ancho - cx);
      return { x: cx - rx, y: cy - rx, w: rx * 2, h: rx * 2, id };
    },

    /** Pinta todo con el tema activo. */
    aplicarTema(tema) {
      mats.metal.color.set(tema.metal);
      mats.metalOscuro.color.set(tema.metalOscuro);
      mats.aletas.color.set(tema.aislante);
      mats.alta.color.set(tema.alta);
      mats.baja.color.set(tema.baja);
      mats.suelo.color.set(tema.suelo);
      // los guiones del flujo van en blanco sobre el color del tubo en los dos
      // temas: el tubo ya dice el lado, el guion solo dice "se mueve".
      matFlujoAlta.color.set('#FFFFFF');
      matFlujoBaja.color.set('#FFFFFF');
      for (const id of Object.keys(marcas)) {
        const c = marcas[id].userData.lado === 'alta' ? tema.alta : tema.baja;
        marcas[id].material.color.set(c);
        marcas[id].material.emissive.set(c);
      }
    },

    /** Qué se ve en este paso. `puntos` son índices 0..3. */
    mostrar(muestra) {
      visibles = new Set((muestra.puntos || []).map(i => `p${i + 1}`));
      for (const id of Object.keys(marcas)) marcas[id].visible = visibles.has(id);
      for (const f of flujos) f.malla.visible = muestra.flujo !== false;
    },

    /** Un fotograma. `t` en segundos; `animar` false congela el movimiento. */
    actualizar(t, animar) {
      if (!animar) return;
      // el flujo avanza en el sentido del recorrido
      texAlta.offset.x = -t * 0.45;
      texBaja.offset.x = -t * 0.45;
      for (const v of ventiladores) v.rotation.y = t * 2.2;
      // las marcas visibles laten, para que la vista vaya a ellas
      const pulso = 1 + 0.12 * Math.sin(t * 3.2);
      for (const id of visibles) if (marcas[id]) marcas[id].scale.setScalar(pulso);
    },

    dispose() {
      raiz.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose());
      });
      texAlta.dispose(); texBaja.dispose();
    },
  };
}
