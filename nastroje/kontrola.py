"""Check that every game folder is wired up the way the landing page expects.

Run from the repo root:  python3 nastroje/kontrola.py
Exit code 1 and a list of problems when something is off.
"""

import re
import sys
from pathlib import Path

KOREN = Path(__file__).resolve().parent.parent
NE_HRY = {"spolecne", "nastroje", "_sablona"}
SPOLECNE = ("../spolecne/hrac.js", "../spolecne/rekordy.js")
SLOZKA_OK = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def slozky_v_seznamu(text: str) -> list[str]:
    return re.findall(r"slozka:\s*'([^']+)'", text)


def klice_v_seznamu(text: str) -> list[str]:
    return re.findall(r"klic:\s*'([^']+)'", text)


def kontrola() -> list[str]:
    chyby: list[str] = []
    seznam_text = (KOREN / "seznam-her.js").read_text(encoding="utf-8")
    v_seznamu = slozky_v_seznamu(seznam_text)

    slozky = sorted(
        p.name
        for p in KOREN.iterdir()
        if p.is_dir() and not p.name.startswith(".") and p.name not in NE_HRY
    )
    for nazev in slozky:
        index = KOREN / nazev / "index.html"
        if not SLOZKA_OK.match(nazev):
            chyby.append(f"{nazev}/: name must be lowercase-with-dashes, no accents")
        if not index.is_file():
            chyby.append(f"{nazev}/: missing index.html")
            continue
        html = index.read_text(encoding="utf-8")
        for skript in SPOLECNE:
            if f'src="{skript}"' not in html:
                chyby.append(f'{nazev}/index.html: missing <script src="{skript}">')
        if nazev not in v_seznamu:
            chyby.append(f"{nazev}/: not listed in seznam-her.js")

    for nazev in v_seznamu:
        if nazev not in slozky:
            chyby.append(f"seznam-her.js: lists '{nazev}' but the folder is missing")

    for klic in klice_v_seznamu(seznam_text):
        slozka, lomitko, _ = klic.partition("/")
        if not lomitko or slozka not in slozky:
            chyby.append(
                f"seznam-her.js: record key '{klic}' must be '<game folder>/<what>'"
            )
    return chyby


def main() -> None:
    chyby = kontrola()
    for chyba in chyby:
        print(f"✗ {chyba}")
    if chyby:
        sys.exit(1)
    print("✓ all games are wired up")


if __name__ == "__main__":
    main()
