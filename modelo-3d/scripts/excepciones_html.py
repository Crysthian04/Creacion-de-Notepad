#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Excepciones del HTML construido, heredadas de sus fuentes.

El HTML se rehace en cada build y sus números de línea se mueven, así que sus
excepciones no se escriben a mano: este script las DEDUCE. Una coincidencia
del HTML queda exceptuada solo si:
  1. la misma coincidencia (mismo tipo, misma huella) está exceptuada en una
     de las fuentes que el empaquetador pega dentro (three.js y el motor FDD);
  2. o cae dentro del base64 de una fuente tipográfica incrustada;
  3. o cae dentro de una huella SHA-256 (64 caracteres hexadecimales) que
     escribe el propio empaquetador;
  4. o es EXACTAMENTE un literal hexadecimal de three.js escrito en decimal:
     esbuild, al minificar, cambia 0xffffff por su valor en decimal.
Todo lo demás se queda sin excepción y bloquea. No hay comodines.

Lo corre build-offline.mjs al terminar.
"""
import importlib.util
import sys as _sys
_sys.dont_write_bytecode = True     # sin __pycache__ dentro del repositorio
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("b", os.path.join(AQUI, "buscar_datos_personales.py"))
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)

HTML = "modelo-3d/Modelo3D_KFC_GrupoA.html"
FUENTES = ("modelo-3d/vendor/", "proyecto-fdd/entrega_3d/")
SALIDA = os.path.join(AQUI, "excepciones_html.txt")

def main():
    base = b.leer_excepciones([os.path.join(AQUI, "excepciones_datos_personales.txt")])
    heredables = {}
    motivos = {}
    with open(os.path.join(AQUI, "excepciones_datos_personales.txt"), encoding="utf-8") as f:
        for l in f:
            if l.startswith("#") or not l.strip():
                continue
            ruta, num, tipo, h, motivo = [x.strip() for x in l.split("|")]
            if ruta.startswith(FUENTES):
                heredables.setdefault((tipo, h), f"{ruta}:{num}")
                motivos[(tipo, h)] = motivo
    del base
    # Los literales hexadecimales de three.js, pasados a decimal.
    hex_three = set()
    for nombre in ("three.core.js", "three.module.js"):
        src = open(os.path.join(b.RAIZ, "modelo-3d/vendor", nombre), encoding="utf-8").read()
        hex_three |= {str(int(x, 16)) for x in re.findall(r"\b0x([0-9a-fA-F]+)\b", src)}
    texto = open(os.path.join(b.RAIZ, HTML), encoding="utf-8").read().split("\n")
    salida, sin = [], 0
    for num, linea in enumerate(texto, 1):
        fuentes_b64 = [m.span() for m in re.finditer(r"data:font/[\w-]+;base64,[A-Za-z0-9+/=]+", linea)]
        shas = [m.span() for m in re.finditer(r"(?<![0-9a-fA-F])[0-9a-f]{64}(?![0-9a-fA-F])", linea)]
        for tipo, rx in b.PATRONES.items():
            if tipo in ("correo", "ruta", "cedula", "telefono"):
                for m in rx.finditer(linea):
                    s = m.group()
                    if tipo == "correo" and s.lower() == b.CORREO_PERMITIDO:
                        continue
                    h = b.huella(s)
                    if (tipo, h) in heredables:
                        salida.append(f"{HTML} | {num} | {tipo} | {h} | heredada de "
                                      f"{heredables[(tipo, h)]}: {motivos[(tipo, h)]}")
                    elif any(a <= m.start() < z for a, z in fuentes_b64):
                        salida.append(f"{HTML} | {num} | {tipo} | {h} | base64 de una "
                                      "fuente tipográfica incrustada (woff2)")
                    elif any(a <= m.start() and m.end() <= z for a, z in shas):
                        salida.append(f"{HTML} | {num} | {tipo} | {h} | dentro de una "
                                      "huella SHA-256 que escribe el empaquetador")
                    elif tipo == "telefono" and s in hex_three:
                        salida.append(f"{HTML} | {num} | {tipo} | {h} | three.js r184 "
                                      "minificado por esbuild: literal hexadecimal escrito en decimal")
                    else:
                        sin += 1
    cab = ("# GENERADO por excepciones_html.py después de cada build. NO se edita a mano.\n"
           "# Solo hereda excepciones de las fuentes que el empaquetador pega en el HTML,\n"
           "# o marca lo que cae dentro del base64 de una fuente incrustada.\n"
           "# ruta | línea | tipo | huella de la coincidencia | motivo\n")
    with open(SALIDA, "w", encoding="utf-8") as f:
        f.write(cab + "\n".join(sorted(set(salida))) + "\n")
    print(f"excepciones del HTML: {len(set(salida))} heredadas · {sin} sin excepción (bloquearán)")
    return 0

if __name__ == "__main__":
    sys.exit(main())
