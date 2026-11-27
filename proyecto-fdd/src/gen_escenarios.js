// Genera entrega_3d/fdd-escenarios.js. Cada escenario se elige por una REGLA
// escrita aquí y aplicada a un barrido completo del dominio de entrenamiento;
// ningún número del archivo de salida está escrito a mano.
// Uso:  node src/gen_escenarios.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const RAIZ = path.resolve(__dirname, "..");
const ctx = {console: console};
vm.createContext(ctx);
for (const f of ["fdd-modelo.js", "fdd-motor.js"]) {
  vm.runInContext(fs.readFileSync(path.join(RAIZ, "entrega_3d", f), "utf8"), ctx, {filename: f});
}
vm.runInContext("globalThis.F = FDD;", ctx);
const F = ctx.F;
const d4 = x => Number(x.toFixed(4));
const dom = F.dominio();

// ---- barrido del dominio de entrenamiento -------------------------------
const T = dom.malla.nodos_tAire.filter(t => t >= dom.entrenamiento.tAire_C[0] && t <= dom.entrenamiento.tAire_C[1]);
const Q = dom.malla.nodos_carga.filter(q => q >= dom.entrenamiento.carga[0] && q <= dom.entrenamiento.carga[1]);
const SEV = dom.malla.severidades, NR = dom.n_realizaciones_ruido;
const reg = [];
for (const t of T) for (const q of Q) for (const cl of dom.clases) {
  for (const sv of (cl === "sano" ? [0] : SEV)) for (let r = 0; r < NR; r++) {
    const s = F.simular({tAire: t, hr: 80, carga: q, falla: cl, severidad: sv, semilla: r});
    if (s.rechazo) continue;
    const dN = F.diagnosticar(s, {ruido: true}), dL = F.diagnosticar(s, {ruido: false});
    reg.push({t: t, q: q, cl: cl, sv: sv, r: r,
              pred: dN.diagnostico.clase, conf: dN.diagnostico.confianza,
              ok: dN.diagnostico.clase === cl,
              predL: dL.diagnostico.clase, okL: dL.diagnostico.clase === cl});
  }
}
const mediana = a => a.slice().sort((x, y) => x.conf - y.conf)[Math.floor(a.length / 2)];

// ---- las seis reglas ----------------------------------------------------
const sevMed = SEV[Math.floor(SEV.length / 2)], sevMin = SEV[0];
const g2 = reg.filter(x => x.cl === "condensador_sucio" && x.sv === sevMed && x.ok);
const g3 = reg.filter(x => x.cl !== "sano" && x.sv === sevMin && !x.ok);
const c2 = mediana(g2), c3 = mediana(g3);

const puntos = {};
for (const x of reg) {
  const k = [x.t, x.q, x.cl, x.sv].join("|");
  (puntos[k] = puntos[k] || []).push(x);
}
let disc = [];
for (const k in puntos) {
  const g = puntos[k];
  if (g.length < NR) continue;
  if (new Set(g.map(x => x.pred)).size > 1 && !g[0].ok) {
    disc.push({g: g, conf: g.reduce((a, b) => a + b.conf, 0) / g.length});
  }
}
disc.sort((a, b) => a.conf - b.conf);
const c6 = disc[Math.floor(disc.length / 2)].g[0];

const DEF = [
  {id: "sano_nominal", titulo: "Máquina sana en el punto nominal",
   regla: "punto fijo de referencia: 30 °C y carga 0,70, el mismo con el que el " +
          "informe da la tabla de dibujo de la enfriadora. No se elige por métrica.",
   e: {tAire: 30, hr: 80, carga: 0.70, falla: "sano", severidad: 0, semilla: 0},
   ruido: true, N: [3, 6], tambien_limpio: true,
   para_que: "Punto de partida del 3D. Enseña además el caso incómodo y honesto: " +
             "con UNA lectura ruidosa el bosque se equivoca aquí; con las seis " +
             "lecturas la persistencia se niega a emitir diagnóstico, que es la " +
             "respuesta correcta. Úsese para explicar por qué hay persistencia."},
  {id: "condensador_sucio_claro", titulo: "Condensador sucio, severidad moderada",
   regla: "mediana de confianza entre los " + g2.length + " casos de clase " +
          "`condensador_sucio` con severidad " + sevMed + " que el bosque acierta " +
          "dentro del dominio de entrenamiento.",
   e: {tAire: c2.t, hr: 80, carga: c2.q, falla: c2.cl, severidad: c2.sv, semilla: c2.r},
   ruido: true, N: [3, 6],
   para_que: "El caso que funciona. Defecto desarrollado, firma clara, votos " +
             "concentrados en una clase."},
  {id: "incipiente_con_ruido", titulo: "Defecto incipiente que el ruido esconde",
   regla: "mediana de confianza entre los " + g3.length + " casos de severidad " +
          sevMin + " que el bosque NO acierta dentro del dominio de entrenamiento.",
   e: {tAire: c3.t, hr: 80, carga: c3.q, falla: c3.cl, severidad: c3.sv, semilla: c3.r},
   ruido: true, N: [3, 5, 6],
   para_que: "El límite del método. Hay un condensador sucio naciente y el motor " +
             "dice `sano`. Es el 0,6951 de detección incipiente del informe, visto " +
             "en un caso concreto. Este es además el caso que destapó el defecto 2 " +
             "de la versión 1.0.0: la lectura 1 decía `sano` y diagnosticarN, que " +
             "ignoraba la semilla, respondía `condensador_sucio`. Ahora la lectura 1 " +
             "es la misma que da diagnosticar() y las lecturas discrepan, así que no " +
             "se emite diagnóstico."},
  {id: "incipiente_sin_ruido", titulo: "El mismo punto, con residuos limpios",
   regla: "mismas entradas que `incipiente_con_ruido`, diagnosticado con " +
          "ruido:false. Aísla el efecto del ruido de instrumento: no es otro defecto.",
   e: {tAire: c3.t, hr: 80, carga: c3.q, falla: c3.cl, severidad: c3.sv, semilla: c3.r},
   ruido: false,
   para_que: "La comparación que cierra el argumento: sin ruido el mismo defecto " +
             "incipiente SÍ se detecta. Lo que falla no es el modelo, es la " +
             "relación señal/ruido a severidad baja."},
  {id: "fuera_de_dominio", titulo: "Carga 0,30: el motor se niega",
   regla: "carga 0,30, por debajo del límite inferior del dominio de entrenamiento " +
          "(" + dom.entrenamiento.carga[0] + "). Elegida para que el 3D pueda mostrar la negativa.",
   e: {tAire: 30, hr: 80, carga: 0.30, falla: "condensador_sucio", severidad: sevMed, semilla: 0},
   ruido: true,
   para_que: "La negativa explícita. El bosque daría una respuesta con toda " +
             "confianza y sería inventada; el motor la bloquea antes."},
  {id: "persistencia_discrepante", titulo: "Persistencia: seis lecturas que no se ponen de acuerdo",
   regla: "mediana de confianza media entre los " + disc.length + " puntos donde las " +
          NR + " realizaciones de ruido dan más de una clase Y la lectura 0 se equivoca.",
   e: {tAire: c6.t, hr: 80, carga: c6.q, falla: c6.cl, severidad: c6.sv, semilla: 0},
   ruido: true, N: [3, 5, 6],
   para_que: "Para qué sirve la persistencia: las lecturas discrepan, así que no " +
             "se emite diagnóstico. Es preferible callar a afirmar una avería falsa."}
];

// ---- evaluar y volcar ---------------------------------------------------
const salida = [];
for (const d of DEF) {
  const s = F.simular(d.e);
  const dg = F.diagnosticar(s, {ruido: d.ruido});
  const o = {id: d.id, titulo: d.titulo, para_que: d.para_que,
             regla_de_seleccion: d.regla, entradas: d.e,
             opciones: {ruido: d.ruido}, esperado: {}};
  if (dg.rechazo) {
    o.esperado.rechazo = dg.rechazo.motivo;
    o.esperado.texto = dg.rechazo.texto;
  } else {
    o.esperado.clase = dg.diagnostico.clase;
    o.esperado.clase_nombre = dg.diagnostico.clase_nombre;
    o.esperado.clase_verdadera = d.e.falla;
    o.esperado.acierta = dg.diagnostico.clase === d.e.falla;
    o.esperado.confianza = d4(dg.diagnostico.confianza);
    o.esperado.votos = dg.diagnostico.votos;
    o.esperado.residuos_fuera_de_banda =
      s.residuos.filter(r => r.fuera_de_banda).map(r => r.clave);
  }
  if (d.tambien_limpio) {
    const dl = F.diagnosticar(s, {ruido: false});
    o.esperado.sin_ruido = {clase: dl.diagnostico.clase,
                            clase_nombre: dl.diagnostico.clase_nombre,
                            confianza: d4(dl.diagnostico.confianza),
                            acierta: dl.diagnostico.clase === d.e.falla};
  }
  if (d.N) {
    o.esperado.persistencia = {};
    for (const n of d.N) {
      const p = F.diagnosticarN(s, {}, n);
      o.esperado.persistencia["N" + n] = {
        coinciden: p.coinciden, decision: p.decision,
        clases: p.lecturas.map(l => l.clase)};
    }
  }
  salida.push(o);
}

const cab =
  "// fdd-escenarios.js — los seis casos fijos de la sustentación.\n" +
  "// Generado por src/gen_escenarios.js. Cada caso se elige por la regla que\n" +
  "// lleva escrita en `regla_de_seleccion`, aplicada a un barrido de " + reg.length + "\n" +
  "// casos del dominio de entrenamiento. Ningún número está escrito a mano.\n" +
  "// Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC.\n" +
  "//\n// Crea UN SOLO nombre global: FDD_ESCENARIOS.\n" +
  "// `esperado` es lo que el motor DEBE devolver: prueba.html lo comprueba.\n";
const cuerpo =
  "var FDD_ESCENARIOS = " + JSON.stringify(salida, null, 1) + ";\n" +
  'if (typeof window !== "undefined") { window.FDD_ESCENARIOS = FDD_ESCENARIOS; }\n' +
  'if (typeof module !== "undefined" && module.exports) { module.exports = FDD_ESCENARIOS; }\n';
const texto = cab + cuerpo;
if (texto.indexOf("</script") !== -1) throw new Error("contiene `</script`");
const ruta = path.join(RAIZ, "entrega_3d", "fdd-escenarios.js");
fs.writeFileSync(ruta, texto, "utf8");
console.log("barrido: " + reg.length + " casos");
console.log("entrega_3d/fdd-escenarios.js  " + (fs.statSync(ruta).size / 1024).toFixed(1) + " kB");
for (const o of salida) {
  console.log("  " + o.id.padEnd(26) +
    (o.esperado.rechazo ? "RECHAZO " + o.esperado.rechazo
     : o.esperado.clase.padEnd(26) + " conf " + o.esperado.confianza.toFixed(4) +
       (o.esperado.acierta ? "  acierta" : "  FALLA")));
  if (o.esperado.persistencia) for (const n in o.esperado.persistencia) {
    const p = o.esperado.persistencia[n];
    console.log("      " + n + ": " + (p.decision || "sin diagnóstico (discrepan)"));
  }
}
