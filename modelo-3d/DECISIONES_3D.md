# Decisiones del modelo 3D — leer al empezar cada compuerta

## 0. REGLA OBLIGATORIA: datos personales. Por encima de todo lo demás.

- **Ningún dato personal se guarda en ningún sitio**: ni en el código, ni en el
  HTML, ni en las capturas, ni en los informes, ni en los commits, ni en ninguna
  carpeta del repositorio. Eso incluye **nombres de personas, cédulas,
  teléfonos, correos y direcciones**.
- **Las personas se nombran solo por su rol**: «supervisor de mantenimiento»,
  «gerente de turno», «contratista», «profesora», **«el expositor»**. Ninguna
  persona por su nombre, **ni siquiera quien expone**. (En C5b se coló un nombre
  propio en PENDIENTES.md; se corrigió en C6.)
- **El bloqueo es automático y no se salta.** `scripts/buscar_datos_personales.py`
  con los ganchos de `modelo-3d/.githooks/` (pre-commit, commit-msg, pre-push).
  **Prohibido `--no-verify`** y desactivar los ganchos. Los nombres están como
  huellas: no se escriben, no se intentan averiguar. Si el escáner salta, el
  texto se cambia por el rol y se sigue.
- **Roles permitidos:** «el expositor», «el grupo», «la docente», «el
  supervisor de mantenimiento», «el contratista». El usuario de GitHub también
  es un nombre: se escribe «el repositorio del proyecto».
- **Las pruebas nunca abren la presentación** ni un documento del grupo: la
  conexión se prueba mirando la petición de navegación.
- El rótulo del plano real es
  **«Plano del supervisor de mantenimiento (declarado), medidas aprox.»**
- **El Word se lee solo desde el adjunto**, en una carpeta **fuera del
  repositorio** o ignorada por git. **Nunca** se sube a la rama: ni completo, ni
  en partes, ni en PDF, ni ninguna copia.
- **Antes de cada commit** se buscan cédulas, teléfonos, correos y los nombres
  de las personas que aparecen en el Word, y el resultado se anota en el
  CHANGELOG de la compuerta. Si aparece algo, **no se hace commit** hasta
  quitarlo.

```bash
python3 -I scripts/buscar_datos_personales.py "/ruta/fuera/del/repo/informe.docx"
# código de salida 0 = limpio · 1 = hay hallazgos, no hagas commit
```

El script **no lleva ningún nombre escrito**: los extrae del Word en cada
corrida, porque escribir la lista aquí sería exactamente lo que la regla
prohíbe. Compara por palabra completa, revisa el contenido y también el nombre
de los archivos, y se niega a seguir si el Word está dentro del repositorio.

- Si el Word no llega, **no se pide subirlo a la rama**: se avisa y se espera un
  archivo solo con las tablas necesarias, sin nombres.

---

Fuente: prompt de construcción del 27 nov 2026 (v3). Este archivo es
la transcripción de lo que está decidido, para no volver a decidirlo ni
inventarlo. Si algo de aquí choca con el Word, **se para y se pregunta**.

Sustentación: **2 de diciembre de 2026**, curso 0251 UTP, KFC San Francisco.
Guion de **10 minutos**.

---

## 0. Estado y bloqueos

| | |
|---|---|
| Compuertas entregadas | **C1** (23ab312, auditada: pasa con correcciones) y **C2** |
| Motor FDD | **1.0.1**, congelado y **aprobado por la auditoría**. Incrustado en la escena 4 |
| Carpeta de trabajo | `modelo-3d/` en la raíz del repositorio |
| Rama | `claude/fdd-random-forest-audit-gjehhl` |

### Lo que ya no está bloqueado

Los dos archivos que faltaban llegaron: el Word del informe y el proyecto de
referencia. **three.js r184** sale de `recorrido-3d/vendor/` de la rama
`mantenimiento-sistemas-refrigeracion-aire-acondicionado`; no se pidió a ningún
CDN. Las fuentes **Source Serif 4** y **Manrope**, del registro de npm, solo el
subconjunto `latin`.

El Word se lee **desde fuera del repositorio** y no se copia dentro.

### Tema y rendimiento, fijados por la auditoría

- **Tema claro por defecto.** K sigue alternando.
- **60 fps en la escena 1**, medidos con Chrome en pantalla completa. Las
  escenas 2, 3 y 4 **no deben bajar de 30 fps** en esa misma laptop. Cada
  compuerta anota en `MEDICIONES.md` las **llamadas de dibujo y los triángulos**
  de cada escena, para comparar con la 1 (96 llamadas, 18 536 triángulos).

---

## 1. Reglas de trabajo, no negociables

- Un commit por compuerta. Se entrega, se da el hash y **se para** hasta que
  quien coordina el proyecto pase la auditoría del otro chat.
- **No calificarse a uno mismo.** Se entrega evidencia; la auditoría decide.
- Cada número en pantalla sale del Word o del motor, **con su origen visible**:
  placa, catálogo, declarado, calculado, simulado, estimado, propuesta del grupo
  o «no disponible». Si un dato no está, se escribe «no disponible»; **no se
  completa**.
- Lo que no viene de datos se rotula **«ilustrativo»**.
- Siempre se declara que el FDD está entrenado sobre una **enfriadora simulada
  (100 TR, R-134a)**, no sobre el equipo del local.
- Español con **coma decimal**.
- **Sin logos ni personajes de KFC. Sin fotos del sitio** dentro del modelo. Las
  figuras del Word (secciones 3, 5 y 6) solo sirven para **forma y color** de los
  equipos (Heatcraft, Carrier, Lennox, Climate Control, Friga-Bohn), **no para
  medidas**.
- **No se toca** el Word ni la presentación de diapositivas.
- **No se modifica nada dentro de `proyecto-fdd/`** salvo lo que fue la PARTE 1.
  El auditor lo comprueba con `git diff` entre compuertas.
- El HTML construido y las capturas **sí se versionan** (no van a `.gitignore`):
  el auditor lee la rama, no un zip.

---

## 2. El archivo

- `modelo-3d/Modelo3D_KFC_GrupoA.html`: **un solo archivo autocontenido**, sin
  internet, que abre con doble clic (`file://`).
- three.js **empaquetado en línea**. Sin peticiones de red en tiempo de
  ejecución. **Sin workers.**
- Fuentes **Source Serif 4** y **Manrope** incrustadas.
- El **motor FDD 1.0.1 va pegado en línea** (sin `<script src>`), **sin
  modificar**.
- Corre en la laptop desde la que se sustenta con Chrome. **Carga en menos de 3 s.**
- Se miden los **fps a 1920 × 1080 y a 1280 × 720**.

---

## 3. Resolución y distribución

- Diseño de referencia **1920 × 1080 (16:9)**, escalado uniforme a la ventana,
  como una diapositiva. El 3D se dibuja a la resolución real de la pantalla, con
  densidad de píxeles **limitada a 2**.
- El proyector del salón es **1280 × 720**: **todo el texto debe medir 24 px o
  más EN LA CAPTURA A 1280 × 720** (unos 36 px en la referencia de 1080).
- El 3D ocupa unos **dos tercios del ancho** y **no lleva nada encima**, salvo
  **4–5 rótulos** a la vez como máximo.
- **Panel derecho** (cerca del **28 %** del ancho): título de la parada y **como
  máximo 4 frases cortas**.
- **Franja inferior delgada**: leyenda de los sellos de origen, posición
  («Escena 4 · paso 2 de 4») y, cuando aplique, «Disposición provisional, no a
  escala».
- **Lo que no quepa con ese tamaño no va en pantalla**: va al guion de operación.
- **Sellos de origen en cada rótulo**, al estilo «Dato real / Ilustrativo» de la
  referencia, pero con nuestras categorías.
- No copiar la densidad de la referencia: tiene demasiados paneles y rótulos
  pequeños.

---

## 4. Temas (se decide en C1)

- Un objeto **`TEMA`** con todos los colores. **Nada de colores sueltos en el
  código.** La tecla **K** alterna.
- **Claro** (paleta A, por defecto): fondo `#F6F5F0`, texto `#192E3C`, tarjeta
  oscura `#142B3A`.
- **Oscuro**: el de la referencia de investigación.
- En los dos: alta presión **rojo `#C8102E`**, baja presión **azul `#1D9AB8`**,
  alarma en **ámbar con ▲ y texto**, «cerrado» en **verde con ✓**.
  **El rojo no se usa como alarma.**
- Iluminación de **día y de noche** como en la referencia: la escena 3 «antes»
  ocurre **de noche**.

---

## 5. Operación (la opera quien coordina el proyecto solo; nada depende de arrastrar el ratón)

| tecla | qué hace |
|---|---|
| → / Espacio / AvPág | paso siguiente |
| ← / RePág | paso anterior |
| 1–5 | ir a una escena |
| H | ayuda en pantalla |
| A | animaciones sí/no |
| F | pantalla completa |
| V | vista 2D |
| K | tema |
| C | recentrar la cámara |

**Escena 2:** Tab / Mayús+Tab recorren los equipos · Enter abre la ficha · Esc la
cierra · P alterna planta, azotea o ambas.

**Escena 4:** Q sano · W condensador sucio moderado · E incipiente · R ruido
sí/no (en el incipiente) · T carga 0,30 · Y reserva (lecturas que discrepan) ·
N alterna N = 3 / N = 5.

- Cada paso tiene su **cámara predefinida**, con transición suave.
- **Un control de diapositivas debe bastar para todo el guion.**
- El ratón puede rotar (OrbitControls), pero **ningún paso lo necesita**.

---

## 6. Respaldo si falla WebGL

- Se comprueba WebGL al abrir. Si no hay, o si se pierde el contexto
  (`webglcontextlost`), el archivo **pasa solo** a una vista **2D en SVG** con
  los mismos datos y las mismas teclas. **V** la fuerza.
- La **escena 4 se construye con su panel en HTML/SVG**, de modo que el
  diagnóstico funciona aunque no haya WebGL.

---

## 7. El plano (provisional hasta que llegue el de el supervisor de mantenimiento)

- El plano del **supervisor de mantenimiento** llega **a más tardar el sábado 28 nov**.
- **Un solo objeto `PLANO`**, al principio del archivo, **en metros**:
  `meta {estado: 'provisional' | 'real', escala, origen}`, `local`, `zonas`
  (cocina, comedor, área de juegos, mostrador), `camaras` con puertas, `azotea`,
  y la posición de cada equipo.
- **Ninguna otra parte del código tiene coordenadas del local.**
- Con `estado: 'provisional'` la franja dice «**Disposición provisional, no a
  escala**». Con `'real'`, «**Plano del supervisor de mantenimiento (declarado), medidas aprox.**».
- La disposición provisional es **genérica (rectángulos)**. **NO se infiere de
  las fotos.**
- **Función de validación al cargar**: zonas solapadas, cámaras fuera del local,
  equipos fuera de la azotea. Si algo falla, **aviso visible**.
- Cuando llegue el plano, **solo se cambia `PLANO`**.

---

## 8. Las cinco escenas (10 min)

### 1. Ciclo general (1:30)
Compresor → condensador → válvula de expansión → evaporador, en 3D, con flujo
animado: **tubería roja en alta, azul en baja**. Los estados **1–4** aparecen
paso a paso con **P (kPa abs.), T (°C) y h (kJ/kg) de la tabla 5.2**, rotulados
«**Congelador RF-01 + EV-02, R-404A (calculado, tabla 5.2)**», y el **COP 2,04
(calculado, sección 5)**.

### 2. El sistema del KFC (2:00)
Vista **explotada**: la planta abajo, con **muros bajos** para ver dentro, y la
azotea encima.
- Zonas: cocina, comedor, área de juegos, mostrador.
- Tres cámaras: **congelados RF-01 + EV-02 · vegetales RF-02 · pollo RF-03**
  (tabla 3.1, **declarado**).
- Azotea: **RF-01, RF-02, RF-03, AA-01** (cocina), **AA-02** (comedor),
  **AA-03** (área de juegos) y **EXT-01**.
- Una **línea frigorífica** de cada condensadora a su cámara.
- **EV-01 y EV-03 se rotulan «cámara no confirmada»** hasta que el supervisor de mantenimiento confirme.
- El detalle va a la **refrigeración** (condensadoras, evaporadores, tuberías,
  válvulas, puertas de cámara, sensores); el edificio y el mobiliario, **simples
  pero bien hechos**.
- **Ficha de cada equipo**: tabla 3.1 y anexo A con origen, criticidad (tabla
  7.3) y los modos del AMEF relevantes (tabla 8.5).

### 3. Antes y después (2:30)
**Antes (de noche):** el ventilador de **EV-02** se detiene a una hora rotulada
«**ilustrativa**». El indicador exterior **no registra**. No hay nadie de
**12:00 a. m. a 8:00 a. m. (declarado)**; se descubre a las **8:00**. La cámara
cambia de tono **de forma cualitativa**: **SIN curva ni números de temperatura**,
rotulado «**ilustrativo, sin datos**».

**Después:** medidor de corriente de los ventiladores de EV-02 marca **0 A**
(tabla 12.5, M16) → aviso tras el **retardo general de 30 min** (sección 12.6) al
teléfono del **supervisor de mantenimiento** y del **gerente de turno** → **meta
de respuesta de 60 min** (propuesta del grupo) → contención dentro de la primera
**hora y media** → el producto congelado **se traslada a otra sucursal**
(declarado). El contratista llega en **2 h como máximo** (declarado, anexo C).

**Nota aparte y separada:** «En las cámaras de **vegetales y pollo**, la cama de
hielo deja unas **2,5 h de las 4 h** (calculado con el margen declarado)».
**El margen de 4 h NO se atribuye al congelador.**

**P1:** la visita del contratista deja su **orden de trabajo con lecturas** →
bitácora y hoja de vida → indicador «**Visitas con orden de trabajo completa**»
(tabla 12.6), **meta 100 %** (propuesta, sección 12.6).

### 4. FDD en vivo (3:30) — empieza **solo** cuando el auditor apruebe el 1.0.1

**Cambio visible a otra máquina:** la enfriadora del §10 de
`INFORME_FDD_PRESENTACION.md` (compresor de tornillo, condensador de aire con
ventiladores, evaporador de carcasa y tubos con su circuito de agua, válvula
termostática), **sin marca**, con la franja fija «**Enfriadora de 100 TR con
R-134a, simulada; no es el equipo del KFC**».

**LO QUE VE EL MODELO SON LOS 11 RESIDUOS CON RUIDO, no los sensores.**
`sensores[].medido` **no lleva ruido** (es igual en las 6 semillas) y su
`fuera_del_ruido` se calcula sobre ese valor limpio: en el caso sano **no
enciende ningún sensor** mientras el modelo ve **4 residuos fuera de banda**, y
en el incipiente **enciende 6** mientras el modelo dice «sano». Por eso:
- a) los **13 sensores** van montados en su sitio (§5 c del informe del motor)
  como **etiquetas pequeñas en gris**;
- b) se encienden en **ámbar** los sensores que forman un residuo con
  `fuera_de_banda = true` (`residuos[].sensores`);
- c) el panel muestra **solo los residuos fuera de banda**, con su nombre,
  unidad, valor `con_ruido`, **▲/▼** y, si la clase verdadera tiene signo
  esperado, **✓** cuando el signo coincide;
- d) **no se presenta `sensores[].medido` como «lo que marca el sensor»**.

**Panel «el modelo»:** **100 casillas** pintadas con `diagnostico.votos` (votos
duros, suman 100), rotuladas «**votos de los 100 árboles**». **No se rotula la
confianza como probabilidad**; si aparece, «**confianza (media de los
árboles)**». Se muestra el **tiempo de cálculo medido en vivo**.

**Nunca se muestra una clase como diagnóstico a partir de una sola lectura.**
Cada caso, en cuatro pasos:
1. **la falla**: el componente afectado cambia a la vista; el público sabe qué
   falla es y el modelo no;
2. **lectura 1**: residuos y votos;
3. **lecturas 2 y 3** (`diagnosticarN` con N = 3; **N** alterna a 5): **solo si
   coinciden se emite la orden**; si no, «**Sin diagnóstico: las lecturas
   discrepan**»;
4. **¿acertó?**: si se emitió y coincide, **✓ verde** y se ilumina el componente;
   si no, quedan iluminados **el real y el señalado**.

**Casos del recorrido principal (4, cubren los seis puntos del guion):**

| tecla | caso | qué debe pasar |
|---|---|---|
| **Q** | Sano en el punto nominal | la lectura 1 dice una avería (**falsa alarma**) y las siguientes discrepan → **no se emite**. Es el argumento de la persistencia. Si se citan cifras: «en el informe, exigir 3 lecturas baja las falsas alarmas de **0,36 a 0,08** (tabla I.4, **variante con pesos por clase**)» |
| **W** | Condensador sucio moderado | las tres lecturas **coinciden y aciertan**; se ilumina el condensador |
| **E** | Incipiente (condensador sucio, severidad 0,15) | con ruido, la lectura 1 dice «**sano**»: no se detecta. **R** lo muestra sin ruido: **sí** se detecta. Se cierra con **0,7156 frente a 0,7920** (sección 12.6) y con **detección 0,695 y diagnóstico 0,477** (tabla 12.7) |
| **T** | Carga 0,30 | la máquina **en gris** con «**Fuera de lo que el modelo aprendió: no diagnostica**»; **sin casillas** ni estado sano dibujado |
| **Y** | reserva para preguntas | el escenario de **persistencia discrepante** |

**Se declara en pantalla** qué es **en vivo** (la votación del bosque sobre los
11 residuos) y qué es **precalculado** (los estados de la malla y el ruido).

**Cifras de resumen: solo las del bosque que corre en pantalla.** **F1 macro
0,7543** en la prueba balanceada (tabla 12.7; **simulado**). **El 0,5835 de
prevalencia es de la variante con pesos por clase, que no corre en el navegador:
no se muestra en esta escena.**

### 5. Cierre (0:30)
Tres frases y «**¿Preguntas?**».

---

## 9. Compuertas

Cada una se entrega con **un commit y push a la rama**, se da el **hash**, y
**se para** hasta que llegue la auditoría.

| | contenido | depende de |
|---|---|---|
| **C1** | esqueleto (escalado, teclas, temas, respaldo 2D, validador de `PLANO`) + **escena 1** | PARTE 1 terminada ✔ · **el Word** (tabla 5.2) ✘ · **la referencia HTML** (three.js) ✘ |
| **C2** | **escena 4**, con el motor 1.0.1 **aprobado** por el auditor | C1 + aprobación del motor |
| **C3** | **escena 3** + **escena 2** con el plano provisional | C1, C2 |
| **C4** | **plano real** (si llegó), versión final y **`GUION_OPERACION.md`** (por paso: tecla, qué se ve, qué digo en no más de dos frases y duración; **total 10:00**) | C3 + plano de el supervisor de mantenimiento |

### Cada compuerta deja en `modelo-3d/`

| archivo | contenido |
|---|---|
| `Modelo3D_KFC_GrupoA.html` | el modelo |
| `CHANGELOG.md` | lo de esa compuerta |
| `REGISTRO_CIFRAS.md` | **cada número que aparece en pantalla**, con valor, unidad, origen, tabla o sección del Word (o campo del motor), escena y paso |
| `capturas/` | un **PNG de cada paso a 1280 × 720** (en C1, con **los dos temas**) |
| `MEDICIONES.md` | **fps, tiempo de carga y tamaño del archivo** |
| `PENDIENTES.md` | lo que no se pudo hacer o quedó pendiente |

---

## 10. Lo que el motor 1.0.1 ofrece al 3D

Resumen de dónde buscar; el detalle está en
`proyecto-fdd/entrega_3d/INFORME_FDD_PRESENTACION.md`.

| necesidad | de dónde sale |
|---|---|
| rangos y nodos del dominio | `FDD.dominio()` |
| estado del ciclo en un punto | `FDD.simular({...}).estado` |
| 13 sensores con **ubicación física** | `FDD.sensores()`, §5 c del informe |
| 11 residuos con fórmula y sensores | `FDD.residuos()`, §5 b |
| banda de ruido por residuo (**p95**) | `FDD.banda()`, y `residuos[].fuera_de_banda` |
| 11 clases con componente y parámetro | `FDD.clases()`, §7 e |
| tabla de signos esperados | `FDD.clases()[k].firma`, §7 f |
| votos de los 100 árboles | `diagnostico.votos` (suman 100), §8 g |
| persistencia | `FDD.diagnosticarN(sim, {}, N)`, N ≤ 6 |
| los seis escenarios con su respuesta esperada | `FDD_ESCENARIOS` |
| datos para dibujar la enfriadora | §10 i del informe |
| motivos de rechazo con su texto | `FDD.motivos` |

**Tres globales y nada más:** `FDD_DATOS`, `FDD`, `FDD_ESCENARIOS`.

---

## 11. Decisiones de las correcciones de C2

**El tiempo de diagnóstico se mide repitiendo.** El reloj del navegador en un
archivo local no resuelve por debajo de ~0,1 ms. En vez de escribir un «0,00 ms»
que no significa nada, o un «menos de 0,01 ms» que no cabe en la tarjeta, cuando
la medida cae por debajo de lo que el reloj resuelve se repite el diagnóstico 50
veces y se divide. Lo que se muestra sigue siendo una medida, no un redondeo.

**El piso de 24 px se comprueba en la vista 2D de todas las escenas.** Se medía
un solo paso, y por eso la escena 4 llegó a C2 con todo su texto a 21 px. El
tamaño en unidades SVG no dice nada por sí solo: depende de la escala a la que
se dibuje el lienzo (k = 0,587 en el vertical, 0,61 en el apaisado). Lo que se
comprueba es el **píxel en la captura**.

**El lienzo 2D puede crecer a lo alto sin coste.** El apaisado se dibuja
limitado por el ancho, así que crecer de 760 a 900 unidades de alto no encoge
nada. Donde falta sitio, antes de apretar el texto se mira si el lienzo tiene
holgura.

**Lo que señala el modelo y lo que de verdad falla no comparten color.** El
ámbar es de la alarma (sensores y residuos fuera de banda). La falla real se ve
como lo que es: suciedad en las aletas y ventiladores más lentos. Lo que el
modelo señala lleva anillo: verde si acierta, morado si no.

**Las comprobaciones se verifican rompiendo el archivo.** Un detector que no ha
cantado nunca no sirve de nada. Cada regla nueva de `medirChoques` se probó
moviendo a propósito un elemento encima de otro y comprobando que salta.

---

## 12. Decisiones de C3

**El 3D es el escenario; el texto flota encima.** El panel ocupa 640 px de
1920 (33,3 %) y la franja 72 px de alto. Para que el panel no tape aquello de
lo que se habla, la cámara no se mueve en el mundo: se corre y se abre su
ventana con `setViewOffset`. Así los rótulos, que se proyectan con la misma
cámara, se mueven con ella sin tocar ni una posición.

**Lo que no cabe en pantalla se dice, no se encoge.** En la escena 4 el panel
lleva además las dos tarjetas del FDD, así que caben una o dos frases por paso.
Las demás están en `dice` y salen en `GUION_OPERACION.md`, que se genera desde los
mismos datos. El piso de 24 px en la captura no se toca nunca.

**El margen de 4 horas es de las cámaras de media temperatura.** El informe lo
dice así: con cama de hielo, en vegetales y pollo. El producto congelado se
traslada a otra sucursal. En la escena 3 el rótulo nombra a quién pertenece el
margen, y la frase dice qué pasa con el congelado.

**El «antes» de la escena 3 no lleva ni una temperatura.** No hay registro del
que sacarla. El dibujo lleva el sello «ilustrativo» y lo único que se dibuja con
dato es la franja en que el local está cerrado, que es un horario declarado.

**Un color nuevo, `foco`, para «de lo que habla el paso».** Ninguno de los que
había servía: el ámbar es alarma, el morado es lo que señala el modelo, el verde
es acierto y el rojo es alta presión. Usar el morado para resaltar un equipo
habría roto el significado que la escena 4 le da. Está en la ayuda.

**El tiempo de diagnóstico, cuando sale de repetir, se rotula.** «media de 50
repeticiones», para no presentar como una sola medición lo que es un promedio.

**Las comprobaciones se amplían cuando encuentran su primer defecto, no antes.**
De C3 salieron cuatro: una tarjeta de rótulo encima de otra, el panel tapando un
componente protegido, la ayuda desbordada y las cajas que un contenedor recorta.
Cada una se verificó rompiendo el archivo a propósito.

---

## 13. Decisiones de las correcciones de C3

**El núcleo de la tabla 8.5 se elige con un criterio escrito, no por NPR.**
S′ = S − 1; entra el modo si S′ × O × D ≥ 150 o S′ ≥ 9. Ordenar por NPR metía
M28 y dejaba fuera a M25, M30 y M31, que entran por severidad.
`scripts/prueba-modos.mjs` repite la selección sobre los 23 modos de la tabla.

**La tabla 8.5 es de la FUNCIÓN F1, no de cada equipo.** El reparto de modos por
equipo que enseña la ficha es nuestra lectura del nombre del componente, y el
código lo dice. Lo que no es del equipo va aparte, como «de la función F1».

**El origen de un dato es de dónde SALE, no de dónde debería salir.** EV-02
tenía sello «placa» con la placa cubierta de escarcha: ahora dice «No
disponible». Lo mismo con el minuto 0 de la escena 3, que es un instante
ilustrativo y no una cifra calculada.

**Una comprobación que no puede fallar no sirve.** La captura de la ficha era
idéntica a la del paso 1 y nadie se enteró. Ahora `capturas.mjs` falla si la
ficha no se abre o le falta algo de lo que tiene que enseñar.

**El punto de anclaje es parte del rótulo.** Un rótulo no puede quedarse encima
de ningún punto, ni del suyo ni de otro: el punto se come una letra y deja de
verse de qué cuelga la caja.

**Lo que hay detrás de una capa se esconde.** Con el panel semitransparente y
los rótulos encima del 3D, el texto de abajo se leía a través del de la ayuda y
de la ficha.

---

## 14. Decisiones de C4

**El origen de un rótulo no se escribe a mano.** Los rótulos de equipo lo toman
de `EQUIPOS` con `rotuloEquipo()`. EV-02 se quedó con «Placa» una compuerta
entera porque su origen estaba escrito en dos sitios.

**El sello es de la línea, no del equipo.** Un valor que no existe lleva «No
disponible» aunque la placa del equipo se leyera; el servicio lo declara el
personal; un año sacado de la serie es un cálculo y se dice de dónde sale.

**Lo que el informe no reparte, el modelo tampoco.** La tabla 7.3 pone «RF-02 o
RF-03» en F2 y en F3: las dos cámaras de media temperatura dicen «F2 o F3» y la
ficha junta las dos funciones en una línea.

**Una comprobación que mira un solo caso no vale.** La ficha se revisaba en un
equipo y se salía en seis. Ahora `capturas.mjs` abre las diez, y la franja se
mide con un equipo elegido y con cada vista de P.

**Un rótulo puede pedir su lado.** En una línea de tiempo el orden importa: el
hito de la derecha abre a la derecha aunque haya más sitio al otro lado, y las
zonas vedadas respetan esa petición.

**El guion de operación se genera, no se escribe.** Sale de `guion.js`, así que
no puede decir que en pantalla hay algo que no está.

## Decisiones de C5a

**Las imágenes de referencia no entran en el repositorio.** El exterior se
levantó mirando imágenes satelitales y de Street View (mar. 2023) y midiendo con
la herramienta «Medir distancia» de Google Maps. Ninguna imagen se incrusta, se
usa como textura ni se sube. Lo que queda son **volúmenes genéricos**: sin
logotipo, sin letras de la marca, sin la figura del Coronel, sin letreros, sin
personas y sin vehículos.

**Una medida estimada no se enseña como número.** Las cuatro medidas del
exterior están en `plano.js` con su fuente y en `REGISTRO_CIFRAS.md`, y en
pantalla no sale ninguna: lo que se ve es el rótulo neutro «KFC San Francisco ·
volumen estimado» y el sello «Estimado». La altura **no está medida** y se dice
en el registro.

**El interior se reescala; los equipos no.** La distribución sigue siendo
provisional, así que para que quepa dentro del edificio medido se estira entera
con un solo factor (`escalaInterior()`). Los equipos conservan su tamaño en
metros: una condensadora mide lo que mide, y deformarla para que cuadre sería
exactamente el tipo de ajuste que no se hace.

**Hay dos escalas, y se dicen.** El reparto en planta se estira con el interior;
las alturas y los tamaños de los equipos, no. En `escena2.js` son dos funciones,
`mp()` y `mv()`, con el porqué escrito al lado.

**La barra de navegación no flota: ocupa.** Se probó con su segunda fila
flotando sobre el 3D, para no quitarle alto al panel, y tapaba la banda del
rótulo fijo en la vista 2D. Lo que ocupa se descuenta de la zona libre, medido
del DOM, y la cámara y los rótulos se enteran solos.

**El ratón no sustituye al teclado: hace lo mismo.** Los botones llaman a las
mismas funciones que las teclas. Ningún botón entra en el tabulador, porque Tab
es de la escena 2, y todos sueltan el foco tras el clic.

**Un botón que no aplica se ve apagado, no desaparece.** En los pasos sin ruido
ni N, los dos botones siguen ahí en gris: que existan es parte de lo que se
cuenta, y que no apliquen aquí también.

**Donde el edificio está cerrado, las teclas de dentro no hacen nada.** En el
paso del exterior, P y Tab no responden y la franja no los anuncia: anunciar una
vista de planta sobre un edificio cerrado sería decir algo que no se ve.

## Decisiones de las correcciones de C5a

**Un edificio se reconoce por sus volúmenes, no por su color.** Con una caja
gris y una franja roja no se reconocía nada. Lo que se lee son cuatro piezas:
la esquina acristalada más alta, el cuerpo central que sobresale, la entrada
con marco y la marquesina del portón. Todas genéricas: sin logotipo, sin letras
de la marca y sin letreros.

**El corte de maqueta conserva lo que sostiene la escena.** Se corta lo que da
a la cámara —la fachada— y se dejan enteros el fondo y los costados. Un modelo
al que se le quitan los muros deja de ser un local y pasa a ser una bandeja.

**Lo que queda por encima del corte se va.** Un pretil o un alero flotando
sobre un edificio cortado no es un corte: es un error de dibujo.

**La cámara entra por donde entró el público.** El paso 1 mira el edificio
desde el estacionamiento; los pasos de dentro miran desde el mismo lado, por
encima de la fachada cortada. Así no hay que reorientarse en cada paso.

**Un rótulo puede pedir cielo.** `lado: 'arriba'` centra la caja sobre su punto
y baja el hilo desde el centro de su base. Y una caja que pidió cielo no acaba
nunca por debajo de su punto: antes que eso, se aparta de lado.

**Los espacios duros se ponen al pintar, no en los datos.** «tabla 3.1» y
«anexo A» se parten feo al final de una línea, pero en `equipos.js` la fuente
se escribe como está en el informe. Un carácter invisible en un archivo de
datos es una trampa para el que lo compare a mano.

**El CHANGELOG es acumulativo.** Se reescribió en C5a y se perdieron 516 líneas
de historia. Se recuperaron de `daba1fb`. Lo que una compuerta contó se queda
como lo contó; si deja de ser verdad, se dice en la compuerta nueva.

## Decisiones de C5b

**El local es un escenario, no una copia.** Cualquier escena puede pedirlo con
`muestra.local` y lo que se dibuja es la escena 2 dentro del edificio cortado.
Ninguna otra escena tiene coordenadas del local: si el plano real cambia,
cambia `plano.js` y cambian todas a la vez.

**Un esquema no se mete dentro de una habitación.** El lazo de la escena 1 mide
4,15 unidades de alto y los muros del local, 0,82: dibujarlos juntos a la misma
escala sería mentir sobre el tamaño. Lo que se hace es **anclar**: un paso que
enseña el sitio de verdad, y después el esquema en su propio escenario.

**La enfriadora se ve que está en un banco.** Es otra máquina y el rótulo fijo
lo dice en cada paso, pero leerlo no es lo mismo que verlo. El bastidor del
banco lo enseña. Un tablero por debajo no servía: el suelo del escenario tapa
lo que queda por debajo de él.

**Cuando un paso pasa dentro del local, manda el local.** Dos escenas pueden
tener una pieza con el mismo nombre —«congelados» está en la 2 y en la 3— y la
que vale es la que se está dibujando. Esto lo encontró la medición, no la
lectura del código.

**El rótulo fijo es del paso.** Un paso de la escena 4 que no enseña la
enfriadora no puede llevar colgado «Enfriadora de 100 TR… no es el equipo del
KFC» sobre una imagen del KFC: ahí el aviso no avisa de nada, confunde.

**Los tiempos nuevos salen de su propia escena.** Un paso que se añade a la
escena 3 se lo quita a los demás pasos de la escena 3. El total del guion sigue
en 9:30 y las cinco duraciones no se tocan.

## Decisiones de C6

**La enfriadora se ve junto al edificio, nunca dentro.** El banco está fuera
de la parcela, con un bordillo entre las dos cosas. El edificio se ve al fondo,
atenuado: es el sitio del que se habla, y la máquina de delante no es suya.

**El cierre mira la fachada.** Por detrás, el edificio es un paño gris. Por
delante tiene banda, entrada y esquina de vidrio, que es lo que lo hace
reconocible.

**La portada no sale del tema: sale de la presentación.** Sus colores, cuerpos
y coordenadas son los de la diapositiva puente, fijos, para que el salto de un
archivo al otro no se note. Y se pinta antes del archivo grande, porque el
modelo tarda unos tres segundos en cargar.

**La presentación nunca entra aquí.** Lleva datos personales. El modelo solo
sabe su nombre de archivo y su diapositiva, y `.gitignore` la deja fuera.

### C6 · puntos 5 y 6, y ajustes C

**El ciclo se cuenta sobre las máquinas, no sobre un esquema.** El esquema
grande no cabe en una habitación sin mentir sobre la escala. Los puntos 1 a 4
van donde están: RF-01 en la azotea, EV-02 en la cámara. El trazado de las
líneas es ilustrativo hasta que llegue el plano, y el sello lo dice.

**La escena 3 pasa de noche y en el sitio.** Lo que se mueve (el aviso, los
dos vehículos) no es un dato: es ilustrativo y lleva el sello. Los minutos y
sus fuentes siguen siendo los del informe. Los vehículos son cajas con ruedas,
sin marcas, sin letras y sin copiar ninguno de las fotos.

**Nada de coordenadas escritas a mano.** Los recorridos de los vehículos, la
banda del tiempo y la fila de placas salen de las anclas del edificio y de las
medidas del plano (fondo, estacionamiento, retiro). Las cámaras nuevas cuelgan
de anclas (`circuito`, `p1`–`p4`, `estacionamiento`, `fila`).

**El paquete no acorta los nombres.** El minificador inventa identificadores y,
pegados a la palabra siguiente, pueden dar la huella de un nombre; el escáner no
deja exceptuar nombres, y con razón. Construir sin acortar identificadores hace
el resultado estable a cambio de 0,21 MB.

### C6 · D — mobiliario

**El mobiliario es ilustrativo y se dice.** Nada de él sale del informe ni de
las fotos: es un local genérico amueblado para que se lea qué es cada zona. El
sello va en la franja de cada paso con interior visible.

**Una llamada de dibujo por material, no por mueble.** Todo es una caja de 1 m
instanciada y escalada; cambiar cuántas mesas hay no cambia el coste.

**La campana manda la cocina.** Es lo único del mobiliario atado a un dato:
va debajo de EXT-01 (tabla 3.1), y la línea de freidoras debajo de ella.

**En las cámaras no se dibuja lo que no existe.** Las cortinas de tiras son
una recomendación del informe (M12); dibujarlas sería enseñarlas como hechas.

## Decisiones de C7

**El HTML no pide nada.** Ni scripts, ni hojas, ni imágenes de fuera: lo
comprueba el empaquetador y lo comprueban las pruebas, abriendo una copia sola
en una carpeta vacía. Probar desde el repositorio escondía el fallo.

**Dentro de la presentación, el modelo obedece.** No dibuja hasta `activar`,
no roba el foco y no navega: avisa con `volver` y `pantalla-completa`, y la
presentación decide. El formato de los mensajes es fijo.

**El bosque enseña votos, no confianza.** Los árboles se pintan por su voto
duro, ordenados por clase, porque el motor no dice qué árbol votó qué. La
confianza (predict_proba) solo la dice el panel.

**Antes de subir el tope, fusionar.** El presupuesto de 150 no se toca: lo
estático y del mismo material (bastidor, bordillo, piezas del compresor) va en
una sola geometría.

**La oficina no está en el informe.** El puesto del supervisor va donde hay
sitio, y se dice que es una ubicación ilustrativa.

### C7 · C — la Apertura

**La Apertura es la escena 0.** Va primera y se llama «Inicio» en la barra;
las cuatro escenas conservan sus números, que son los de sus placas.

**La ciudad es decorado y se dice.** Volúmenes genéricos y calles con un
trazado aproximado: el sello lo dice en el rótulo fijo. Ninguna medida sale en
pantalla. Las oficinas de enfrente van a los costados porque justo enfrente
está la cámara.

**Las ventanas no se modelan.** Un material las pinta a partir de la posición:
un solo material para todos los edificios y una sola llamada por grupo.

**La noche de la Apertura es un ciclo; la de la escena 3, un hecho del guion.**
La Apertura enseña el sitio a cualquier hora; la escena 3 ocurre de noche.

## Decisiones de C8

**Una sola tubería para todas las escenas.** El recorrido vive en `plano.js`;
las escenas lo dibujan, no lo inventan. Juntas y paralelas mientras pueden;
se separan solo al final, sin cruzarse, y una prueba lo vigila en planta.

**El bosque enseña que no se pone de acuerdo.** En los pasos con N lecturas
recorre las lecturas; el panel sigue describiendo la primera.

**Dentro de la presentación, la portada es el reposo.** Nunca se ve el modelo
a medio montar: opaca hasta `activar`, quieta 0,6 s y fundido de 0,8 s.

**La cámara de la Apertura está para el local.** La ciudad lo rodea; los
nombres de las calles van en el suelo, como en un mapa.

## Decisiones de C9

**La Apertura siempre empieza de día.** Entrar en ella reinicia el ciclo a
mediodía, venga de donde venga; el ciclo no se conserva entre visitas.

**Un nombre pintado no comparte carril con autos.** En la avenida se deja libre
el primer carril del lado del local; en Benito Reyes Tejada, que solo tiene
uno por sentido, el nombre va en la acera lejana.

**Con A en pausa, cada → hace una cosa.** Si el paso tiene un segundo plano, el
primer → lo enseña y el siguiente avanza; con animaciones, el viaje llega solo.

**El bosque es el modelo.** Un abeto por árbol de decisión, ni uno más; su
altura es su número de nodos y su color, su voto en la lectura a la vista. El
voto de cada árbol se recorre con la regla del motor y una prueba exige que la
suma sea el `votos` del motor en todas las lecturas: si un día no cuadra, los
abetos vuelven a ir ordenados por clase y la leyenda lo dice.

**El paisaje es dibujo, y la hora no toca la máquina.** El cielo solo se mueve
en el paso que presenta el bosque; en los de lectura es siempre de día. La
máquina sigue en su suelo: la nieve empieza en el borde del bosque.

**Verde es sano.** Una lectura sana se ve como un bosque verde; «carga baja»
dejó de ser verde. La paleta se mide con CIEDE2000 en los dos temas.

## Decisiones de C10

**Un solo trazador para las tres parejas.** Lo confirmado lleva color; lo que
no está confirmado va apagado y se rotula. El dato que lo decide vive en el
plano (`confirmado`), no en el dibujo.

**Las tarjetas se pueden quitar; las declaraciones, no.** L apaga las tarjetas
flotantes y deja los puntos; el rótulo fijo, la franja con los sellos y la
leyenda del bosque siguen siempre a la vista.

**Un solo reloj, y siempre se puede volver al día.** El día y la noche corren
a la vez en la Apertura y en la escena 4 y no se reinician al cambiar de paso;
G lo devuelve a mediodía. De noche, la máquina y los abetos llevan su propia
luz, de su mismo color, y se mide que se sigan distinguiendo.
