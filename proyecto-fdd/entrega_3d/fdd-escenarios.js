// fdd-escenarios.js — los seis casos fijos de la sustentación.
// Generado por src/gen_escenarios.js. Cada caso se elige por la regla que
// lleva escrita en `regla_de_seleccion`, aplicada a un barrido de 16716
// casos del dominio de entrenamiento. Ningún número está escrito a mano.
// Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC.
//
// Crea UN SOLO nombre global: FDD_ESCENARIOS.
// `esperado` es lo que el motor DEBE devolver: prueba.html lo comprueba.
var FDD_ESCENARIOS = [
 {
  "id": "sano_nominal",
  "titulo": "Máquina sana en el punto nominal",
  "para_que": "Punto de partida del 3D. Enseña además el caso incómodo y honesto: con UNA lectura ruidosa el bosque se equivoca aquí; con las seis lecturas la persistencia se niega a emitir diagnóstico, que es la respuesta correcta. Úsese para explicar por qué hay persistencia.",
  "regla_de_seleccion": "punto fijo de referencia: 30 °C y carga 0,70, el mismo con el que el informe da la tabla de dibujo de la enfriadora. No se elige por métrica.",
  "entradas": {
   "tAire": 30,
   "hr": 80,
   "carga": 0.7,
   "falla": "sano",
   "severidad": 0,
   "semilla": 0
  },
  "opciones": {
   "ruido": true
  },
  "esperado": {
   "clase": "restriccion_linea_liquido",
   "clase_nombre": "Restricción en la línea de líquido",
   "clase_verdadera": "sano",
   "acierta": false,
   "confianza": 0.3385,
   "votos": [
    19,
    0,
    2,
    2,
    0,
    1,
    10,
    0,
    33,
    0,
    33
   ],
   "residuos_fuera_de_banda": [
    "res_SC",
    "res_SH_des",
    "res_split_cond",
    "res_dT_air_cd"
   ],
   "sin_ruido": {
    "clase": "sano",
    "clase_nombre": "Máquina sana",
    "confianza": 0.3475,
    "acierta": true
   },
   "persistencia": {
    "N3": {
     "coinciden": false,
     "decision": null,
     "clases": [
      "restriccion_linea_liquido",
      "txv_restringida",
      "sano"
     ]
    },
    "N6": {
     "coinciden": false,
     "decision": null,
     "clases": [
      "restriccion_linea_liquido",
      "txv_restringida",
      "sano",
      "sano",
      "txv_restringida",
      "sano"
     ]
    }
   }
  }
 },
 {
  "id": "condensador_sucio_claro",
  "titulo": "Condensador sucio, severidad moderada",
  "para_que": "El caso que funciona. Defecto desarrollado, firma clara, votos concentrados en una clase.",
  "regla_de_seleccion": "mediana de confianza entre los 336 casos de clase `condensador_sucio` con severidad 0.55 que el bosque acierta dentro del dominio de entrenamiento.",
  "entradas": {
   "tAire": 26,
   "hr": 80,
   "carga": 0.8,
   "falla": "condensador_sucio",
   "severidad": 0.55,
   "semilla": 5
  },
  "opciones": {
   "ruido": true
  },
  "esperado": {
   "clase": "condensador_sucio",
   "clase_nombre": "Condensador sucio",
   "clase_verdadera": "condensador_sucio",
   "acierta": true,
   "confianza": 1,
   "votos": [
    0,
    100,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0
   ],
   "residuos_fuera_de_banda": [
    "res_rp",
    "res_COP",
    "res_kW_TR",
    "res_split_cond",
    "res_dT_air_cd"
   ],
   "persistencia": {
    "N3": {
     "coinciden": true,
     "decision": "condensador_sucio",
     "clases": [
      "condensador_sucio",
      "condensador_sucio",
      "condensador_sucio"
     ]
    },
    "N6": {
     "coinciden": true,
     "decision": "condensador_sucio",
     "clases": [
      "condensador_sucio",
      "condensador_sucio",
      "condensador_sucio",
      "condensador_sucio",
      "condensador_sucio",
      "condensador_sucio"
     ]
    }
   }
  }
 },
 {
  "id": "incipiente_con_ruido",
  "titulo": "Defecto incipiente que el ruido esconde",
  "para_que": "El límite del método. Hay un condensador sucio naciente y el motor dice `sano`. Es el 0,6951 de detección incipiente del informe, visto en un caso concreto. Este es además el caso que destapó el defecto 2 de la versión 1.0.0: la lectura 1 decía `sano` y diagnosticarN, que ignoraba la semilla, respondía `condensador_sucio`. Ahora la lectura 1 es la misma que da diagnosticar() y las lecturas discrepan, así que no se emite diagnóstico.",
  "regla_de_seleccion": "mediana de confianza entre los 2525 casos de severidad 0.15 que el bosque NO acierta dentro del dominio de entrenamiento.",
  "entradas": {
   "tAire": 32,
   "hr": 80,
   "carga": 1,
   "falla": "condensador_sucio",
   "severidad": 0.15,
   "semilla": 5
  },
  "opciones": {
   "ruido": true
  },
  "esperado": {
   "clase": "sano",
   "clase_nombre": "Máquina sana",
   "clase_verdadera": "condensador_sucio",
   "acierta": false,
   "confianza": 0.323,
   "votos": [
    36,
    2,
    27,
    2,
    0,
    2,
    19,
    0,
    2,
    0,
    10
   ],
   "residuos_fuera_de_banda": [
    "res_SH_evap",
    "res_rp",
    "res_approach_ev"
   ],
   "persistencia": {
    "N3": {
     "coinciden": false,
     "decision": null,
     "clases": [
      "sano",
      "condensador_sucio",
      "condensador_sucio"
     ]
    },
    "N5": {
     "coinciden": false,
     "decision": null,
     "clases": [
      "sano",
      "condensador_sucio",
      "condensador_sucio",
      "condensador_sucio",
      "sano"
     ]
    },
    "N6": {
     "coinciden": false,
     "decision": null,
     "clases": [
      "sano",
      "condensador_sucio",
      "condensador_sucio",
      "condensador_sucio",
      "sano",
      "sano"
     ]
    }
   }
  }
 },
 {
  "id": "incipiente_sin_ruido",
  "titulo": "El mismo punto, con residuos limpios",
  "para_que": "La comparación que cierra el argumento: sin ruido el mismo defecto incipiente SÍ se detecta. Lo que falla no es el modelo, es la relación señal/ruido a severidad baja.",
  "regla_de_seleccion": "mismas entradas que `incipiente_con_ruido`, diagnosticado con ruido:false. Aísla el efecto del ruido de instrumento: no es otro defecto.",
  "entradas": {
   "tAire": 32,
   "hr": 80,
   "carga": 1,
   "falla": "condensador_sucio",
   "severidad": 0.15,
   "semilla": 5
  },
  "opciones": {
   "ruido": false
  },
  "esperado": {
   "clase": "condensador_sucio",
   "clase_nombre": "Condensador sucio",
   "clase_verdadera": "condensador_sucio",
   "acierta": true,
   "confianza": 0.7214,
   "votos": [
    8,
    78,
    1,
    0,
    0,
    3,
    2,
    4,
    1,
    2,
    1
   ],
   "residuos_fuera_de_banda": [
    "res_SH_evap",
    "res_rp",
    "res_approach_ev"
   ]
  }
 },
 {
  "id": "fuera_de_dominio",
  "titulo": "Carga 0,30: el motor se niega",
  "para_que": "La negativa explícita. El bosque daría una respuesta con toda confianza y sería inventada; el motor la bloquea antes.",
  "regla_de_seleccion": "carga 0,30, por debajo del límite inferior del dominio de entrenamiento (0.4). Elegida para que el 3D pueda mostrar la negativa.",
  "entradas": {
   "tAire": 30,
   "hr": 80,
   "carga": 0.3,
   "falla": "condensador_sucio",
   "severidad": 0.55,
   "semilla": 0
  },
  "opciones": {
   "ruido": true
  },
  "esperado": {
   "rechazo": "fuera_de_rango",
   "texto": "fuera del dominio de entrenamiento: el clasificador no vio ningún punto en esta región y un bosque aleatorio extrapola devolviendo la hoja más parecida con toda la confianza del mundo"
  }
 },
 {
  "id": "persistencia_discrepante",
  "titulo": "Persistencia: seis lecturas que no se ponen de acuerdo",
  "para_que": "Para qué sirve la persistencia: las lecturas discrepan, así que no se emite diagnóstico. Es preferible callar a afirmar una avería falsa.",
  "regla_de_seleccion": "mediana de confianza media entre los 746 puntos donde las 6 realizaciones de ruido dan más de una clase Y la lectura 0 se equivoca.",
  "entradas": {
   "tAire": 24,
   "hr": 80,
   "carga": 1,
   "falla": "sobrecarga",
   "severidad": 0.15,
   "semilla": 0
  },
  "opciones": {
   "ruido": true
  },
  "esperado": {
   "clase": "incrustacion_evaporador",
   "clase_nombre": "Incrustación en el evaporador",
   "clase_verdadera": "sobrecarga",
   "acierta": false,
   "confianza": 0.6633,
   "votos": [
    18,
    0,
    77,
    1,
    0,
    0,
    2,
    1,
    0,
    0,
    1
   ],
   "residuos_fuera_de_banda": [],
   "persistencia": {
    "N3": {
     "coinciden": false,
     "decision": null,
     "clases": [
      "incrustacion_evaporador",
      "restriccion_linea_liquido",
      "incrustacion_evaporador"
     ]
    },
    "N5": {
     "coinciden": false,
     "decision": null,
     "clases": [
      "incrustacion_evaporador",
      "restriccion_linea_liquido",
      "incrustacion_evaporador",
      "sano",
      "sano"
     ]
    },
    "N6": {
     "coinciden": false,
     "decision": null,
     "clases": [
      "incrustacion_evaporador",
      "restriccion_linea_liquido",
      "incrustacion_evaporador",
      "sano",
      "sano",
      "sobrecarga"
     ]
    }
   }
  }
 }
];
if (typeof window !== "undefined") { window.FDD_ESCENARIOS = FDD_ESCENARIOS; }
if (typeof module !== "undefined" && module.exports) { module.exports = FDD_ESCENARIOS; }
