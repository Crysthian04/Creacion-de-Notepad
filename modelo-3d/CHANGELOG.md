# CHANGELOG — compuerta C1

Esqueleto del modelo 3D y escena 1. Un solo commit, como se pidió.

## Qué entra

| | |
|---|---|
| `Modelo3D_KFC_GrupoA.html` | un solo archivo, sin internet, abre con doble clic |
| three.js | **r184**, del proyecto `recorrido-3d/vendor/` de la rama `mantenimiento-sistemas-refrigeracion-aire-acondicionado` |
| Fuentes | Source Serif 4 (400, 600) y Manrope (400, 600, 700), subconjunto **latin**, del registro de npm (`@fontsource/*`), incrustadas en base64 |
| Escenas | 1 completa (6 pasos). Las 2 a 5 responden a su tecla y dicen en qué compuerta llegan |

## Lo que pedía C1, punto por punto

- **Escalado**: diseño de 1920 × 1080 escalado uniforme a la ventana, como una
  diapositiva. El 3D se dibuja a la resolución real con densidad limitada a 2.
- **Teclas**: → · Espacio · AvPág · ← · RePág · 1–5 · H · A · F · V · K · C.
  Todas probadas en Chromium. Ningún paso necesita el ratón.
- **Temas**: objeto `TEMA` en `src/datos/tema.js`; **ningún otro archivo define
  un color**. K alterna. Claro por defecto (fondo `#F6F5F0`, texto `#192E3C`,
  tarjeta `#142B3A`) y oscuro. En los dos: alta `#C8102E`, baja `#1D9AB8`,
  alarma ámbar con ▲ y texto, cerrado verde con ✓. El rojo **no** se usa como
  alarma.
- **Respaldo 2D**: se comprueba WebGL al abrir y se escucha `webglcontextlost`.
  Si falla cualquiera de los dos, se pasa solo a una vista 2D en SVG con los
  mismos datos y las mismas teclas. **V** la fuerza.
- **Validador de `PLANO`**: comprueba zonas solapadas o fuera del local, cámaras
  fuera del local o más altas que el muro, puertas que no caben, equipos de
  azotea fuera de la azotea o solapados, y equipos que apuntan a una cámara
  inexistente. Si algo falla, **aviso visible en pantalla**. Probado contra un
  plano roto a propósito: detecta los cinco fallos que se le introdujeron.
- **Escena 1**: compresor → condensador → válvula → evaporador en 3D, con flujo
  animado, tubería roja en alta y azul en baja, y los estados 1 a 4 apareciendo
  paso a paso con P, T y h de la tabla 5.2. Rótulo fijo
  «Congelador RF-01 + EV-02, R-404A · presiones absolutas (calculado, tabla
  5.2)» y COP 2,04 (calculado, sección 5).

## Decisiones que conviene revisar en la auditoría

1. **La leyenda de sellos de la franja muestra como máximo tres**, los que
   aparecen en el paso, y un `+N` con el resto en el título emergente. A 36 px
   del diseño (24 px en el proyector) las nueve categorías no caben sin empujar
   fuera la posición y la nota del plano. **La lista completa está en la ayuda
   (H)**. Es la regla «lo que no quepa con ese tamaño no va en pantalla»
   aplicada a la propia leyenda.
2. **Las cifras del balance van en el panel, no sobre el 3D.** Tres cajas de
   rótulo a ese tamaño tapaban el circuito y repetían números que el panel ya
   decía. Sobre el 3D solo se rotula lo que señala un sitio: los puntos 1 a 4.
   El panel lleva su propia fila de sellos, «Origen de las cifras».
3. **El rótulo de los puntos no dice «abs.»**; lo dice el rótulo fijo de la
   escena. Con «abs.» la cifra se partía en dos líneas.
4. **`A` (animaciones) apaga también el dibujado**: sin animación y sin cámara
   en movimiento no se redibuja nada. Es una salida real si la laptop va justa
   el día de la sustentación. Comprobado: 0 llamadas de dibujo en 1,2 s.

## Comprobaciones

Todo lo de abajo lo produce `node scripts/capturas.mjs`, que falla con código
distinto de cero si algo no cumple. Los números están en `MEDICIONES.md`.

| | |
|---|---|
| Texto por debajo de 24 px en la captura a 1280 × 720 | **0** (el más pequeño mide 24,0 px) |
| Contenido que se sale de su caja | **0** |
| Errores de consola | **0** |
| Validador del plano | consistente |
| Carga | **793 ms** (presupuesto: menos de 3 000 ms). El valor de cada corrida está en `MEDICIONES.md` |
| Teclas | las 12, probadas |

El empaquetador comprueba además, antes de escribir el archivo: que no quede
ningún `</script` sin escapar, que no haya `fetch`, `XMLHttpRequest`, workers ni
`importScripts`, que **nuestro** código no use `Math.random`, que no quede
ninguna referencia de red en `src`, `href` o `url()`, y que las cinco fuentes
estén incrustadas.

Sobre `Math.random`: three.js lo usa para generar identificadores internos de
objetos, y eso no afecta a ninguna cifra en pantalla. Lo que tiene que ser
determinista es el motor FDD, que no lo usa y que se incrusta en C2.

## Datos personales

Comprobado antes de este commit con
`python3 -I scripts/buscar_datos_personales.py <ruta al .docx fuera del repo>`:

| | |
|---|---|
| Nombres de persona del Word encontrados | **0** |
| Cédulas | **0** |
| Teléfonos | **0** |
| Correos | **0** |
| Archivos revisados | 19, más el nombre de todos los archivos de `modelo-3d/` |

Durante la preparación de esta compuerta el escáner **sí** encontró tres
nombres, en `DECISIONES_3D.md` y `PENDIENTES.md`, escritos por mí al transcribir
el encargo. Están sustituidos por el rol correspondiente. El rótulo del plano
real es ahora «Plano del supervisor de mantenimiento (declarado), medidas
aprox.».

El Word se leyó desde una carpeta fuera del repositorio y **no** se ha copiado
dentro. El escáner se niega a seguir si detecta el .docx dentro del repositorio.

## Fuera de alcance en C1

- Escenas 2, 3, 4 y 5.
- El plano real: `PLANO.meta.estado` sigue en `'provisional'`.
- Los fps reales: en este contenedor no hay GPU. Ver `MEDICIONES.md`.
