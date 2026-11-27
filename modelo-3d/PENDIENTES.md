# Pendientes — modelo 3D

Estado al 27 nov 2026, antes de la compuerta C1.

## Bloqueado: C1 no se puede entregar todavía

El prompt dice que C1 «puede empezar en cuanto termines la PARTE 1». La PARTE 1
está terminada (motor 1.0.1 congelado), pero **faltan los dos archivos que el
propio prompt dice que se envían junto con él**:

### 1. El Word del informe

`Proyecto Final - Plan de Mantenimiento KFC San Francisco.docx` no llegó al
contenedor; solo llegó el prompt. Es «la fuente de TODOS los datos del KFC», y
C1 incluye la escena 1, cuyos números son de la **tabla 5.2** (estados 1–4 con
P, T y h) y el **COP 2,04** de la sección 5.

Escribir «no disponible» en los ocho rótulos de la escena 1 dejaría la escena
sin contenido, y rellenarlos de memoria está prohibido por las reglas. Así que
se para y se pregunta, como pide el prompt.

Tablas que harán falta, por compuerta:

| compuerta | del Word |
|---|---|
| C1 | tabla 5.2, sección 5 (COP 2,04) |
| C2 | tabla 12.7, sección 12.6 |
| C3 | tabla 3.1, anexo A, tabla 7.3, tabla 8.5, tabla 12.5 (M16), tabla 12.6, sección 12.6, anexo C |
| C4 | lo que falte del guion |

### 2. La referencia visual y técnica

`Recorrido_Integrado_-_Edificio_2_Postgrado.html` no llegó. De ese archivo sale
**three.js r184 empaquetado en línea**, que es la técnica que el prompt pide
reutilizar porque ya funciona en la laptop de Cristian.

**No hay otra forma de conseguir three.js en este contenedor.** La política de
red lo impide: probado con los dos CDN habituales y los dos devuelven 403 en el
túnel CONNECT.

```
$ curl https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js
curl: (56) CONNECT tunnel failed, response 403
$ curl https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.min.js
curl: (56) CONNECT tunnel failed, response 403
```

Dos salidas posibles, a elección de Cristian:
1. **Enviar el HTML de referencia** (lo previsto en el prompt). Es la vía
   limpia: trae la versión exacta que ya funciona en su laptop.
2. **Abrir `cdnjs.cloudflare.com` en la red del entorno**, y entonces se baja
   three.js y se empaqueta. Añade un host a la configuración del entorno, que es
   una decisión suya.

## No bloqueado, ya hecho

- `modelo-3d/DECISIONES_3D.md`: transcripción completa de lo decidido en el
  prompt, para leer al empezar cada compuerta.
- Motor FDD 1.0.1 congelado y verificado, en `proyecto-fdd/entrega_3d/`.

## Lo que se puede adelantar sin los dos archivos, si Cristian lo quiere

- El objeto `PLANO` con la disposición provisional genérica y su función de
  validación, que no depende del Word (las zonas provisionales son rectángulos
  genéricos, y el plano real llega el 28 nov).
- El objeto `TEMA` con las dos paletas, que están especificadas por completo en
  el prompt.
- El esqueleto de escalado a 1920 × 1080, el manejo de teclas y la vista 2D de
  respaldo en SVG, que no necesitan three.js.

Lo que **no** se puede adelantar sin ellos: cualquier cosa en 3D (hace falta
three.js) y cualquier rótulo con números del KFC (hace falta el Word).
