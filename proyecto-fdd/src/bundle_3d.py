"""Construye el paquete JavaScript del motor FDD para el modelo 3D.

Salida en `entrega_3d/`:
    fdd-modelo.js   -> window.FDD_DATOS   (bosque + malla + física + metadatos)

NO reentrena ni recalcula física: reempaqueta lo que `src.exportador_web` ya
produjo en `web/datos/`, y le añade los metadatos que el modelo 3D necesita para
dibujar (dónde está cada sensor, qué componente degrada cada clase, qué signo
predice la física para cada residuo).

Reglas del archivo generado, porque se PEGA dentro de un HTML:
  * script clásico: sin import/export, sin fetch, sin workers, sin Math.random;
  * un único nombre global: `FDD_DATOS`;
  * ninguna aparición de la cadena `</script`;
  * UTF-8.
"""

from __future__ import annotations

import json
import re
import subprocess
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
DIR_WEB = RAIZ / "web" / "datos"
DIR_SALIDA = RAIZ / "entrega_3d"

# ---------------------------------------------------------------------------
# Metadatos para dibujar: dónde está físicamente cada sensor
# ---------------------------------------------------------------------------
# `ubicacion` describe el punto de montaje en la máquina, para que el modelo 3D
# coloque la flecha de desviación donde está el instrumento de verdad.
SENSORES = {
    "P_suc":         ("Presión de succión", "psig",
                      "Línea de succión, a la entrada del compresor (manómetro de baja)"),
    "P_des":         ("Presión de descarga", "psig",
                      "Línea de descarga, a la salida del compresor (manómetro de alta)"),
    "T_ev_out":      ("Temperatura a la salida del evaporador", "°C",
                      "Salida del evaporador, junto al bulbo de la válvula de expansión"),
    "T_suc":         ("Temperatura de succión", "°C",
                      "Línea de succión, a la entrada del compresor"),
    "T_des":         ("Temperatura de descarga", "°C",
                      "Línea de descarga, a la salida del compresor"),
    "T_liq":         ("Temperatura de la línea de líquido", "°C",
                      "Línea de líquido, aguas abajo del filtro deshidratador"),
    "I_avg":         ("Corriente media de línea", "A",
                      "Alimentación eléctrica del compresor (pinza sobre una fase)"),
    "W_elec":        ("Potencia eléctrica activa", "W",
                      "Tablero de alimentación del compresor (analizador de redes)"),
    "T_agua_in_ev":  ("Agua de retorno al evaporador", "°C",
                      "Entrada de agua al evaporador: retorno del edificio"),
    "T_agua_out_ev": ("Agua de suministro del evaporador", "°C",
                      "Salida de agua del evaporador: suministro al edificio"),
    "V_agua_ev":     ("Caudal de agua del evaporador", "kg/s",
                      "Tubería de agua del evaporador (caudalímetro de abrazadera)"),
    "T_air_in_cd":   ("Aire de entrada al condensador", "°C",
                      "Entrada de aire al condensador, antes del serpentín"),
    "T_air_out_cd":  ("Aire de salida del condensador", "°C",
                      "Salida de aire del condensador, después del ventilador"),
}

# De qué sensores sale cada residuo, y cómo se calcula la variable derivada.
# Trazado a `src/features.py::derivadas_desde_medicion` (líneas 155-175).
RESIDUOS = {
    "res_SH_evap":   ("Sobrecalentamiento en el evaporador",
                      "T_ev_out − T_rocío(P_suc)", ["T_ev_out", "P_suc"]),
    "res_SH_total":  ("Sobrecalentamiento total en la succión",
                      "T_suc − T_rocío(P_suc)", ["T_suc", "P_suc"]),
    "res_SC":        ("Subenfriamiento",
                      "T_burbuja(P_des) − T_liq", ["P_des", "T_liq"]),
    "res_SH_des":    ("Sobrecalentamiento de descarga",
                      "T_des − T_rocío(P_des)", ["T_des", "P_des"]),
    "res_rp":        ("Relación de presiones",
                      "P_des / P_suc (absolutas)", ["P_des", "P_suc"]),
    "res_COP":       ("Coeficiente de desempeño del sistema",
                      "Q_evaporador / W_elec", ["V_agua_ev", "T_agua_in_ev",
                                                "T_agua_out_ev", "W_elec"]),
    "res_kW_TR":     ("Consumo específico",
                      "(W_elec/1000) / (Q_evaporador/3516,85)",
                      ["V_agua_ev", "T_agua_in_ev", "T_agua_out_ev", "W_elec"]),
    "res_approach_ev": ("Approach del evaporador",
                        "T_agua_out_ev − T_rocío(P_suc)", ["T_agua_out_ev", "P_suc"]),
    "res_dT_agua_ev": ("Salto de temperatura del agua en el evaporador",
                       "T_agua_in_ev − T_agua_out_ev", ["T_agua_in_ev", "T_agua_out_ev"]),
    "res_split_cond": ("Split del condensador",
                       "T_burbuja(P_des) − T_air_in_cd", ["P_des", "T_air_in_cd"]),
    "res_dT_air_cd": ("Salto de temperatura del aire en el condensador",
                      "T_air_out_cd − T_air_in_cd", ["T_air_out_cd", "T_air_in_cd"]),
}

# Qué componente afecta cada clase y qué parámetro del modelo se degrada.
# Trazado a `src/fallas.py::ajustes_de_falla`.
CLASES = {
    "sano":                      ("Máquina sana", "—", "ninguno", "src/fallas.py:88-91"),
    "condensador_sucio":         ("Condensador sucio", "Condensador (serpentín y ventiladores)",
                                  "UA_cd ×(1−0,45f) y caudal de aire ×(1−0,25f)",
                                  "src/fallas.py:99"),
    "incrustacion_evaporador":   ("Incrustación en el evaporador", "Evaporador (lado agua)",
                                  "UA_ev ×(1−0,40f)", "src/fallas.py:110"),
    "caudal_agua_bajo":          ("Caudal de agua bajo", "Bomba y circuito de agua helada",
                                  "caudal de agua ×(1−0,40f)", "src/fallas.py:115"),
    "carga_baja":                ("Carga baja de refrigerante", "Inventario de refrigerante",
                                  "K_v ×(1−0,35f) y ΔSC = −0,85·f·SC_nom",
                                  "src/fallas.py:130"),
    "sobrecarga":                ("Sobrecarga de refrigerante", "Inventario de refrigerante",
                                  "ΔSC = +2,0f y UA_cd ×(1−0,20f)", "src/fallas.py:146"),
    "txv_restringida":           ("Válvula de expansión restringida",
                                  "Válvula de expansión termostática",
                                  "K_v ×(1−0,20f)", "src/fallas.py:174"),
    "txv_sobrealimenta":         ("Válvula de expansión sobrealimentando",
                                  "Válvula de expansión termostática (bulbo)",
                                  "apertura base sube y la ganancia del lazo cae a cero",
                                  "src/fallas.py:180"),
    "compresor_desgastado":      ("Compresor desgastado", "Compresor",
                                  "η_v ×(1−0,30f) y η_s ×(1−0,25f)", "src/fallas.py:184"),
    "incondensables":            ("Incondensables en el condensador", "Condensador (lado alta)",
                                  "P_des ×(1+0,15f)", "src/fallas.py:190"),
    "restriccion_linea_liquido": ("Restricción en la línea de líquido",
                                  "Línea de líquido y filtro deshidratador",
                                  "ΔP_línea = 0,45f·(P_cond−P_suc), con flasheo",
                                  "src/fallas.py:210"),
}


def _commit() -> str:
    try:
        return subprocess.run(["git", "log", "-1", "--format=%h"], cwd=RAIZ,
                              capture_output=True, text=True, check=True).stdout.strip()
    except Exception:
        return "no disponible"


def _cuerpo(ruta: Path, constante: str) -> str:
    """Saca el literal de objeto de un archivo `const X = {...};` exportado."""
    texto = ruta.read_text(encoding="utf-8")
    marca = f"const {constante} = "
    i = texto.index(marca) + len(marca)
    cuerpo = texto[i:].rstrip()
    assert cuerpo.endswith(";"), f"{ruta.name} no termina en `;`"
    return cuerpo[:-1]


def banda_ruido() -> dict:
    """Banda de ruido por residuo, medida sobre los nodos SANOS de la malla.

    En un punto sano el residuo limpio es exactamente cero: el gemelo y la
    planta son el mismo modelo sin degradar.  Lo que queda en el residuo con
    ruido es, por tanto, SOLO ruido de instrumento propagado por la variable
    derivada más la desafinación del gemelo.  Medir su dispersión aquí da al
    modelo 3D un umbral con origen —no inventado— para encender la flecha de un
    residuo: por encima de p95 el residuo ya no se explica por el ruido.

    Se miden los nodos sanos dentro del dominio de entrenamiento (carga >= 0,40)
    que convergieron, por las 6 realizaciones de ruido.
    """
    import json
    malla = json.loads(_cuerpo(DIR_WEB / "fdd_malla.js", "FDD_MALLA"))
    n_cargas = len(malla["cargas"])
    n_clases, n_sev = malla["nClases"], malla["nSeveridades"]
    n_real = malla["realizaciones_ruido"]["n"]
    i_sano = malla["clases"].index("sano")
    carga_min = malla["dominio_entrenamiento"]["Q_load_frac"][0]
    conv = malla["discretos"]["convergio"]

    nodos = []
    for iT, _ in enumerate(malla["temperaturas_C"]):
        for iQ, q in enumerate(malla["cargas"]):
            if q < carga_min:
                continue
            k = ((iT * n_cargas + iQ) * n_clases + i_sano) * n_sev + 0
            if conv[k] == 1:
                nodos.append(k)

    campos = malla["realizaciones_ruido"]["campos"]
    salida = {}
    for col, ruidoso in malla["residuo_ruidoso"].items():
        v = [campos[ruidoso][k * n_real + r] for k in nodos for r in range(n_real)]
        v = [x for x in v if x is not None]
        n = len(v)
        media = sum(v) / n
        sigma = (sum((x - media) ** 2 for x in v) / (n - 1)) ** 0.5
        absv = sorted(abs(x) for x in v)
        salida[col] = {
            "media": media, "sigma": sigma,
            "p95": absv[int(n * 0.95)], "max": absv[-1],
            "n": n, "unidad": malla["unidades_residuos"][col],
        }
    return {
        "por_residuo": salida,
        "nodos_sanos": len(nodos), "realizaciones": n_real,
        "nota": ("medida sobre nodos sanos de la malla dentro del dominio de "
                 "entrenamiento: en ellos el residuo limpio es exactamente cero, "
                 "asi que lo que se mide es solo ruido de instrumento propagado "
                 "mas desafinacion del gemelo. `p95` es el umbral con origen que "
                 "el 3D puede usar para encender la flecha de un residuo."),
        "fuente": "src/bundle_3d.py:banda_ruido()",
    }


def metadatos() -> dict:
    """Los metadatos de dibujo, trazados a sus fuentes."""
    import sys
    sys.path.insert(0, str(RAIZ))
    from config.params import SIGMA_RUIDO
    from src.fallas import clases, firmas_esperadas, residuo_caracteristico
    from config.params import ParametrosEquipo

    topo = ParametrosEquipo().topologia
    firmas = firmas_esperadas(topo)
    nombres = list(clases(topo))

    sensores = {}
    for k, (nombre, unidad, ubicacion) in SENSORES.items():
        sigma, tipo = SIGMA_RUIDO.get(k, (0.0, "absoluto"))
        sensores[k] = {
            "nombre": nombre, "unidad": unidad, "ubicacion": ubicacion,
            "sigma": sigma, "sigma_tipo": tipo,
            "sigma_descripcion": (f"{sigma} {unidad} (absoluta)" if tipo == "absoluto"
                                  else f"{sigma * 100:.2f} % de la lectura"),
        }

    residuos = {}
    for k, (nombre, formula, sens) in RESIDUOS.items():
        residuos[k] = {"nombre": nombre, "formula_variable": formula,
                       "definicion_residuo": "valor medido − valor que predice el gemelo sano",
                       "sensores": sens}

    clases_meta = {}
    for k in nombres:
        nombre_es, comp, param, origen = CLASES[k]
        clases_meta[k] = {"nombre": nombre_es, "componente": comp,
                          "parametro_degradado": param, "origen": origen,
                          "firma": firmas.get(k, {}),
                          "residuo_caracteristico": residuo_caracteristico(topo).get(k)}
    return {"sensores": sensores, "residuos": residuos, "clases": clases_meta,
            "banda_ruido": banda_ruido(),
            "nota_firmas": ("+1 el residuo sube, −1 baja, 0 no se mueve de forma "
                            "apreciable. Verificado SIN ruido y en todo el dominio por "
                            "tests/test_firmas.py; los residuos que no aparecen en la "
                            "firma de una clase no tienen signo predicho.")}


def construir(verbose: bool = True) -> Path:
    DIR_SALIDA.mkdir(parents=True, exist_ok=True)
    partes = {
        "modelo": _cuerpo(DIR_WEB / "fdd_modelo.js", "FDD_MODELO"),
        "malla": _cuerpo(DIR_WEB / "fdd_malla.js", "FDD_MALLA"),
        "fisica": _cuerpo(DIR_WEB / "fdd_fisica.js", "FDD_FISICA"),
        "metricas": _cuerpo(DIR_WEB / "fdd_metricas.js", "FDD_METRICAS"),
    }
    meta = json.dumps(metadatos(), ensure_ascii=False)

    cabecera = (
        "// fdd-modelo.js — datos del motor FDD para el modelo 3D.\n"
        f"// Generado por src/bundle_3d.py el {date.today().isoformat()}, commit {_commit()}.\n"
        "// Enfriadora de 100 TR con R-134a, simulada; no es el equipo del KFC.\n"
        "//\n"
        "// Crea UN SOLO nombre global: FDD_DATOS.\n"
        "// Script clásico: sin import/export, sin fetch, sin workers, sin Math.random.\n"
        "// Se puede cargar con <script src> o pegado dentro del HTML.\n"
    )
    cuerpo = (
        "var FDD_DATOS = (function () {\n"
        '  "use strict";\n'
        f"  var modelo = {partes['modelo']};\n"
        f"  var malla = {partes['malla']};\n"
        f"  var fisica = {partes['fisica']};\n"
        f"  var metricas = {partes['metricas']};\n"
        f"  var meta = {meta};\n"
        "  return {modelo: modelo, malla: malla, fisica: fisica,\n"
        "          metricas: metricas, meta: meta,\n"
        "          version: \"1.0.1\",\n"
        "          equipo: \"Enfriadora de 100 TR con R-134a, simulada; "
        "no es el equipo del KFC.\"};\n"
        "})();\n"
        "if (typeof window !== \"undefined\") { window.FDD_DATOS = FDD_DATOS; }\n"
        "if (typeof module !== \"undefined\" && module.exports) "
        "{ module.exports = FDD_DATOS; }\n"
    )
    texto = cabecera + cuerpo
    assert "</script" not in texto, "el bundle contiene `</script`"
    ruta = DIR_SALIDA / "fdd-modelo.js"
    ruta.write_text(texto, encoding="utf-8")
    if verbose:
        print(f"  {ruta.relative_to(RAIZ)}  {ruta.stat().st_size / 1e6:.2f} MB")
    return ruta


if __name__ == "__main__":
    import sys
    sys.path.insert(0, str(RAIZ))
    construir()
