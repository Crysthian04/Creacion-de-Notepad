# Mediciones — compuerta C11

Medido con Chromium y Playwright sobre `Modelo3D_KFC_GrupoA.html` abierto por
`file://`, sin servidor y sin red. Lo genera `scripts/capturas.mjs`.

## Tamaño del archivo

| | |
|---|---|
| `Modelo3D_KFC_GrupoA.html` | 10.196.112 bytes (9,72 MB) |
| three.js incrustado | r184, del proyecto de referencia |
| Fuentes incrustadas | 5 archivos woff2, subconjunto latin (84 kB) |

## Carga

| | |
|---|---|
| Tiempo hasta que la escena responde | **3685 ms** |
| Presupuesto del prompt | menos de 3 000 ms |
| Veredicto | **NO cumple** |

## La barra de navegación

107 comprobaciones: se pulsan las cinco escenas, cada
número de paso de cada escena, los cinco casos de la escena 4, ruido, N y las
tres vistas de la escena 2, y se mira que el estado haya cambiado, que la marca
quede en el botón que toca y que ningún botón se quede con el foco. Además se
pulsa **en el 3D**, encima de RF-01, para ver que abre su ficha.

**Resultado: todas pasan.**


## Coste de dibujo por escena

La escena 1 es la referencia que midió la auditoría de C1. Las escenas 2 a 4 no
deben bajar de 30 fps en la laptop de la sustentación; aquí se comparan sus
llamadas de dibujo y sus triángulos, que es lo que se puede medir sin GPU.

Presupuesto de C5: **150 llamadas de dibujo** y
**60.000 triángulos**
por escena. El medidor falla si una escena se pasa.

Se mide el paso MÁS CARO de cada escena, con las animaciones encendidas.

| escena | pasos | llamadas de dibujo | triángulos | geometrías | dentro del presupuesto |
|---|---|---|---|---|---|
| 0 | 1 | 75 | 3946 | 226 | sí |
| 1 | 7 | 110 | 22.182 | 226 | sí |
| 2 | 7 | 110 | 22.182 | 226 | sí |
| 3 | 6 | 99 | 6638 | 215 | sí |
| 4 | 17 | 127 | 25.003 | 225 | sí |

## Coste del mobiliario (C6 · D)

Muebles, luminarias, cocina y las dos farolas del estacionamiento. Se mide en
el paso más caro de cada escena: con el mobiliario y sin él. Tope: **+25
llamadas de dibujo** y **+15.000 triángulos** por escena. La escena 4 no lleva
mobiliario en el edificio de fondo.

| escena | llamadas del mobiliario | triángulos del mobiliario | dentro del tope |
|---|---|---|---|
| 0 | 2 | 48 | sí |
| 1 | 12 | 3176 | sí |
| 2 | 12 | 3176 | sí |
| 3 | 12 | 3176 | sí |
| 4 | -1 | -96 | sí |

## Fotogramas por segundo

| resolución | fps |
|---|---|
| 1280 × 720 | **3** |
| 1920 × 1080 | **3** |

Medidos durante 2 s con las animaciones encendidas, en el paso 1 de la escena 1.
Chromium sin aceleración por hardware en este contenedor, así que en la laptop
con Chrome deberían ser iguales o mejores.

Este número **varía entre corridas del mismo archivo** según lo cargado que esté
el contenedor: en C2 dio 12 y en las correcciones de C2 dio entre 7 y 9, con las
mismas llamadas de dibujo y los mismos triángulos. No es un cambio de la escena;
por eso la comparación entre escenas se hace con la tabla de arriba, que no
depende de la máquina.

## Tamaño de letra en la captura a 1280 × 720

La regla es que ningún texto baje de 24 px en la captura a 1280 × 720.
Medido en el navegador, no deducido del CSS: se recorre cada elemento con texto
visible y se multiplica su `font-size` por la escala del escenario (y por la del
`viewBox` en el SVG de respaldo).

| | |
|---|---|
| Textos medidos | 8385 en 148 pantallas |
| Texto más pequeño encontrado | **24,0 px** |
| Por debajo de 24 px | **ninguno** |

Cumple.

## Contenido que se sale de su caja

Se recorre cada hijo del panel y de la franja y se compara con el rectángulo de
su contenedor. Un texto cortado por el borde no se ve en la sustentación.

| | |
|---|---|
| Elementos desbordados | **ninguno** |

Cumple.

## Ficha de equipo

Se revisan las **10** fichas, una por equipo:
ninguna se sale de su caja.

### La que se captura

Se abre con Tab (elegir) y Enter, y se cierra con Esc. La corrida FALLA si no
aparece o si le falta algo de lo que tiene que enseñar.

| | |
|---|---|
| Se abrió | **sí** |
| Equipo | RF-01 · Condensadora de baja temperatura
tabla 3.1 y anexo A |
| Modelo, refrigerante, carga y datos eléctricos | sí |
| Función y criticidad (tabla 7.3) | sí |
| Modos del AMEF con su NPR (tabla 8.5) | sí |
| Criterio del núcleo de la 8.5 | sí |
| Sellos de origen a la vista | 9 |
| Cierra con Esc | sí |

## La franja con un equipo elegido

| vista | desbordes |
|---|---|
| ambas | 0 |
| planta | 0 |
| azotea | 0 |

## Componentes tapados por el panel flotante

El panel flota encima del 3D, así que puede taparle al público justo aquello de
lo que se está hablando. En cada paso se compara dónde cae cada componente que
el paso declara como protegido con dónde están el panel y la franja.

| | |
|---|---|
| Componentes tapados | **0** |
Ninguno.

## Choques entre textos y contra las tuberías

Se comparan todas las cajas de texto visibles entre sí, y las del SVG de
respaldo contra el trazo de las tuberías, muestreado cada 6 unidades. Se
ignoran los pares padre/hijo y se deja 2 px de holgura.

| | |
|---|---|
| Choques | **ninguno** |

Cumple.

## Validador del plano

| | |
|---|---|
| Consistente | **sí** |
| Errores | 0 |
| Avisos | 3 |

- EV-01: cámara no confirmada (Vegetales o pollo (no confirmado))
- EV-03: cámara no confirmada (Vegetales o pollo (no confirmado))
- el plano es provisional: las medidas y posiciones no son del levantamiento

## Reloj de día y noche y visita con A en pausa (C10 · C1, C9 · B3)

- C10 · C1, reloj global de 60 s: puesto a los 30 s (fase 0,750, de noche),
  se va a la escena 3 y se vuelve: la Apertura sigue en 0,750
  (no se reinicia). Con A, el reloj se queda en 30 s. G (C11 · A): reloj
  47,5 s, el principio del día (fase 0,029, justo
  después del amanecer); 20 s después, noche 0; 27 s después, noche
  0,40 (atardece). Con animaciones, en 1,5 s avanza
  1,28 s (en este contenedor, más lento que el real).
- Visita, paso con segundo plano, animaciones en pausa: el primer → deja el paso
  donde estaba y lleva la cámara al puesto;
  el segundo avanza 1 paso.
- La portada en el iframe se mide en `prueba-iframe` con marcas de tiempo
  del propio modelo (ver su salida).

## El bosque del modelo (C9 · A)

- Abetos: 100 (uno por árbol del modelo), de 713 a
  1 259 nodos; altura de 5,13 a
  9,06 unidades (proporcional a los nodos).
- El ciclo del cielo, en el paso «El bosque del modelo»:
  - atardecer: fase 0,49, noche 0,33, aurora no (`c11-e4-bosque-atardecer.png`)
  - noche: fase 0,75, noche 1,00, aurora sí (`c11-e4-bosque-noche.png`)
  - amanecer: fase 1,01, noche 0,33, aurora no (`c11-e4-bosque-amanecer.png`)
- Tarjeta de un abeto al pasar el ratón: «Árbol 37 de 100 · 1 033 nodos · profundidad 16 · vota: Compresor desgastado (lectura 1 de 1)» (`c11-e4-tarjeta-abeto.png`).

### Paleta de las clases (CIEDE2000)

| tema | par más cercano | 2.º | 3.º | sano / carga baja | contra el panel |
|---|---|---|---|---|---|
| claro | condensador_sucio / restriccion_linea_liquido: 11,7 | caudal_agua_bajo / sobrecarga: 13,8 | txv_restringida / txv_sobrealimenta: 14,7 | 49,5 | sin lectura: 23,4 |
| oscuro | condensador_sucio / restriccion_linea_liquido: 11,7 | caudal_agua_bajo / sobrecarga: 13,8 | txv_restringida / txv_sobrealimenta: 14,7 | 49,5 | restriccion_linea_liquido: 34,0 |

Sano es #357F3E (verde de abeto) y carga baja #C0623F (terracota).

## Legibilidad de noche (C10 · C3)

Reloj a los 30 s (plena noche, con aurora). En tema claro, todas las lecturas de
los pasos de lectura y de persistencia (16 capturas); en oscuro, la del
primer paso. En cada captura, una rejilla sobre la zona libre: donde lo primero
que se ve es una copa, se lee el color del píxel; por clase, la mediana. Lo
mismo con las barras. Contra el fondo nocturno y entre clases, en CIEDE2000. Se
exige 10 o más contra el fondo y 5 o más entre clases.

### Tema claro (`c11-e4-noche-claro.png`)

Fondo: horizonte #1b2b42, cielo #050b18.

| qué | muestras | color leído | ΔE contra el horizonte | ΔE contra el cielo |
|---|---|---|---|---|
| restriccion_linea_liquido | 103 | #497780 | 28,1 | 35,5 |
| txv_restringida | 38 | #9e6b81 | 35,5 | 41,0 |
| sano | 321 | #32773e | 39,8 | 41,5 |
| sobrecarga | 70 | #96a06a | 53,2 | 56,0 |
| carga_baja | 3 | #9f5a3f | 38,0 | 40,5 |
| condensador_sucio | 452 | #3a779e | 26,5 | 35,8 |
| incrustacion_evaporador | 89 | #9a7857 | 40,4 | 43,9 |
| txv_sobrealimenta | 6 | #aa94a2 | 43,9 | 50,2 |
| incondensables | 2 | #6e9ca9 | 41,1 | 48,6 |
| barras dentro de su banda | 84 | #2e7c4f | 38,6 | — |
| barras fuera de su banda | 48 | #d78224 | 54,7 | — |

Mínimo contra el fondo: **26,5**. Par de clases más cercano: restriccion_linea_liquido / condensador_sucio, **11,1**.

### Tema oscuro (`c11-e4-noche-oscuro.png`)

Fondo: horizonte #121d2d, cielo #03070f.

| qué | muestras | color leído | ΔE contra el horizonte | ΔE contra el cielo |
|---|---|---|---|---|
| restriccion_linea_liquido | 34 | #49767f | 31,0 | 35,4 |
| txv_restringida | 9 | #a06b80 | 38,7 | 42,0 |
| sano | 8 | #32713c | 38,7 | 38,5 |
| barras dentro de su banda | 5 | #2e7c4f | 39,8 | — |
| barras fuera de su banda | 4 | #d78224 | 56,0 | — |

Mínimo contra el fondo: **31,0**. Par de clases más cercano: restriccion_linea_liquido / sano, **24,1**.

## Franja: ningún sello recortado (C11 · C)

Cada sello y cada texto de la franja, en 152 medidas (todos los pasos, los dos
temas, con animaciones y en pausa): **ninguno recortado**
(scrollWidth contra clientWidth, y dentro de la franja). Si no cabe, se acorta
la nota de la derecha («Provisional, no a escala», «En pausa»…) y, si aun así no
cabe, los sellos bajan a una segunda línea; el sello, nunca.

## Tarjetas y panel (C10 · B)

- Tarjetas apagadas (L), escena 2 paso 5: tarjetas a la vista 0, puntos 3 (`c11-tarjetas-apagadas.png`).
- Un clic en el punto de RF-01: se abre «RF-01» y solo esa; otro clic la cierra (`c11-tarjetas-una.png`).
- Al pasar a la escena 4 siguen apagadas; rótulo fijo a la vista, franja con sellos a la vista, leyenda del bosque a la vista.
- Panel plegado (J): mide 84 px de diseño; la zona libre llega a 1780 (el panel empieza en 1804) (`c11-panel-plegado.png`).
- Vista 2D: 0 fichas con las tarjetas apagadas y 1 tras un clic en el punto 1 (`c11-tarjetas-2d.png`).

## Errores de consola

Ninguno.

## Capturas

38 pasos en tema claro, las escenas 1 y 4 también en oscuro, más la
vista 2D de respaldo (2 temas) y la ayuda. Todas a 1280 × 720, en `capturas/`.

- `c11-e0p1-claro.png`
- `c11-e1p1-claro.png`
- `c11-e1p2-claro.png`
- `c11-e1p3-claro.png`
- `c11-e1p4-claro.png`
- `c11-e1p5-claro.png`
- `c11-e1p6-claro.png`
- `c11-e1p7-claro.png`
- `c11-e2p1-claro.png`
- `c11-e2p2-claro.png`
- `c11-e2p3-claro.png`
- `c11-e2p4-claro.png`
- `c11-e2p5-claro.png`
- `c11-e2p6-claro.png`
- `c11-e2p7-claro.png`
- `c11-e3p1-claro.png`
- `c11-e3p2-claro.png`
- `c11-e3p3-claro.png`
- `c11-e3p4-claro.png`
- `c11-e3p5-claro.png`
- `c11-e3p6-claro.png`
- `c11-e4p1-claro.png`
- `c11-e4p2-claro.png`
- `c11-e4p3-claro.png`
- `c11-e4p4-claro.png`
- `c11-e4p5-claro.png`
- `c11-e4p6-claro.png`
- `c11-e4p7-claro.png`
- `c11-e4p8-claro.png`
- `c11-e4p9-claro.png`
- `c11-e4p10-claro.png`
- `c11-e4p11-claro.png`
- `c11-e4p12-claro.png`
- `c11-e4p13-claro.png`
- `c11-e4p14-claro.png`
- `c11-e4p15-claro.png`
- `c11-e4p16-claro.png` (paso de reserva)
- `c11-e4p17-claro.png` (paso de reserva)
- las escenas 1 y 4, además, en tema oscuro (`-oscuro.png`)
- `c11-respaldo2d-e1-claro.png` y las de las escenas 2, 3 y 4 (sin WebGL)
- `c11-ayuda-claro.png`
