#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Bloqueo de datos personales del proyecto (kfc-grupo-a/v1).

QUÉ BUSCA
  1. Nombres y apellidos de las personas del proyecto. NO están escritos en
     ningún sitio: se guardan como HUELLAS, los primeros 16 caracteres
     hexadecimales de SHA-256("kfc-grupo-a/v1:" + palabra), con la palabra en
     minúsculas y sin tildes. Lo que se compara es la huella de cada trozo de
     texto, así que este archivo no revela a quién protege.
  2. Cédulas de Panamá, teléfonos, correos (salvo noreply@anthropic.com) y
     rutas que no están dentro del repositorio.

CÓMO TROCEA
  NFKD sin diacríticos; se parten camelCase y PascalCase; se corta por todo
  lo que no sea letra (espacios, puntos, guiones, _, /, números); cada trozo
  va en minúsculas. Se calcula la huella de cada trozo y de cada par de trozos
  seguidos pegados («nombreapellido»).

DÓNDE BUSCA
  El contenido de cada archivo (de texto o no: en binarios, las cadenas
  legibles, los metadatos tEXt/iTXt/zTXt de PNG y EXIF/XMP de JPEG), las
  rutas y nombres de archivo, el mensaje del commit, los nombres de rama y de
  etiqueta, y el autor y el committer.
  Bloquea en modelo-3d/ y proyecto-fdd/. En el resto del repositorio solo
  informa: no es de este proyecto y no se toca.

QUÉ ENSEÑA
  Nunca la palabra ni el dato: de un nombre, su huella; de lo demás, una
  máscara y la huella de la coincidencia. Esa huella es la que se copia en la
  lista de excepciones si es un falso positivo, con su motivo. El patrón no se
  afloja nunca: las excepciones son por archivo, línea, tipo y coincidencia.

MODOS
  --modo arbol            todo el árbol de trabajo (lo usa capturas.mjs)
  --modo indice           lo que entra en el commit (gancho pre-commit)
  --modo mensaje ARCHIVO  el mensaje del commit (gancho commit-msg)
  --modo push             lo que se va a empujar (gancho pre-push; lee stdin)
  --huellas-extra ARCHIVO huellas adicionales, solo para las pruebas
"""
import argparse
import hashlib
import os
import re
import struct
import subprocess
import sys
import unicodedata
import zlib

SAL = "kfc-grupo-a/v1:"
HUELLAS = frozenset("""
25c900f86d98ce98 26d99a4fb6d11e21 32b9c9b8d4a6168a 455c9ec53e884215
48ae8d361c111454 4a960028c95ea919 51f9d0ab984646c7 56a4912b75d4f085
598012ea6670aa47 776711f26c3f8a65 8c84ccf4ed3365d5 917e85334344575a
921ef5df622be75c 991374d21c328a25 c2b73881729efecd c2ce03cb817c092d
c7329f11c82c91db e7f4106e3ce90c5a f0fe536d40669324
""".split())
assert len(HUELLAS) == 19

BLOQUEA = ("modelo-3d/", "proyecto-fdd/")
CORREO_PERMITIDO = "noreply@anthropic.com"
_AQUI = os.path.dirname(os.path.abspath(__file__))
# La segunda la escribe excepciones_html.py después de cada construcción: el
# HTML cambia de líneas en cada build y solo hereda lo que sus fuentes tienen.
EXCEPCIONES = [os.path.join(_AQUI, "excepciones_datos_personales.txt"),
               os.path.join(_AQUI, "excepciones_html.txt")]

# --- patrones ---------------------------------------------------------------
PATRONES = {
    # 1 a 2 dígitos o PE, E, N, AV, PI (con o sin «x-»), guion, 1 a 4 dígitos,
    # guion, 1 a 6 dígitos. También la forma con provincia y AV o PI.
    "cedula": re.compile(
        r"(?<![\w-])(?:(?:\d{1,2}|PE|E|N|AV|PI)-(?:x-)?|\d{1,2}-(?:AV|PI)-)"
        r"\d{1,4}-\d{1,6}(?![\w-])", re.IGNORECASE),
    # +507 y números de 7 u 8 dígitos, con o sin guion.
    "telefono": re.compile(r"\+507[\s-]?\d{3,4}-?\d{4}(?!\d)"
                           r"|(?<!\d)\d{3,4}-?\d{4}(?!\d)"),
    "correo": re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+"),
    # Rutas absolutas o de usuario; las de dentro del repositorio se aceptan.
    "ruta": re.compile(r"(?:/(?:home|Users|mnt|tmp|root|opt|var|media|srv|private)/"
                       r"[^\s'\"`)<>\]]+"
                       # «~» y «/» van separados para que este mismo archivo
                       # no lleve una ruta de usuario escrita.
                       r"|[A-Za-z]:\\[^\s'\"`<>]+|" "~" r"/[^\s'\"`)<>\]]+)"),
}


def raiz_repo():
    return subprocess.run(["git", "rev-parse", "--show-toplevel"],
                          capture_output=True, text=True, check=True).stdout.strip()


RAIZ = raiz_repo()


def huella(texto):
    return hashlib.sha256((SAL + texto).encode("utf-8")).hexdigest()[:16]


def sin_tildes(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s)
                   if not unicodedata.combining(c))


def trozos(texto):
    """Los trozos de un texto, y los pares seguidos pegados."""
    s = sin_tildes(texto)
    s = re.sub(r"([a-z])([A-Z])", r"\1 \2", s)          # camelCase
    s = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1 \2", s)     # PascalCase / siglas
    t = [x.lower() for x in re.split(r"[^A-Za-z]+", s) if x]
    return t + [a + b for a, b in zip(t, t[1:])]


def mascara(s):
    return (s[0] + "•" * max(0, len(s) - 2) + s[-1]) if len(s) > 2 else "••"


# --- extracción de texto de binarios -----------------------------------------
def cadenas(datos, minimo=4):
    """Como `strings`: tramos de ASCII imprimible y de UTF-8 legible."""
    out = [m.group().decode("ascii") for m in
           re.finditer(rb"[\x20-\x7e]{%d,}" % minimo, datos)]
    return out


def texto_png(datos):
    out = []
    if not datos.startswith(b"\x89PNG\r\n\x1a\n"):
        return out
    i = 8
    while i + 8 <= len(datos):
        largo, tipo = struct.unpack(">I4s", datos[i:i + 8])
        cuerpo = datos[i + 8:i + 8 + largo]
        try:
            if tipo == b"tEXt":
                out.append(cuerpo.replace(b"\0", b" ").decode("latin-1"))
            elif tipo == b"zTXt":
                k, _, resto = cuerpo.partition(b"\0")
                out.append(k.decode("latin-1") + " " +
                           zlib.decompress(resto[1:]).decode("latin-1"))
            elif tipo == b"iTXt":
                k, _, resto = cuerpo.partition(b"\0")
                comp, metodo = resto[0], resto[1]
                resto = resto[2:]
                idioma, _, resto = resto.partition(b"\0")
                trad, _, txt = resto.partition(b"\0")
                if comp:
                    txt = zlib.decompress(txt)
                out.append(" ".join(x.decode("utf-8", "replace")
                                    for x in (k, idioma, trad, txt)))
        except Exception:
            out.append(cuerpo.decode("latin-1", "replace"))
        i += 12 + largo
    return out


def texto_jpeg(datos):
    out = []
    if not datos.startswith(b"\xff\xd8"):
        return out
    i = 2
    while i + 4 <= len(datos) and datos[i] == 0xFF:
        marca = datos[i + 1]
        if marca in (0xD9, 0xDA):
            break
        largo = struct.unpack(">H", datos[i + 2:i + 4])[0]
        cuerpo = datos[i + 4:i + 2 + largo]
        if marca == 0xE1 or marca == 0xFE:           # EXIF / XMP / comentario
            out.extend(cadenas(cuerpo, 2))
            out.append(cuerpo.decode("utf-8", "replace"))
        i += 2 + largo
    return out


def png_sin_pixeles(datos):
    """Los bloques de un PNG menos IDAT: la imagen comprimida no es texto, y
    sus «cadenas» son casualidades del compresor que cambian en cada captura.
    Todo lo demás (metadatos, perfiles, bloques privados) sí se lee."""
    out, i = [], 8
    while i + 8 <= len(datos):
        largo, tipo = struct.unpack(">I4s", datos[i:i + 8])
        if tipo != b"IDAT":
            out.append(datos[i:i + 12 + largo])
        i += 12 + largo
    return b"".join(out)


def jpeg_sin_pixeles(datos):
    """Un JPEG hasta el comienzo de la imagen comprimida (SOS)."""
    i = 2
    while i + 4 <= len(datos) and datos[i] == 0xFF:
        if datos[i + 1] in (0xD9, 0xDA):
            return datos[:i]
        i += 2 + struct.unpack(">H", datos[i + 2:i + 4])[0]
    return datos[:i]


def desempaqueta(datos):
    """Contenedores comprimidos: se lee lo que llevan DENTRO. Un .docx o un
    .zip comprimen su texto, y leer sus bytes en crudo no vería un nombre."""
    import io, lzma, zipfile
    if datos[:4] == b"PK\x03\x04":
        try:
            with zipfile.ZipFile(io.BytesIO(datos)) as z:
                return [(n, z.read(n)) for n in z.namelist() if not n.endswith("/")]
        except Exception:
            return None
    if datos[:6] == b"\xfd7zXZ\x00":
        try:
            return [("(xz)", lzma.decompress(datos))]
        except Exception:
            return None
    return None


def lineas_de(datos):
    """(número de línea, texto). Los binarios dan sus cadenas, numeradas."""
    if b"\0" not in datos[:8192]:
        texto = datos.decode("utf-8", "replace")
        return list(enumerate(texto.split("\n"), 1)), False
    if datos.startswith(b"\x89PNG\r\n\x1a\n"):
        legibles = texto_png(datos) + cadenas(png_sin_pixeles(datos))
    elif datos.startswith(b"\xff\xd8"):
        legibles = texto_jpeg(datos) + cadenas(jpeg_sin_pixeles(datos))
    else:
        dentro = desempaqueta(datos)
        if dentro is not None:
            legibles = []
            for nombre, contenido in dentro:
                legibles.append(nombre)
                sub, _ = lineas_de(contenido)
                legibles.extend(l for _, l in sub)
        else:
            legibles = cadenas(datos)
    return list(enumerate(legibles, 1)), True


# --- excepciones -------------------------------------------------------------
def leer_excepciones(archivos=None):
    ex = set()
    for archivo in (archivos or EXCEPCIONES):
        if os.path.exists(archivo):
            ex |= _leer_una(archivo)
    return ex


def _leer_una(archivo):
    ex = set()
    with open(archivo, encoding="utf-8") as f:
        for n, linea in enumerate(f, 1):
            linea = linea.strip()
            if not linea or linea.startswith("#"):
                continue
            partes = [p.strip() for p in linea.split("|")]
            if len(partes) != 5 or not partes[4]:
                sys.exit(f"{os.path.basename(archivo)}, línea {n}: hacen falta cinco campos y un motivo")
            ruta, num, tipo, h, _motivo = partes
            if tipo == "nombre":
                sys.exit(f"{os.path.basename(archivo)}, línea {n}: un nombre no se exceptúa nunca")
            ex.add((ruta, int(num), tipo, h))
    return ex


# --- el análisis -------------------------------------------------------------
class Informe:
    def __init__(self, huellas, excepciones):
        self.huellas = huellas
        self.ex = excepciones
        self.bloqueos = []
        self.avisos = []

    def apunta(self, donde, ruta, num, tipo, h, mostrar):
        if (ruta, num, tipo, h) in self.ex:
            return
        linea = f"{donde}:{num}: {tipo} · {mostrar} · huella {h}"
        bloquea = ruta is None or ruta.startswith(BLOQUEA)
        (self.bloqueos if bloquea else self.avisos).append(linea)

    # Los archivos del propio bloqueo son listas de huellas de 16 caracteres
    # hexadecimales. Dentro de una huella, siete cifras seguidas no son un
    # teléfono: son parte del hash. Solo en estos archivos, y solo dentro de
    # una huella: el nombre se sigue buscando en todo.
    PROPIOS = ("modelo-3d/scripts/buscar_datos_personales.py",
               "modelo-3d/scripts/excepciones_datos_personales.txt",
               "modelo-3d/scripts/excepciones_html.txt")
    RX_HUELLA = re.compile(r"(?<![0-9a-f])[0-9a-f]{16}(?![0-9a-f])")

    def texto(self, donde, ruta, num, texto):
        vistos = set()
        for t in trozos(texto):
            h = huella(t)
            if h in self.huellas and h not in vistos:
                vistos.add(h)
                self.apunta(donde, ruta, num, "nombre", h, "(nombre protegido)")
        huellas_aqui = ([x.span() for x in self.RX_HUELLA.finditer(texto)]
                        if ruta in self.PROPIOS else [])
        for tipo, rx in PATRONES.items():
            for m in rx.finditer(texto):
                s = m.group()
                if tipo == "telefono" and any(a <= m.start() and m.end() <= z
                                              for a, z in huellas_aqui):
                    continue
                if tipo == "correo" and s.lower() == CORREO_PERMITIDO:
                    continue
                if tipo == "ruta" and (s == RAIZ or s.startswith(RAIZ + "/")):
                    continue
                self.apunta(donde, ruta, num, tipo, huella(s), mascara(s))

    def archivo(self, ruta, datos):
        self.texto(f"[ruta] {ruta}", ruta, 0, ruta)
        lineas, binario = lineas_de(datos)
        for num, linea in lineas:
            self.texto(ruta + (" (binario)" if binario else ""), ruta, num, linea)


def git(*a, entrada=None, binario=False):
    r = subprocess.run(["git", *a], capture_output=True, input=entrada,
                       cwd=RAIZ, check=False)
    return r.stdout if binario else r.stdout.decode("utf-8", "replace")


def identidades(inf, donde):
    for var in ("GIT_AUTHOR_IDENT", "GIT_COMMITTER_IDENT"):
        ident = git("var", var).strip()
        ident = re.sub(r"\s+\d+\s+[+-]\d{4}$", "", ident)   # quita la fecha
        inf.texto(f"[{donde}] {var.lower()}", None, 0, ident)


def modo_arbol(inf):
    rutas = [r for r in git("ls-files", "-co", "--exclude-standard", "-z").split("\0") if r]
    for ruta in rutas:
        p = os.path.join(RAIZ, ruta)
        if os.path.isfile(p):
            with open(p, "rb") as f:
                inf.archivo(ruta, f.read())
    inf.texto("[rama]", None, 0, git("branch", "--show-current").strip())


def modo_indice(inf):
    rutas = [r for r in git("diff", "--cached", "--name-only", "--diff-filter=ACMR",
                            "-z").split("\0") if r]
    for ruta in rutas:
        inf.archivo(ruta, git("show", ":" + ruta, binario=True))
    inf.texto("[rama]", None, 0, git("branch", "--show-current").strip())
    identidades(inf, "commit")


def modo_mensaje(inf, archivo):
    with open(archivo, encoding="utf-8", errors="replace") as f:
        for num, linea in enumerate(f, 1):
            if not linea.startswith("#"):
                inf.texto("[mensaje]", None, num, linea)


def modo_push(inf, entrada):
    for linea in entrada.splitlines():
        partes = linea.split()
        if len(partes) != 4:
            continue
        ref_local, sha_local, ref_remota, sha_remota = partes
        inf.texto("[ref local]", None, 0, ref_local)
        inf.texto("[ref remota]", None, 0, ref_remota)
        if set(sha_local) == {"0"}:
            continue                                   # se borra una rama
        if set(sha_remota) == {"0"}:
            rango = [sha_local, "--not", "--remotes"]
        else:
            rango = [f"{sha_remota}..{sha_local}"]
        for sha in git("rev-list", *rango).split():
            for num, l in enumerate(git("log", "-1", "--format=%B", sha).split("\n"), 1):
                inf.texto(f"[mensaje {sha[:7]}]", None, num, l)
            for campo in ("%an <%ae>", "%cn <%ce>"):
                inf.texto(f"[autor {sha[:7]}]", None, 0, git("log", "-1", f"--format={campo}", sha))
            rutas = [r for r in git("diff-tree", "--no-commit-id", "--name-only", "-r",
                                    "-m", "--diff-filter=ACMR", "-z", sha).split("\0") if r]
            for ruta in sorted(set(rutas)):
                inf.archivo(ruta, git("show", f"{sha}:{ruta}", binario=True))
    for etiqueta in git("tag", "--list").split():
        inf.texto("[etiqueta]", None, 0, etiqueta)


def recolocar(bloqueos):
    """Una excepción se mueve SOLO si su (ruta, tipo, huella) aparece una sola
    vez en la lista y una sola vez entre lo que ahora bloquea: es el mismo
    falso positivo, que cambió de línea porque se editó el archivo. Si hay dos
    candidatos, no se toca y sigue bloqueando."""
    import collections
    archivo = EXCEPCIONES[0]
    lineas = open(archivo, encoding="utf-8").read().split("\n")
    en_lista = collections.defaultdict(list)
    for i, l in enumerate(lineas):
        if l and not l.startswith("#"):
            ruta, num, tipo, h, _ = [x.strip() for x in l.split("|")]
            en_lista[(ruta, tipo, h)].append(i)
    ahora = collections.defaultdict(list)
    for b in bloqueos:
        m = re.match(r"(.+?)(?: \(binario\))?:(\d+): (\w+) · .* · huella (\w+)", b)
        ahora[(m.group(1), m.group(3), m.group(4))].append(int(m.group(2)))
    movidas = 0
    for clave, nums in ahora.items():
        if len(nums) == 1 and len(en_lista.get(clave, [])) == 1:
            i = en_lista[clave][0]
            partes = [x.strip() for x in lineas[i].split("|")]
            print(f"recolocada: {partes[0]} línea {partes[1]} → {nums[0]} ({partes[2]})")
            partes[1] = str(nums[0])
            lineas[i] = " | ".join(partes)
            movidas += 1
    open(archivo, "w", encoding="utf-8").write("\n".join(lineas))
    print(f"{movidas} excepciones recolocadas")


def main_sin_recolocar():
    sys.argv = [x for x in sys.argv if x != "--recolocar"]
    return main()


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--modo", choices=["arbol", "indice", "mensaje", "push"], default="arbol")
    ap.add_argument("archivo", nargs="?")
    ap.add_argument("resto", nargs="*")
    ap.add_argument("--huellas-extra")
    ap.add_argument("--recolocar", action="store_true",
                    help="(solo a mano, modo arbol) mueve una excepción a su nueva "
                         "línea cuando el MISMO falso positivo se ha movido sin ambigüedad")
    a = ap.parse_args()
    huellas = set(HUELLAS)
    # Una lista extra solo puede AÑADIR huellas, nunca quitar: sirve para probar
    # el bloqueo con una palabra inventada sin tocar la lista real. Los ganchos
    # la leen de DATOS_PERSONALES_HUELLAS_EXTRA.
    extra = a.huellas_extra or os.environ.get("DATOS_PERSONALES_HUELLAS_EXTRA")
    if extra:
        with open(extra, encoding="utf-8") as f:
            huellas |= {x.strip() for x in f if re.fullmatch(r"[0-9a-f]{16}", x.strip())}
    inf = Informe(huellas, leer_excepciones())
    if a.modo == "arbol":
        modo_arbol(inf)
    elif a.modo == "indice":
        modo_indice(inf)
    elif a.modo == "mensaje":
        modo_mensaje(inf, a.archivo)
    else:
        modo_push(inf, sys.stdin.read())
    if a.recolocar and a.modo == "arbol" and inf.bloqueos:
        recolocar(inf.bloqueos)
        return main_sin_recolocar()
    for l in inf.avisos:
        print("aviso (fuera de este proyecto): " + l)
    for l in inf.bloqueos:
        print("BLOQUEA: " + l)
    if inf.bloqueos:
        print(f"\n{len(inf.bloqueos)} datos personales posibles. Cambia el texto por el rol "
              "(«el expositor», «el grupo», «la docente», «el supervisor de mantenimiento», "
              "«el contratista»). Si es un falso positivo, añádelo a "
              "scripts/excepciones_datos_personales.txt con su motivo. "
              "No uses --no-verify.", file=sys.stderr)
        return 1
    print(f"datos personales: limpio · modo {a.modo} · {len(inf.avisos)} avisos fuera del proyecto")
    return 0


if __name__ == "__main__":
    sys.exit(main())
