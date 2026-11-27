# Cómo comprobar que el modelo de la rama es el modelo del informe

El bosque entrenado ya **no vive solo en un contenedor**: viaja en esta rama
comprimido, sin Git LFS.

## Los archivos

| | |
|---|---|
| Archivo en la rama | `resultados/modelo_rf.joblib.xz` |
| Tamaño | **44 787 148 bytes** (44,8 MB / 42,7 MiB) |
| SHA-256 | `ed222d8df0756ad46161a1706a761594478592a46ac32ca9b4bb317bd23bf7af` |
| Compresión | `joblib.dump(paquete, ruta, compress=("xz", 9))` |
| Original del que sale | `resultados/modelo_rf.joblib`, **69 941 924 bytes** (69,9 MB / 66,7 MiB) |
| SHA-256 del original | `27fb5066017d5fda3023ec82a2af8d9b140a0e6092e0eb6ed3ee80b2f6af0ec1` |

El original **no** está en la rama (sigue en `.gitignore`): se reconstruye desde
el `.xz`, y el resultado es el mismo modelo, no una aproximación.

Corrección de un dato que el README daba mal: el `.joblib` **no pesa 244 MB**.
Esa cifra venía de una serialización anterior y no corresponde a ningún archivo
del proyecto hoy.

## Qué hay dentro

El paquete tiene ocho claves: `clases`, `columnas`, `hiperparametros`,
`modelo`, `modelo_balanceado`, `regresor_severidad`, `semilla`, `topologia`.

**Son dos bosques y no son intercambiables:**

| clave | `class_weight` | qué cifras da | ¿corre en el navegador? |
|---|---|---|---|
| `modelo` | sin pesos | F1 macro 0,7543 y exactitud 0,7376 en la prueba balanceada; detección incipiente 0,6951; diagnóstico incipiente 0,4770. En prevalencia daría 0,5851, la fila `prevalencia_sin_class_weight` | **sí**: es el que viaja dentro de `entrega_3d/fdd-modelo.js` |
| `modelo_balanceado` | `"balanced"` | F1 macro **0,5835** en prevalencia realista y la **tabla I.4** de persistencia | no |

## Comando

```bash
cd proyecto-fdd
python -m src.descomprimir_modelo    # escribe resultados/modelo_rf.joblib desde el .xz
python -m src.verificar_modelo       # niveles 1 y 2
python -m src.verificar_modelo --con-i4   # añade la tabla I.4 (tarda: regenera 9 964 condiciones)
```

Si el `.xz` llegara partido en piezas `.000`, `.001`, …, reúnelas antes con
`python -m src.reunir_modelo`. En esta entrega **no hizo falta partirlo**: cabe
de una pieza, muy por debajo del límite de 100 MB de GitHub.

Comprobar el hash a mano:

```bash
sha256sum resultados/modelo_rf.joblib.xz
# ed222d8df0756ad46161a1706a761594478592a46ac32ca9b4bb317bd23bf7af
```

## Versiones con las que carga

| | |
|---|---|
| Python | 3.11.18 |
| scikit-learn | 1.9.0 |
| joblib | 1.6.0 |
| numpy | 2.4.6 |

Un `.joblib` de scikit-learn no promete compatibilidad entre versiones. Con otra
versión de scikit-learn la carga puede avisar o fallar; si eso pasa, instala
estas.

## Qué comprueba `src.verificar_modelo`

**Nivel 1 — el bosque, bit a bit.** Es el que decide.

- **1a.** Los arrays internos de los 200 árboles (100 por bosque): `threshold`,
  `feature`, `children_left`, `children_right`, `value` y `n_node_samples`.
  Resultado: **100 de 100 idénticos en los dos bosques.**
- **1b.** `predict_proba` de los dos bosques sobre los dos conjuntos de prueba,
  con `n_jobs=1`. Resultado: **idéntico, máx |dif| 0,000e+00** en los cuatro
  casos.
- **1c.** Un aviso que conviene leer antes de sacar conclusiones de un ULP:

  **`predict_proba` con `n_jobs=-1` no es reproducible en el último bit.**
  scikit-learn reparte los 100 árboles entre hilos y suma sus distribuciones en
  el orden en que van terminando, así que el **mismo** modelo, llamado dos veces
  seguidas, difiere de sí mismo en 1 ULP (2,2e-16 … 3,3e-16). No tiene nada que
  ver con la compresión. Por eso el nivel 1b fuerza `n_jobs=1`: con un hilo el
  orden de la suma es fijo y la comparación bit a bit significa algo. El motor
  en JavaScript acumula en ese mismo orden lineal, que es la razón de que
  coincida exactamente con Python.

  Esto no mueve ninguna cifra del informe: 1 ULP no cambia el argmax de ninguna
  fila de estos conjuntos, y las métricas coinciden a 0,0e+00.

**Nivel 2 — las cifras del informe,** recalculadas desde el comprimido y
comparadas con `resultados/metricas.json` y `export_informe/metricas.json`, con
tolerancia 1e-12.

**Nivel 3 (`--con-i4`) — la tabla I.4 de persistencia** para N = 1, 2, 3 y 5:
tasa de falsa alarma, tasa de falla perdida, precisión de la orden y cobertura
sobre fallas, contra `resultados/persistencia.json`. Regenera las 9 964
condiciones con la semilla maestra 20260902, así que tarda.

## Resultado de la corrida de esta entrega

```
=== 1. el bosque, bit a bit ===
  1a. arrays internos de los árboles
      modelo               100 de 100 árboles idénticos
      modelo_balanceado    100 de 100 árboles idénticos
  1b. predict_proba con n_jobs=1 (orden de suma fijo)
      modelo               prueba balanceada  IDÉNTICO  máx |dif| 0.000e+00
      modelo               prevalencia        IDÉNTICO  máx |dif| 0.000e+00
      modelo_balanceado    prueba balanceada  IDÉNTICO  máx |dif| 0.000e+00
      modelo_balanceado    prevalencia        IDÉNTICO  máx |dif| 0.000e+00
  1c. modelo original, dos llamadas con n_jobs=-1: difiere  máx |dif| 3.331e-16

=== 2. las seis cifras, desde el comprimido ===
  F1 macro, prueba balanceada    0.7542799882  esperado 0.7542799882  dif 0.0e+00  OK
  exactitud, prueba balanceada   0.7376064096  esperado 0.7376064096  dif 0.0e+00  OK
  F1 macro, prevalencia          0.5835489759  esperado 0.5835489759  dif 0.0e+00  OK
  detección incipiente           0.6950819672  esperado 0.6950819672  dif 0.0e+00  OK
  diagnóstico incipiente         0.4770491803  esperado 0.4770491803  dif 0.0e+00  OK

TODO COINCIDE
```

### Nivel 3: la tabla I.4, desde el comprimido

```
=== 3. tabla I.4 de persistencia, desde el comprimido ===
  10000 condiciones × 5 lecturas (discrepancia 5% por_condicion, fija por condición)
   N  falsa alarma   falla perdida   precisión orden   cobertura
   1  0.360374  0.121080  0.473104  0.772741   OK
   2  0.154827  0.185967  0.834378  0.702266   OK
   3  0.081714  0.217324  0.944840  0.659423   OK
   5  0.033368  0.263893  0.991862  0.605402   OK

TODO COINCIDE
```

Los cuatro N coinciden con `resultados/persistencia.json` a 1e-12. Esta tabla la
produce `modelo_balanceado`, no el bosque que corre en el navegador.

### Suite de Python con el modelo descomprimido

`pytest tests/ -q` → **213 pasadas, 0 fallidas** (144,68 s), incluidas las cinco
pruebas de `test_exportador.py` que verifican la equivalencia exacta entre el
JavaScript y scikit-learn y que solo corren cuando el `.joblib` está presente.
