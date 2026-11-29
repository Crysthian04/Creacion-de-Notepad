# GUION DE OPERACIÓN

Cómo se opera el modelo en la sustentación. **Total: 9:30**, que deja
**0:30 de margen** sobre los diez minutos.

Se genera con `node scripts/guion-operacion.mjs` desde `src/datos/guion.js`:
lo que aquí dice que hay en pantalla es lo que el archivo pone en pantalla.

El tiempo de cada paso **no es a partes iguales**: se reparte según lo que hay
que decir y lo que hay que hacer en él, así que un paso con cuatro frases y la
tecla R lleva el doble que uno de dos líneas. Son tiempos **propuestos**: se
ajustan con los que mida el ensayo.

## Antes de empezar

1. Abrir `Modelo3D_KFC_GrupoA.html` con doble clic. No necesita internet.
2. **F** para pantalla completa. El tema claro ya viene puesto; **K** lo cambia.
3. Comprobar que la primera escena se mueve. Si la máquina va justa, **A** apaga
   las animaciones y **D** enseña los fotogramas por segundo.
4. Si no hay 3D, el modelo pasa solo a la vista 2D; **V** la fuerza.

## Entrar y salir de la presentación

- **Desde la presentación**, el enlace abre el modelo con `#desde-presentacion`:
  primero se ve la diapositiva puente —la misma que la de la presentación— y en
  0,8 s se funde a la escena 1, paso 1, mientras baja la barra. La portada se
  pinta antes de que el modelo termine de cargar, así que no hay pantalla en
  blanco.
- **De vuelta**, el botón «Presentación» de la barra, o **←** en la escena 1,
  paso 1, funden al color de fondo y abren la presentación en la diapositiva 22.
  La presentación tiene que estar en la **misma carpeta** que el modelo, con el
  nombre `Presentacion_Final_KFC_GrupoA.html`.
- **Al final**, **→** en el último paso del cierre enseña la tarjeta
  «Preguntas», con el estilo de la portada. **←** la cierra.

## El recorrido

| escena | título | duración | pasos |
|---|---|---|---|
| 1 | El ciclo de compresión de vapor | 1:25 | 7 |
| 2 | El sistema del KFC | 1:55 | 7 |
| 3 | Antes y después | 2:20 | 6 |
| 4 | FDD en vivo | 3:20 | 14 |
| 5 | Cierre | 0:30 | 2 |
| | **total** | **9:30** | **36** |

## Escena 1 · El ciclo de compresión de vapor

**Desde 0:00**, 1:25 en total, 7 pasos.

### 0:00 · Dónde está este ciclo  ·  14 s

**En pantalla:**
- El ciclo que viene es el de RF-01, la condensadora del congelador.
- RF-01 está en la azotea; su evaporador, EV-02, dentro de la cámara.
- Entre los dos van las líneas de refrigerante.

**Se dice:**
- Las líneas son el recorrido, no el trazado real.

**Teclas:** **→**

### 0:14 · Cuatro componentes, un circuito cerrado  ·  11 s

**En pantalla:**
- El refrigerante recorre siempre el mismo lazo: compresor, condensador, válvula de expansión y evaporador.
- En rojo, el lado de alta presión. En azul, el de baja.
- La válvula y el compresor son las dos fronteras entre los dos lados.

**Teclas:** **→**

### 0:26 · Punto 1 · succión  ·  11 s

**En pantalla:**
- Vapor que sale del evaporador y entra al compresor.
- Es el punto de presión más baja del circuito.
- Las propiedades salen de CoolProp, fijando la presión con la temperatura de rocío.

**Teclas:** **→**

### 0:37 · Punto 2 · descarga  ·  11 s

**En pantalla:**
- El compresor sube la presión de 211,7 a 1 965,8 kPa: una relación de 9,29.
- La temperatura sube a 56,73 °C.
- Se modela compresión isoentrópica: s₂ = s₁.

**Teclas:** **→**

### 0:48 · Punto 3 · líquido  ·  11 s

**En pantalla:**
- El condensador de RF-01, en la azotea, entrega el calor al aire exterior.
- El refrigerante sale líquido y subenfriado, a 40,02 °C.
- El condensador rechaza 139,76 kJ/kg.

**Teclas:** **→**

### 0:60 · Punto 4 · tras la válvula  ·  11 s

**En pantalla:**
- La válvula estrangula el líquido hasta la presión baja.
- La entalpía no cambia: h₄ = h₃. La temperatura cae a −29,20 °C.
- Parte del líquido se evapora en el propio estrangulamiento.

**Teclas:** **→**

### 1:11 · El balance y el COP  ·  14 s

**En pantalla:**
- El evaporador absorbe 93,809 kJ/kg; el compresor gasta 45,950 kJ/kg.
- Por cada kJ de trabajo se extraen 2,04 kJ de calor de la cámara.
- El COP de Carnot sería 3,38.
- Es la referencia para juzgar una lectura: antes no existía (tabla 5.4).

**Teclas:** **→**


## Escena 2 · El sistema del KFC

**Desde 1:25**, 1:55 en total, 7 pasos. La franja avisa de que la disposición es provisional.

### 1:25 · El edificio  ·  16 s

**En pantalla:**
- El local hace esquina entre la Av. Nicanor de Obarrio y la Calle Benito Reyes Tejada.
- Una planta con pretil: el estacionamiento delante y el portón de servicio al otro extremo.
- El volumen es estimado: sirve para la proporción, no para medir.

**Teclas:** **2** para entrar en la escena · **Tab** elige equipo y **Enter** abre su ficha; **P** cambia de vista

### 1:41 · El local  ·  16 s

**En pantalla:**
- Comedor, área de juegos, mostrador, cocina y pasillo de servicio.
- Las tres cámaras están en el pasillo de servicio.
- La disposición es provisional: el plano levantado llega después.

**Teclas:** **→**

### 1:56 · Las tres cámaras  ·  16 s

**En pantalla:**
- Congelados, vegetales y pollo: las tres operan las 24 horas.
- La de congelados es la función F1, la única con AMEF completo.

**Se dice:**
- Las otras dos son F2 y F3, semicríticas, con preventivo reforzado.

**Teclas:** **→**

### 2:12 · La azotea  ·  16 s

**En pantalla:**
- Arriba están las tres condensadoras, los tres aires y el extractor.
- La azotea se dibuja levantada: así se ve lo que hay debajo.
- Un clic en cualquier equipo abre su ficha con los datos de placa.

**Teclas:** **→**

### 2:28 · Cada condensadora con su cámara  ·  16 s

**En pantalla:**
- RF-01 alimenta a EV-02, en el congelador.
- De EV-01 y EV-03 no se confirmó en qué cámara está cada uno.

**Se dice:**
- Las líneas son el recorrido, no el trazado real: eso llega con el plano levantado.

**Teclas:** **→**

### 2:44 · Criticidad por función  ·  20 s

**En pantalla:**
- F1, el congelador, da 57: crítico, y va a RCM completo.
- F2 y F3 dan 26: semicríticas, preventivo reforzado.

**Se dice:**
- F7, la extracción, da 44 y entra por veto de seguridad.
- Los tres aires acondicionados no son críticos.

**Teclas:** **→**

### 3:04 · Los modos que vigila el plan  ·  16 s

**En pantalla:**
- De los 35 modos del congelador, M12 y M26 son los de mayor NPR: 486.
- M16, los ventiladores de EV-02 parados, es el que la escena siguiente vigila.

**Se dice:**
- Los 35 están en el anexo E; en pantalla solo caben los de arriba.

**Teclas:** **→**


## Escena 3 · Antes y después

**Desde 3:20**, 2:20 en total, 6 pasos.

### 3:20 · Dónde pasa esto  ·  21 s

**En pantalla:**
- El protocolo es de las tres cámaras del pasillo de servicio.
- La de congelados es la crítica: su producto se traslada a otra sucursal.

**Se dice:**
- Las otras dos son las que aguantan cuatro horas con cama de hielo.

**Teclas:** **3** para entrar en la escena

### 3:41 · Hoy, de noche  ·  26 s

**En pantalla:**
- La temperatura solo se lee en un indicador exterior, sin registro ni alarma.
- Entre las 12:00 a. m. y las 8:00 a. m. no hay nadie en el local.

**Se dice:**
- Una falla nocturna se descubre al día siguiente.
- No hay ninguna curva aquí porque no existe ningún registro de temperatura.

**Teclas:** **→**

### 4:07 · Con monitoreo: salta el aviso  ·  26 s

**En pantalla:**
- Los ventiladores de EV-02 se detienen: corriente cero con el compresor en marcha y fuera de deshielo.
- El aviso sale 30 minutos después, para no dispararse con cada apertura de puerta.

**Se dice:**
- El retardo de 30 minutos es un valor de referencia de Danfoss, 2018.
- El aviso llega al supervisor de mantenimiento y al gerente de turno, también fuera de horario.

**Teclas:** **→**

### 4:33 · La respuesta cabe en hora y media  ·  21 s

**En pantalla:**
- Meta de respuesta: 60 minutos desde el aviso.
- Confirmación y contención quedan dentro de la primera hora y media.

**Se dice:**
- Si no se resuelve en sitio, el contratista debe llegar en un máximo de 2 horas tras el reporte.

**Teclas:** **→**

### 4:54 · El margen de cuatro horas  ·  21 s

**En pantalla:**
- Las 4 horas del protocolo con cama de hielo son de las cámaras de vegetales y pollo.
- El producto congelado no se queda con cama de hielo: se traslada a otra sucursal.

**Se dice:**
- Respondiendo en 90 minutos quedan unas 2,5 horas de ese margen.

**Teclas:** **→**

### 5:15 · Y la visita deja rastro  ·  25 s

**En pantalla:**
- El contratista deja una orden de trabajo por equipo intervenido, con sus lecturas.
- El supervisor de mantenimiento la recibe, archiva las lecturas en la hoja de vida del equipo y compara cada lectura con la anterior.
- La visita sin orden completa no se recibe.

**Se dice:**
- Hoy la empresa externa no entrega informes técnicos: no deja mediciones, hallazgos ni registro de lo que hizo.

**Teclas:** **→**


## Escena 4 · FDD en vivo

**Desde 5:40**, 3:20 en total, 14 pasos (y 2 de reserva).

### 5:40 · Lo que el plan propone medir aquí  ·  14 s

**En pantalla:**
- Entre las señales que propone el plan (tabla 12.5), la corriente de los ventiladores de EV-02 detecta el modo M16.
- M16 es corriente cero con el compresor en marcha y fuera de deshielo.
- La máquina de los pasos siguientes NO es esta: es una enfriadora simulada.

**Se dice:**
- El aviso sale 30 minutos después, para no dispararse con cada apertura de puerta.

**Teclas:** **4** para entrar en la escena

### 5:54 · La máquina está sana  ·  16 s

**En pantalla:**
- Punto nominal: 30 °C de aire y 70 % de carga.
- No hay ninguna avería. El modelo no lo sabe: solo verá residuos.
- Al leer, cada barra será un residuo entre su banda p95: ámbar si se sale.

**Se dice:**
- Está en un banco de pruebas simulado, no en el local: el rótulo lo dice.
- Los residuos de una máquina sana son ruido puro.

**Teclas:** **→**

### 6:10 · Una lectura, y una avería que no existe  ·  12 s

**En pantalla:**
- Cuatro residuos se salen de su banda solo por el ruido.
- El bosque los lee como una firma de avería.

**Se dice:**
- Esto es una lectura, no un diagnóstico: lo dice la propia tarjeta.

**Teclas:** **→**

### 6:22 · tres (cinco con N) lecturas no se ponen de acuerdo  ·  17 s

**En pantalla:**
- Las tres (cinco con N) lecturas discrepan, así que no se emite diagnóstico.

**Se dice:**
- Se repite la lectura en el mismo punto: solo cambia el ruido.
- En el informe, exigir tres lecturas baja la falsa alarma de 0,36 a 0,08.
- Esa cifra es de la variante con pesos por clase (tabla I.4).

**Teclas:** **→** · **N** para pasar de tres lecturas a cinco

### 6:39 · Callar es la respuesta correcta  ·  12 s

**En pantalla:**
- Una sola lectura habría mandado a alguien a la azotea sin motivo.

**Se dice:**
- No se emitió ninguna orden de trabajo.
- Para esto existe la persistencia.

**Teclas:** **→**

### 6:51 · Condensador sucio  ·  12 s

**En pantalla:**
- El serpentín está sucio y los ventiladores mueven menos aire.
- Severidad moderada: el defecto está desarrollado.

**Se dice:**
- El modelo sigue sin saberlo: todavía no ha leído nada.

**Teclas:** **→**

### 7:03 · La primera lectura  ·  12 s

**En pantalla:**
- Los residuos del lado de alta se mueven a la vez.
- Los votos se concentran en una sola clase.

**Se dice:**
- Aun así, una lectura no basta.

**Teclas:** **→**

### 7:15 · Las tres (cinco con N) coinciden  ·  12 s

**En pantalla:**
- Las tres (cinco con N) lecturas dicen lo mismo, así que se emite la orden.

**Se dice:**
- tres (cinco con N) lecturas del mismo punto, cada una con su ruido.

**Teclas:** **→** · **N** para pasar de tres lecturas a cinco

### 7:26 · Acertó  ·  12 s

**En pantalla:**
- El anillo verde señala el condensador: ahí hay que ir.

**Se dice:**
- La clase emitida es la que falla de verdad.
- En la prueba balanceada el bosque da 0,7543 de F1 macro (tabla 12.7).

**Teclas:** **→**

### 7:39 · El mismo defecto, recién empezado  ·  12 s

**En pantalla:**
- Mismo condensador sucio, severidad 0,15.
- La señal existe, pero es del tamaño del ruido.

**Se dice:**
- Este es el límite del método.

**Teclas:** **→**

### 7:50 · El modelo dice que está sana  ·  31 s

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

### 8:22 · Ni repitiendo  ·  12 s

**En pantalla:**
- Las lecturas discrepan: no se emite nada y el defecto pasa inadvertido.

**Se dice:**
- Unas dicen «sano» y otras «condensador sucio».

**Teclas:** **→** · **N** para pasar de tres lecturas a cinco

### 8:34 · Lo que cuesta el ruido  ·  12 s

**En pantalla:**
- En la malla, con ruido se acierta 0,7156 y sin ruido 0,7920.

**Se dice:**
- El método ve las averías desarrolladas, no las que nacen.
- A severidad baja, la detección es 0,695 y el diagnóstico 0,477.

**Teclas:** **→**

### 8:46 · Carga 0,30: no diagnostica  ·  14 s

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

**Desde 9:00**, 0:30 en total, 2 pasos.

### 9:00 · Lo que acaba de ver  ·  15 s

**En pantalla:**
- Cuatro escenas: el ciclo del congelador, el local con sus equipos, la respuesta a una desviación y el diagnóstico automático.
- Cada cifra en pantalla llevaba su sello de origen; lo que el informe no da decía «no disponible».

**Se dice:**
- Los sellos son placa, declarado, calculado, simulado, estimado, propuesta, ilustrativo y no disponible.

**Teclas:** **5** para entrar en la escena

### 9:15 · Para qué sirve  ·  15 s

**En pantalla:**
- Uso del modelo: ver antes de intervenir, para planificar la visita del contratista y capacitar al personal nuevo.

**Se dice:**
- Es una propuesta del grupo, no un dato del sitio.
- El modelo no sustituye al plan: lo enseña.

**Teclas:** **→**

## Errores que no se deben cometer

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
