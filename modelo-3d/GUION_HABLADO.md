# GUION HABLADO

Lo que se ve en cada paso y lo que se dice encima. Se genera con
`node scripts/guion-hablado.mjs` desde `src/datos/guion.js`; no se escribe a
mano, así que no puede desviarse de lo que muestra el modelo.

En la escena 4 el panel lleva además las dos tarjetas del FDD, así que en
pantalla caben una o dos frases por paso. Lo que no cabe está aquí, en «se
dice»: no se ha borrado ni se ha encogido la letra.

| | |
|---|---|
| Pasos | **32** |
| Frases habladas | **36** |

## Escena 1 · El ciclo de compresión de vapor

### Cuatro componentes, un circuito cerrado
**En pantalla:**
- El refrigerante recorre siempre el mismo lazo: compresor, condensador, válvula de expansión y evaporador.
- En rojo, el lado de alta presión. En azul, el de baja.
- La válvula y el compresor son las dos fronteras entre los dos lados.

### Punto 1 · succión
**En pantalla:**
- Vapor que sale del evaporador y entra al compresor.
- Es el punto de presión más baja del circuito.
- Las propiedades salen de CoolProp, fijando la presión con la temperatura de rocío.

### Punto 2 · descarga
**En pantalla:**
- El compresor sube la presión de 211,7 a 1 965,8 kPa: una relación de 9,29.
- La temperatura sube a 56,73 °C.
- Se modela compresión isoentrópica: s₂ = s₁.

### Punto 3 · líquido
**En pantalla:**
- El condensador de la azotea entrega el calor al aire exterior.
- El refrigerante sale líquido y subenfriado, a 40,02 °C.
- El condensador rechaza 139,76 kJ/kg.

### Punto 4 · tras la válvula
**En pantalla:**
- La válvula estrangula el líquido hasta la presión baja.
- La entalpía no cambia: h₄ = h₃. La temperatura cae a −29,20 °C.
- Parte del líquido se evapora en el propio estrangulamiento.

### El balance y el COP
**En pantalla:**
- El evaporador absorbe 93,809 kJ/kg; el compresor gasta 45,950 kJ/kg.
- Por cada kJ de trabajo se extraen 2,04 kJ de calor de la cámara.
- El COP de Carnot sería 3,38.
- Es la referencia para juzgar una lectura: antes no existía (tabla 5.4).


## Escena 2 · El sistema del KFC

### El local
**En pantalla:**
- Comedor, área de juegos, mostrador, cocina y pasillo de servicio.
- Las tres cámaras están en el pasillo de servicio, al fondo.
- La disposición es provisional: el plano levantado llega después.

### Las tres cámaras
**En pantalla:**
- Congelados, vegetales y pollo: las tres operan las 24 horas.
- La de congelados es la función F1, la única con AMEF completo.

**Se dice:**
- Las otras dos son F2 y F3, semicríticas, con preventivo reforzado.

### La azotea
**En pantalla:**
- Arriba están las tres condensadoras, los tres aires y el extractor.
- La azotea se dibuja levantada: así se ve lo que hay debajo.

### Cada condensadora con su cámara
**En pantalla:**
- RF-01 alimenta a EV-02, en el congelador.
- De EV-01 y EV-03 no se confirmó en qué cámara está cada uno.

**Se dice:**
- Las líneas son el recorrido, no el trazado real: eso llega con el plano levantado.

### Criticidad por función
**En pantalla:**
- F1, el congelador, da 57: crítico, y va a RCM completo.
- F2 y F3 dan 26: semicríticas, preventivo reforzado.

**Se dice:**
- F7, la extracción, da 44 y entra por veto de seguridad.
- Los tres aires acondicionados no son críticos.

### Los modos que vigila el plan
**En pantalla:**
- De los 35 modos del congelador, M12 y M26 son los de mayor NPR: 486.
- M16, los ventiladores de EV-02 parados, es el que la escena siguiente vigila.

**Se dice:**
- Los 35 están en el anexo E; en pantalla solo caben los de arriba.


## Escena 3 · Antes y después

### Hoy, de noche
**En pantalla:**
- La temperatura solo se lee en un indicador exterior, sin registro ni alarma.
- Entre las 12:00 a. m. y las 8:00 a. m. no hay nadie en el local.

**Se dice:**
- Una falla nocturna se descubre al día siguiente.
- No hay ninguna curva aquí porque no existe ningún registro de temperatura.

### Con monitoreo: salta el aviso
**En pantalla:**
- Los ventiladores de EV-02 se detienen: corriente cero con el compresor en marcha y fuera de deshielo.
- El aviso sale 30 minutos después, para no dispararse con cada apertura de puerta.

**Se dice:**
- El retardo de 30 minutos es un valor de referencia de Danfoss, 2018.
- El aviso llega al supervisor de mantenimiento y al gerente de turno, también fuera de horario.

### La respuesta cabe en hora y media
**En pantalla:**
- Meta de respuesta: 60 minutos desde el aviso.
- Confirmación y contención quedan dentro de la primera hora y media.

**Se dice:**
- Si no se resuelve en sitio, el contratista debe llegar en un máximo de 2 horas tras el reporte.

### El margen de cuatro horas
**En pantalla:**
- Las 4 horas del protocolo con cama de hielo son de las cámaras de vegetales y pollo.
- El producto congelado no se queda con cama de hielo: se traslada a otra sucursal.

**Se dice:**
- Respondiendo en 90 minutos quedan unas 2,5 horas de ese margen.

### Y la visita deja rastro
**En pantalla:**
- Orden de trabajo con lecturas, bitácora, indicador.
- Meta de «Visitas con orden de trabajo completa»: 100 %.

**Se dice:**
- Hoy la empresa externa no entrega informes técnicos: no deja mediciones, hallazgos ni registro de lo que hizo.
- Sin la orden completa, la visita no se recibe.


## Escena 4 · FDD en vivo

### La máquina está sana
**En pantalla:**
- Punto nominal: 30 °C de aire y 70 % de carga.
- No hay ninguna avería. El modelo no lo sabe: solo verá residuos.

**Se dice:**
- Los residuos de una máquina sana son ruido puro.

### Una lectura, y una avería que no existe
**En pantalla:**
- Cuatro residuos se salen de su banda solo por el ruido.
- El bosque los lee como una firma de avería.

**Se dice:**
- Esto es una lectura, no un diagnóstico: lo dice la propia tarjeta.

### {N} lecturas no se ponen de acuerdo
**En pantalla:**
- Las {N} lecturas discrepan, así que no se emite diagnóstico.

**Se dice:**
- Se repite la lectura en el mismo punto: solo cambia el ruido.
- En el informe, exigir tres lecturas baja la falsa alarma de 0,36 a 0,08.
- Esa cifra es de la variante con pesos por clase (tabla I.4).

### Callar es la respuesta correcta
**En pantalla:**
- Una sola lectura habría mandado a alguien a la azotea sin motivo.

**Se dice:**
- No se emitió ninguna orden de trabajo.
- Para esto existe la persistencia.

### Condensador sucio
**En pantalla:**
- El serpentín está sucio y los ventiladores mueven menos aire.
- Severidad moderada: el defecto está desarrollado.

**Se dice:**
- El modelo sigue sin saberlo: todavía no ha leído nada.

### La primera lectura
**En pantalla:**
- Los residuos del lado de alta se mueven a la vez.
- Los votos se concentran en una sola clase.

**Se dice:**
- Aun así, una lectura no basta.

### Las {N} coinciden
**En pantalla:**
- Las {N} lecturas dicen lo mismo, así que se emite la orden.

**Se dice:**
- {N} lecturas del mismo punto, cada una con su ruido.

### Acertó
**En pantalla:**
- El anillo verde señala el condensador: ahí hay que ir.

**Se dice:**
- La clase emitida es la que falla de verdad.
- En la prueba balanceada el bosque da 0,7543 de F1 macro (tabla 12.7).

### El mismo defecto, recién empezado
**En pantalla:**
- Mismo condensador sucio, severidad 0,15.
- La señal existe, pero es del tamaño del ruido.

**Se dice:**
- Este es el límite del método.

### El modelo dice que está sana
**En pantalla:**
- De los tres, solo la relación de presiones es de la firma del condensador.
- Los otros dos son del lado del evaporador.

**Se dice:**
- El bosque vota «sano»: el defecto no se detecta.
- La tecla R muestra la misma lectura sin ruido de instrumento.

**Con la tecla R (sin ruido de instrumento), en pantalla:**
- Los mismos residuos, sin el ruido del instrumento.
- Sin ruido se sale uno solo: el split del condensador, que sí es de su firma.

**y se dice:**
- El bosque vota «condensador sucio»: sin ruido, el defecto se detecta.
- Lo que falla no es el modelo: es la relación señal-ruido.

### Ni repitiendo
**En pantalla:**
- Las lecturas discrepan: no se emite nada y el defecto pasa inadvertido.

**Se dice:**
- Unas dicen «sano» y otras «condensador sucio».

### Lo que cuesta el ruido
**En pantalla:**
- En la malla, con ruido se acierta 0,7156 y sin ruido 0,7920.

**Se dice:**
- El método ve las averías desarrolladas, no las que nacen.
- A severidad baja, la detección es 0,695 y el diagnóstico 0,477.

### Carga 0,30: no diagnostica
**En pantalla:**
- El clasificador nunca vio cargas por debajo de 0,40.
- Un bosque aleatorio no sabe que está fuera: igual devuelve una clase.

**Se dice:**
- El motor lo bloquea antes de clasificar.
- Preferimos un hueco a una respuesta inventada.

### Lecturas que discrepan
_Paso de reserva: no está en el recorrido._
**En pantalla:**
- Mismo punto, seis realizaciones de ruido distintas.
- La primera lectura señala una clase equivocada.

### Por eso no se emite
_Paso de reserva: no está en el recorrido._
**En pantalla:**
- Con {N} lecturas no hay acuerdo; con el otro valor de N, tampoco.

**Se dice:**
- El sistema calla en vez de mandar a nadie a desmontar nada.


## Escena 5 · Cierre

_Llega en la compuerta C4._
