// C9 · A12: el paisaje boreal detrás del bosque del modelo (escena 4).
// ILUSTRATIVO, y así se rotula: «el bosque representa el modelo, no un lugar.
// La enfriadora se simula con aire a 30 °C». La hora del día no toca la
// máquina, ni los residuos, ni los votos: es solo el cielo.
//
// Cinco llamadas de dibujo como máximo:
//   1. montañas  tres planos de siluetas nevadas, en UNA geometría (color por
//                vértice: nieve arriba, roca azulada abajo). Sin niebla.
//   2. suelo     nieve desde el borde del bosque hacia atrás, con un hueco
//                donde está el edificio. La máquina sigue en su suelo de siempre.
//   3. nevada    copos que caen SOLO sobre el bosque (puntos).
//   4. astro     el sol bajo de invierno de día; la luna de noche.
//   5. aurora    un plano con un sombreador animado; solo de noche.
// El cielo es el fondo del visor (`LUZ.invierno`), no cuesta una llamada más.

import * as THREE from 'three';
import { fusionar } from '../app/fusionar.js';
import { PAISAJE as P, ESCALA_BANCO } from '../datos/bosqueModelo.js';

function generador(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function crearPaisaje({ fondo, hueco, zonaBosque, montanas = P.montanas.length }) {
  const raiz = new THREE.Group();
  raiz.name = 'paisaje';
  const U = ESCALA_BANCO;
  const azar = generador(97);
  const tras = m => fondo - m * U;          // z de algo que está m metros detrás

  // --- 1. montañas ------------------------------------------------------
  // C10 · C5: montañas que se distingan del cielo: roca azul pizarra, más
  // oscura que el horizonte, y nieve blanca arriba.
  const roca = new THREE.Color('#5E7189'), lejos = new THREE.Color('#8C9EB4');
  const blanco = new THREE.Color('#F3F7FA');
  const capas = P.montanas.slice(0, montanas).map(cfg => {
    const ancho = P.montanasAnchoM * U, alto = cfg.altoM * U;
    const forma = new THREE.Shape();
    forma.moveTo(-ancho / 2, -2);
    const n = cfg.picos * 2;
    for (let i = 0; i <= n; i++) {
      const x = -ancho / 2 + ancho * i / n;
      const pico = i % 2 === 1;
      const y = pico ? alto * (0.65 + 0.35 * azar()) : alto * (0.18 + 0.3 * azar());
      forma.lineTo(x, y);
    }
    forma.lineTo(ancho / 2, -2);
    forma.lineTo(-ancho / 2, -2);
    const g = new THREE.ShapeGeometry(forma);
    const pos = g.getAttribute('position');
    const col = [];
    const base = roca.clone().lerp(lejos, cfg.tono);
    for (let i = 0; i < pos.count; i++) {
      const k = Math.max(0, Math.min(1, (pos.getY(i) / alto - 0.55) / 0.3));
      const cc = base.clone().lerp(blanco, k);
      col.push(cc.r, cc.g, cc.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.translate(0, 0, tras(cfg.distM));
    return g;
  });
  const matMontes = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const montes = new THREE.Mesh(fusionar(capas), matMontes);
  montes.name = 'montanas';
  montes.renderOrder = -2;
  raiz.add(montes);

  // --- 2. el suelo nevado, con el hueco del edificio --------------------
  // La forma va en el plano XY y se tumba: y de la forma = −z del mundo.
  const sx = P.nieveAnchoM * U / 2;
  const zA = tras(P.nieveDesdeM), zB = tras(P.nieveHastaM);
  const suelo = new THREE.Shape();
  suelo.moveTo(-sx, -zA); suelo.lineTo(sx, -zA); suelo.lineTo(sx, -zB); suelo.lineTo(-sx, -zB);
  suelo.lineTo(-sx, -zA);
  if (hueco) {
    const h = new THREE.Path();
    const z0 = Math.max(hueco.z0, zB), z1 = Math.min(hueco.z1, zA);
    h.moveTo(hueco.x0, -z1); h.lineTo(hueco.x0, -z0); h.lineTo(hueco.x1, -z0); h.lineTo(hueco.x1, -z1);
    h.lineTo(hueco.x0, -z1);
    suelo.holes.push(h);
  }
  const geoSuelo = new THREE.ShapeGeometry(suelo);
  geoSuelo.rotateX(-Math.PI / 2);
  const matNieve = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  const nieve = new THREE.Mesh(geoSuelo, matNieve);
  nieve.position.y = 0.012;
  nieve.receiveShadow = true;
  nieve.name = 'suelo-nevado';
  raiz.add(nieve);

  // --- 3. la nevada, solo sobre el bosque --------------------------------
  const Z = zonaBosque;
  const nC = P.copos.n, altoC = P.copos.altoM * U;
  const posC = new Float32Array(nC * 3);
  const fase = new Float32Array(nC);
  for (let i = 0; i < nC; i++) {
    posC[i * 3] = Z.x0 + azar() * (Z.x1 - Z.x0);
    posC[i * 3 + 1] = azar() * altoC;
    posC[i * 3 + 2] = Z.z0 + azar() * (Z.z1 - Z.z0);
    fase[i] = azar() * Math.PI * 2;
  }
  const geoC = new THREE.BufferGeometry();
  geoC.setAttribute('position', new THREE.BufferAttribute(posC, 3));
  geoC.computeBoundingSphere();
  const matC = new THREE.PointsMaterial({ size: 0.16, sizeAttenuation: true, transparent: true,
                                          opacity: 0.85, depthWrite: false });
  const copos = new THREE.Points(geoC, matC);
  copos.name = 'nevada';
  raiz.add(copos);

  // --- 4. el sol (o la luna) ---------------------------------------------
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 128;
  const g2 = lienzo.getContext('2d');
  const rg = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.32, 'rgba(255,255,255,1)');
  rg.addColorStop(0.42, 'rgba(255,255,255,0.35)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g2.fillStyle = rg; g2.fillRect(0, 0, 128, 128);
  const texAstro = new THREE.CanvasTexture(lienzo);
  texAstro.colorSpace = THREE.SRGBColorSpace;
  const matAstro = new THREE.SpriteMaterial({ map: texAstro, fog: false, depthWrite: false, transparent: true });
  const astro = new THREE.Sprite(matAstro);
  astro.name = 'astro';
  astro.renderOrder = -3;
  raiz.add(astro);
  const A = P.astro;

  // --- 5. la aurora ------------------------------------------------------
  const AU = P.aurora;
  const geoAu = new THREE.PlaneGeometry(AU.anchoM * U, (AU.hastaM - AU.desdeM) * U, 48, 1);
  const matAu = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uT: { value: 0 }, uN: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform float uT; uniform float uN;
      void main(){
        float x = vUv.x, y = vUv.y;
        float w = 0.5*sin(x*11.0 + uT*0.5) + 0.3*sin(x*23.0 - uT*0.8) + 0.2*sin(x*4.0 + uT*0.25);
        float techo = 0.62 + 0.28*w;
        float banda = smoothstep(0.0, 0.22, y) * (1.0 - smoothstep(techo - 0.25, techo, y));
        float rayas = 0.55 + 0.45*sin(x*150.0 + w*5.0 + uT*0.7);
        float bordes = smoothstep(0.0, 0.12, x) * smoothstep(0.0, 0.12, 1.0 - x);
        vec3 c = mix(vec3(0.20, 0.95, 0.55), vec3(0.50, 0.40, 0.95), smoothstep(0.35, 0.9, y));
        gl_FragColor = vec4(c, banda * rayas * bordes * uN * 0.6);
      }`,
  });
  const aurora = new THREE.Mesh(geoAu, matAu);
  aurora.position.set(0, ((AU.desdeM + AU.hastaM) / 2) * U, tras(AU.distM));
  aurora.visible = false;
  aurora.name = 'aurora';
  aurora.renderOrder = -2;
  raiz.add(aurora);

  // --- el ciclo del cielo ------------------------------------------------
  let temaOscuro = false, noche = 0, faseVista = 0.25;
  const cMontes = new THREE.Color();
  function ciclo(f, n) {
    faseVista = f; noche = n;
    const ang = f * Math.PI * 2;
    const alto = Math.sin(ang);
    // Día: el sol bajo de invierno, un poco a la derecha de la máquina para
    // que no lo tape. Noche: la luna, al otro lado del arco.
    const esLuna = n > 0.5;
    const a2 = esLuna ? ang + Math.PI : ang;
    const h = Math.sin(a2);
    astro.position.set(A.ladoM * U - Math.cos(a2) * 30 * U, Math.max(-6, h) * A.altoM * U + 1.5 * U,
                       tras(A.distM));
    const tam = (esLuna ? 0.6 : 1) * A.tamM * U;
    astro.scale.set(tam, tam, 1);
    matAstro.color.set(esLuna ? '#E4ECF7' : (alto < 0.35 ? '#FFC58F' : '#FFE9BF'));
    astro.visible = h > -0.05;
    matAu.uniforms.uN.value = Math.max(0, (n - 0.55) / 0.45);
    aurora.visible = matAu.uniforms.uN.value > 0.01;
    // Las montañas se apagan de noche (y un poco con el tema oscuro).
    const k = (1 - 0.68 * n) * (temaOscuro ? 0.72 : 1);
    cMontes.setRGB(k, k, k * (1 + 0.08 * n));
    matMontes.color.copy(cMontes);
    matC.color.set(n > 0.5 ? '#C9D6E8' : '#FFFFFF');
  }

  let ultimo = null;
  return {
    raiz,
    ciclo,
    /** La nevada cae (y la aurora se mueve) solo con las animaciones. */
    actualizar(t, animar) {
      if (!raiz.visible || !raiz.parent || !raiz.parent.visible) { ultimo = null; return false; }
      const dt = ultimo == null ? 0 : Math.min(0.1, t - ultimo);
      ultimo = t;
      if (!animar) return false;
      matAu.uniforms.uT.value = t;
      const v = P.copos.velocidadMs * U;
      for (let i = 0; i < nC; i++) {
        let y = posC[i * 3 + 1] - v * dt;
        if (y < 0) y += altoC;
        posC[i * 3 + 1] = y;
        posC[i * 3] += Math.sin(t * 0.7 + fase[i]) * 0.15 * dt;
      }
      geoC.getAttribute('position').needsUpdate = true;
      return true;
    },
    aplicarTema(tema) {
      temaOscuro = !!tema.esOscuro;
      matNieve.color.set(tema.nieve);
      // Un poco de luz propia: bajo el cielo gris, el blanco se leía gris como
      // el suelo de la máquina, y la nieve tiene que verse que empieza en el bosque.
      matNieve.emissive.set(tema.nieve).multiplyScalar(temaOscuro ? 0.12 : 0.3);
      ciclo(faseVista, noche);
    },
    /** Para las pruebas: qué se ve y dónde caen los copos. */
    info() {
      let zMax = -Infinity;
      for (let i = 0; i < nC; i++) zMax = Math.max(zMax, posC[i * 3 + 2]);
      return {
        montanas: capas.length, noche, fase: faseVista,
        aurora: aurora.visible, astro: astro.visible,
        coposZMax: zMax, sueloDesde: zA, texto: P.texto,
      };
    },
  };
}
