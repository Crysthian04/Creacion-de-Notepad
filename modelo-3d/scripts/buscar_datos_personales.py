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

# Formatos reales de Panamá. El patrón anterior aceptaba ocho dígitos que
# empezaran por 2 y marcaba como teléfonos las semillas del motor FDD
# (20263902…), que no son un formato telefónico de ningún sitio.
#   móvil    ocho dígitos que empiezan por 6
#   fijo     siete dígitos que empiezan por 2, 3, 4, 5, 7, 8 o 9
PATRONES = {
    "cédula panameña": re.compile(r"\b(?:PE|E|N|\d{1,2})-\d{3,4}-\d{3,5}\b"),
    # El `(?<![\d.,\-])` evita que la parte decimal de un número del three.js
    # minificado (`.4175940`) pase por un teléfono fijo. El `(?!\.\d)` evita lo
    # mismo por el otro lado. Un teléfono al final de una frase sigue saltando,
    # porque un punto seguido de espacio no está excluido.
    "móvil": re.compile(r"(?<![\d.,\-])(?:\+?507[\s.-]?)?6\d{3}[\s.-]?\d{4}(?![\d-])(?!\.\d)"),
    "fijo": re.compile(r"(?<![\d.,\-])(?:\+?507[\s.-]?)?[2-57-9]\d{2}[\s.-]?\d{4}(?![\d-])(?!\.\d)"),
    "correo": re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"),
}

# Trozos del HTML construido que NO son texto nuestro: las fuentes en base64 y
# los tres scripts del motor FDD, que se generan desde el `pipeline` de Python y
# ya pasaron su propia auditoría. Se excluyen SOLO de la búsqueda de dígitos
# (cédulas y teléfonos); los nombres y los correos se buscan en todo el archivo,
# porque ahí un acierto sí significaría algo.
GENERADO = [
    re.compile(r"data:font/woff2;base64,[A-Za-z0-9+/=]+"),
    # Todo el contenido de los <script> del archivo construido: el motor FDD,
    # three.js y nuestro propio paquete. Un entero de siete cifras dentro de
    # three.js minificado es indistinguible de un fijo panameño, y marcarlo
    # haría que el escáner gritara siempre y dejara de servir. No se pierde
    # nada: ese contenido SALE de archivos que sí se revisan enteros
    # (src/**, y el motor, que tiene su propia auditoría y su sha256).
    re.compile(r"<script[^>]*>.*?</script>", re.S),
]


def sin_generado(texto: str) -> str:
    for pat in GENERADO:
        texto = pat.sub(" ", texto)
    return texto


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
        sin_blobs = sin_generado(texto)
        for etiqueta, pat in PATRONES.items():
            # los correos sí se buscan en todo; los dígitos, fuera de los blobs
            donde = texto if etiqueta == "correo" else sin_blobs
            for m in pat.finditer(donde):
                hallazgos.append((f, etiqueta, m.group(0).strip()))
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

    print("  (para cédulas y teléfonos se excluye el contenido de los <script> y "
          "las fuentes\n   en base64 del archivo construido: su origen son los "
          "archivos de src/, que sí\n   se revisan enteros. Nombres y correos se "
          "buscan en todo, sin excepción)")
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
