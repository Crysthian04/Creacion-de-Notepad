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

1. Poner la presentación y el modelo (`Modelo3D_KFC_GrupoA.html`) en la
   **misma carpeta** y abrir la presentación: el modelo va dentro de ella. No
   necesita internet. (Respaldo: abrir el modelo solo, con doble clic.)
2. Pantalla completa desde la presentación; dentro del modelo, ⛶ o **F** se
   la piden a ella. El tema claro ya viene puesto; **K** lo cambia.
3. Comprobar que la primera escena se mueve. Si la máquina va justa, **A** apaga
   las animaciones y **D** enseña los fotogramas por segundo. Con **A** en
   pausa, en «Y la visita deja rastro» el primer → lleva la cámara al puesto
   del supervisor y el segundo pasa de paso.
4. Si no hay 3D, el modelo pasa solo a la vista 2D; **V** la fuerza.
5. Si las tarjetas tapan lo que se explica, **L** (o «Tarjetas») las apaga
   todas y deja sus puntos; un clic en un punto abre solo esa. **J** (o
   «Panel») pliega el panel de la derecha. Las dos cosas se mantienen al
   cambiar de paso. El rótulo fijo, la franja y la leyenda del bosque no se
   esconden nunca.
6. En la Apertura y en la escena 4 corre un reloj de día y noche de 60 s
   (unos 25 s de día, 5 de atardecer, 25 de noche con aurora, 5 de amanecer)
   que no se reinicia al cambiar de paso. Para explicar números con claridad:
   **G** (o «Día», en la barra de la escena 4) pone al instante el principio
   del día: quedan 25 s de día.
   **A** lo congela donde esté. La hora no cambia la máquina ni los datos.

## Entrar y salir de la presentación

**Modo principal: el modelo dentro de la presentación, en una sola ventana.**
La pantalla completa se pone una vez y se mantiene todo el rato.

- La presentación crea el modelo en un iframe desde la diapositiva 19, así que
  cuando llega su turno ya está cargado. Mientras espera, el modelo enseña la
  portada puente, opaca, y no dibuja nada.
- **Entrar**: en la diapositiva del modelo, la presentación le manda
  `activar`. La portada se queda quieta 0,6 s y se funde en 0,8 s a la
  Apertura, mientras baja la barra; la presentación funde el iframe en 0,5 s.
  La Apertura siempre empieza **de día**, con el local a plena luz.
- **Salir**: el botón «Presentación» de la barra, o **←** en la Apertura,
  mandan `volver`: la presentación vuelve a la **diapositiva 20 (enlace
  #22)**.
- **Pantalla completa**: el botón ⛶ o **F** se la piden a la presentación
  (`pantalla-completa`), que es la que la pone.
- **Al final**, **→** en el último paso de la escena 4 (o el botón «Preguntas»)
  enseña la tarjeta «Preguntas», con el estilo de la portada, el edificio
  girando detrás y lo que antes decía el cierre. **←** la cierra.

**Respaldo: el modelo como archivo aparte.** Si el iframe fallara, se abre
`Modelo3D_KFC_GrupoA.html` con doble clic (o desde el enlace de la
presentación, con `#desde-presentacion`, que enseña la misma portada puente
y se funde a la Apertura). El botón «Presentación» o **←** en la Apertura
abren la presentación en la **diapositiva 20 (enlace #22)**; tiene que estar
en la **misma carpeta**, con el nombre `Presentacion_Final_KFC_GrupoA.html`.
Al cambiar de archivo, el navegador sale de la pantalla completa: **F** otra
vez.

## El recorrido

| escena | título | duración | pasos |
|---|---|---|---|
| 0 | Apertura | 0:30 | 1 |
| 1 | El ciclo de compresión de vapor | 1:25 | 7 |
| 2 | El sistema del KFC | 1:55 | 7 |
| 3 | Antes y después | 2:05 | 6 |
| 4 | FDD en vivo | 3:35 | 15 |
| | **total** | **9:30** | **36** |

## Apertura

**Desde 0:00**, 0:30 en total, 1 paso.

### 0:00 · El KFC de San Francisco, en tres dimensiones  ·  30 s

**En pantalla:**
- Primero, el ciclo del congelador y el local con sus equipos.
- Después, la respuesta a una desviación nocturna y el diagnóstico automático de una enfriadora simulada.

**Se dice:**
- Cada placa lleva a su escena: un clic, o las teclas 1 a 4.
- La ciudad es ilustrativa: volúmenes aproximados, sin nombres ni letreros.

**Teclas:** Se llega desde la portada puente; **0** o «Inicio» vuelven aquí; cada placa se puede clicar


## Escena 1 · El ciclo de compresión de vapor

**Desde 0:30**, 1:25 en total, 7 pasos.

### 0:30 · Dónde está este ciclo  ·  14 s

**En pantalla:**
- El ciclo que viene es el de RF-01, la condensadora del congelador.
- RF-01 está en la azotea; su evaporador, EV-02, dentro de la cámara.
- Entre los dos van las líneas de refrigerante.

**Se dice:**
- Las líneas son el recorrido, no el trazado real.

**Teclas:** **1** o la placa «1 Ciclo» para entrar en la escena

### 0:44 · Cuatro componentes, un circuito cerrado  ·  11 s

**En pantalla:**
- El refrigerante recorre siempre el mismo lazo: compresor, condensador, válvula de expansión y evaporador.
- En rojo, el lado de alta presión. En azul, el de baja.
- La válvula y el compresor son las dos fronteras entre los dos lados.

**Teclas:** **→**

### 0:56 · Punto 1 · succión  ·  11 s

**En pantalla:**
- Vapor que sale del evaporador y entra al compresor.
- Es el punto de presión más baja del circuito.
- Las propiedades salen de CoolProp, fijando la presión con la temperatura de rocío.

**Teclas:** **→**

### 1:07 · Punto 2 · descarga  ·  11 s

**En pantalla:**
- El compresor sube la presión de 211,7 a 1 965,8 kPa: una relación de 9,29.
- La temperatura sube a 56,73 °C.
- Se modela compresión isoentrópica: s₂ = s₁.

**Teclas:** **→**

### 1:18 · Punto 3 · líquido  ·  11 s

**En pantalla:**
- El condensador de RF-01, en la azotea, entrega el calor al aire exterior.
- El refrigerante sale líquido y subenfriado, a 40,02 °C.
- El condensador rechaza 139,76 kJ/kg.

**Teclas:** **→**

### 1:30 · Punto 4 · tras la válvula  ·  11 s

**En pantalla:**
- La válvula estrangula el líquido hasta la presión baja.
- La entalpía no cambia: h₄ = h₃. La temperatura cae a −29,20 °C.
- Parte del líquido se evapora en el propio estrangulamiento.

**Teclas:** **→**

### 1:41 · El balance y el COP  ·  14 s

**En pantalla:**
- El evaporador absorbe 93,809 kJ/kg; el compresor gasta 45,950 kJ/kg.
- Por cada kJ de trabajo se extraen 2,04 kJ de calor de la cámara.
- El COP de Carnot sería 3,38.
- Es la referencia para juzgar una lectura: antes no existía (tabla 5.4).

**Teclas:** **→**


## Escena 2 · El sistema del KFC

**Desde 1:55**, 1:55 en total, 7 pasos. La franja avisa de que la disposición es provisional.

### 1:55 · El edificio  ·  16 s

**En pantalla:**
- El local hace esquina entre la Av. Nicanor de Obarrio y la Calle Benito Reyes Tejada.
- Una planta con pretil: el estacionamiento delante y el portón de servicio al otro extremo.
- El volumen es estimado: sirve para la proporción, no para medir.

**Teclas:** **2** o la placa «2 Local» para entrar en la escena · **Tab** elige equipo y **Enter** abre su ficha; **P** cambia de vista

### 2:11 · El local  ·  16 s

**En pantalla:**
- Comedor, área de juegos, mostrador, cocina y pasillo de servicio.
- Las tres cámaras están en el pasillo de servicio.
- La disposición es provisional: el plano levantado llega después.

**Teclas:** **→**

### 2:26 · Las tres cámaras  ·  16 s

**En pantalla:**
- Congelados, vegetales y pollo: las tres operan las 24 horas.
- La de congelados es la función F1, la única con AMEF completo.

**Se dice:**
- Las otras dos son F2 y F3, semicríticas, con preventivo reforzado.

**Teclas:** **→**

### 2:42 · La azotea  ·  16 s

**En pantalla:**
- Arriba están las tres condensadoras, los tres aires y el extractor.
- La azotea se dibuja levantada: así se ve lo que hay debajo.
- Un clic en cualquier equipo abre su ficha con los datos de placa.

**Teclas:** **→**

### 2:58 · Cada condensadora con su cámara  ·  16 s

**En pantalla:**
- RF-01 alimenta a EV-02, en el congelador.
- De EV-01 y EV-03 no se confirmó en qué cámara está cada uno.

**Se dice:**
- Las líneas son el recorrido, no el trazado real: eso llega con el plano levantado.

**Teclas:** **→**

### 3:14 · Criticidad por función  ·  20 s

**En pantalla:**
- F1, el congelador, da 57: crítico, y va a RCM completo.
- F2 y F3 dan 26: semicríticas, preventivo reforzado.

**Se dice:**
- F7, la extracción, da 44 y entra por veto de seguridad.
- Los tres aires acondicionados no son críticos.

**Teclas:** **→**

### 3:34 · Los modos que vigila el plan  ·  16 s

**En pantalla:**
- De los 35 modos del congelador, M12 y M26 son los de mayor NPR: 486.
- M16, los ventiladores de EV-02 parados, es el que la escena siguiente vigila.

**Se dice:**
- Los 35 están en el anexo E; en pantalla solo caben los de arriba.

**Teclas:** **→**


## Escena 3 · Antes y después

**Desde 3:50**, 2:05 en total, 6 pasos.

### 3:50 · Dónde pasa esto  ·  19 s

**En pantalla:**
- El protocolo es de las tres cámaras del pasillo de servicio.
- La de congelados es la crítica: su producto se traslada a otra sucursal.

**Se dice:**
- Las otras dos son las que aguantan cuatro horas con cama de hielo.

**Teclas:** **3** o la placa «3 Respuesta» para entrar en la escena

### 4:09 · Hoy, de noche  ·  23 s

**En pantalla:**
- La temperatura solo se lee en un indicador exterior, sin registro ni alarma.
- Entre las 12:00 a. m. y las 8:00 a. m. no hay nadie en el local.

**Se dice:**
- Una falla nocturna se descubre al día siguiente.
- No hay ninguna curva aquí porque no existe ningún registro de temperatura.

**Teclas:** **→**

### 4:32 · Con monitoreo: salta el aviso  ·  23 s

**En pantalla:**
- Los ventiladores de EV-02 se detienen: corriente cero con el compresor en marcha y fuera de deshielo.
- El aviso sale 30 minutos después, para no dispararse con cada apertura de puerta.

**Se dice:**
- El retardo de 30 minutos es un valor de referencia de Danfoss, 2018.
- El aviso llega al supervisor de mantenimiento y al gerente de turno, también fuera de horario.

**Teclas:** **→**

### 4:55 · La respuesta cabe en hora y media  ·  19 s

**En pantalla:**
- Meta de respuesta: 60 minutos desde el aviso.
- Confirmación y contención quedan dentro de la primera hora y media.

**Se dice:**
- Si no se resuelve en sitio, el contratista debe llegar en un máximo de 2 horas tras el reporte.

**Teclas:** **→**

### 5:14 · El margen de cuatro horas  ·  19 s

**En pantalla:**
- Las 4 horas del protocolo con cama de hielo son de las cámaras de vegetales y pollo.
- El producto congelado no se queda con cama de hielo: se traslada a otra sucursal.

**Se dice:**
- Respondiendo en 90 minutos quedan unas 2,5 horas de ese margen.

**Teclas:** **→**

### 5:33 · Y la visita deja rastro  ·  22 s

**En pantalla:**
- El contratista deja una orden de trabajo por equipo, con sus lecturas (anexo F).
- El supervisor de mantenimiento la archiva en la hoja de vida (anexo H) y compara cada lectura con la anterior.
- Sin orden completa, la visita no se recibe. Meta: 100 % (tabla 12.6).

**Se dice:**
- Hoy la empresa externa no entrega informes técnicos: no deja mediciones, hallazgos ni registro de lo que hizo.

**Teclas:** **→**


## Escena 4 · FDD en vivo

**Desde 5:55**, 3:35 en total, 15 pasos (y 2 de reserva).

### 5:55 · Lo que el plan propone medir aquí  ·  14 s

**En pantalla:**
- Entre las señales que propone el plan (tabla 12.5), la corriente de los ventiladores de EV-02 detecta el modo M16.
- M16 es corriente cero con el compresor en marcha y fuera de deshielo.
- La máquina de los pasos siguientes NO es esta: es una enfriadora simulada.

**Se dice:**
- El aviso sale 30 minutos después, para no dispararse con cada apertura de puerta.

**Teclas:** **4** o la placa «4 FDD» para entrar en la escena

### 6:09 · La máquina está sana  ·  16 s

**En pantalla:**
- Punto nominal: 30 °C de aire y 70 % de carga.
- No hay ninguna avería. El modelo no lo sabe: solo verá residuos.
- Al leer, cada barra será un residuo entre su banda p95: ámbar si se sale.

**Se dice:**
- Está en un banco de pruebas simulado, no en el local: el rótulo lo dice.
- Los residuos de una máquina sana son ruido puro.

**Teclas:** **→**

### 6:25 · El bosque del modelo  ·  15 s

**En pantalla:**
- Detrás de la máquina, 100 abetos: cada uno es un árbol de decisión del modelo.
- Su altura es su número de nodos; en cada lectura, cada árbol vota una avería y se pinta de ese color.

**Se dice:**
- El paisaje es ilustrativo: el bosque representa el modelo, no un lugar.

**Teclas:** **→**

### 6:40 · Una lectura, y una avería que no existe  ·  12 s

**En pantalla:**
- Cuatro residuos se salen de su banda solo por el ruido.

**Se dice:**
- El bosque los lee como una firma de avería.
- Esto es una lectura, no un diagnóstico: lo dice la propia tarjeta.

**Teclas:** **→**

### 6:52 · tres (cinco con N) lecturas no se ponen de acuerdo  ·  17 s

**En pantalla:**

**Se dice:**
- Las tres (cinco con N) lecturas discrepan, así que no se emite diagnóstico.
- Se repite la lectura en el mismo punto: solo cambia el ruido.
- En el informe, exigir tres lecturas baja la falsa alarma de 0,36 a 0,08.
- Esa cifra es de la variante con pesos por clase (tabla I.4).

**Teclas:** **→** · **N** para pasar de tres lecturas a cinco

### 7:10 · Callar es la respuesta correcta  ·  13 s

**En pantalla:**

**Se dice:**
- Una sola lectura habría mandado a alguien a la azotea sin motivo.
- No se emitió ninguna orden de trabajo.
- Para esto existe la persistencia.

**Teclas:** **→**

### 7:22 · Condensador sucio  ·  12 s

**En pantalla:**
- El serpentín está sucio y los ventiladores mueven menos aire.
- Severidad moderada: el defecto está desarrollado.

**Se dice:**
- El modelo sigue sin saberlo: todavía no ha leído nada.

**Teclas:** **→**

### 7:34 · La primera lectura  ·  12 s

**En pantalla:**
- Los residuos del lado de alta se mueven a la vez.
- Los votos se concentran en una sola clase.

**Se dice:**
- Aun así, una lectura no basta.

**Teclas:** **→**

### 7:45 · Las tres (cinco con N) coinciden  ·  12 s

**En pantalla:**
- Las tres (cinco con N) lecturas dicen lo mismo, así que se emite la orden.

**Se dice:**
- tres (cinco con N) lecturas del mismo punto, cada una con su ruido.

**Teclas:** **→** · **N** para pasar de tres lecturas a cinco

### 7:57 · Acertó  ·  12 s

**En pantalla:**
- El anillo verde señala el condensador: ahí hay que ir.

**Se dice:**
- La clase emitida es la que falla de verdad.
- En la prueba balanceada el bosque da 0,7543 de F1 macro (tabla 12.7).

**Teclas:** **→**

### 8:09 · El mismo defecto, recién empezado  ·  12 s

**En pantalla:**
- Mismo condensador sucio, severidad 0,15.
- La señal existe, pero es del tamaño del ruido.

**Se dice:**
- Este es el límite del método.

**Teclas:** **→**

### 8:21 · El modelo dice que está sana  ·  31 s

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

### 8:52 · Ni repitiendo  ·  12 s

**En pantalla:**
- Las lecturas discrepan: no se emite nada y el defecto pasa inadvertido.

**Se dice:**
- Unas dicen «sano» y otras «condensador sucio».

**Teclas:** **→** · **N** para pasar de tres lecturas a cinco

### 9:04 · Lo que cuesta el ruido  ·  12 s

**En pantalla:**
- En la malla, con ruido se acierta 0,7156 y sin ruido 0,7920.

**Se dice:**
- El método ve las averías desarrolladas, no las que nacen.
- A severidad baja, la detección es 0,695 y el diagnóstico 0,477.

**Teclas:** **→**

### 9:16 · Carga 0,30: no diagnostica  ·  14 s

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
