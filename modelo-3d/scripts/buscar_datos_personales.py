"""Busca datos personales en lo que va a entrar al repositorio.

REGLA DEL PROYECTO: ningún dato personal se guarda en ningún sitio del
repositorio —ni en el código, ni en el HTML, ni en las capturas, ni en los
informes, ni en los commits—. Las personas se nombran solo por su rol.

Este script NO lleva escrito ningún nombre: los saca del .docx en cada corrida.
Escribir aquí la lista de nombres sería, precisamente, guardar datos personales
en el repositorio.

El .docx se lee desde fuera del repositorio. Nunca se copia dentro.

Uso:
    python3 -I scripts/buscar_datos_personales.py [ruta/al/informe.docx]

Sin argumento, se toma la variable de entorno WORD_KFC. Si no hay Word, se
buscan igual cédulas, teléfonos y correos, y se avisa de que los nombres no se
han podido comprobar.

Salida: 0 si está limpio, 1 si encuentra algo. No hagas commit con 1.
"""
from __future__ import annotations

import os
import re
import sys
import unicodedata
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

RAIZ = Path(__file__).resolve().parent.parent          # modelo-3d/
REPO = RAIZ.parent                                      # raíz del repositorio
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

# Qué se revisa: todo lo versionado de modelo-3d/ más el nombre de los archivos.
EXTENSIONES = {".js", ".mjs", ".html", ".md", ".txt", ".json", ".py", ".css", ".svg"}
EXCLUIR = {"node_modules", "vendor", ".git", "dist", "assets"}

PATRONES = {
    "cédula panameña": re.compile(r"\b(?:PE|E|N|\d{1,2})-\d{3,4}-\d{3,5}\b"),
    "teléfono": re.compile(r"\b(?:\+?507[\s.-]?)?[62]\d{3}[\s.-]?\d{4}\b"),
    "correo": re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"),
}


def sin_tildes(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s)
                   if unicodedata.category(c) != "Mn")


def nombres_del_word(ruta: Path) -> list[str]:
    """Saca los nombres de persona de la portada.

    Solo de dos sitios, para no confundir lugares con personas: lo que sigue a
    'Profesora' y las líneas que vienen después de 'Integrantes'. Una versión
    anterior cogía cualquier línea con '·' y tomaba por persona el nombre del
    local ('KFC San Francisco') y el del grupo ('Grupo A').

    No se guardan en ningún sitio: viven en memoria mientras dura la
    comprobación.
    """
    with zipfile.ZipFile(ruta) as z:
        raiz = ET.fromstring(z.read("word/document.xml"))
    parrafos = []
    for p in raiz.iter(W + "p"):
        t = "".join(n.text or "" for n in p.iter(W + "t")).strip()
        if t:
            parrafos.append(t)

    completos: set[str] = set()
    for i, t in enumerate(parrafos[:40]):
        m = re.search(r"Profesora?\s+(.+)$", t)
        if m:
            completos.add(" ".join(m.group(1).split("·")[0].split()))
        if t.lower().startswith("integrantes"):
            # las líneas siguientes, hasta la fecha o un encabezado
            for u in parrafos[i + 1:i + 6]:
                if re.search(r"\d{4}", u) or u.lower().startswith("índice"):
                    break
                for trozo in u.split("·"):
                    trozo = " ".join(trozo.split())
                    if 2 <= len(trozo.split()) <= 4 and trozo[:1].isupper():
                        completos.add(trozo)

    # Cada palabra de un nombre completo también se busca por separado, por si
    # alguien escribe solo el nombre de pila o solo el apellido.
    sueltos = {w for n in completos for w in n.split() if len(w) >= 4}
    return sorted(completos | sueltos, key=len, reverse=True)


def archivos() -> list[Path]:
    salida = []
    for p in sorted(RAIZ.rglob("*")):
        if not p.is_file():
            continue
        if any(parte in EXCLUIR for parte in p.relative_to(RAIZ).parts):
            continue
        if p.suffix.lower() in EXTENSIONES:
            salida.append(p)
    return salida


def main(argv: list[str]) -> int:
    ruta_word = None
    cand = argv[1] if len(argv) > 1 else os.environ.get("WORD_KFC", "")
    if cand and Path(cand).is_file():
        ruta_word = Path(cand)

    nombres: list[str] = []
    if ruta_word:
        if REPO in ruta_word.resolve().parents:
            print(f"ERROR: el Word está DENTRO del repositorio ({ruta_word}). "
                  "Sácalo: no debe versionarse nunca.", file=sys.stderr)
            return 1
        nombres = nombres_del_word(ruta_word)
        print(f"Word leído desde fuera del repositorio: {ruta_word}")
        print(f"  {len(nombres)} nombres y apellidos que NO deben aparecer "
              "(no se listan aquí a propósito)")
    else:
        print("AVISO: no se indicó el .docx (argumento o WORD_KFC). "
              "Se comprueban cédulas, teléfonos y correos, pero NO los nombres.")

    revisados = [f for f in archivos() if f.name != Path(__file__).name]
    hallazgos = []
    for f in revisados:
        texto = f.read_text(encoding="utf-8", errors="replace")
        plano = sin_tildes(texto).lower()
        for etiqueta, pat in PATRONES.items():
            for m in pat.finditer(texto):
                hallazgos.append((f, etiqueta, m.group(0)))
        for n in nombres:
            # Palabra completa, no subcadena: sin esto, 'León' saltaba dentro de
            # `getMaxScaleOnAxis` de three.js y dentro de una fuente en base64.
            if re.search(rf"(?<![\w]){re.escape(sin_tildes(n).lower())}(?![\w])", plano):
                hallazgos.append((f, "nombre de persona", n))

    # También los nombres de archivo, incluidas las capturas.
    for p in sorted(RAIZ.rglob("*")):
        if not p.is_file() or any(x in p.parts for x in EXCLUIR):
            continue
        nom = sin_tildes(p.name).lower()
        for n in nombres:
            if re.search(rf"(?<![\w]){re.escape(sin_tildes(n).lower())}(?![\w])", nom):
                hallazgos.append((p, "nombre en el nombre del archivo", n))

    print(f"Archivos revisados: {len(revisados)} "
          f"(más los nombres de todos los archivos de modelo-3d/)")
    if not hallazgos:
        print("RESULTADO: limpio. Ni cédulas, ni teléfonos, ni correos, "
              + ("ni nombres de personas." if nombres else
                 "y los nombres no se comprobaron (falta el Word)."))
        return 0 if nombres else 2
    print(f"RESULTADO: {len(hallazgos)} HALLAZGO(S). No hagas commit:")
    for f, etiqueta, valor in hallazgos:
        print(f"  {f.relative_to(REPO)}  [{etiqueta}]  {valor!r}")
    return 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
