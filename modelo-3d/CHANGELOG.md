# CHANGELOG — modelo 3D

**Acumulativo.** La compuerta más reciente va arriba; debajo queda, tal cual se
escribió, lo de las anteriores. En C5a este archivo se reescribió por error y
pasó de 586 líneas a 70; la auditoría lo marcó y la historia se recuperó de
`daba1fb`. No se borra nada: si una decisión cambia, se cuenta en la compuerta
nueva y la vieja se queda donde está.

---

## C11 — tres correcciones pequeñas

C10 (`7d3f10a`) pasó y queda de respaldo. Un commit por sección, para el lunes
30 a las 15:00.

### A · El día dura 25 s, no 10

El reloj arrancaba a mediodía (fase 0,25), que es la MITAD del tramo de día:
tras G quedaban unos 12,5 s antes del atardecer. Ahora, al cargar, con
'activar' y con G o «Día», el reloj se pone al **principio del tramo de día**
(47,5 s del ciclo, justo después del amanecer): quedan los **25 s** enteros. El
botón sigue llamándose «Día».

Pruebas: `prueba-escena4` comprueba que «Día» y G ponen el reloj en el inicio
del día, que **20 s después sigue siendo de día** (noche = 0) y que **27 s
después ya atardece** (noche 0,40); `prueba-iframe`, que 'activar' lo pone ahí
(y lee el reloj después de mirar la portada: leerlo antes retrasaba esa
medida); el arnés, lo mismo en MEDICIONES.

### B · La visita (escena 3, paso 6)

| | qué | cómo |
|---|---|---|
| B1 | La tarjeta del técnico, a un lado | La visita da la caja en pantalla de cada figura (`visita.caja`: el eje de la figura y su radio hacia los lados de la cámara, del suelo a la cabeza). El paso protege `figuraTecnico`, así que la tarjeta «Técnico del contratista» se aparta a un lado, con su hilo, y ya no se dibuja encima del cuerpo |
| B2 | La tableta | Más grande (0,36 × 0,26 m), clara, con marco oscuro, sostenida con las dos manos a la altura del pecho y de cara a la cámara |
| B3 | La prueba | `capturas.mjs`: ninguna tarjeta puede tapar más del 10 % de una figura protegida, en el plano del técnico y en el del puesto. Pasa |

Se protege solo al técnico: en el plano del puesto ninguna tarjeta apunta al
supervisor (la del puesto apunta a la pantalla), y el rótulo fijo de abajo le
tapa las piernas como desde C8. `prueba-iframe` lee ahora el reloj de una marca
que deja «activar» (leerlo en vivo retrasaba las medidas de la portada, que
dependen del tiempo).

### C · La franja ya no recorta sellos

El grupo de sellos de la franja podía encogerse y recortaba el último
(«Propueste» en la escena 3, paso 4). El arnés daba 0 desbordes porque el
recorte quedaba dentro de la franja. Ahora:

- los sellos **no encogen nunca**;
- si la franja no cabe, se acorta primero la nota de la derecha («Disposición
  provisional, no a escala» → «Provisional, no a escala»; «Ilustrativo ·
  mobiliario genérico» → «Ilustrativo · mobiliario»; «Animaciones en pausa» →
  «En pausa»), con el texto entero en el título emergente;
- si aun así no cabe, los sellos bajan a una segunda línea.

El arnés mide CADA sello y cada texto de la franja (scrollWidth contra
clientWidth, y contra cada contenedor que recorte), en todos los pasos, en los
dos temas y con las animaciones encendidas y en pausa: 152 medidas, ninguno
recortado. Probado contra el HTML de C10: ahí encuentra los recortes de la
escena 3 paso 4 («Propuesta») y de la escena 1 paso 2 («Calculado», «+1»).

### D · Opcionales

- **D2** (hecho): el nombre «Calle Benito Reyes Tejada», pintado en su acera
  lejana, no se leía desde la cámara de la Apertura: se quitó. El de la avenida
  basta.
- **D1** (sin hacer): en los pasos con lectura el bosque ocupa todo el fondo y
  el sol bajo queda detrás de los abetos; se ve en «El bosque del modelo».

---

## C10 — tuberías de RF-02 y RF-03, ocultar tarjetas y ciclo de día continuo

C9 (`caf63f1`) pasó y queda de respaldo. Un commit por sección (A, B, C), para
el lunes 30 a las 15:00.

### A · Tuberías de RF-02 y RF-03

| | qué | cómo |
|---|---|---|
| A1 | Igual que RF-01 | La recta oblicua de cada una se quitó. RF-02 → EV-01 y RF-03 → EV-03 van con el **mismo trazador** que RF-01 (`trazar` en `escena2.js`): dos líneas paralelas a 0,20 m, tramos en ángulo recto, por un pase de la losa (z = 6,3 de la planta), pegadas al techo del pasillo y, dentro de su cámara, separándose hacia la entrada (líquido, con su válvula) y la salida (succión) del evaporador. RF-02 corre entre la cámara de vegetales y la de pollo; RF-03, entre la de pollo y el muro. Se ven en los tres pasos con las líneas: escena 1 paso 1, escena 2 paso 5 y escena 4 paso 1 |
| A2 | Sin confirmar | `PLANO.recorridos` lleva `confirmado: true|false`. Solo RF-01 → EV-02 es `true` (el único confirmado y con cifras, tabla 5.2): rojo y azul, con flujo. RF-02 y RF-03 van en **gris azulado**, sin flujo (el líquido se distingue por ser más delgado). Rótulo en esos tres pasos, con sello «Ilustrativo»: «RF-02 y RF-03 → cámaras de media temperatura · qué condensadora va con qué cámara no está confirmado (tabla 7.3)». Cuando el plano confirme la pareja, basta poner `true` |
| A3 | Prueba | `prueba-recorrido` mira los tres circuitos: en planta, líquido y succión de cada uno no se cruzan, la separación en los tramos comunes está entre 0,10 y 0,25 m (mide 0,20 en los tres), **ningún tramo oblicuo** en ninguna tubería y **ningún circuito cruza a otro**. Pasa |

Escenas 1 y 2: 110 llamadas y 22 182 triángulos (los tubos de RF-02 y RF-03,
sin flujo, con menos segmentos). En la franja, la ficha «Ilustrativo» no se
repite cuando ya está escrita en la nota «Ilustrativo · mobiliario genérico»:
con ella, la franja se comía «No disponible».

### B · Ocultar las tarjetas y plegar el panel

| | qué | cómo |
|---|---|---|
| B1 | «Tarjetas» y L | Botón en la barra de arriba, junto a «?», con su estado a la vista (en el color del foco si están encendidas). Apaga TODAS las tarjetas flotantes del 3D con su hilo; los puntos de anclaje se quedan, como círculos |
| B2 | Clic en un punto | Con las tarjetas apagadas, un clic en un punto abre SOLO su tarjeta, y otro clic la cierra. Con las tarjetas encendidas, un clic en el punto cierra la suya. Los clics valen para el paso en el que se hacen |
| B3 | Persistente | El estado se mantiene al cambiar de paso y de escena, hasta otra pulsación |
| B4 | Lo que NO se esconde | El rótulo fijo de abajo a la izquierda, la franja con los sellos y la leyenda del bosque: no son tarjetas |
| B5 | «Panel» y J | Pliega el panel de la derecha a una pestaña estrecha en el borde (un clic en ella lo despliega). El 3D recupera ese ancho: la zona libre se mide del panel y la cámara se corre con `setViewOffset`. Persistente, como B3 |
| B6 | Vista 2D | Las tarjetas de los puntos del ciclo se pliegan igual, y un clic en un punto abre la suya |
| B7 | Ayuda (H) | «K · L · J: tema · tarjetas · plegar panel» y, en el ratón, «clic en un punto: su tarjeta» (en la fila de K: una fila más y la tira de colores se salía) |
| B8 | Arnés | Comprueba que con las tarjetas apagadas no queda ninguna a la vista y sí los puntos, que un clic abre esa y solo esa (y otro la cierra), que al cambiar de escena siguen apagadas con el rótulo fijo, la franja y la leyenda a la vista, que con ellas encendidas un clic cierra la suya, que con el panel plegado el 3D ocupa el ancho libre, y lo mismo en la vista 2D. En MEDICIONES |

Para que «Tarjetas» y «Panel» quepan en la fila de arriba, el relleno lateral
de los botones de la barra baja de 14 a 10 px de diseño (la letra no cambia).

### C · Ciclo de día y noche continuo (escena 4 y Apertura)

| | qué | cómo |
|---|---|---|
| C1 | Un solo reloj | Global, de **60 s**: 25 de día, 5 de atardecer, 25 de noche con aurora, 5 de amanecer (`faseDelReloj` en `main.js` reparte el reloj para que la transición del visor dure exactamente 5 s). **No se reinicia** al cambiar de paso ni de escena. Arranca a mediodía al cargar y al recibir 'activar' (`prueba-iframe` lo comprueba). Sustituye al ciclo de 40 s de la Apertura y al de 15 s del paso del bosque; la Apertura ya no vuelve a mediodía al entrar (eso era C9 · B1) |
| C2 | Dónde | En la Apertura y en todos los pasos de la escena 4 con el paisaje: deja de ser «día fijo en las lecturas». Las escenas 1 a 3 no cambian |
| C3 | De noche se lee | La enfriadora, las bases de las barras y los abetos llevan **luz propia de su mismo color** (`src/app/luzPropia.js`: se suma `color × k` a la emisión, así que cada clase conserva su tono), proporcional a lo oscuro que esté. Las barras ya eran de color plano. **Medido** en MEDICIONES: de noche, en las 16 lecturas de los pasos de lectura y persistencia, se lee el color de cada copa visible en la captura (rejilla sobre la zona libre y rayo contra toda la escena) y se compara con el fondo nocturno en CIEDE2000. Nueve clases a la vista: mínimo **26,5** contra el fondo (se exige 10) y **11,1** entre clases (restricción / condensador sucio, el mismo par que de día; se exige 5). Barras: 38,6 (dentro de su banda) y 54,7 (fuera) |
| C4 | Pausa y mediodía | A congela el reloj donde esté. **G** y el botón **«Día»** en la barra de la escena 4 vuelven a mediodía al instante. En la ayuda, «A · G» |
| C5 | El día | Cielo en degradado de invierno: azul pálido arriba y blanco hacia el horizonte (antes llegaba al horizonte demasiado pronto y quedaba gris). Sol bajo visible, a la izquierda de la máquina, más grande. Montañas en azul pizarra, más oscuras que el cielo, con nieve arriba |
| C6 | Rótulo fijo | Dos líneas: «Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC.» y «Paisaje ilustrativo · aire simulado a 30 °C», con su sello «Ilustrativo» |

Pruebas nuevas: `prueba-escena4` (el reloj no se reinicia al cambiar de paso y
se queda quieto con A; la noche llega también a un paso de lectura, con aurora;
60 s con 25 de día y 25 de noche; «Día» y G); el arnés (el reloj sigue al volver
a la Apertura, A lo congela, G vuelve a mediodía, con animaciones corre) y la
medida de la noche en los dos temas.

---

## C9 — el bosque del modelo, detrás de la máquina, y cinco retoques

C8 (`5857630`) pasó y queda de respaldo. Un commit para A y otro para B (B fue
primero: `9848ee8`), para el lunes 30 a las 12:00.

### A · El bosque del modelo, detrás de la máquina

La cuadrícula de 100 conos se quitó. Detrás de la enfriadora, en un claro, hay
ahora un bosque de **100 abetos: uno por cada árbol de decisión** de
`FDD_DATOS.modelo.arboles`, ni uno más. Todo lo que es dato se lee del motor
FDD 1.0.1, que no se modifica.

| | qué | cómo |
|---|---|---|
| A1 | 100 abetos, uno por árbol | `src/escenas/abetos.js`. El número sale del modelo; la extensión, del reparto |
| A2 | Una especie | Abeto de tres pisos cónicos, tronco corto y nieve en la punta de cada piso. Instanciado: **3 llamadas** (copas con color por instancia, troncos, nieve). Sin sombras |
| A3 | Dónde | Reparto de Poisson (disco de 1,5 m) con **semilla fija**, de 3 a 25 m detrás del bastidor y 24 m de ancho (escala del banco: 2 u/m, su bastidor de 8 u ≈ 4 m). Deja libre el edificio (hueco calculado del plano). Suelo nevado debajo y niebla ligera |
| A4 | Altura = nodos | **Proporcional al número de nodos** (713 a 1 259): nodos × 0,0036 m. La profundidad (16 en todos) no se usa. En REGISTRO_CIFRAS con el sello «Calculado · motor FDD» |
| A5 | El voto de CADA árbol | `votosPorArbol` (en `fdd.js`) recorre cada árbol con la regla del motor: columnas de `columnas_entrada`, `Math.fround`, `<=` a la izquierda, hoja pura → `clase_pura`, hoja impura → argmax con `>` estricto. Cada abeto se pinta del color de su voto. `prueba-escena4` lo comprueba **árbol por árbol** con un recorrido escrito aparte en la propia prueba, y que la suma por clase es **exactamente** el `votos` del motor: en las **21 lecturas** del recorrido y en los 12 pasos de una lectura (33 en total, 2 con empate). Sin excepción, así que no hace falta el «ordenados por clase» (queda programado por si algún día no cuadra, y la leyenda lo diría) |
| A6 | Colores | «Sano» pasa a **verde de abeto** (#357F3E): una lectura sana se ve como un bosque verde. «Carga baja» deja de ser verde: **terracota** (#C0623F). El mismo color en el panel, las 100 casillas, la leyenda y el bosque. Medido con CIEDE2000 en los dos temas (en MEDICIONES): el par más cercano sigue siendo el de antes (condensador sucio / restricción, 11,7) y sano / carga baja sube de 12,6 a más de 24. Sin lectura, gris verdoso apagado |
| A7 | Paso nuevo «El bosque del modelo» | Justo antes de «Una lectura, y una avería que no existe». La cámara se aleja y sube hasta ver la máquina delante y el bosque entero detrás. Las dos frases pedidas y el sello «Calculado · motor FDD». **15 s, sacados de la escena 3** (2:20 → 2:05; la 4 pasa a 3:35). Guion: 9:30 |
| A8 | Tarjeta del abeto | Al pasar el ratón o al hacer clic: «Árbol 37 de 100 · 1 033 nodos · profundidad 16 · vota: Compresor desgastado (lectura 1 de 1)». No captura el ratón: la cámara sigue girando y C la devuelve. 24 px; se queda dentro de la zona libre |
| A9 | Se mantiene | El ciclo de 2 s por las lecturas (con A, la lectura 1), las barras, la leyenda con árboles por clase, y que la clase la decide la media de probabilidades. **Empate** de votos (33 y 33 en sano): el panel añade «empate de votos: decide la media de probabilidades» |
| A10 | Casillas | Siguen a la lectura a la vista, rotuladas «lectura k de N» en su encabezado. La tarjeta (decisión con N lecturas) no cambia |
| A11 | Presupuesto | Escena 4: **127 llamadas** (128 de noche con la aurora) y **25 003 triángulos**, de 150 / 60 000. Baja de 138 porque el edificio va sin calles ni estacionamiento (el bosque y su nieve ocupan ese sitio) |
| A12 | Paisaje boreal | `src/escenas/paisaje.js`, **5 llamadas**: montañas (tres planos en una geometría), suelo nevado desde el borde del bosque (con hueco para el edificio), nevada solo sobre el bosque, sol bajo / luna, aurora. El cielo de invierno es el fondo del visor (`LUZ.invierno`, más oscuro con K). La máquina sigue en su suelo de siempre y no le nieva. **Solo en «El bosque del modelo»** el cielo da una vuelta (día, atardecer, noche con aurora, amanecer) en los 15 s del paso; en los pasos de lectura, día fijo; con A, día fijo. Rótulo con sello «Ilustrativo»: «Paisaje ilustrativo: el bosque representa el modelo, no un lugar. La enfriadora se simula con aire a 30 °C.» La vista 2D no lo dibuja |

**Para que cupiera todo** (medido con el arnés, sin desbordes ni componentes
tapados):

- el rótulo fijo, cuando lleva la línea del paisaje, se ensancha hasta el panel
  (el aviso de la enfriadora queda en una línea);
- las 100 casillas van en dos filas de 50;
- la lista de lecturas va en línea con los nombres cortos de la leyenda;
- en los tres pasos de lectura del caso sano (donde sale el empate), la frase
  que repetía lo que dicen el título y la tarjeta pasa a «se dice»;
- «Lo que cuesta el ruido» usa el plano general: sus lecturas reparten votos
  entre ocho clases y la leyenda de tres filas tapaba un 8 % del compresor.

### B · Cinco retoques

| | qué | cómo |
|---|---|---|
| B1 | La Apertura empieza **de día** | El ciclo vuelve a mediodía **cada vez** que se entra en la Apertura: por la barra, desde «Preguntas», con «activar» dentro del iframe, o pidiendo el mismo paso en el que ya está (antes, ese caso no reiniciaba y podía empezar de noche). La primera imagen es el local a plena luz; a los 9 s empieza a atardecer. El arnés lo comprueba: se deja de noche, se vuelve, y la fase es 0,25 |
| B2 | Los autos ya no pisan el nombre de la avenida | En el sentido de la acera del local los autos van por los carriles 2 y 3; el **primer carril queda sin tráfico** y ahí va el nombre. La calle Benito Reyes Tejada tiene un carril por sentido y los dos llevan autos: su nombre pasa a la **acera lejana** (3 m, a la altura del bordillo), un poco más adelante para que se lea entero |
| B3 | La visita con **A** en pausa | El paso tiene un segundo plano (el puesto del supervisor). Con las animaciones en pausa, el **primer →** hace el viaje al puesto y se queda en el paso; el **segundo →** pasa al siguiente. El arnés lo hace con la tecla y lo comprueba |
| B4 | La portada dentro del iframe, con marcas de tiempo | El modelo apunta cuándo llega «activar», cuándo dibuja el primer cuadro y cuándo empieza el fundido. `prueba-iframe` exige que el fundido empiece **0,3 s o más** después de «activar» (hasta entonces la opacidad es 1). Aquí mide unos 2,4 s: el primer cuadro llega a ~0,6 s y el temporizador de 0,6 s se retrasa porque este contenedor dibuja por CPU. En la laptop será ~0,6 s más el primer cuadro |
| B5 | Pie de la portada | «Unos 10 minutos · las preguntas, al final del modelo» |

---

## C8 — tuberías paralelas, vecinos, bosque que cambia de opinión y pulido

C7 (`0bd34fe`) pasó y queda de respaldo. Un commit por sección (A a G), para
el lunes 30 a las 12:00.

### A · Tuberías paralelas, nunca cruzadas

| qué | cómo |
|---|---|
| Un solo recorrido | `PLANO.recorrido` (en `plano.js`): separación, radios, pase de la losa, altura del tendido. Lo usan la escena 1 (circuito) y la escena 2 (paso de las líneas: RF-01 → EV-02 ya no va en línea recta) |
| Juntas y paralelas | Salen de la cara de RF-01, se juntan delante (0,20 m entre ejes), van por la azotea por el costado de RF-01, bajan por **un mismo pase** sobre el pasillo de servicio, corren **pegadas al techo** del pasillo y **entran en la cámara de congelados por su techo**. Todos los tramos son ortogonales; las esquinas, a inglete |
| Solo al final se separan | El líquido (rojo, **radio 0,05 m**) baja a la **válvula**, junto a la entrada de EV-02; de la válvula a EV-02, **azul** (ya es baja presión). La succión (azul, **radio 0,085 m**, mate, con aspecto de aislamiento) sigue por arriba y baja a la **salida** de EV-02, en el otro extremo |
| Puntos | 1, 2 y 3 en RF-01 y 4 a la entrada de EV-02, en sus sitios. El sello «Ilustrativo · el trazado real llega con el plano» se queda |
| Prueba nueva | `scripts/prueba-recorrido.mjs`: en los 7 pasos que dibujan el circuito, en planta ningún tramo del líquido toca uno de la succión (mínimo 0,10 m), la separación en los tramos comunes está entre 0,10 y 0,25 m (mide 0,20) y los tramos comunes son ortogonales. Pasa |

### B · Los vecinos, como en las fotos (Apertura)

En el modelo, +x es el oeste (Calle Benito Reyes Tejada), −z el sur (Av.
Nicanor de Obarrio), +z el norte y −x el este. Todo en `src/datos/entorno.js`.

| dónde | qué |
|---|---|
| Oeste, cruzando la calle, en la esquina con la avenida | **Torre de oficinas de vidrio de unos 20 pisos** (74 m) **sobre un basamento** de estacionamientos de 12 m. Sustituye a las casas bajas |
| Norte, detrás del local | Una **construcción baja con techo rojizo** y, más atrás, la **torre cilíndrica** |
| Este | Un **edificio grande con su estacionamiento** delante (asfalto con plazas) |
| Sur, cruzando la avenida | **Construcciones bajas con techos rojizos** y estacionamientos |
| Más lejos | Cuatro **torres residenciales** |

Sin nombres ni letreros. El sello del entorno se queda. La lectura es de las
vistas aéreas; falta confirmarla con las fotos que pase el expositor.

### C · El bosque cambia de opinión (escena 4)

| # | qué |
|---|---|
| C1 | En los pasos con N lecturas, el bosque las **recorre una tras otra, unos 2 s cada una** («Lectura 1 de 3» → «2 de 3» → «3 de 3» → la 1): los árboles cambian de color con cada lectura (votos de `diagnosticarN` del motor) y en la lista del panel se **resalta la lectura a la vista**. Con **A** se queda en la lectura 1. Sin ruido (R) hay una sola lectura posible y no se recorre. Las 100 casillas del panel siguen siendo las de la lectura 1, que es la que describe la tarjeta |
| C2 | Árboles: **cono sobre un tronco corto** y más oscuro (color por vértice), y 0,32 en lugar de 0,26 entre árboles |
| C3 | Barras: **2,4 veces más gruesas** y 1,7 veces más altas por banda (tope en 4 bandas), flechas más grandes, cada fila **sobre una base**; las del evaporador, en el suelo delante de la máquina. Las bases van en la geometría de la grada: siguen siendo 4 llamadas |
| C4 | `prueba-escena4.mjs` comprueba, en cada paso con N lecturas, **los votos de cada lectura contra el motor**, el texto «lectura k de N» y la línea resaltada del panel: **21 lecturas**, pasa |

Escena 4: 138 llamadas, 21 274 triángulos.

### D · Escena 3, paso 6: que se vea la persona trabajando

- **Plano corto en dos tiempos**: la cámara empieza en el técnico, con la tableta junto a EV-02, y a los 3 s viaja (2,6 s) al puesto del supervisor siguiendo la línea de la orden. Con **A** en pausa se queda en el técnico. Lo hace una `camaraRuta` del paso, que también cambia los rótulos.
- **Figuras a escala humana** (1,7 m) y visibles: el supervisor, de pie al costado de la mesa y del lado de la pantalla (detrás del monitor no se le veía).
- **Pantalla legible**: monitor de 1,0 × 0,56 m, cuatro renglones al mismo cuerpo, sin cifras inventadas. La línea de la orden llega por arriba del monitor: atravesándolo, tapaba los renglones.
- **Como mucho dos rótulos a la vez** (en cada plano, uno, además del rótulo fijo de la ubicación ilustrativa). El resto va al panel: anexo F, anexo H y la meta de la tabla 12.6.
- `capturas.mjs` hace también la captura del puesto (`c8-e3p6-puesto.png`) y falla si allí hay más de dos rótulos.

### E · Apertura: el local manda

- Los **nombres de las calles van pintados en el asfalto**, como en un mapa: «AV. NICANOR DE OBARRIO» en el primer carril, delante del local, y «CALLE BENITO REYES TEJADA» en su calzada. Sin tarjetas ni sellos propios: el del entorno ya cubre su origen.
- **Cámara más baja y más cerca** (inclinación de 30° a 27°, distancia 13 → 9,2): el KFC es lo primero que se ve, con la fachada entera por encima de las placas y la ciudad alrededor. Las placas se inclinan con la cámara, como antes.
- **Placas más grandes** (1,6 → 1,8) y **las cuatro palabras con el mismo cuerpo**, el mayor en que cabe «Respuesta».
- El **ciclo de día y noche va con el reloj** (tiempo transcurrido): 40 s en cualquier máquina. Solo se descarta un salto de más de 2 s (pestaña oculta).
- Panel FDD compacto: 4 px más cuando sale «media de 50 repeticiones» (dependía del reloj y desbordaba en 2D).

Apertura: 75 llamadas, 3 946 triángulos.

### F · La portada dentro del iframe

- **En reposo** (antes de `activar`), el modelo dentro de la presentación enseña la **portada puente opaca a pantalla completa**: ni la barra ni el panel sobre un 3D vacío. La pone el script pequeño del principio del `<body>`, antes del archivo grande.
- **Al recibir `activar`**, la portada se queda **opaca 0,6 s** y después **se funde en 0,8 s**. La presentación hace a la vez su propio fundido del iframe, en 0,5 s.
- `prueba-iframe.mjs`: portada opaca y barra fuera en reposo, y todavía opaca a los 0,25 s de `activar`. 22 comprobaciones, todas pasan.

### G · Guion de operación

- «diapositiva 22» pasa a **«diapositiva 20 (enlace #22)»**, también en el título del botón «Presentación».
- «Entrar y salir»: el **modo principal es el modelo dentro de la presentación** (una sola ventana, la pantalla completa se mantiene; la presentación lo crea desde la diapositiva 19, lo activa y vuelve a la 20 con `volver`). **Abrir el modelo como archivo aparte queda como respaldo**, con su aviso: al cambiar de archivo se pierde la pantalla completa.
- «Antes de empezar»: la presentación y el modelo, en la misma carpeta; se abre la presentación.
- Total: **9:30**.

### Medido (C8)

| | |
|---|---|
| Coste (llamadas / triángulos) | e0 75 / 3 946 · e1 106 / 17 806 · e2 104 / 16 478 · e3 99 / 6 638 · e4 138 / 21 274 (tope 150 / 60 000) |
| Desbordes, choques, tapados | 0, 0, 0 |
| Texto más pequeño | 24,0 px |
| Barra | 105 comprobaciones |
| Peticiones ajenas al HTML | 0 |
| Pruebas | `prueba-escena4` (con las 21 lecturas), `prueba-iframe` (22), `prueba-recorrido` (24), `prueba-modos`: todas pasan |

## C7 · C — la Apertura con ciudad

Plazo: lunes 30, 10:00. Orden nuevo: **Apertura → 1 Ciclo → 2 Local → 3
Respuesta → 4 FDD → Preguntas**. Barra: «Inicio», «1 Ciclo», «2 Local», «3
Respuesta», «4 FDD», «Preguntas». La portada puente (y `activar` dentro de la
presentación) se funde a la Apertura.

| # | qué se hizo |
|---|---|
| C0 | La escena 5 (cierre) pasa a ser la **Apertura, escena 0**, y va primera. Teclas **0 a 4**; la franja dice «Apertura · paso 1 de 1». → en el último paso de la escena 4 abre «Preguntas»; el botón «Preguntas» la abre y la cierra |
| C1 | **La ciudad**, solo en la Apertura (`src/escenas/ciudad.js`, datos en `src/datos/entorno.js`, en metros relativos al edificio): Av. Nicanor de Obarrio con tres carriles por sentido, separador y dos pasos peatonales; Calle Benito Reyes Tejada con un carril por sentido y su paso peatonal; aceras y bordillos; nombres de las dos calles como rótulos ilustrativos. Torres altas detrás (una cilíndrica), oficinas al otro lado de la avenida (a los costados: enfrente está la cámara) y casas bajas con techo rojizo. Sin nombres, letreros ni logotipos |
| C1 | **14 autos genéricos** (10 en la avenida, 4 en la calle) en sus carriles, con instancias; aparecen y se van encogiendo en los extremos |
| C1 | **Día y noche en 40 s**: cielo, sol, sombras y niebla se mezclan entre la luz de día y la de noche. De noche se encienden las **farolas**, la luz tras el **vidrio** del local y **algunas ventanas** de los edificios (pintadas en el sombreado con una rejilla fija, sin azar). La tecla **A** lo detiene |
| C1 | Sello en el rótulo fijo: **«Entorno ilustrativo · volúmenes aproximados (Google Maps, mar. 2023)»** (en la franja no cabía entero) |
| C2 | Las cuatro placas, en fila sobre el estacionamiento, **se clican** y llevan a su escena; al pasar el ratón se resaltan y el cursor cambia |
| C3 | Un paso, 0:30. Panel: qué se va a ver, en dos frases. Lo que decía el cierre pasa a **«Preguntas»**: «Cada cifra en pantalla llevaba su sello de origen…» y «Uso del modelo: ver antes de intervenir…» con su sello **«Propuesta · del grupo»** |
| C4 | Apertura: **73 llamadas y 3 586 triángulos** (tope 150 / 60 000). Calles, aceras y marcas, edificios, casas, techos y autos: nueve llamadas con instancias y geometrías fusionadas |
| — | Vista 2D de la Apertura: el exterior con las cuatro placas, de dos en dos |
| — | `GUION_OPERACION.md` regenerado: **9:30** en total, con la Apertura al principio |

### Pruebas nuevas

- `capturas.mjs` recorre las escenas 0 a 4; busca cada placa en pantalla, le pasa el ratón (el cursor cambia) y la pulsa: lleva a su escena. Prueba también el botón «Preguntas». **105 comprobaciones** en la barra, todas pasan.
- La prueba de la portada ya no depende de llegar a tiempo: el script de la portada apunta cuándo la pintó y el modelo cuándo quedó listo, y las posiciones se miden con la portada quieta. Antes, a veces, la prueba solo podía mirar cuando la portada ya se había fundido.

### Arreglos

| qué | por qué |
|---|---|
| La leyenda del bosque seguía a la vista en «Preguntas» | Se esconde como el resto del panel |
| «media de 50 repeticiones» se montaba sobre el encabezado del panel FDD y lo desbordaba 11 px | Aparece según el reloj de la máquina. Sin margen negativo; casillas de 10 a 8 px y la clase de 38 a 36 px |

## C7 · A, B, D y E — defectos de la auditoría, pantalla completa, la visita y la escena 4

Plazo: domingo 29, 20:00. C6 (`528083f`) pasó y queda de respaldo. Commits
`ba32e99` (A y B) y este (D y E). La Apertura (C) va el lunes 30 a las 10:00.

### A · Defectos que encontró la auditoría

| # | qué se hizo |
|---|---|
| A1 | El empaquetador **quita** las tres etiquetas `<script src="../proyecto-fdd/entrega_3d/fdd-*.js">` al pegar el motor en línea, y **falla** si cualquier etiqueta del HTML pide un archivo de fuera |
| A2 | `capturas.mjs`, `prueba-escena4.mjs` y `prueba-iframe.mjs` abren una **copia del HTML sola en una carpeta temporal** (`scripts/aislado.mjs`) y fallan si el navegador pide cualquier archivo que no sea el HTML. Comprobado: con el HTML de `528083f` la prueba falla y nombra los tres `fdd-*.js`; con el nuevo pasa |
| A3 | Esquina acristalada: **panel liso translúcido** con tres montantes al frente y uno al costado (fusionados en una geometría). El moiré venía sobre todo del volumen rojo, que estaba en el mismo plano que el muro de la fachada: ahora sobresale 8 cm |
| A4 | Escena 3: la cámara se acerca a EV-02 (pasos 2 y 3). En el **paso 2 sus aspas giran**; en el **3 frenan en dos segundos, se quedan quietas** y EV-02 se pone en rojo. El zoom mínimo de la cámara era fijo en 3 unidades y recortaba en silencio las cámaras más cercanas: ahora sigue a la distancia que pide el paso |
| A5 | Corte de maqueta: la esquina roja ya no es un bloque macizo a 1,6 m. Se corta a la altura de la fachada (1,0 m) y se queda en dos muretes: el área de juegos se ve por dentro |

### B · Pantalla completa y presentación en una sola ventana

| # | qué se hizo |
|---|---|
| B1 | Botón **⛶** en la barra, junto a «?», y tecla **F**: entran y salen de pantalla completa |
| B2 | Dentro de un iframe (`window.parent !== window`), mensajes `{tipo:'kfc3d', accion}`: recibe `activar` (portada puente, fundido al recorrido y foco del teclado) y `pausar` (detiene `requestAnimationFrame`); manda `listo` al cargar, `volver` con «Presentación» o ← en el primer paso, y `pantalla-completa` con ⛶ o F. **Arranca en pausa y sin robar el foco**. Abierto solo, todo sigue como antes |
| B3 | `scripts/prueba-iframe.html` (no es entregable) y `scripts/prueba-iframe.mjs`: 20 comprobaciones sobre una copia aislada, todas pasan |

Hasta que llegue la Apertura (C), `activar` lleva al primer paso del recorrido actual.

### D · Escena 3, paso 6: «Y la visita deja rastro»

Dentro del local y de día. El panel dice lo del informe (sección 9, anexos F y
H): orden de trabajo por equipo intervenido con sus lecturas; el supervisor de
mantenimiento la recibe, archiva las lecturas en la hoja de vida y compara
cada una con la anterior; sin orden completa, la visita no se recibe.

- Un técnico (figura genérica, sin rostro) junto a EV-02, con una tableta.
- Un puesto con computadora en el pasillo de servicio, con el rótulo fijo «Puesto y figuras: ubicación ilustrativa (el informe no dice dónde está la oficina)».
- Una línea animada lleva la orden de la tableta a la computadora.
- En la pantalla, tres renglones sin cifras: «Orden de trabajo · anexo F», «Hoja de vida · anexo H», «Visitas con orden completa · meta 100 % (tabla 12.6)».
- Sellos: figuras y animación «Ilustrativo»; formatos «Propuesta · anexos F y H»; meta «Propuesta · tabla 12.6».

### E · Escena 4 con más fuerza

| # | qué se hizo |
|---|---|
| E1 | **100 árboles** en cuadrícula de 10 × 10, en grada junto a la enfriadora. Cada uno, del color de la clase que vota (**voto duro**). El motor da cuántos árboles votan cada clase, no cuál vota cuál: los árboles van **ordenados por clase**, como las casillas del panel. Sin lectura, en gris. Con N lecturas, los votos de la lectura que enseña el panel («lectura 1 de N»); con R, los votos sin ruido. Leyenda fija con las clases que aparecen y su número de árboles. En ningún sitio se dice que la proporción sea la confianza |
| E2 | **Once barras** (una por residuo) sobre su componente: altura = residuo ÷ banda p95 (en valor absoluto, cortada a 12), verde dentro de la banda y ámbar fuera, con ▲ o ▼. Mismos valores que el panel; con R cambian con él. Los residuos que combinan sensores van sobre el condensador o el evaporador. Se explican en el panel del primer paso |
| E3 | Árboles, grada, barras y flechas: **4 llamadas**. Para que cupieran se fusionaron el bastidor y el bordillo del banco (5 → 1) y las piezas oscuras del compresor (12 → 1) con una fusión propia (`src/app/fusionar.js`: three.js r184 va sin sus addons). Escena 4: **145 → 138** llamadas |
| E4 | `prueba-escena4.mjs` comprueba, en los **16 pasos** de los cinco casos y con R donde aplica, que el color de cada árbol es el del voto del motor (**1 200 árboles**), que la altura de cada barra es su residuo ÷ p95 (**132 barras**) y que los residuos del panel son los de las barras (**28**). Pasa |

### Otros arreglos

| qué | por qué |
|---|---|
| La constante de 1 MiB se escribe `1024 * 1024` | El escáner la leía como teléfono y sus excepciones se movían con cada línea nueva |
| Los rótulos admiten muestras de color | Para la leyenda del bosque |

### Medido

| | |
|---|---|
| Coste (llamadas / triángulos) | e1 104 / 10 914 · e2 101 / 4 506 · e3 99 / 6 638 · e4 **138** / 20 838 · e5 67 / 810 |
| Peticiones ajenas al HTML | 0 |
| Desbordes, choques, tapados | 0, 0, 0 |
| Texto más pequeño | 24,0 px |
| Carga | 2 357 ms en la última pasada |

## C6 · D — mobiliario, luminarias y equipos de cocina

Plazo: lunes 30, 16:00. Todo genérico y de poco detalle: sin marcas, sin letras
y sin logotipos. Nuevo módulo `src/escenas/mobiliario.js`, dentro del local de
la escena 2 (y por tanto en todas las escenas que lo usan de escenario).

| # | qué se hizo |
|---|---|
| D1 | **Comedor**: 15 mesas, de 2 y de 4 alternadas, en cuadrícula; tablero a 0,75 m, pie, y sillas con asiento y respaldo |
| D2 | **Área de juegos**: una base, dos torres, dos bloques y un tubo que une las torres, en tres colores apagados |
| D3 | **Mostrador**: barra de 1,0 m con tres cajas registradoras (cubos) y tres paneles de menú **en blanco** |
| D4 | **Cocina**: tres freidoras (0,9 m), una plancha, mesa de acero, fregadero y dos estanterías. La **campana** y su ducto van justo debajo de EXT-01 (su extractor en la azotea, tabla 3.1), y la línea de freidoras y plancha, debajo de la campana |
| D5 | **Pasillo de servicio**: tres estanterías donde no hay cámara. En las cámaras, **solo la puerta**: las cortinas de tiras no se dibujan, son una recomendación (sección 13.4, M12) |
| D6 | **Luminarias**: paneles que brillan por sí mismos, en cuadrícula en el techo del comedor, el mostrador y la cocina. Ninguna lleva luz propia ni sombra; la escena sigue con sus dos luces. **Dos farolas** en los extremos del estacionamiento |
| D7 | **De noche (escena 3)**: luminarias y paneles de menú apagados; solo la luz de emergencia del pasillo, tenue (ilustrativa) |
| D8 | **Sello «Ilustrativo · mobiliario genérico»** en la franja de cada paso en que se ve el interior, **apilado** debajo de «Disposición provisional, no a escala»: en la misma línea la franja no cabía y se comía los sellos de origen. En esos pasos la franja mide 80 px en lugar de 64, y el panel y el rótulo fijo suben con ella |
| D9 | Medidas reales aproximadas con `unidadesPorMetro` (`mv`); posiciones sacadas de las zonas de `plano.js` (`mp`): **ninguna coordenada escrita a mano** y ninguna medida en pantalla. La vista 2D no lo dibuja |
| D10 | **Instancias y materiales compartidos**: una `InstancedMesh` por material (nueve) más el tubo; las farolas, dos instancias dobles. Sin sombras propias |
| D11 | **La escena 4 no lleva mobiliario** en el edificio de fondo, ni farolas (el edificio atenuado las esconde): sigue en 145 de 150 |
| D12 | `capturas.mjs` mide el coste del mobiliario en el paso más caro de cada escena (con y sin él) y **falla si pasa de +25 llamadas o +15 000 triángulos**. Va a MEDICIONES |

### Coste medido del mobiliario

| escena | llamadas | triángulos |
|---|---|---|
| 1 | +12 | +3 176 |
| 2 | +12 | +3 176 |
| 3 | +12 | +3 176 |
| 4 | 0 | 0 |
| 5 | +2 (farolas) | +48 |

Totales con el mobiliario: e1 100 / 10 858 · e2 97 / 4 450 · e3 95 / 6 582 ·
e4 145 / 16 454 · e5 63 / 766 (tope 150 / 60 000).

### Arreglos

| qué | por qué |
|---|---|
| Las luminarias apagadas salían en gris claro de noche | Son material sin iluminar: el color «apagado» tiene que ser oscuro por sí mismo (`luminariaApagada` en el tema) |
| El panel tapaba un 1 % del circuito de la escena 1 (pasos 2 y 7) | La franja de 80 px quitó 16 px a la zona libre; la cámara del circuito entero se aleja un poco (5 → 5,4) |
| Dos excepciones de la constante de 1 MiB en `capturas.mjs` | El archivo creció: 868/1035 pasan a 879/1057, a mano porque son ambiguas |

## C6 · puntos 5 y 6, y ajustes C

Plazo: lunes 30, 10:00. Commits parciales `08489cf` (punto 5) y `42d3449`
(punto 6); este cierra los ajustes C y la documentación.

| # | qué se hizo |
|---|---|
| 5.1 | **Escena 1 sobre el recorrido real.** El esquema grande ya no se mete en la habitación. Los puntos 1 a 4 están en las máquinas: 1 y 2 en el compresor de RF-01 (azotea), 3 a la salida de su condensador y 4 tras la válvula, a la entrada de EV-02 en la cámara de congelados. Todo a tamaño real, con la escala del local |
| 5.2 | **El refrigerante fluye.** Dos tubos (líquido en rojo, alta; succión en azul, baja) con una franja que corre en el sentido del flujo. La cámara de congelados se vuelve translúcida mientras se enseña el circuito |
| 5.3 | **La cámara se acerca a cada punto** (pasos 3 a 6, cámaras colgadas de las anclas `p1` a `p4`). Los pasos 2 y 7 enseñan el circuito entero, de RF-01 a EV-02 (ancla `circuito`) |
| 5.4 | **Sello del recorrido**: «Ilustrativo · el trazado real llega con el plano». El circuito es una zona protegida: ningún rótulo lo tapa. Las cifras de los puntos siguen siendo las de la tabla 5.2 |
| 5.5 | El esquema del ciclo sigue en la vista 2D, sin cambios. **No** se metió como recuadro en el paso del COP: queda opcional |
| 6.1 | **Escena 3 de noche, dentro del edificio** (pasos 1 a 5): local a oscuras, EV-02 en rojo y con sus **ventiladores parados**, cámara de congelados translúcida. Los evaporadores tienen ahora dos ventiladores genéricos que giran; los de EV-02 no |
| 6.2 | **El aviso sale del local**: tres anillos que suben desde EV-02 (paso 3) |
| 6.3 | **Llega un vehículo genérico del contratista** al estacionamiento (paso 4) y **el congelado se va en otro**, del portón a la calle (paso 5). Sin marcas ni letras; recorridos sacados de las anclas del edificio y del plano |
| 6.4 | **La línea de tiempo es una banda** dentro del cuadro, en el estacionamiento, con los minutos y sus fuentes como antes. Lo animado lleva el sello «Ilustrativo» |
| 6.5 | La vista 2D de esos pasos conserva la línea de tiempo |
| C1 | **Cierre**: las cuatro placas en fila, bajas, en el borde del estacionamiento; cámara de frente y un poco más alta. La fachada entera queda por encima. Las placas se inclinan hacia atrás lo mismo que mira la cámara: derechas, las de los lados salían en cursiva por la perspectiva. Las cuatro salen del mismo tamaño |
| C2 | **«Preguntas»**: encabezado con el estilo de la portada, debajo de la barra; detrás, el edificio entero girando muy despacio (una vuelta cada ~105 s); la barra sigue a la vista y cualquier botón lleva a su escena y cierra la tarjeta; ← la cierra |

### Arreglos que salieron por el camino

| qué | por qué |
|---|---|
| El flujo del circuito casi no se movía | `actualizar` recibe el tiempo en segundos y se dividía otra vez entre mil |
| Un rótulo con la misma clave y otro texto conservaba el texto viejo | En la escena 3, «Cámara de congelados» del paso 1 seguía en el paso 2, que dice «Sin alarma». Ahora se rehace si cambia |
| Un punto de anclaje cruzaba por debajo de la barra | Solo mientras la cámara viaja entre pasos. Un punto bajo la barra no señala nada: se esconde |
| El panel FDD desbordaba ~20 px en un paso de tres lecturas | Cuando el reloj no resuelve una sola llamada sale la línea «media de 50 repeticiones», y eso depende de la máquina. Se recuperan 20 px (casillas de votos de 13 a 10 px y menos hueco). La línea se sigue viendo |
| **El escáner saltó en el HTML** | Un identificador de dos letras inventado por el minificador, pegado a la palabra siguiente, daba la huella de un nombre. Un nombre no se exceptúa: el paquete se construye ahora **sin acortar identificadores** (espacios y sintaxis sí). El resultado ya no cambia de nombres con cada compilación. Cuesta 0,21 MB (9,41 → 9,62 MB) |
| Tres excepciones de la constante de 1 MiB | `build-offline.mjs` creció cinco líneas: 132/133/136 pasan a 137/138/141, a mano porque son ambiguas |

### Medido

| | |
|---|---|
| Coste por escena (llamadas / triángulos) | e1 88 / 7 682 · e2 85 / 1 274 · e3 83 / 3 406 · e4 145 / 16 454 · e5 61 / 718 (tope 150 / 60 000) |
| Texto más pequeño | 24,0 px |
| Desbordes, choques, tapados por el panel | 0, 0, 0 |
| Barra | 93 comprobaciones, todas pasan |
| Carga | 2 915 a 3 501 ms según la pasada (tope 3 000): **no se cumple siempre**, ver PENDIENTES |
| Datos personales | limpio |

## C6 · B — bloqueo de datos personales

Va antes que cualquier otro commit. El escáner anterior no comprobaba nombres,
porque dependía de un Word que no está en este entorno. El nuevo no necesita el
Word y no guarda ningún nombre en claro.

| # | qué se hizo |
|---|---|
| A1 | En `proyecto-fdd/`, solo las cinco líneas autorizadas: `src/gen_prueba_en_linea.py` línea 3 e `INFORME_FDD_PRESENTACION.md` líneas 129, 1039 y 1104 pasan a «el expositor»; `export_informe/FDD_informe.md` línea 9 pasa a «el repositorio del proyecto». Nada más en esa carpeta |
| B1 | **Nombres como huellas**: SHA-256 de «kfc-grupo-a/v1:» + palabra, 16 caracteres; las 19 huellas van en el escáner y ninguna palabra en ningún sitio. El escáner enseña la huella, nunca la palabra |
| B2 | **Troceo**: NFKD sin diacríticos, camelCase y PascalCase partidos, corte por todo lo que no sea letra, minúsculas; huella de cada trozo y de cada par seguido |
| B3 | **Dónde busca**: contenido de cada archivo (en binarios, cadenas legibles; en PNG, tEXt/iTXt/zTXt y todos los bloques menos la imagen comprimida; en JPEG, EXIF/XMP; los `.docx`, `.zip` y `.xz` se **descomprimen** y se lee lo que llevan dentro), rutas y nombres de archivo, mensaje, ramas y etiquetas, autor y committer. Bloquea en `modelo-3d/` y `proyecto-fdd/`; fuera, solo informa |
| B4 | **Cédulas, teléfonos, correos y rutas** fuera del repositorio. Las excepciones son por archivo, línea, tipo y **huella de la coincidencia**, con su motivo: la lista no guarda el dato ni aunque se exceptuara uno por error. Un nombre no se puede exceptuar: el escáner se niega |
| B5 | **Ganchos** en `modelo-3d/.githooks/` (pre-commit, commit-msg, pre-push), activados con `git config core.hooksPath modelo-3d/.githooks`. `capturas.mjs` corre el escáner al final y falla si salta. El build deduce las excepciones del HTML de las de sus fuentes (`excepciones_html.py`) |
| B6 | `.gitignore`: `*.pdf`, `*.xlsx`, `*.zip`, `*.jpg`, `*.jpeg`, `__pycache__/` (además de la presentación, `.pptx` y `.docx` de la primera parte) |
| B7 | **Pruebas**, en un repositorio desechable fuera de este, con una palabra inventada y su huella en una lista aparte que después se borró. Los 18 casos bloquean y los dos controles pasan (tabla abajo) |

### Pruebas del bloqueo (B7)

| caso | resultado |
|---|---|
| palabra en minúsculas, en el contenido | bloquea |
| en mayúsculas | bloquea |
| con tilde | bloquea |
| pegada a un número (`…04`, `…-04`) | bloquea |
| en camelCase | bloquea |
| pegada con guion bajo | bloquea |
| en el nombre de un archivo | bloquea |
| en el mensaje del commit | bloquea |
| en el nombre de la rama | bloquea |
| en un commit ya hecho, al empujar (pre-push) | bloquea |
| en el nombre de una etiqueta | bloquea |
| en el metadato tEXt de un PNG | bloquea |
| cédula inventada | bloquea |
| teléfono inventado con +507 | bloquea |
| teléfono inventado de siete cifras | bloquea |
| correo inventado | bloquea |
| ruta fuera del repositorio | bloquea |
| control: texto limpio | pasa |
| control: mensaje limpio | pasa |

### Lo que encontró al pasar por el árbol entero

- **Nombres: ninguno** en `modelo-3d/` ni en `proyecto-fdd/`. Dos avisos en
  `asignacion-6-distribucion-planta/`, que no es de este proyecto y no se toca.
- **~800 falsos positivos numéricos**, todos revisados con su contexto y la cifra
  enmascarada: semillas del motor, hashes SHA y de commit que salen todo en
  cifras, una constante de 1 MiB, años de un copyright, un número de artículo de
  una referencia, rutas de herramientas del contenedor y, sobre todo, datos
  numéricos de three.js, del modelo FDD y de los conjuntos de datos.
- **El `.docx` de `proyecto-fdd/resultados/` se lee por dentro.** No lleva
  nombres; sus positivos son medidas internas del Word y rutas internas del
  paquete. Que haya un Word en el repositorio va a PENDIENTES.
- **El ruido de los binarios** se trata leyendo lo que es texto de verdad, no
  aflojando el patrón: en un PNG la imagen comprimida no se lee (cambia en cada
  captura y no es texto), pero sí todos sus metadatos; y un `.docx` se
  descomprime, que es más estricto que leer sus bytes.

---

## C6 (1/2) — puntos 1 a 4 de la auditoría de C5b

`be378ac` queda como respaldo. Esto es lo que se entrega el domingo 29; los
puntos 5 y 6 van en la segunda parte.

| # | qué se hizo |
|---|---|
| 1 | **Datos personales.** PENDIENTES.md llevaba un nombre propio («el ensayo de …»), escrito en C5b. Pasa a **«el ensayo del expositor»**. Regla desde ahora, para todo lo que se escriba: **ninguna persona por su nombre, ni siquiera quien expone** |
| 2a | **Escena 4, paso 1:** «Entre las señales que propone el plan (tabla 12.5), la corriente de los ventiladores de EV-02 detecta el modo M16.» La segunda frase explica qué es M16: corriente cero con el compresor en marcha y fuera de deshielo |
| 2b | **Escena 4, pasos 2 en adelante: el banco junto al edificio, nunca dentro.** El banco se planta fuera de la parcela, en (6,3; 0; 8), con el edificio al fondo a la izquierda, **entero y atenuado**, y un **bordillo** entre las dos cosas. Las cuatro cámaras de la escena se corren con el banco. Las anclas de la escena se proyectan en coordenadas de mundo, así que llevan el mismo desplazamiento |
| 3 | **Escena 5: el edificio entero, sin atenuar, con las placas delante.** Las placas se plantan en el estacionamiento, delante de la **fachada** (por detrás el edificio es un paño gris), con media vuelta para mirar a la cámara, y la cámara del cierre mira en diagonal desde allí: las cuatro placas se leen y el edificio se ve detrás |
| 4a | **Portada puente con `#desde-presentacion`.** Reproduce la diapositiva puente sobre una referencia de 1920 × 1080, escalada entera y centrada como la presentación: franja de 8 px con el degradado de siete colores, rótulo en (120, 56) Manrope 24/700 con 2 px de espaciado, título en (120, 96) Source Serif 4 56/600 con interlineado 1,1 y ancho 1 680, y la línea en (120, 200) Manrope 28. Fondo `#F6F5F0`. **Medido**: las cuatro piezas caen en sus coordenadas exactas a 1920 × 1080, a 1280 × 720 y a 1440 × 900 |
| 4b | **La portada se pinta antes que el modelo.** Va como HTML fijo al principio del `<body>`, con su CSS en el `<head>` y un script en línea de seis líneas que la enseña y la escala. `capturas.mjs` comprueba que está en pantalla **antes** de que el modelo termine de cargar |
| 4c | **El fundido, 0,8 s y sin cortes:** de 0 a 0,35 s se va el fondo de la portada y aparece el 3D debajo del encabezado; de 0,35 a 0,8 s el encabezado se desvanece mientras baja la barra. Queda la escena 1, paso 1 |
| 4d | **Botón «Presentación»** en la barra, y **←** en la escena 1, paso 1: funden al color de fondo de la presentación y abren `Presentacion_Final_KFC_GrupoA.html#22` en la misma pestaña (la numeración de la presentación cuenta la portada y la agenda) |
| 4e | **→ en el último paso del cierre** enseña la tarjeta **«Preguntas»**, con el estilo de la portada; **←** la cierra |
| 4f | **La presentación no puede entrar al repositorio:** `.gitignore` excluye `Presentacion_Final_KFC_GrupoA*`, y de paso cualquier `.pptx` y `.docx` |

### Lo que la medición encontró

1. **El clic automático en «Presentación» no llegaba.** Con las animaciones
   encendidas este contenedor dibuja a 3 o 4 fotogramas por segundo y el clic
   de Playwright se quedaba esperando; con las animaciones apagadas, como en el
   resto de comprobaciones de la barra, el botón navega. No es un defecto del
   modelo, pero sí de la comprobación, y se arregló en la comprobación.
2. **El título del botón decía «diapositiva 20»** después de la corrección a 22.
3. **La escena 4 sube a 145 llamadas de dibujo** con el edificio al fondo,
   dentro del presupuesto de 150 pero muy cerca. Si en la laptop va justa, la
   tecla **A** apaga las animaciones.

---

## C5b — las escenas 1, 3, 4 y 5, y el guion

Las otras cuatro escenas se atan al sitio, la enfriadora se ve montada en un
banco de pruebas y el guion se regenera con los pasos nuevos.

| # | qué se hizo |
|---|---|
| 1 | **El local es un escenario que cualquier escena puede pedir.** `muestra.local` dibuja la escena 2 dentro del edificio cortado, y `muestra.edificio` dice cómo se enseña el edificio (cortado, cerrado, atenuado). Ninguna escena copia una coordenada: todas salen de `plano.js` a través de la escena 2 |
| 2 | **Escena 1, paso nuevo «Dónde está este ciclo».** Antes del esquema, el sitio: RF-01 en la azotea, EV-02 dentro de la cámara y la línea de refrigerante entre los dos, con **las dos puntas en el cuadro**. El esquema del lazo no se dibuja en ese paso: ahí lo que se enseña es la máquina de verdad |
| 3 | **Escena 3, paso nuevo «Dónde pasa esto».** El protocolo es de las tres cámaras del pasillo de servicio, y se ven en el local antes de contar la línea de tiempo |
| 4 | **Escena 4, paso nuevo «Lo que el plan propone medir aquí».** En el KFC el plan propone **una** señal: la corriente de los ventiladores de EV-02; corriente cero con el compresor en marcha y fuera de deshielo es el modo **M16** (tabla 12.5). Ese paso no enseña la enfriadora ni el panel del diagnóstico, y por eso no lleva el rótulo fijo de la enfriadora: lo que se ve es el local |
| 5 | **La enfriadora, en un banco de pruebas.** Dos montantes y un travesaño detrás de la máquina. Se probó primero con un tablero por debajo y **no se veía**: el suelo del escenario tapa todo lo que queda por debajo de él, y la mitad baja de esta máquina ya está ahí. El bastidor sí se ve, y el primer paso lo dice de viva voz |
| 6 | **Escena 5, el edificio de fondo**, cerrado y atenuado: el cierre vuelve al sitio donde empezó |
| 7 | **El rótulo fijo y la nota del plano son del paso, no solo de la escena.** Un paso puede traer el suyo o quitarlo con `rotuloFijo: null`, y pedir la nota de la disposición provisional con `usaPlano: true`. Los pasos que pasan dentro del local la piden, porque ahí sí se está enseñando la disposición |
| 8 | **La vista 2D de respaldo también.** Un paso con `muestra.local` se dibuja como el local, sea de la escena que sea: en 2D no hay enfriadora ni lazo que enseñar ahí |
| 9 | **`GUION_OPERACION.md` regenerado**: 36 pasos y **9:30** en total. Cada paso nuevo toma su tiempo **de su propia escena**, que es lo que pedía la compuerta: las duraciones de las cinco escenas no cambian |
| 10 | **Escena 2, paso 5** (de la auditoría): las dos puntas de la línea entran en el cuadro, con rótulo solo en ellas. Con los tres rótulos de EV-01, EV-02 y EV-03 eran tres tarjetas apiladas en medio de la pantalla que tapaban el recorrido; lo que decían lo dice la segunda frase |
| 11 | **`lado: 'arriba'` admite bajar para salir de la barra.** Una caja de cielo que no cabe entre la barra y su punto baja lo justo: quedarse escondida debajo de la barra era peor |

### Lo que la medición encontró, y que no estaba en la lista

1. **La escena 3 también tiene una «congelados».** Al situar su primer paso
   dentro del local, la zona protegida que se medía era la **suya**, con otras
   coordenadas y sin dibujar en ese paso, y daba la cámara tapada al 45 % por
   el panel. Cuando un paso pasa dentro del local, manda el local.
2. **La escena 4 tenía un paso sin caso.** El primer paso ya no trae `caso`, y
   el panel del FDD intentaba resolver un escenario `undefined`. Ahora la
   pantalla de ese paso es la de cualquier otra escena.
3. **El tiempo de carga se acerca al límite.** En este contenedor dio 2 534,
   3 089 y 3 358 ms en tres corridas del mismo archivo, con el presupuesto en
   3 000. El archivo no creció (9,39 MB); lo que cambia es lo cargado que esté
   el contenedor. **Hay que medirlo en la laptop de la sustentación**, y está
   anotado en PENDIENTES.

Medición: texto mínimo **24,0 px**, 0 desbordes, 0 choques, 0 componentes
tapados, **93 comprobaciones** de la barra. Coste del paso más caro de cada
escena, con el edificio ya dentro: e1 102/20 666, e2 73/986, e3 70/866,
e4 97/15 878, e5 61/718, con el presupuesto en 150 y 60 000.

---

## C5a · correcciones de la auditoría

La navegación pasó; el edificio no. Esto es lo que cambió, antes de C5b, porque
las escenas 1, 3, 4 y 5 van a reutilizar el mismo edificio.

| # | qué se hizo |
|---|---|
| 1 | **El paso 1 ya no tapa la fachada.** La cámara baja y se acerca en diagonal desde el estacionamiento (de 10,2 a 11,6 de distancia pero casi a la altura del pretil, no por encima del techo) y el edificio ocupa alrededor del 65 % del ancho de la zona libre. Los dos rótulos salen **al cielo**, centrados sobre su punto y unidos a él por el hilo |
| 2 | **`lado: 'arriba'` en los rótulos.** Un rótulo puede pedir cielo: la caja se centra encima de su punto y el hilo baja desde el centro de su base. Una caja que pidió cielo **nunca** acaba por debajo de su punto —ni al salir de una zona vedada, ni al despegarse de otra, ni al apartarse de un punto—: si lo hiciera, el hilo cruzaría el edificio y dejaría de señalar nada. Se aparta de lado |
| 3 | **El edificio deja de ser una caja gris con una franja roja.** Cuatro volúmenes, todos genéricos y sin una sola letra: la **esquina del área de juegos**, roja y 1,2 m más alta, con vidrio al frente y al costado y su propio pretil; el **cuerpo central gris**, que sobresale 0,8 m de la fachada y lleva pretil propio; la **entrada al centro, con marco rojo** (dos jambas, dintel y alero); y la **marquesina roja con el portón enrollable** —cinco lamas— en el extremo opuesto. Más el pretil que corona el cuerpo principal |
| 4 | **Corte de maqueta en los pasos 2 a 7.** Los muros del fondo y de los costados se quedan a **altura completa**; lo que da a la fachada se baja a la altura de un antepecho: la fachada a 1 m, el cuerpo central a 1 m, la esquina roja y la entrada a 1,6 m. Lo que vivía por encima de la línea de corte (banda, pretiles, dintel, alero, marquesina, losa) se va, para no dejarlo flotando. Los colores de la fachada siguen a la vista, porque lo que queda cortado es rojo |
| 5 | **Las cámaras de la escena 2 pasan al lado de la fachada** (z negativo). Antes miraban desde el fondo, y ahora el muro del fondo se queda entero y tapaba el local. Ninguna se pone en x mayor que 3,5: ahí está la esquina del área de juegos y, aunque esté cortada, se mete en primer plano |
| 6 | **La azotea se levanta 7 m y no 5,2.** Con muros de 4,2 m, a 5,2 la losa quedaba casi pegada al pretil y no se leía que es una tapa que se quita |
| 7 | **Las torres de contexto dejan de mandar.** Opacidad de 0,30 a **0,16**, dos tercios de su altura y 18 m más lejos. Siguen siendo contexto y siguen sin sombra |
| 8 | **El gris del edificio baja de `#B9B5AC` a `#ADA69A`.** Contra el cielo y el asfalto claros, los muros se leían como una raya |
| 9 | **Espacios duros** en «tabla 3.1», «anexo A» y «F2 o F3»: se partían al final de la línea y se leía «anexo» en un renglón y «A» en el siguiente. Se hace al pintar (`duro()` en `cifras.js`), **no** en los datos: en `equipos.js` la fuente se escribe con espacios normales, que es como está en el informe |
| 10 | **Este archivo vuelve a ser acumulativo.** En C5a se reescribió por error y pasó de 586 líneas a 70; la historia se recuperó de `daba1fb` y queda debajo, tal cual se escribió |

**Lo que la tabla de abajo dice y ya no es verdad:** la fila B3 de C5a contaba
que en los pasos de dentro se quitaban los muros del fondo y de la derecha. Ya
no se quita ninguno: se cortan los de la fachada. Se deja escrito como estaba,
que para eso es un histórico, y se corrige aquí.

Medición después de las correcciones: texto mínimo **24,0 px**, 0 desbordes,
0 choques, 0 componentes tapados, 87 comprobaciones de la barra, y el coste de
la escena 2 sube de 66 a **73 llamadas** y de 902 a **986 triángulos**, muy por
debajo del presupuesto de 150 y 60 000.

---

## C5a — navegación con ratón, el edificio y la escena 2 dentro

La sección A (navegación con ratón), el exterior del edificio y la escena 2
dentro de él. Un commit.

| # | qué se hizo |
|---|---|
| A1 | **Barra de navegación.** Arriba, con fondo propio: ‹ ›, las cinco escenas con su número y su palabra, y «?». Debajo, flotando sobre el 3D, el paso y los botones de la escena. Los nombres de las escenas (`corto`) salen del guion: son los mismos que llevan las placas del cierre |
| A2 | **Números de paso clicables.** Uno por paso del recorrido; el del paso en curso va marcado. Los pasos de reserva no llevan número, igual que no cuentan en «paso 3 de 7» |
| A3 | **Escena 4:** los cinco casos (Q W E T Y), «Con ruido / Sin ruido» y «N = 3 / N = 5», con el estado a la vista. Donde el paso no admite ruido o N, el botón queda apagado pero visible |
| A4 | **Escena 2:** Ambas / Planta / Azotea, y **clic en un equipo** del 3D para abrir su ficha (rayo contra los diez equipos; si el puntero se movió más de 5 px es que estaba girando la cámara, no eligiendo) |
| A5 | Ningún botón entra en el tabulador (`tabindex="-1"`) y suelta el foco tras el clic: **Tab sigue siendo de la escena 2** y el anillo del foco no sale en las capturas |
| A6 | La **zona libre** descuenta el alto de la barra, medido del DOM, y la barra es zona vedada para los rótulos, como el panel y la franja. Se probó con la segunda fila FLOTANDO sobre el 3D, para no quitarle alto al panel, y tapaba la banda del rótulo fijo en la vista 2D de la escena 4; se descartó |
| A7 | `capturas.mjs` **pulsa** las cinco escenas, los 44 números de paso, los cinco casos, ruido, N y las tres vistas, y comprueba que el estado cambió, que la marca quedó en el botón correcto y que el foco no se quedó puesto. Y pulsa en el 3D encima de RF-01 para ver que abre su ficha |
| B1 | **El edificio** (`src/escenas/edificio.js`): volumen genérico levantado de las medidas del exterior. Muros, banda roja de la fachada, losa y pretil, esquina acristalada en el área de juegos, entrada al centro con alero, portón con marquesina en el extremo opuesto, estacionamiento con sus plazas, aceras, calzadas y hasta tres torres vecinas translúcidas |
| B2 | **Sin logotipo, sin letras de la marca, sin la figura del Coronel, sin letreros, sin texturas fotográficas, sin personas y sin vehículos.** Las imágenes de referencia no se incrustan, no se usan como textura y **no están en el repositorio** |
| B3 | **La escena 2 pasa dentro.** El interior se reescala con un solo factor (`escalaInterior()` = 1,4619) hasta llenar el edificio medido; los equipos **no** se deforman. Las cámaras de la escena miran desde el fondo y la derecha, así que son esos dos muros los que se quitan: la fachada se queda enfrente |
| B4 | **Paso nuevo «El edificio»**, cerrado y desde el estacionamiento, con el rótulo neutro «KFC San Francisco · volumen estimado» en la franja y el sello «Estimado · imágenes satelitales y Street View, mar. 2023». La escena 2 pasa de seis pasos a siete. En ese paso **P y Tab no hacen nada** y la franja no los anuncia: con el edificio cerrado no se ve ni el interior ni los equipos |
| B5 | Las **alturas** de la escena 2 cambian de escala (0,195 unidades por metro, las del edificio medido) mientras el reparto en planta se queda en 0,285. Las cuatro cámaras de la escena llevan su `y` corregida por 0,696 = 0,195 / 0,28 |
| D1 | **Las medidas del exterior en `plano.js`**, cada una con su fuente, y anotadas en `REGISTRO_CIFRAS.md`. **Ninguna sale como número en pantalla**: el sello es «Estimado» y lo que dan es la proporción |
| D2 | El validador del plano comprueba que la distribución interior **cabe** dentro de 35,86 × 23,89 m |
| P1 | **Presupuesto de dibujo**: `capturas.mjs` falla si una escena pasa de 150 llamadas o 60 000 triángulos, y mide el paso **más caro** de cada escena, no el primero |

#### Lo que la medición encontró, y que no estaba en la lista

1. **La vista 2D del exterior tenía siete «forma contra forma».** El asfalto, el
   edificio y el retiro se tocaban por el trazo, y la entrada y el portón
   cruzaban la banda de la fachada. Se separaron 8 unidades y las puertas
   bajaron por debajo de la banda.
2. **«Área de juegos» no cabía en la esquina acristalada** (253 unidades de
   ancho) y se salía del edificio, encima del retiro. Va en dos líneas.
3. **El texto del exterior en 2D bajaba a 20,1 px** en la captura a 1280 × 720.
   El dibujo medía 1 321 × 1 346 y `encajar` lo encogía a 0,72. La escala del
   exterior queda en 21 unidades por metro.
4. **Las torres vecinas se metían entre la cámara y el local** en los pasos de
   dentro, translúcidas, y lo dejaban todo en bruma. Dentro se apagan; el suelo
   se queda, que es el que recibe la sombra.
5. **La cámara de la azotea se quedó corta.** La azotea mide 6,84 de ancho y lo
   que de verdad se puede usar es la zona libre, que son 1 200 de los 1 920 del
   diseño: a 6,5 de distancia caben 7,2 ahí dentro y los equipos de los bordes
   se salían.
6. **La barra le quita 124 px de alto a la zona libre**, y eso se notó en seis
   sitios que la medición fue cantando uno a uno: el panel del FDD se desbordaba
   67 px; el panel del paso del exterior, 18; la banda de fichas de la vista 2D
   del local dejaba «EXT-01» fuera de su ficha (146 de ancho para un código que
   mide 161); el esquema 2D de la escena 4 bajaba a 23,4 px porque arrastraba
   130 unidades de aire por arriba; las dos fichas de la azotea se montaban por
   una esquina; y las cámaras de vegetales y de pollo de la escena 3 quedaban
   **debajo de la barra**. Ninguno se vio mirando: los seis los marcó
   `capturas.mjs`.
7. **La ayuda se salía 114 px** al sumarle las filas del ratón. Van en una sola
   fila y la ayuda aprieta sus márgenes.

#### Datos personales

Antes del commit se pasó `scripts/buscar_datos_personales.py` sobre todo
`modelo-3d/`, incluido el HTML construido y los nombres de los archivos.

**Resultado: limpio.** Ni cédulas, ni teléfonos, ni correos. Los **nombres** no
se pudieron comprobar porque el Word del informe no está en este entorno (se lee
solo desde el adjunto, fuera del repositorio); en el texto que se escribió en
esta compuerta no aparece ninguna persona, y a las que se mencionan se las
nombra solo por su rol («supervisor de mantenimiento»).

#### Fuera de alcance en C5a

- Las escenas 1, 3, 4 y 5 dentro del edificio: van en **C5b**.
- `GUION_OPERACION.md` regenerado con el paso nuevo: va en **C5b**.
- El plano real: `PLANO.meta.estado` sigue en `'provisional'`.
- Las medidas de altura del edificio: **no están medidas** y se dice.

---

# CHANGELOG — compuerta C4, retoques

Los ocho retoques de la auditoría de C4. Un commit.

| # | qué se hizo |
|---|---|
| 1 | La columna de etiquetas de la ficha pasa de 175 a **235 px**: «Refrigerante» mide 221 y «Capacidad» 186, y se montaban sobre el valor en las diez fichas. `capturas.mjs` comprueba ahora `scrollWidth > clientWidth` en todo lo que hay dentro de la ficha; verificado volviendo a 175, que canta los 221 y los 186 |
| 2 | Las cuatro placas del cierre llevan su número y su palabra **dibujados en la cara** —«1 Ciclo», «2 Local», «3 Respuesta», «4 FDD»—, con un lienzo de 1024 × 683 estirado sobre la placa, sin iluminar y sin rótulos flotantes. Se repinta al cambiar de tema y cuando las fuentes terminan de cargar |
| 3 | El texto del uso, en el panel y en el rótulo: «Uso del modelo: ver antes de intervenir, para planificar la visita del contratista y capacitar al personal nuevo.» |
| 4 | La segunda frase del paso 1 del cierre: «Cada cifra en pantalla llevaba su sello de origen; lo que el informe no da decía «no disponible».» |
| 5 | EXT-01: refrigerante y carga dicen **«no aplica»** con sello «Declarado · tabla 3.1». El Word pone «—»: no es un dato que falte, es que un extractor no lleva refrigerante |
| 6 | EV-02: el refrigerante lleva **«Placa · de RF-01»** con la nota «mismo circuito». El dato no se perdió con la placa: es el del circuito de RF-01 |
| 7 | El subtítulo de los modos es el criterio a secas, con el signo prima: **S′ = S − 1; entra si S′ × O × D ≥ 150 o S′ ≥ 9** |
| 8 | `GUION_OPERACION.md`: «{N}» se resuelve como «tres (cinco con N)»; el tiempo de cada paso se reparte **por peso** y no en partes iguales; el total baja a **9:30**, con 30 s de margen; y «Lo que no se dice» pasa a «Errores que no se deben cometer» |

## El reparto del tiempo

El peso de un paso cuenta lo que hay que decir y lo que hay que hacer: 0,45 por
frase en pantalla, 0,55 por frase hablada, 1,6 si lleva la tecla R —hay que
pulsarla, esperar, contar lo que cambia y volver— y 0,5 si lleva N.

Con eso, el paso del defecto incipiente con R se lleva **35 s**, que salen de
los pasos cortos de su misma escena (13 s cada uno). Las duraciones de las cinco
escenas bajan a 1:25, 1:55, 2:20, 3:20 y 0:30.

Son tiempos **propuestos**. El guion lo dice, y se ajustan con los que mida el
ensayo.

## Medición

| | |
|---|---|
| Texto más pequeño a 1280 × 720 | **24,0 px** |
| Textos por debajo de 24 px · desbordes · choques | **0 · 0 · 0** |
| Fichas revisadas · con contenido fuera | **10 · 0** |
| Componentes tapados por el panel | **0** |
| Errores de consola | **0** |

Dos corridas seguidas de `capturas.mjs` sin desbordes: la línea «media de 50
repeticiones» aparece según lo que mida el reloj, y con ella la tarjeta del
modelo iba justa de 5 px.

---

# CHANGELOG — compuerta C4 (anterior)

Dos partes. La primera, las correcciones de la auditoría de C3 (commit
`027f12b`). La segunda, lo que va abajo: las correcciones de esa auditoría, la
escena 5, el guion de operación y la versión final.

## Segunda parte

### Las nueve correcciones

| # | qué se hizo |
|---|---|
| 1 | Los rótulos de equipo toman origen y fuente de `EQUIPOS` con el ayudante `rotuloEquipo()`. EV-02 ya dice **«No disponible»** también en el paso 4; no queda ningún origen escrito a mano |
| 2 | En la ficha, el sello es **de la línea**: un valor que no existe lleva «No disponible»; el servicio, «Declarado · tabla 3.1»; y un año sacado de la serie, «Calculado · tabla 3.1» con la nota «a partir de la serie» |
| 3 | «25 a 30 °F» y «−40 a 0 °F» pasan a la fila **«Rango»**: no son capacidad. La capacidad de las tres condensadoras queda en «no disponible», que es lo que da el anexo A |
| 4 | `capturas.mjs` abre y revisa **las diez fichas**, no una. Con eso salió que seis se salían de su caja; la ficha se remaquetó (datos a la izquierda, modos a la derecha, una línea por modo) y ahora **ninguna** se sale |
| 5 | Las dos cámaras de media temperatura dicen **«Media temperatura · F2 o F3»** con sello «Declarado · tabla 7.3»: la tabla pone «RF-02 o RF-03» y el informe no dice cuál es cuál |
| 6 | El texto de «Sin AMEF propio» sale de la **sección 8.6**, distinto para F2 y F3, para F4 a F6 y para F7 |
| 7 | Comprobación nueva: la **franja** con un equipo elegido y con cada vista de P. Cantó los dos desbordes; las fichas de modo pasan a «Planta» y «Azotea» y la franja aprieta márgenes |
| 8 | En la vista «solo azotea» no se enseñan los rótulos del comedor, la cocina ni el área de juegos |
| 9 | El rótulo del minuto 150 abre a la **derecha** de su punto: los rótulos admiten `lado` forzado, y las zonas vedadas lo respetan |

### Escena 5 · el cierre

Dos pasos, 0:30. Cuatro placas, una por escena del recorrido, y la línea que
pidió la auditoría de C2, con su sello:

> Uso del modelo: ver antes de intervenir: planificar la visita del contratista
> y capacitar al personal nuevo. **Propuesta · del grupo**

El primer paso no lleva rótulos: cuatro tarjetas en fila no caben en la zona
libre y se apilaban encima de las placas. Las cuatro escenas las nombra el
panel, en el mismo orden que las placas.

### `GUION_OPERACION.md`

Se genera desde `src/datos/guion.js` con `scripts/guion-operacion.mjs`, así que
no puede desviarse de lo que el modelo enseña. Lleva el reloj de cada paso
(**10:00 en total**), qué se ve, qué se dice de viva voz, qué teclas hacen
falta, qué NO se dice y qué hacer si algo falla. Sustituye a `GUION_HABLADO.md`,
que era de C3.

### Medición

| | |
|---|---|
| Texto más pequeño a 1280 × 720 | **24,0 px** |
| Textos por debajo de 24 px · desbordes · choques | **0 · 0 · 0** |
| Componentes tapados por el panel | **0** |
| Fichas revisadas · con contenido fuera | **10 · 0** |
| Errores de consola | **0** |
| Pasos sin dibujo 2D al bloquear WebGL | **0** |

| escena | llamadas de dibujo | triángulos |
|---|---|---|
| 1 | 98 | 18 586 |
| 2 | 40 | 506 |
| 3 | 13 | 182 |
| 4 | 92 | 14 550 |
| 5 | 10 | 146 |

72 capturas `c4-…`: una por paso de las cinco escenas, las escenas 1 y 4 también
en oscuro, las cinco vistas 2D, la ayuda y la ficha.

---

## Primera parte: las correcciones que pidió la auditoría de C3

## A · Obligatorio

| # | qué pedía | qué se hizo |
|---|---|---|
| 1 | La ficha de equipo y la tecla P, que `DECISIONES_3D.md` exigía y no estaban | **Tab** y **Mayús+Tab** recorren los diez equipos en la escena 2, **Enter** abre su ficha y **Esc** la cierra. **P** alterna planta, azotea y las dos. Las tres están en la ayuda (H), y la franja dice qué equipo está elegido y qué vista está puesta |
| 2 | EV-02 con origen «placa» siendo que la placa no se pudo leer | `origen: 'nd'`. El sello dice **«No disponible»** y la nota, «placa cubierta de escarcha, no legible; identificado por descarte» |
| 3 | «al fondo» no está en el Word | Fuera. Queda «Las tres cámaras están en el pasillo de servicio» |
| 4 | El minuto 0 no es una cifra calculada | Sello **«Propuesta · tabla 12.5»**: la tabla da el criterio de alarma, no la hora. La franja del paso enseña además **«Ilustrativo»** |
| 5 | El minuto 150 no es una hora de llegada | «El contratista, en sitio **a más tardar** (máximo 2 h tras el reporte, anexo C)» |
| 6 | `MODOS_F1` decía «los seis de mayor NPR» y no lo era | Se usa el **núcleo** de la tabla 8.5 con su criterio escrito: **S′ = S − 1; entra si S′ × O × D ≥ 150 o S′ ≥ 9**. Da M02, M12, M16, M17, M25, M26, M30 y M31 |

### La ficha

Enseña, cada línea con su sello: modelo, serie, servicio, año, refrigerante,
**carga** (separada del refrigerante), datos eléctricos y capacidad (tabla 3.1 y
anexo A); la función y su criticidad (tabla 7.3); y los modos del AMEF con su
NPR, S, O, D y prioridad (tabla 8.5), separados en «sus modos» y «de la función
F1», con el criterio al pie.

La tabla 8.5 es de la **función** F1, no de cada equipo: el reparto por equipo
es nuestra lectura del nombre del componente y así se dice en el código. Los
equipos que no son de F1 muestran «Sin AMEF».

`capturas.mjs` **falla** si la ficha no se abre, si le falta cualquiera de esas
partes o si no se cierra con Esc. En C3 la captura de la ficha era idéntica a la
del paso 1 porque la ficha no existía; ahora eso no puede pasar sin que la
corrida se caiga.

### El criterio del núcleo de la 8.5

`scripts/prueba-modos.mjs` trae los 23 modos «en Acción» de la tabla con su S, O
y D, aplica el criterio y comprueba que da **exactamente** la lista de la escena.
Deja ver por qué M28 (NPR 162) y M21 (NPR 180) quedan fuera —S′ × O × D = 144—
y por qué M25, M30 y M31 entran aunque su NPR sea menor: por severidad.

## B · Visual

| # | qué se hizo |
|---|---|
| 7 | Comprobación nueva **punto de anclaje contra texto**. Encontró los dos casos de la auditoría y uno más. Los rótulos ahora se apartan de TODOS los puntos, no solo del suyo |
| 8 | Los hitos alternan ancla alta y baja: a 30 minutos de distancia las dos tarjetas ya no se tocan |
| 9 | Escena 3 recompuesta: la línea de tiempo manda el encuadre, con marcas de hora y punta de flecha; las cámaras llevan **puerta y manilla**, el congelador va en otro tono y el hito del contratista tiene el poste más alto. Sin añadir más texto |
| 10 | La tarjeta de residuos dice **«Los 3 más alejados de los 5 · con ruido»** cuando se salen más de los que caben; cuando caben todos, sigue diciendo «Residuos con ruido» |

También: los rótulos del 3D, el panel y la franja se esconden mientras hay una
capa encima (ayuda o ficha), que antes se leían a través.

## C · Entrega

- El HTML listo para descargar queda en
  **`/home/user/Creacion-de-Notepad/modelo-3d/Modelo3D_KFC_GrupoA.html`**.
- `MEDICIONES.md` registra las llamadas de dibujo y los triángulos por escena.

## Medición

| | |
|---|---|
| Texto más pequeño a 1280 × 720 | **24,0 px** |
| Textos por debajo de 24 px | **0** |
| Desbordes · choques · componentes tapados | **0 · 0 · 0** |
| Ficha de equipo | **bien** |
| Errores de consola | **0** |
| Pasos sin dibujo 2D al bloquear WebGL | **0** |

| escena | llamadas de dibujo | triángulos |
|---|---|---|
| 1 | 98 | 18 586 |
| 2 | 40 | 506 |
| 3 | 13 | 182 |
| 4 | 92 | 14 550 |

Datos personales: 0 nombres, 0 cédulas, 0 teléfonos, 0 correos, con el Word
leído desde fuera del repositorio.

Las capturas pasan a `c4-…` (64, con la de la ficha).

---

# CHANGELOG — compuerta C3 (anterior)

Escenas 2 y 3, la distribución «escenario completo» en las cuatro escenas, y
los tres detalles que pidió la auditoría de las correcciones de C2. Un commit.

## 1. Distribución «escenario completo»

Lo que pidió la auditoría, punto por punto:

| qué pedía | qué se hizo |
|---|---|
| El 3D a toda la pantalla, sin caja, sin bordes redondeados y sin margen | `#zona3d` y los dos lienzos ocupan `inset: 0` de los 1920 × 1080. El escenario ya no es una rejilla |
| Entorno en la paleta clara, no un rectángulo beige plano | Fondo en **degradado vertical** (#F6F5F0 arriba, #E4E1D6 abajo) pintado en un lienzo, más un **suelo grande** del tono de abajo que la niebla funde con el horizonte. De noche el degradado y la niebla son los de la luz nocturna |
| Panel flotante a la derecha, semitransparente, como mucho el 34 % del ancho | 640 px de 1920 = **33,3 %**, fondo al 90 % sobre el 3D |
| Franja delgada flotando encima | 72 px de alto, fondo al 86 % |
| Que el panel no tape el componente del que se habla | La cámara corre su centro con `setViewOffset` y además **abre** la ventana, y hay una comprobación nueva que falla si una zona protegida se solapa con el panel o la franja |
| Zonas protegidas que cubran también el panel y la franja | Los rótulos reciben una lista de **zonas vedadas** leída del DOM (panel, franja y rótulo fijo) y salen de ellas por el lado que menos los mueva |
| Escena 4: las dos tarjetas y el texto del paso, en el panel | Las tarjetas viven dentro de `#panel`. La enfriadora ocupa el centro de la pantalla y sus cámaras se acercaron de 13-14 a 10 unidades |
| Si no cabe a 24 px, una o dos frases y el resto al guion | Los pasos de la escena 4 muestran **dos frases**, y **una** en los de persistencia y veredicto, donde la tarjeta lleva además la lista de las N lecturas. Lo que no cabe está en `GUION_HABLADO.md`, generado desde los datos |
| La vista 2D con la misma estructura | El SVG pasa a `viewBox` 0 0 1920 1080 —sus unidades son las del diseño— y cada escena se encaja con un `translate` + `scale` en la **zona libre** que dejan el panel y la franja |

### Lo que costó que cupiera la escena 4

El panel da 966 px de alto y el contenido pedía 1 398. Medido pieza por pieza y
recortado donde no se pierde nada: nombre corto de la clase (el largo ocupaba
dos líneas), «una lectura, no un diagnóstico» en vez de la frase larga,
«confianza 0,34» con la explicación en el título emergente, el pie de la tarjeta
en una línea, las casillas de voto a 13 px de alto y una frase menos en los
pasos con lista de lecturas. Ningún texto baja de 36 px del diseño.

### Un color nuevo

`foco` (#1D6E8B): **de lo que habla el paso**. Hacía falta uno: el ámbar es
alarma, el morado es lo que señala el modelo, el verde es acierto y el rojo es
alta presión. Está en la ayuda con los demás.

## 2. Escena 2 · el local

Seis pasos: el local y sus zonas, las tres cámaras, la azotea despiezada, las
líneas de refrigerante, la criticidad y los modos del AMEF.

- Toda la geometría sale de `src/datos/plano.js`, que sigue en `provisional`:
  **ninguna coordenada escrita a mano** en la escena. La franja lo dice en cada
  paso.
- El local mide 24 × 16 m y se dibuja a **0,28 unidades por metro**, para que
  las cámaras del recorrido trabajen a las mismas distancias que en el resto.
- La azotea sube 5,2 m en el despiece y **las líneas de refrigerante se
  rehacen** para seguir uniendo los dos extremos de verdad; las anclas de los
  rótulos también.
- EV-01 y EV-03 llevan el rótulo «cámara no confirmada», que es lo que dice la
  tabla 3.1. EV-02 dice «placa no legible».
- Datos: tabla 3.1 y anexo A (los diez equipos), tabla 7.3 (criticidad) y tabla
  8.5 (los seis modos de mayor NPR de F1). Todo en `src/datos/equipos.js`.

## 3. Escena 3 · antes y después

Cinco pasos: hoy de noche, el aviso, la respuesta, el margen y la trazabilidad.

- **El «antes» es cualitativo**: no hay curva ni temperaturas, porque el local
  no registra temperatura. El sello del dibujo es «ilustrativo» y el paso lo
  dice.
- **El margen de 4 horas NO se atribuye al congelador.** El informe lo da para
  las cámaras de media temperatura con cama de hielo; el producto congelado se
  traslada a otra sucursal. El rótulo y la frase lo dicen así.
- Los tiempos: 0 min (corriente cero en los ventiladores de EV-02, M16, tabla
  12.5), 30 min de retardo (tabla 12.5), 90 min de confirmación y contención
  (meta de 60 min de respuesta, sección 12.6) y 2 h para el contratista
  (anexo C). El margen son 240 min.
- P1: orden de trabajo → bitácora → indicador «Visitas con orden de trabajo
  completa», meta 100 % (tablas 12.5 y 12.6).
- Las personas se nombran por su rol en todo el archivo.

## 4. Los tres detalles de 85bab63

| # | qué se hizo |
|---|---|
| 1 | Paso 10 con **R**: «Sin ruido se sale uno solo: el split del condensador, que sí es de su firma». Comprobado con el motor: 1,0973 contra una banda de 0,8458, y es el único que se sale |
| 2 | Cuando el tiempo sale de repetir, la tarjeta añade **«media de 50 repeticiones»** |
| 3 | El **morado** del anillo está en la ayuda (H), en una tira de colores con los demás |

## 5. Cuatro huecos más tapados en las comprobaciones

Cada uno se verificó rompiendo el archivo a propósito:

- **una tarjeta de rótulo encima de otra**: sus líneas se intercalaban y ninguna
  caja de tinta se solapaba, así que no saltaba nada;
- **el panel tapando un componente protegido**: comprobación nueva, con las
  zonas que da `window.__modelo.zonas()`;
- **la ayuda (H)**: no se miraba si su contenido se salía, y la columna de
  colores quedaba cortada por abajo;
- **lo que un contenedor recorta**: ahora las cajas se cortan contra sus
  antepasados con `overflow`, que es lo que de verdad se ve.

Y dos reglas que afinaron para no cantar falsos: un texto **dentro** de un
cuerpo y una forma **dentro** de otra ya no son choque (el nombre de una zona en
su rectángulo; las cámaras dentro del pasillo de servicio).

## 6. Medición

| | |
|---|---|
| Texto más pequeño en la captura a 1280 × 720 | **24,0 px** |
| Textos por debajo de 24 px | **0** |
| Desbordes | **0** |
| Choques | **0** |
| Componentes tapados por el panel | **0** |
| Errores de consola | **0** |
| Pasos sin dibujo 2D al bloquear WebGL | **0** |

| escena | llamadas de dibujo | triángulos |
|---|---|---|
| 1 (referencia de la auditoría de C1) | 98 | 18 586 |
| 2 | 40 | 506 |
| 3 | 7 | 110 |
| 4 | 92 | 14 550 |

Las escenas 2 y 3 cuestan **mucho menos** que la 1, que en la laptop de la
sustentación dio 60 fps. Los fps de este contenedor no sirven de referencia:
rasteriza por CPU y varían entre corridas del mismo archivo.

Las capturas pasan a llamarse `c3-…`: son 63, una por paso de las cuatro
escenas, las escenas 1 y 4 también en oscuro, las cuatro vistas 2D y la ayuda.
Las de C1 y C2 se quitan porque enseñaban la distribución anterior; están en el
historial de git.

## 7. Datos personales

Comprobado antes del commit con `scripts/buscar_datos_personales.py`, con el
Word leído desde fuera del repositorio:

| | |
|---|---|
| Nombres de persona del Word | **0** |
| Cédulas | **0** |
| Teléfonos | **0** |
| Correos | **0** |

## 8. Fuera de alcance en C3

- Escena 5 (cierre) y el `GUION_OPERACION.md`: son de C4.
- El plano real: `PLANO.meta.estado` sigue en `'provisional'`.

---

# CHANGELOG — compuerta C2 (anterior)

Escena 4 (FDD en vivo) con el motor 1.0.1, más las seis correcciones que pidió
la auditoría de C1. Luego, en un segundo commit, las seis correcciones que pidió
la auditoría de C2; están al final, en «Las correcciones de C2».

## Las correcciones de C1

| # | qué pedía | qué se hizo |
|---|---|---|
| 1 | Vista 2D: sellos sobre «Punto N», rótulo inferior encima de las fichas, tuberías cruzando los nombres, «1965,8» sin separador, compresor con cara de botón de reproducir, rótulo fijo duplicado sin WebGL, y una comprobación de choques | **Reparto nuevo entero.** Ver abajo |
| 2 | «Disposición provisional» solo donde se dibuja PLANO; sin separador vacío | Cada escena declara `usaPlano`. La franja se arma en JS con las partes que tienen contenido, así que no quedan separadores sueltos |
| 3 | Quitar el bulbo y el capilar de la válvula | Quitados. El Word no dice que la válvula sea termostática, y el bulbo estaba en la entrada del evaporador en vez de en la salida |
| 4 | fps solo con la tecla D | Oculto por defecto; **D** lo enciende y está en la ayuda |
| 5 | La ayuda se cortaba a 1280 × 720 | A **dos columnas**: caben las 12 teclas y los 9 sellos enteros |
| 6 | Paso 6 cita la tabla 5.4; los rótulos del paso 3 no tapan el compresor; `PCFShadowMap` | Hechos los tres. Los rótulos ahora respetan una **zona protegida** por paso: el componente del que se habla no se tapa |

### Detalle de la vista 2D

- **Reparto nuevo**: las cuatro fichas en las esquinas y el circuito **entero**
  en la columna central (x 348…832), así que ninguna ficha puede taparlo. Los
  cuatro tramos de tubería son verticales; los horizontales son los propios
  serpentines.
- Los **sellos pasan debajo** de los tres valores, no encima del título.
- El **rótulo fijo** sube a la banda superior. Dentro del lazo no cabía: su
  primera línea mide 420 unidades y el hueco entre montantes da 400. Se parte
  por la coma en dos líneas.
- Los nombres del compresor y la válvula van **dentro del lazo**, donde no pasa
  ninguna tubería.
- **Separador de millares**: el problema no era que faltara, sino que U+202F
  mide **4 px** en Manrope a cuerpo 40 y no se lee. Medido en el navegador. Se
  cambió por U+2009, que mide 8 px. Afecta también a los rótulos del 3D.
- El **compresor** es ahora un círculo con un trapecio que se estrecha hacia la
  descarga, que es el símbolo del compresor, y no un triángulo.
- **Sin WebGL ya no se duplica el rótulo**: `ui.pintarPaso` ponía `display` y
  deshacía lo que `aplicarModo` acababa de decidir. Ahora solo marca si hay
  rótulo y quien decide es `aplicarModo`. Probado bloqueando WebGL.

### La comprobación de choques

`scripts/capturas.mjs` compara ahora, en cada pantalla:

- todas las cajas de texto visibles **entre sí**;
- las del SVG **contra el trazo de las tuberías**, muestreado cada 6 unidades;
- las **fichas y los rótulos contra las formas** de los componentes;
- el **texto que se sale de su bloque** (contención, no solape).

Dos decisiones de medida que importan, las dos comprobadas contra el navegador:

1. En el SVG se mide la **tinta** (`measureText`), no la caja em de `getBBox()`:
   con la caja em, dos líneas seguidas de una ficha «chocaban» siempre.
2. Los elementos **en línea** se saltan: su rectángulo es la caja de línea, más
   alta que la tinta, y no pintan fondo.

La comprobación se probó rompiendo el archivo a propósito: con el sello largo
restaurado salta con «texto que se sale de su bloque», y con el arreglo pasa.

## La escena 4

| | |
|---|---|
| Motor | **1.0.1**, pegado en línea y **sin modificar**, desde `proyecto-fdd/entrega_3d/` |
| `fdd-modelo.js` | sha256 `4b8acc05394f402eb0cae1c96b01f71ad5798d1f6140b459860290fd223c6254` |
| `fdd-motor.js` | sha256 `9ca358b3595d2f8033f43a522ca6b49673672c2c4def3412c3383ad731eaa163` |
| `fdd-escenarios.js` | sha256 `4fcfa33c868e09b8887f4d8a599a54e1a9b31713bca9e2977ed40242dfcc1c68` |
| Archivo final | 9,31 MB (0,58 del paquete, 8,58 del modelo FDD) |

No se copió el motor dentro de `modelo-3d/`: se lee de su sitio al construir y
se anota el SHA-256 de cada archivo, que es lo que permite comprobar que es el
mismo que aprobó la auditoría. Así no se duplican 9 MB en el repositorio.

### Lo que la escena cumple, punto por punto

- **Otra máquina**, con la franja fija «Enfriadora de 100 TR con R-134a,
  simulada; no es el equipo del KFC» en **todos** sus pasos: compresor de
  tornillo, condensador de aire con ventiladores, evaporador de carcasa y tubos
  con su circuito de agua y válvula de expansión. Sin marca.
- **Los 13 sensores** van montados en su sitio. Su posición sale de
  `FDD.sensores()[k].ubicacion`: ese texto es el contrato y no se copia al
  código del dibujo.
- Se **encienden en ámbar** los sensores que forman un residuo con
  `fuera_de_banda = true`, leídos de `residuos[].sensores`.
- El panel muestra **solo los residuos fuera de banda**, con su nombre, unidad,
  valor `con_ruido`, ▲/▼ y **✓** cuando el signo coincide con el que predice la
  física de la clase verdadera.
- **No se presenta `sensores[].medido`** en ningún sitio.
- **100 casillas** con `diagnostico.votos` (votos duros, suman 100), rotuladas
  «100 votos». La confianza se rotula «confianza (media de los árboles)» y
  nunca como probabilidad. El **tiempo de cálculo se mide en vivo**.
- **Nunca una clase como diagnóstico con una sola lectura**: el paso de lectura
  la rotula «una sola lectura: todavía no es un diagnóstico», y la orden solo
  sale del paso de persistencia cuando las N coinciden.
- **El 0,5835 no aparece** en esta escena. Solo se citan cifras del bosque que
  está votando en pantalla, y la tabla I.4 se cita diciendo que es de la
  variante con pesos por clase.
- **Funciona sin WebGL**, comprobado bloqueando WebGL antes de cargar: las dos
  tarjetas son HTML y salen completas (100 casillas, la clase, los residuos), y
  la vista 2D dibuja la enfriadora con su propio lienzo **vertical**, con el
  componente señalado en ámbar y los sensores encendidos.

### Teclas nuevas

**Q** sano · **W** condensador sucio · **E** incipiente · **R** ruido sí/no (en
el incipiente) · **T** carga 0,30 · **Y** reserva · **N** alterna N = 3 / N = 5.
El avance con → **salta los pasos de reserva**: a ellos se llega con su tecla.

## Decisiones que conviene mirar en la auditoría

1. **Las tarjetas del FDD no van encima del 3D**, sino a su lado: en la escena 4
   la zona se parte en 714 px de 3D y 560 px de tarjetas. La regla del prompt es
   que sobre el 3D no va nada salvo rótulos.
2. **Los 13 sensores no llevan etiqueta de texto.** El prompt pedía «etiquetas
   pequeñas en gris», pero trece textos a 36 px (24 px en el proyector) no caben
   sobre una máquina de 714 px de ancho, y la regla del tamaño es absoluta. Se
   resolvió así: punto gris para los trece, **ámbar y más grande** para los
   encendidos, y el nombre de los sensores de cada residuo en su título
   emergente. Si se prefiere, se pueden rotular los encendidos (máximo 4) en C4.
3. **La tarjeta de residuos muestra tres**, los que más se salen de su banda; el
   encabezado dice cuántos hay en total («4 de 11»). A 36 px no caben más.
4. **La confianza se rotula solo en el paso de una lectura.** En los de
   persistencia lo que decide es si las lecturas coinciden, y repetir la
   confianza de la primera despistaba y desbordaba la tarjeta.
5. Los **distintivos de modo** («Vista 2D de respaldo», «Animaciones en pausa»)
   se movieron del 3D a la franja: encima del 3D chocaban con las fichas de la
   vista 2D.

## Comprobaciones

| | |
|---|---|
| Texto por debajo de 24 px en la captura a 1280 × 720 | **0** (el más pequeño mide 24,0 px) |
| Contenido que se sale de su caja | **0** |
| Choques entre textos, tuberías y formas | **0** |
| Errores de consola | **0** |
| Validador del plano | consistente |
| Carga | **1 216 ms** (presupuesto: menos de 3 000 ms) |
| Pasos capturados | 24, los de escena 1 y 4 también en tema oscuro |

Durante esta compuerta las comprobaciones encontraron, y se corrigieron:

- unidades (`<small>`) a 30 px del diseño, por debajo del mínimo legible;
- el distintivo de la vista 2D encima de una ficha de la vista 2D;
- un `width: auto` que no funcionaba sobre el `<canvas>` porque es un elemento
  reemplazado y usa su ancho intrínseco, así que las tarjetas quedaban ENCIMA
  del 3D en vez de a su lado;
- y el más grave, que no encontró ningún script sino la prueba sin WebGL:
  **`pintarFDD` salía antes si no había 3D**, así que sin WebGL las dos
  tarjetas quedaban en blanco. Justo en el caso para el que se hicieron en
  HTML. Ahora las tarjetas se pintan siempre y solo el resaltado 3D va
  protegido.

La comprobación de choques creció en esta compuerta con dos reglas más: **texto
fuera del lienzo** del SVG y **texto fuera de su bloque**. Las dos saltaron con
defectos reales antes de corregirlos.

## Rendimiento

| escena | llamadas de dibujo | triángulos |
|---|---|---|
| 1 (referencia de la auditoría) | 96 | 18 536 |
| **4** | **90** | **14 500** |

La escena 4 cuesta **menos** que la 1, que en la laptop de la sustentación dio
60 fps. Los fps de este contenedor no sirven de referencia: rasteriza por CPU.

La escena 1 bajó de 98/19 186 a 96/18 536 al quitar el bulbo y el capilar de la
válvula (corrección 3).

## Datos personales

Comprobado antes del commit con `scripts/buscar_datos_personales.py`:

| | |
|---|---|
| Nombres de persona del Word | **0** |
| Cédulas | **0** |
| Teléfonos | **0** |
| Correos | **0** |

El Word se leyó desde fuera del repositorio y no se ha copiado dentro.

## Las correcciones de C2

| # | qué pedía | qué se hizo |
|---|---|---|
| 1 | En los pasos «falla» la tarjeta «El modelo» mostraba el rechazo de la carga 0,30 | Esos pasos tienen su propia rama: solo dicen que **todavía no hay lectura**. El texto del rechazo sale **únicamente** en el caso de carga 0,30. Comprobado en los cuatro pasos |
| 2 | Con **R** cambiaban los votos pero no la tarjeta de residuos, ni el panel, ni la franja | Todo lo visible cambia a la vez. `modosActuales()` se calcula **antes** de pintar: cuando lo ponía `aplicarModo`, que corre al final, la franja iba un paso por detrás |
| 3 | «no los que delatan al condensador» es falso: la relación de presiones está en la firma de `condensador_sucio` | Reescrito: de los tres, **solo la relación de presiones** es de la firma del condensador; los otros dos son del lado del evaporador |
| 4 | El condensador sucio se pintaba de ámbar, el color de la alarma | La falla **se ve**: aletas más oscuras y ventiladores más lentos, en proporción a la severidad. El ámbar queda para sensores y residuos fuera de banda, y **lo que señala el modelo lleva anillo**, verde si acierta y morado si no |
| 5 | Con N = 5 el panel seguía diciendo «las tres» | `conN()` sustituye `{N}` por la palabra del N activo, en el panel y en la tarjeta |
| 6 | Menores: «0,00 ms»; «paso 13 de 15» contando los de reserva; «—» como unidad de la relación de presiones; los puntos de sensor pisando «Condensador» y «Evaporador» en 2D; el texto del paso 13 | Los cinco. El detalle de cada uno, abajo |

### El tiempo de diagnóstico

El reloj del navegador en un archivo local no baja de ~0,1 ms, así que una sola
llamada daba 0 y la tarjeta escribía «0,00 ms». Primero se puso «menos de 0,01
ms», pero ese texto **desbordaba la tarjeta por 99 px** (medido). Ahora, cuando
la medida cae por debajo de lo que el reloj resuelve, se repite el diagnóstico
**50 veces y se divide**: lo que se muestra sigue siendo una medida. Los once
pasos con votos dan entre 0,01 y 0,90 ms. `diagnosticar` no cambia nada, así que
repetirlo es seguro.

### El plano 2D, otra vez

La corrección 6 pedía añadir los puntos de sensor a la comprobación de choques.
Al añadirlos salió que **la vista 2D de la escena 4 no se estaba midiendo**: el
recorrido entraba en 2D una sola vez, en el paso 5 de la escena 1. Ahora se
recorren **todos los pasos en 2D, en los dos temas**. Eso destapó cuatro
defectos más, ninguno visible razonando:

1. **Todo el texto 2D estaba por debajo del piso de 24 px.** El lienzo vertical
   se dibuja a k = 0,587, así que 36 unidades son 21,1 px. Subido a 42-44
   unidades; el mínimo de toda la pantalla es ahora **24,0 px**.
2. Con las letras más grandes, el rótulo fijo **ya no cabía** entre las dos
   fichas de arriba (545 unidades contra 504). El lienzo tenía holgura vertical
   de sobra — 1180 × 760 se dibuja limitado por el ancho y a esa escala caben
   1040 unidades de alto —, así que pasa a **1180 × 900**, el rótulo fijo ocupa
   una banda a todo lo ancho y el título cabe entero en una línea.
3. Al bajar el circuito 78 unidades, **dos tramos de tubería se quedaron con los
   extremos viejos** y desaparecían detrás del condensador. No lo ve ninguna
   medición: se vio mirando la captura.
4. La entalpía más larga, «353,825 kJ/kg», **no cabía en la ficha**; la ficha
   pasa de 316 a 360 unidades de ancho.

### Tres huecos tapados en la comprobación de choques

Cada uno se verificó rompiendo el archivo a propósito y comprobando que el
detector lo canta:

- **texto contra punto de sensor** — lo que pedía la corrección 6;
- **texto contra el cuerpo de un componente** — el rótulo «Compresor» se metía
  dentro del círculo del compresor y las formas solo se comparaban entre ellas;
- **texto tapado por una ficha** — «Compresor» y «Válvula» quedaron detrás de
  dos fichas opacas; el texto que pertenece a la ficha sigue sin contar.

### Un texto que se contradecía

En el paso de la máquina **sana**, la tarjeta decía «la máquina ya falla, pero
nadie ha mirado todavía» mientras el panel de al lado decía que está sana. El
texto sale ahora del estado real del paso. No estaba en la lista de la
auditoría; se vio al revisar la captura.

### Pruebas

`scripts/prueba-escena4.mjs` cubre las seis correcciones y el texto del paso
sano. Última corrida: **todas las comprobaciones pasan**, sin errores de
consola.

## Fuera de alcance en C2

- Escenas 2, 3 y 5.
- El plano real: `PLANO.meta.estado` sigue en `'provisional'`.
