// Escena 2: el local, sus zonas, las tres cámaras y la azotea con los equipos.
//
// La disposición sale ENTERA de src/datos/plano.js, que mientras
// `meta.estado` sea 'provisional' es una propuesta del grupo, no un
// levantamiento. Aquí no hay ni una coordenada escrita a mano.
//
// El local mide 24 x 16 m. Se dibuja a escala reducida (ESCALA) para que las
// cámaras del recorrido trabajen a las mismas distancias que en las demás
// escenas y la niebla del entorno no se lo coma.

import * as THREE from 'three';
import { PLANO, escalaInterior } from '../datos/plano.js';
import { crearMobiliario } from './mobiliario.js';

// El interior vive DENTRO del edificio medido. Hay dos conversiones:
//   mp()  para el reparto en planta, que se estira con `escalaInterior()`
//         hasta llenar el edificio (es provisional: no hay plano levantado);
//   mv()  para las alturas y para el tamaño de los equipos, que NO se estira:
//         una condensadora mide lo que mide.
const U = PLANO.meta.unidadesPorMetro;
const K = escalaInterior();
const mp = v => v * U * K;
const mv = v => v * U;
/** Cuánto sube la azotea en la vista despiezada, en metros. */
// 7 y no 5,2: ahora el local tiene muros de 4,2 m y con 5,2 la losa levantada
// quedaba casi pegada a su pretil; no se leía que es una tapa que se quita.
const SUBIDA = 7.0;

/** Atajo histórico: la mayoría de las medidas de este archivo son de planta. */
const m = mp;

export function crearEscena2() {
  const raiz = new THREE.Group();
  raiz.name = 'escena2';
  // El local se centra en el origen: PLANO va de (0,0) a (ancho, fondo).
  const L = PLANO.local;
  const centrar = new THREE.Group();
  centrar.position.set(mp(-L.ancho / 2), 0, mp(-L.fondo / 2));
  raiz.add(centrar);
  // Todo lo que NO es azotea va en `base`: la tecla P enseña la planta, la
  // azotea o las dos.
  const base = new THREE.Group();
  centrar.add(base);

  const mats = {
    losa: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    zona: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    zonaServicio: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }),
    camara: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }),
    camaraFria: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }),
    puerta: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.1 }),
    azotea: new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0,
      transparent: true, opacity: 0.96 }),
    equipo: new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.35 }),
    equipoOscuro: new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.45 }),
    linea: new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3 }),
    destacado: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.2 }),
    // La falla de la escena 3, de noche: sin iluminar, para que se lea con el
    // local a oscuras. Es el único equipo que «brilla».
    alerta: new THREE.MeshBasicMaterial(),
    // Los ventiladores: un disco con las aspas pintadas, que gira.
    aspas: new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.2,
      transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }),
  };

  // --- planta: losa y zonas ---------------------------------------------
  const losa = new THREE.Mesh(
    new THREE.BoxGeometry(mp(L.ancho), mv(0.3), mp(L.fondo)), mats.losa);
  losa.position.set(mp(L.ancho / 2), mv(-0.15), mp(L.fondo / 2));
  losa.receiveShadow = true;
  base.add(losa);

  const zonas = {};
  for (const z of PLANO.zonas) {
    const g = new THREE.Mesh(
      new THREE.BoxGeometry(mp(z.ancho - 0.2), mv(0.06), mp(z.fondo - 0.2)),
      z.id === 'servicio' || z.id === 'cocina' ? mats.zonaServicio : mats.zona);
    g.position.set(mp(z.x + z.ancho / 2), mv(0.03), mp(z.z + z.fondo / 2));
    g.receiveShadow = true;
    g.userData.id = z.id;
    base.add(g);
    zonas[z.id] = g;
  }

  // --- mobiliario, luminarias y cocina (C6 · D): genérico e ilustrativo ---
  const mobiliario = crearMobiliario();
  base.add(mobiliario.raiz);

  // --- las tres cámaras --------------------------------------------------
  const camaras = {};
  for (const c of PLANO.camaras) {
    const g = new THREE.Group();
    g.position.set(m(c.x + c.ancho / 2), 0, m(c.z + c.fondo / 2));
    const caja = new THREE.Mesh(
      new THREE.BoxGeometry(mp(c.ancho), mv(c.alto), mp(c.fondo)),
      c.id === 'congelados' ? mats.camaraFria : mats.camara);
    caja.position.y = mv(c.alto / 2);
    caja.castShadow = true;
    caja.receiveShadow = true;
    g.add(caja);
    // La puerta: una placa en el lado que dice el plano.
    const p = c.puerta;
    const puerta = new THREE.Mesh(
      new THREE.BoxGeometry(mv(p.lado.startsWith('x') ? 0.08 : p.ancho), mv(2.0),
                            mv(p.lado.startsWith('x') ? p.ancho : 0.08)), mats.puerta);
    const dx = p.lado === 'x-' ? -c.ancho / 2 : p.lado === 'x+' ? c.ancho / 2 : 0;
    const dz = p.lado === 'z-' ? -c.fondo / 2 : p.lado === 'z+' ? c.fondo / 2 : 0;
    const a = p.centro - (p.lado.startsWith('x') ? c.fondo / 2 : c.ancho / 2);
    puerta.position.set(mp(dx + (p.lado.startsWith('x') ? 0 : a)), mv(1.0),
                        mp(dz + (p.lado.startsWith('x') ? a : 0)));
    g.add(puerta);
    g.userData.id = c.id;
    base.add(g);
    camaras[c.id] = g;
  }

  // --- evaporadores, dentro de su cámara ---------------------------------
  const evaporadores = {};
  /** Las aspas de un ventilador, pintadas en un disco de radio 1. */
  function texturaAspas() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.translate(64, 64);
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.beginPath();
      g.ellipse(0, -30, 15, 30, 0.35, 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#ffffff';
    g.beginPath(); g.arc(0, 0, 60, 0, Math.PI * 2); g.stroke();
    return new THREE.CanvasTexture(c);
  }
  mats.aspas.map = texturaAspas();
  const geoAspas = new THREE.CircleGeometry(1, 24);
  const ventiladores = [];
  let parados = new Set();
  let paran = new Set(), inicioParan = null;
  const FRENADA = 2.0;     // segundos que tardan en pararse
  for (const e of PLANO.equipos.filter(x => x.donde === 'camara')) {
    const dentro = e.camara ? PLANO.camaras.find(c => c.id === e.camara) : null;
    // EV-01 y EV-03 no tienen cámara confirmada: se colocan en las dos de media
    // temperatura en el orden del informe, y el rótulo lo dice.
    const destino = dentro || PLANO.camaras.find(c =>
      c.id === (e.cod === 'EV-01' ? 'vegetales' : 'pollo'));
    const malla = new THREE.Mesh(
      new THREE.BoxGeometry(mv(e.ancho), mv(e.alto), mv(e.fondo)), mats.equipoOscuro);
    malla.position.set(mp(destino.x + destino.ancho / 2), mv(destino.alto - 0.45),
                       mp(destino.z + destino.fondo / 2));
    malla.castShadow = true;
    malla.userData.cod = e.cod;
    base.add(malla);
    evaporadores[e.cod] = malla;
    // Dos ventiladores en la cara que mira a la fachada. Genéricos: el número
    // de ventiladores del equipo real no está en el informe.
    const r = Math.min(mv(e.alto) * 0.36, mv(e.ancho) * 0.2);
    for (const lado of [-1, 1]) {
      const v = new THREE.Mesh(geoAspas, mats.aspas);
      v.position.set(malla.position.x + lado * mv(e.ancho) / 4, malla.position.y,
                     malla.position.z - mv(e.fondo) / 2 - mv(0.03));
      v.rotation.y = Math.PI;
      v.scale.setScalar(r);
      v.userData.cod = e.cod;
      base.add(v);
      ventiladores.push(v);
    }
  }

  // --- azotea: losa y equipos, todo en un grupo que sube -----------------
  const azotea = new THREE.Group();
  centrar.add(azotea);
  // La azotea va a la altura del EDIFICIO, no a la del plano provisional.
  const A = { ...PLANO.azotea, y: PLANO.exterior.altura.m + 0.3 };
  const losaAzotea = new THREE.Mesh(
    new THREE.BoxGeometry(mp(A.ancho), mv(0.25), mp(A.fondo)), mats.azotea);
  losaAzotea.position.set(mp(A.ancho / 2), mv(A.y), mp(A.fondo / 2));
  losaAzotea.castShadow = true;
  losaAzotea.receiveShadow = true;
  azotea.add(losaAzotea);
  // Peto: cuatro listones en el borde, para que se lea como azotea.
  for (const [dx, dz, an, fo] of [[A.ancho / 2, 0, A.ancho, 0.2],
                                  [A.ancho / 2, A.fondo, A.ancho, 0.2],
                                  [0, A.fondo / 2, 0.2, A.fondo],
                                  [A.ancho, A.fondo / 2, 0.2, A.fondo]]) {
    const peto = new THREE.Mesh(
      new THREE.BoxGeometry(mp(an), mv(A.peto), mp(fo)), mats.azotea);
    peto.position.set(mp(dx), mv(A.y + A.peto / 2 + 0.12), mp(dz));
    azotea.add(peto);
  }

  const equipos = {};
  for (const e of PLANO.equipos.filter(x => x.donde === 'azotea')) {
    const g = new THREE.Group();
    g.position.set(mp(e.x + e.ancho / 2), mv(A.y + 0.12), mp(e.z + e.fondo / 2));
    const cuerpo = new THREE.Mesh(
      new THREE.BoxGeometry(mv(e.ancho), mv(e.alto), mv(e.fondo)), mats.equipo);
    cuerpo.position.y = mv(e.alto / 2);
    cuerpo.castShadow = true;
    g.add(cuerpo);
    // Tapa oscura: se distingue el bulto del equipo del de la losa.
    const tapa = new THREE.Mesh(
      new THREE.BoxGeometry(mv(e.ancho * 0.92), mv(0.08), mv(e.fondo * 0.92)),
      mats.equipoOscuro);
    tapa.position.y = mv(e.alto + 0.04);
    g.add(tapa);
    g.userData.cod = e.cod;
    azotea.add(g);
    equipos[e.cod] = g;
  }

  // --- líneas de refrigerante de RF-02 y RF-03 (C10 · A) ------------------
  // Antes, una recta oblicua de cada condensadora a su evaporador. Ahora van
  // con el MISMO trazador que RF-01 (más abajo), cada una por su recorrido de
  // PLANO.recorridos. Como su pareja con la cámara NO está confirmada, van en
  // tono apagado y sin flujo; se ven donde se ven las tres condensadoras.
  const lineas = new THREE.Group();
  centrar.add(lineas);
  function rehacerLineas() { /* las rehace rehacerCircuito, con el mismo trazador */ }

  // --- EL CIRCUITO DE RF-01, SOBRE EL RECORRIDO REAL (escena 1) -----------
  // El esquema grande del ciclo no cabe en una habitación sin mentir sobre la
  // escala. Lo que se dibuja aquí es el MISMO ciclo sobre las máquinas de
  // verdad, a su tamaño: los puntos 1, 2 y 3 en la condensadora RF-01 de la
  // azotea, y el 4 a la entrada de EV-02, dentro de la cámara de congelados.
  // Dos líneas: la de líquido (alta presión, roja) baja de RF-01 a EV-02; la
  // de succión (baja presión, azul) sube de EV-02 a RF-01. El refrigerante
  // fluye por las dos. El trazado es ILUSTRATIVO: llega con el plano.
  const circuito = new THREE.Group();
  circuito.visible = false;
  centrar.add(circuito);

  /** Una textura de franjas: al correrla, el refrigerante parece fluir. */
  function texturaFlujo() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 4;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 4);
    g.fillStyle = '#7a7a7a'; g.fillRect(40, 0, 24, 4);
    const tx = new THREE.CanvasTexture(c);
    tx.wrapS = THREE.RepeatWrapping;
    return tx;
  }
  const matAlta = new THREE.MeshBasicMaterial({ map: texturaFlujo() });
  // El tramo corto de la válvula a EV-02: baja presión, sin aislamiento.
  const matBaja = new THREE.MeshBasicMaterial({ map: texturaFlujo() });
  // La succión, más gruesa y mate: se lee como tubería aislada (C8 · A).
  const matAislada = new THREE.MeshStandardMaterial({ map: texturaFlujo(), roughness: 1, metalness: 0 });
  const matValvula = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.5 });
  const matPunto = new THREE.MeshBasicMaterial();
  const geoPunto = new THREE.SphereGeometry(mv(0.32), 16, 12);
  const marcas = [0, 1, 2, 3].map(() => {
    const s = new THREE.Mesh(geoPunto, matPunto);
    circuito.add(s);
    return s;
  });
  let tubos = [];
  let pedidoCircuito = false;
  let infoCircuito = null;
  const valvula = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matValvula);
  circuito.add(valvula);
  let puntosVisibles = new Set();
  let verDentro = false;

  /** Un recorrido de tramos rectos, como una tubería, para TubeGeometry. */
  function recorrido(puntos) {
    const camino = new THREE.CurvePath();
    for (let i = 0; i + 1 < puntos.length; i++) {
      camino.add(new THREE.LineCurve3(puntos[i], puntos[i + 1]));
    }
    return camino;
  }
  const local = obj => { const v = new THREE.Vector3(); obj.getWorldPosition(v); return centrar.worldToLocal(v); };

  /**
   * C8 · A y C10 · A: el trazador de un recorrido de PLANO.recorridos. Devuelve
   * las tres tuberías (líquido hasta la válvula, válvula a la entrada y
   * succión), los puntos de la condensadora y del evaporador, y lo que mide
   * la prueba. Una línea central ortogonal y las dos tuberías a cada lado,
   * paralelas, sin cruzarse nunca; dentro de la cámara se separan hacia la
   * entrada (líquido, con la válvula) y la salida (succión) del evaporador.
   */
  function trazar(R) {
    const rf = equipos[R.equipo], ev = evaporadores[R.evaporador];
    if (!rf || !ev) return null;
    const e = PLANO.equipos.find(x => x.cod === R.equipo);
    const v = PLANO.equipos.find(x => x.cod === R.evaporador);
    const base = local(rf);                          // pie de la condensadora
    const caraZ = base.z - mv(e.fondo) / 2 - mv(0.05);   // cara que mira a la cámara
    // Los tres puntos de la condensadora, en su cara: succión abajo a un lado,
    // descarga arriba (sale del compresor hacia el serpentín), líquido abajo
    // al otro.
    const P1 = new THREE.Vector3(base.x - mv(e.ancho) * 0.30, base.y + mv(e.alto) * 0.25, caraZ);
    const P2 = new THREE.Vector3(base.x - mv(e.ancho) * 0.05, base.y + mv(e.alto) * 0.85, caraZ);
    const P3 = new THREE.Vector3(base.x + mv(e.ancho) * 0.30, base.y + mv(e.alto) * 0.25, caraZ);
    const cEv = local(ev);
    const s = mv(R.separacion), h = s / 2;
    const yR = P1.y;                                  // tendido por la azotea
    const zc = caraZ - mv(R.salida) - h;              // eje del par, delante de la condensadora
    // Por dónde corre: por su costado (RF-01) o por la x de la planta que diga.
    const xRun = R.corre ? mp(R.corre.x) : base.x - mv(e.ancho) / 2 - mv(R.costado);
    // Se juntan en la punta más cercana a ese tendido: así ninguna de las dos
    // tuberías vuelve sobre sus pasos.
    const x0 = xRun < base.x ? P1.x : P3.x;
    // Hacia dónde llega a la cámara: la entrada es el extremo del evaporador
    // por el que llega (s = +1, desde −x; s = −1, desde +x).
    const sg = cEv.x >= xRun ? 1 : -1;
    const P4 = new THREE.Vector3(cEv.x - sg * (mv(v.ancho) / 2 + mv(0.1)), cEv.y, cEv.z);   // entrada
    const S = new THREE.Vector3(cEv.x + sg * (mv(v.ancho) / 2 + mv(0.1)), cEv.y, cEv.z);    // salida
    const zPase = mp(R.pase.z);                       // el pase de la losa
    const yT = mv(R.techo);                           // pegadas al techo del pasillo
    const xIn = P4.x - sg * mv(R.entrada);            // dentro de la cámara
    const xOut = S.x + sg * mv(0.35);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const C = [V(x0, yR, zc), V(xRun, yR, zc), V(xRun, yR, zPase),
               V(xRun, yT, zPase), V(xRun, yT, cEv.z), V(xIn, yT, cEv.z)];
    // Normal en planta de cada tramo (a la izquierda del avance); los tramos
    // verticales heredan la del anterior. En las esquinas, inglete a 90°.
    const nTramo = [];
    for (let i = 0; i + 1 < C.length; i++) {
      const dx = C[i + 1].x - C[i].x, dz = C[i + 1].z - C[i].z, l = Math.hypot(dx, dz);
      nTramo.push(l > 1e-9 ? V(dz / l, 0, -dx / l) : nTramo[i - 1].clone());
    }
    const nVert = C.map((_, i) => {
      const a = nTramo[i - 1], b = nTramo[i];
      if (!a) return b.clone();
      if (!b) return a.clone();
      return a.distanceTo(b) > 1e-6 ? a.clone().add(b) : a.clone();
    });
    const succComp = C.map((c, i) => c.clone().addScaledVector(nVert[i], h));
    const liqComp = C.map((c, i) => c.clone().addScaledVector(nVert[i], -h));
    const yEv = cEv.y, zEv = cEv.z;
    const xValv = P4.x - sg * mv(R.valvula);
    const lLiq = liqComp[liqComp.length - 1];
    // Líquido: de P3 a la válvula.
    const alta = [P3, V(P3.x, yR, liqComp[0].z), ...liqComp,
                  V(lLiq.x, yEv, lLiq.z), V(xValv, yEv, lLiq.z)];
    if (alta[1].distanceTo(alta[2]) < 1e-9) alta.splice(1, 1);
    // De la válvula a la entrada del evaporador (ya es baja presión).
    const valvEv = [V(xValv, yEv, lLiq.z), V(P4.x - sg * mv(0.06), yEv, lLiq.z),
                    V(P4.x - sg * mv(0.06), yEv, zEv), P4];
    // Succión (aislada): de la salida del evaporador a P1.
    const sUlt = succComp[succComp.length - 1];
    const baja = [S, V(S.x + sg * mv(0.06), yEv, zEv), V(S.x + sg * mv(0.06), yEv, sUlt.z),
                  V(xOut, yEv, sUlt.z), V(xOut, yT, sUlt.z),
                  ...succComp.slice().reverse(), V(P1.x, yR, succComp[0].z), P1];
    for (let i = baja.length - 2; i > 0; i--) if (baja[i].distanceTo(baja[i + 1]) < 1e-9) baja.splice(i, 1);
    const enM = q => [q.x / U, q.y / U, q.z / U];
    return {
      alta, valvEv, baja, P1, P2, P3, P4, base, e,
      valvula: V(xValv, yEv, lLiq.z),
      info: { equipo: R.equipo, evaporador: R.evaporador, confirmado: !!R.confirmado,
              liquido: [...alta, ...valvEv.slice(1)].map(enM), succion: baja.map(enM),
              liquidoComun: liqComp.map(enM), succionComun: succComp.map(enM),
              separacion: R.separacion },
    };
  }

  // C10 · A: los materiales de las parejas SIN confirmar: gris azulado, sin
  // flujo. El líquido se distingue de la succión por el grosor (como en RF-01).
  const matApagado = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.1 });
  const matApagadoAislado = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  /** Los recorridos con las medidas comunes de PLANO.recorrido. */
  const RECORRIDOS = PLANO.recorridos.map(r => ({ ...PLANO.recorrido, ...r }));
  let otros = [];          // mallas de RF-02 y RF-03
  let infoOtros = [];

  function rehacerCircuito() {
    azotea.updateWorldMatrix(true, true);
    const R = RECORRIDOS[0];
    const tr = trazar(R);
    if (!tr) return;
    const { alta, valvEv, baja, P1, P2, P3, P4, base, e } = tr;
    for (const tb of tubos) { circuito.remove(tb); tb.geometry.dispose(); }
    // C10 · A: las de RF-02 y RF-03, con menos segmentos (son tramos rectos y
    // sin flujo): seis tubos más a 200 × 10 doblaban los triángulos.
    const tubo = (pts, mat, radio, grupo = circuito, flujo = true) => {
      const camino = recorrido(pts);
      const m = new THREE.Mesh(new THREE.TubeGeometry(camino, flujo ? 200 : 60, radio, flujo ? 10 : 8, false), mat);
      // Una franja cada 1,5 m de tubería: el paso del flujo se ve igual en
      // todos los tubos, sea cual sea su largo.
      if (flujo && mat.map) mat.map.repeat.set(Math.max(1, camino.getLength() / mv(1.5)), 1);
      grupo.add(m);
      return m;
    };
    tubos = [tubo(alta, matAlta, mv(R.radioLiquido)),
             tubo(valvEv, matBaja, mv(R.radioLiquido)),
             tubo(baja, matAislada, mv(R.radioSuccion))];
    valvula.position.copy(tr.valvula);
    valvula.scale.set(mv(0.14), mv(0.16), mv(0.14));
    infoCircuito = { ...tr.info };

    // C10 · A: RF-02 y RF-03, mismo trazador. Sin confirmar: apagadas y sin
    // flujo; confirmadas (cuando el plano lo diga), con color y sin cifras.
    for (const m of otros) { lineas.remove(m); m.geometry.dispose(); }
    otros = []; infoOtros = [];
    for (const Ro of RECORRIDOS.slice(1)) {
      const o = trazar(Ro);
      if (!o) continue;
      const liq = Ro.confirmado ? matAlta : matApagado;
      const ent = Ro.confirmado ? matBaja : matApagado;
      const suc = Ro.confirmado ? matAislada : matApagadoAislado;
      otros.push(tubo(o.alta, liq, mv(Ro.radioLiquido), lineas, false),
                 tubo(o.valvEv, ent, mv(Ro.radioLiquido), lineas, false),
                 tubo(o.baja, suc, mv(Ro.radioSuccion), lineas, false));
      const vb = new THREE.Mesh(valvula.geometry, Ro.confirmado ? matValvula : matApagadoAislado);
      vb.position.copy(o.valvula);
      vb.scale.copy(valvula.scale);
      lineas.add(vb); otros.push(vb);
      infoOtros.push(o.info);
    }
    // El rótulo de las dos parejas sin confirmar cuelga entre RF-02 y RF-03.
    const r2 = equipos['RF-02'], r3 = equipos['RF-03'];
    if (r2 && r3) {
      const m2 = new THREE.Vector3(), m3 = new THREE.Vector3();
      r2.getWorldPosition(m2); r3.getWorldPosition(m3);
      anclas.mediaTemperatura = raiz.worldToLocal(m2.add(m3).multiplyScalar(0.5))
        .add(new THREE.Vector3(0, mv(1.2), 0));
    }

    [P1, P2, P3, P4].forEach((pt, i) => marcas[i].position.copy(pt));
    circuito.updateWorldMatrix(true, true);
    // Las anclas de los rótulos de los puntos, un poco por encima de la marca.
    ['p1', 'p2', 'p3', 'p4'].forEach((id, i) => {
      const w = new THREE.Vector3();
      marcas[i].getWorldPosition(w);
      anclas[id] = w.add(new THREE.Vector3(0, mv(0.45), 0));
    });
    // El sello del recorrido cuelga de lo alto de RF-01 y se abre hacia el
    // cielo: sobre las bajadas o sobre la cámara de congelados tapaba justo
    // las líneas de las que habla.
    // El centro del circuito: de él cuelgan las cámaras que lo enseñan entero.
    const caja = new THREE.Box3().setFromPoints([...alta, ...baja]);
    anclas.circuito = centrar.localToWorld(caja.getCenter(new THREE.Vector3()));
    anclas.recorrido = centrar.localToWorld(
      new THREE.Vector3(base.x, base.y + mv(e.alto) + mv(0.6), base.z));
  }

  function aplicarCircuito() {
    marcas.forEach((m, i) => { m.visible = puntosVisibles.has(i); });
    // Con el circuito puesto, la cámara de congelados se ve por dentro: EV-02
    // y el punto 4 están ahí, y una caja opaca los tapaba.
    const abierta = circuito.visible || verDentro;
    mats.camaraFria.transparent = abierta;
    mats.camaraFria.opacity = abierta ? 0.22 : 1;
    mats.camaraFria.depthWrite = !abierta;
    mats.camaraFria.needsUpdate = true;
  }

  // --- anclas para los rótulos -------------------------------------------
  const anclas = {};
  for (const z of PLANO.zonas) {
    anclas[z.id] = new THREE.Vector3(
      mp(z.x + z.ancho / 2) - mp(L.ancho / 2), mv(0.6), mp(z.z + z.fondo / 2) - mp(L.fondo / 2));
  }
  for (const c of PLANO.camaras) {
    anclas[c.id] = new THREE.Vector3(
      mp(c.x + c.ancho / 2) - mp(L.ancho / 2), mv(c.alto + 0.3), mp(c.z + c.fondo / 2) - mp(L.fondo / 2));
  }
  // Las anclas de los equipos de azotea se mueven con el despiece, así que se
  // recalculan cada vez que cambia: un rótulo clavado en la posición cerrada
  // apuntaría al aire con la azotea levantada.
  const _p = new THREE.Vector3();
  function refrescarAnclasEquipos() {
    for (const [cod, g] of [...Object.entries(equipos), ...Object.entries(evaporadores)]) {
      g.getWorldPosition(_p);
      raiz.worldToLocal(_p);
      anclas[cod] = _p.clone().add(new THREE.Vector3(0, mv(0.8), 0));
    }
  }

  let explosion = 0;          // 0 = cerrado, 1 = azotea arriba
  let vista = 'ambas';        // 'planta' | 'azotea' | 'ambas' (tecla P)
  let destacados = new Set();
  let verLineas = false;

  function aplicarVista() {
    base.visible = vista !== 'azotea';
    azotea.visible = vista !== 'planta';
    lineas.visible = verLineas && vista === 'ambas';
    // El circuito de RF-01 se ve cuando lo pide la escena 1 y también cuando
    // la escena 2 enseña las líneas: es la misma tubería.
    circuito.visible = (pedidoCircuito || verLineas) && vista === 'ambas';
  }

  function aplicarExplosion() {
    azotea.position.y = mv(SUBIDA) * (vista === 'azotea' ? 0 : explosion);
    losaAzotea.material.opacity = 0.96 - 0.36 * explosion;
    azotea.updateWorldMatrix(true, true);
    rehacerLineas();
    rehacerCircuito();
    refrescarAnclasEquipos();
    aplicarVista();
  }
  aplicarExplosion();

  const rayo = new THREE.Raycaster();
  const punto = new THREE.Vector2();

  return {
    raiz, anclas, equipos, camaras, mobiliario,
    /** C8 · A: las dos tuberías en metros, para la prueba de no cruce. */
    circuitoInfo: () => (infoCircuito ? { ...infoCircuito, otros: infoOtros.slice(),
      otrosVisibles: lineas.visible } : null),

    /**
     * Qué equipo hay bajo el ratón, o null. `x` e `y` van de -1 a 1, como los
     * quiere three.js. Sirve para que un clic en la máquina abra su ficha: en
     * la sustentación nadie va a acordarse de que Tab la recorre.
     */
    enPunto(x, y, camara) {
      punto.set(x, y);
      rayo.setFromCamera(punto, camara);
      const tocados = rayo.intersectObjects([...Object.values(equipos),
                                             ...Object.values(evaporadores)], true);
      for (const t of tocados) {
        let o = t.object;
        while (o) {
          for (const [cod, g] of Object.entries(equipos)) if (g === o) return cod;
          for (const [cod, g] of Object.entries(evaporadores)) if (g === o) return cod;
          o = o.parent;
        }
      }
      return null;
    },

    /** Rectángulo en pantalla de un componente, para no taparlo con el panel. */
    zona(id, camara, ancho, alto) {
      // `circuito`: las dos líneas del ciclo, para que ningún rótulo las tape.
      const g = id === 'circuito' ? (circuito.visible ? circuito : null)
        : equipos[id] || evaporadores[id] || camaras[id] || zonas[id];
      if (!g) return null;
      const caja = new THREE.Box3().setFromObject(g);
      if (caja.isEmpty()) return null;
      const esquinas = [
        new THREE.Vector3(caja.min.x, caja.min.y, caja.min.z),
        new THREE.Vector3(caja.max.x, caja.max.y, caja.max.z),
        new THREE.Vector3(caja.min.x, caja.max.y, caja.max.z),
        new THREE.Vector3(caja.max.x, caja.min.y, caja.min.z),
      ];
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const e of esquinas) {
        e.project(camara);
        const px = (e.x * 0.5 + 0.5) * ancho, py = (-e.y * 0.5 + 0.5) * alto;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px);
        y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, id };
    },

    aplicarTema(tema) {
      mats.losa.color.set(tema.metalOscuro);
      mats.zona.color.set(tema.aislante);
      mats.zonaServicio.color.set(tema.suelo);
      mats.camara.color.set(tema.aislante);
      mats.camaraFria.color.set(tema.metal);
      mats.puerta.color.set(tema.metalOscuro);
      mats.azotea.color.set(tema.suelo);
      mats.equipo.color.set(tema.metal);
      mats.equipoOscuro.color.set(tema.metalOscuro);
      mats.linea.color.set(tema.alta);
      mats.destacado.color.set(tema.foco);
      mats.alerta.color.set(tema.alta);
      mobiliario.aplicarTema(tema);
      mats.aspas.color.set(tema.metal);
      matAlta.color.set(tema.alta);
      matBaja.color.set(tema.baja);
      matAislada.color.set(tema.baja);
      matValvula.color.set(tema.metalOscuro);
      matApagado.color.set(tema.lineaApagada);
      matApagadoAislado.color.set(tema.lineaApagada);
      matPunto.color.set(tema.texto);
      for (const [cod, g] of Object.entries(equipos)) {
        const pintar = destacados.has(cod) ? tema.senalado : tema.metal;
        g.children[0].material = destacados.has(cod) ? mats.destacado : mats.equipo;
        void pintar;
      }
    },

    /**
     * Qué se ve. `explosion` 0 o 1, `destacar` una lista de códigos de equipo y
     * `lineas` enciende las líneas de refrigerante.
     */
    /** La tecla P: 'planta', 'azotea' o 'ambas'. */
    vista(modo) { vista = modo; aplicarExplosion(); },
    get vistaActual() { return vista; },

    mostrar(muestra = {}) {
      // Con el edificio cerrado no se ve nada de dentro: se apaga el interior
      // entero, que además son unas 90 llamadas de dibujo menos.
      centrar.visible = !muestra.cerrado;
      explosion = muestra.explosion ? 1 : 0;
      // `circuito: { puntos: [0, 1, …] }` enseña el ciclo de RF-01 sobre el
      // recorrido real; las líneas genéricas de las tres parejas se apagan.
      pedidoCircuito = !!muestra.circuito;
      puntosVisibles = new Set(muestra.circuito?.puntos || []);
      lineas.visible = !muestra.circuito;
      verLineas = !!muestra.lineas;
      destacados = new Set(muestra.destacar || []);
      for (const [cod, g] of Object.entries(equipos)) {
        g.children[0].material = destacados.has(cod) ? mats.destacado : mats.equipo;
      }
      // `alerta`: el equipo de la falla, en rojo sin iluminar (escena 3).
      const alerta = new Set(muestra.alerta || []);
      for (const [cod, malla] of Object.entries(evaporadores)) {
        malla.material = alerta.has(cod) ? mats.alerta
          : destacados.has(cod) ? mats.destacado : mats.equipoOscuro;
      }
      // `noche`: luminarias apagadas; solo la de emergencia del pasillo.
      mobiliario.ponerNoche(!!muestra.noche);
      // `parados`: los ventiladores que no giran (EV-02 en la falla M16).
      parados = new Set(muestra.parados || []);
      // `paran` (C7 · A4): giran al entrar en el paso, frenan en dos segundos
      // y se quedan quietos; entonces el equipo se pone en rojo. Sin
      // animaciones, quietos y en rojo desde el principio.
      paran = new Set(muestra.paran || []);
      inicioParan = null;
      for (const cod of paran) if (evaporadores[cod]) evaporadores[cod].material = mats.equipoOscuro;
      // `verDentro`: la cámara de congelados translúcida aunque no esté el
      // circuito, para ver EV-02 desde fuera.
      verDentro = !!muestra.verDentro;
      aplicarExplosion();
      aplicarCircuito();
      // `sinAzotea`: la escena 3 de noche no necesita la azotea levantada, y
      // arriba del cuadro quedaba cortada por la barra.
      if (muestra.sinAzotea) azotea.visible = false;
      // `lineas` lo decide la vista; con el circuito puesto, se impone.
      if (muestra.circuito) lineas.visible = false;
    },

    /** El refrigerante fluye: la franja corre en el sentido del flujo. */
    actualizar(t, animar) {
      // `t` llega en SEGUNDOS desde el bucle. Antes se dividía otra vez entre
      // mil y la franja apenas se movía.
      const dt = Math.min(0.1, t - (this._t ?? t));
      this._t = t;
      if (!animar) {
        // Pausado: lo que frena ya está parado y en rojo.
        for (const cod of paran) if (evaporadores[cod]) evaporadores[cod].material = mats.alerta;
        return;
      }
      if (paran.size && inicioParan == null) inicioParan = t;
      const frena = paran.size ? Math.max(0, 1 - (t - inicioParan) / FRENADA) : 1;
      if (paran.size && frena === 0) {
        for (const cod of paran) if (evaporadores[cod]) evaporadores[cod].material = mats.alerta;
      }
      if (circuito.visible) {
        matAlta.map.offset.x -= 0.35 * dt;
        matBaja.map.offset.x -= 0.35 * dt;
        matAislada.map.offset.x -= 0.35 * dt;
      }
      for (const v of ventiladores) {
        if (parados.has(v.userData.cod)) continue;
        v.rotation.z += 9 * dt * (paran.has(v.userData.cod) ? frena * frena : 1);
      }
    },

    dispose() {
      raiz.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material])
          .forEach(x => x.dispose());
      });
    },
  };
}
