# CHANGELOG — compuerta C5a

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

## Lo que la medición encontró, y que no estaba en la lista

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

## Datos personales

Antes del commit se pasó `scripts/buscar_datos_personales.py` sobre todo
`modelo-3d/`, incluido el HTML construido y los nombres de los archivos.

**Resultado: limpio.** Ni cédulas, ni teléfonos, ni correos. Los **nombres** no
se pudieron comprobar porque el Word del informe no está en este entorno (se lee
solo desde el adjunto, fuera del repositorio); en el texto que se escribió en
esta compuerta no aparece ninguna persona, y a las que se mencionan se las
nombra solo por su rol («supervisor de mantenimiento»).

## Fuera de alcance en C5a

- Las escenas 1, 3, 4 y 5 dentro del edificio: van en **C5b**.
- `GUION_OPERACION.md` regenerado con el paso nuevo: va en **C5b**.
- El plano real: `PLANO.meta.estado` sigue en `'provisional'`.
- Las medidas de altura del edificio: **no están medidas** y se dice.
