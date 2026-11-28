# GUION DE OPERACIÓN

Cómo se opera el modelo en la sustentación. **Total: 10:00.**

Se genera con `node scripts/guion-operacion.mjs` desde `src/datos/guion.js`:
lo que aquí dice que hay en pantalla es lo que el archivo pone en pantalla.

## Antes de empezar

1. Abrir `Modelo3D_KFC_GrupoA.html` con doble clic. No necesita internet.
2. **F** para pantalla completa. El tema claro ya viene puesto; **K** lo cambia.
3. Comprobar que la primera escena se mueve. Si la máquina va justa, **A** apaga
   las animaciones y **D** enseña los fotogramas por segundo.
4. Si no hay 3D, el modelo pasa solo a la vista 2D; **V** la fuerza.

## El recorrido

| escena | título | duración | pasos |
|---|---|---|---|
| 1 | El ciclo de compresión de vapor | 1:30 | 6 |
| 2 | El sistema del KFC | 2:00 | 6 |
| 3 | Antes y después | 2:30 | 5 |
| 4 | FDD en vivo | 3:30 | 13 |
| 5 | Cierre | 0:30 | 2 |
| | **total** | **10:00** | **32** |

## Escena 1 · El ciclo de compresión de vapor

**Desde 0:00**, 1:30 en total, 6 pasos.

### 0:00 · Cuatro componentes, un circuito cerrado

**En pantalla:**
- El refrigerante recorre siempre el mismo lazo: compresor, condensador, válvula de expansión y evaporador.
- En rojo, el lado de alta presión. En azul, el de baja.
- La válvula y el compresor son las dos fronteras entre los dos lados.

**Teclas:** **→**

### 0:15 · Punto 1 · succión

**En pantalla:**
- Vapor que sale del evaporador y entra al compresor.
- Es el punto de presión más baja del circuito.
- Las propiedades salen de CoolProp, fijando la presión con la temperatura de rocío.

**Teclas:** **→**

### 0:30 · Punto 2 · descarga

**En pantalla:**
- El compresor sube la presión de 211,7 a 1 965,8 kPa: una relación de 9,29.
- La temperatura sube a 56,73 °C.
- Se modela compresión isoentrópica: s₂ = s₁.

**Teclas:** **→**

### 0:45 · Punto 3 · líquido

**En pantalla:**
- El condensador de la azotea entrega el calor al aire exterior.
- El refrigerante sale líquido y subenfriado, a 40,02 °C.
- El condensador rechaza 139,76 kJ/kg.

**Teclas:** **→**

### 1:00 · Punto 4 · tras la válvula

**En pantalla:**
- La válvula estrangula el líquido hasta la presión baja.
- La entalpía no cambia: h₄ = h₃. La temperatura cae a −29,20 °C.
- Parte del líquido se evapora en el propio estrangulamiento.

**Teclas:** **→**

### 1:15 · El balance y el COP

**En pantalla:**
- El evaporador absorbe 93,809 kJ/kg; el compresor gasta 45,950 kJ/kg.
- Por cada kJ de trabajo se extraen 2,04 kJ de calor de la cámara.
- El COP de Carnot sería 3,38.
- Es la referencia para juzgar una lectura: antes no existía (tabla 5.4).

**Teclas:** **→**


## Escena 2 · El sistema del KFC

**Desde 1:30**, 2:00 en total, 6 pasos. La franja avisa de que la disposición es provisional.

### 1:30 · El local

**En pantalla:**
- Comedor, área de juegos, mostrador, cocina y pasillo de servicio.
- Las tres cámaras están en el pasillo de servicio.
- La disposición es provisional: el plano levantado llega después.

**Teclas:** **2** para entrar en la escena · **Tab** elige equipo y **Enter** abre su ficha; **P** cambia de vista

### 1:50 · Las tres cámaras

**En pantalla:**
- Congelados, vegetales y pollo: las tres operan las 24 horas.
- La de congelados es la función F1, la única con AMEF completo.

**Se dice:**
- Las otras dos son F2 y F3, semicríticas, con preventivo reforzado.

**Teclas:** **→**

### 2:10 · La azotea

**En pantalla:**
- Arriba están las tres condensadoras, los tres aires y el extractor.
- La azotea se dibuja levantada: así se ve lo que hay debajo.

**Teclas:** **→**

### 2:30 · Cada condensadora con su cámara

**En pantalla:**
- RF-01 alimenta a EV-02, en el congelador.
- De EV-01 y EV-03 no se confirmó en qué cámara está cada uno.

**Se dice:**
- Las líneas son el recorrido, no el trazado real: eso llega con el plano levantado.

**Teclas:** **→**

### 2:50 · Criticidad por función

**En pantalla:**
- F1, el congelador, da 57: crítico, y va a RCM completo.
- F2 y F3 dan 26: semicríticas, preventivo reforzado.

**Se dice:**
- F7, la extracción, da 44 y entra por veto de seguridad.
- Los tres aires acondicionados no son críticos.

**Teclas:** **→**

### 3:10 · Los modos que vigila el plan

**En pantalla:**
- De los 35 modos del congelador, M12 y M26 son los de mayor NPR: 486.
- M16, los ventiladores de EV-02 parados, es el que la escena siguiente vigila.

**Se dice:**
- Los 35 están en el anexo E; en pantalla solo caben los de arriba.

**Teclas:** **→**


## Escena 3 · Antes y después

**Desde 3:30**, 2:30 en total, 5 pasos.

### 3:30 · Hoy, de noche

**En pantalla:**
- La temperatura solo se lee en un indicador exterior, sin registro ni alarma.
- Entre las 12:00 a. m. y las 8:00 a. m. no hay nadie en el local.

**Se dice:**
- Una falla nocturna se descubre al día siguiente.
- No hay ninguna curva aquí porque no existe ningún registro de temperatura.

**Teclas:** **3** para entrar en la escena

### 4:00 · Con monitoreo: salta el aviso

**En pantalla:**
- Los ventiladores de EV-02 se detienen: corriente cero con el compresor en marcha y fuera de deshielo.
- El aviso sale 30 minutos después, para no dispararse con cada apertura de puerta.

**Se dice:**
- El retardo de 30 minutos es un valor de referencia de Danfoss, 2018.
- El aviso llega al supervisor de mantenimiento y al gerente de turno, también fuera de horario.

**Teclas:** **→**

### 4:30 · La respuesta cabe en hora y media

**En pantalla:**
- Meta de respuesta: 60 minutos desde el aviso.
- Confirmación y contención quedan dentro de la primera hora y media.

**Se dice:**
- Si no se resuelve en sitio, el contratista debe llegar en un máximo de 2 horas tras el reporte.

**Teclas:** **→**

### 5:00 · El margen de cuatro horas

**En pantalla:**
- Las 4 horas del protocolo con cama de hielo son de las cámaras de vegetales y pollo.
- El producto congelado no se queda con cama de hielo: se traslada a otra sucursal.

**Se dice:**
- Respondiendo en 90 minutos quedan unas 2,5 horas de ese margen.

**Teclas:** **→**

### 5:30 · Y la visita deja rastro

**En pantalla:**
- Orden de trabajo con lecturas, bitácora, indicador.
- Meta de «Visitas con orden de trabajo completa»: 100 %.

**Se dice:**
- Hoy la empresa externa no entrega informes técnicos: no deja mediciones, hallazgos ni registro de lo que hizo.
- Sin la orden completa, la visita no se recibe.

**Teclas:** **→**


## Escena 4 · FDD en vivo

**Desde 6:00**, 3:30 en total, 13 pasos (y 2 de reserva).

### 6:00 · La máquina está sana

**En pantalla:**
- Punto nominal: 30 °C de aire y 70 % de carga.
- No hay ninguna avería. El modelo no lo sabe: solo verá residuos.

**Se dice:**
- Los residuos de una máquina sana son ruido puro.

**Teclas:** **4** para entrar en la escena

### 6:16 · Una lectura, y una avería que no existe

**En pantalla:**
- Cuatro residuos se salen de su banda solo por el ruido.
- El bosque los lee como una firma de avería.

**Se dice:**
- Esto es una lectura, no un diagnóstico: lo dice la propia tarjeta.

**Teclas:** **→**

### 6:32 · {N} lecturas no se ponen de acuerdo

**En pantalla:**
- Las {N} lecturas discrepan, así que no se emite diagnóstico.

**Se dice:**
- Se repite la lectura en el mismo punto: solo cambia el ruido.
- En el informe, exigir tres lecturas baja la falsa alarma de 0,36 a 0,08.
- Esa cifra es de la variante con pesos por clase (tabla I.4).

**Teclas:** **→** · **N** para pasar de tres lecturas a cinco

### 6:48 · Callar es la respuesta correcta

**En pantalla:**
- Una sola lectura habría mandado a alguien a la azotea sin motivo.

**Se dice:**
- No se emitió ninguna orden de trabajo.
- Para esto existe la persistencia.

**Teclas:** **→**

### 7:05 · Condensador sucio

**En pantalla:**
- El serpentín está sucio y los ventiladores mueven menos aire.
- Severidad moderada: el defecto está desarrollado.

**Se dice:**
- El modelo sigue sin saberlo: todavía no ha leído nada.

**Teclas:** **→**

### 7:21 · La primera lectura

**En pantalla:**
- Los residuos del lado de alta se mueven a la vez.
- Los votos se concentran en una sola clase.

**Se dice:**
- Aun así, una lectura no basta.

**Teclas:** **→**

### 7:37 · Las {N} coinciden

**En pantalla:**
- Las {N} lecturas dicen lo mismo, así que se emite la orden.

**Se dice:**
- {N} lecturas del mismo punto, cada una con su ruido.

**Teclas:** **→** · **N** para pasar de tres lecturas a cinco

### 7:53 · Acertó

**En pantalla:**
- El anillo verde señala el condensador: ahí hay que ir.

**Se dice:**
- La clase emitida es la que falla de verdad.
- En la prueba balanceada el bosque da 0,7543 de F1 macro (tabla 12.7).

**Teclas:** **→**

### 8:09 · El mismo defecto, recién empezado

**En pantalla:**
- Mismo condensador sucio, severidad 0,15.
- La señal existe, pero es del tamaño del ruido.

**Se dice:**
- Este es el límite del método.

**Teclas:** **→**

### 8:25 · El modelo dice que está sana

**En pantalla:**
- De los tres, solo la relación de presiones es de la firma del condensador.
- Los otros dos son del lado del evaporador.

**Se dice:**
- El bosque vota «sano»: el defecto no se detecta.
- La tecla R muestra la misma lectura sin ruido de instrumento.

**Con R (sin ruido), en pantalla:**
- Los mismos residuos, sin el ruido del instrumento.
- Sin ruido se sale uno solo: el split del condensador, que sí es de su firma.

**y se dice:**
- El bosque vota «condensador sucio»: sin ruido, el defecto se detecta.
- Lo que falla no es el modelo: es la relación señal-ruido.

**Teclas:** **→** · **R** para quitar y poner el ruido

### 8:42 · Ni repitiendo

**En pantalla:**
- Las lecturas discrepan: no se emite nada y el defecto pasa inadvertido.

**Se dice:**
- Unas dicen «sano» y otras «condensador sucio».

**Teclas:** **→** · **N** para pasar de tres lecturas a cinco

### 8:58 · Lo que cuesta el ruido

**En pantalla:**
- En la malla, con ruido se acierta 0,7156 y sin ruido 0,7920.

**Se dice:**
- El método ve las averías desarrolladas, no las que nacen.
- A severidad baja, la detección es 0,695 y el diagnóstico 0,477.

**Teclas:** **→**

### 9:14 · Carga 0,30: no diagnostica

**En pantalla:**
- El clasificador nunca vio cargas por debajo de 0,40.
- Un bosque aleatorio no sabe que está fuera: igual devuelve una clase.

**Se dice:**
- El motor lo bloquea antes de clasificar.
- Preferimos un hueco a una respuesta inventada.

**Teclas:** **→**

**De reserva** (no van en el recorrido; se llega con su tecla, para preguntas):
- Lecturas que discrepan — tecla **Y**
- Por eso no se emite — tecla **Y**


## Escena 5 · Cierre

**Desde 9:30**, 0:30 en total, 2 pasos.

### 9:30 · Lo que acaba de ver

**En pantalla:**
- Cuatro escenas: el ciclo del congelador, el local con sus equipos, la respuesta a una desviación y el diagnóstico automático.
- Cada cifra en pantalla llevaba su origen: placa, declarado, calculado, simulado o propuesta.

**Se dice:**
- Lo que el informe no da se queda en «no disponible»: el modelo no lo rellena.

**Teclas:** **5** para entrar en la escena

### 9:45 · Para qué sirve

**En pantalla:**
- Uso del modelo: ver antes de intervenir: planificar la visita del contratista y capacitar al personal nuevo.

**Se dice:**
- Es una propuesta del grupo, no un dato del sitio.
- El modelo no sustituye al plan: lo enseña.

**Teclas:** **→**

## Lo que no se dice

- La enfriadora de la escena 4 **no es el equipo del KFC**: es una máquina
  simulada de 100 TR con R-134a. El rótulo lo dice en cada paso; conviene
  repetirlo de viva voz la primera vez.
- El margen de 4 horas **no es del congelador**: es de las cámaras de media
  temperatura, con cama de hielo. El congelado se traslada a otra sucursal.
- En la escena 4 no se cita el F1 de prevalencia realista: esa cifra es de otra
  variante del modelo y no tiene nada que ver con lo que se enseña ahí.
- Lo que el informe no da se queda en «no disponible». No se completa en voz.

## Si algo falla

| qué pasa | qué hacer |
|---|---|
| El 3D no arranca o se pierde | **V**: la vista 2D tiene los mismos pasos y las mismas cifras |
| Va a tirones | **A** apaga las animaciones; **D** enseña los fps |
| Se pierde la cámara | **C** la recentra en el paso actual |
| Preguntan por una tecla | **H** abre la ayuda, con las teclas, los sellos y los colores |
| Preguntan por un equipo | Escena 2: **Tab** lo elige y **Enter** abre su ficha |
