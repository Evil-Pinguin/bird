#!/usr/bin/env python3
"""Сборка одностраничной игры.

Склеивает src/index.template.html + src/styles.css + src/content.js +
src/icons.js + src/app.js и встраивает все картинки, звуки и шрифт
как data:URI, чтобы index.html открывался двойным щелчком без интернета.

Запуск:  python3 src/build.py
"""

from __future__ import annotations

import base64
import datetime as dt
import json
import mimetypes
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
ASSETS = SRC / "assets"
OUT = ROOT / "index.html"
STATE = SRC / "build_state.json"

AUDIO_EXT = {".mp3", ".wav", ".ogg", ".m4a"}
IMAGE_EXT = {".webp", ".png", ".jpg", ".jpeg"}
FONT_FAMILY = "Nunito"


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def as_data_uri(path: Path) -> str:
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    if path.suffix.lower() == ".webp":
        mime = "image/webp"
    elif path.suffix.lower() == ".woff2":
        mime = "font/woff2"
    elif path.suffix.lower() == ".mp3":
        mime = "audio/mpeg"
    elif path.suffix.lower() == ".wav":
        mime = "audio/wav"
    payload = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{payload}"


def collect(folder: Path, exts: set[str], key="name") -> dict[str, str]:
    out: dict[str, str] = {}
    if not folder.exists():
        return out
    for path in sorted(folder.iterdir()):
        if path.is_file() and path.suffix.lower() in exts:
            out[path.stem] = as_data_uri(path)
    return out


def font_face(name: str, weight: int, cyrillic: Path, latin: Path) -> str:
    """Два @font-face на один вес: кириллица и латиница."""
    blocks = []
    for path, rng in (
        (cyrillic, "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116"),
        (latin, "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA,"
                " U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122,"
                " U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"),
    ):
        if not path.exists():
            continue
        data = as_data_uri(path)
        blocks.append(
            "@font-face{"
            f"font-family:'{FONT_FAMILY}';font-style:normal;font-weight:{weight};"
            "font-display:swap;"
            f"src:url({data}) format('woff2');unicode-range:{rng};"
            "}"
        )
    return "\n".join(blocks)


def build_version(now: dt.datetime) -> tuple[str, str]:
    state = {}
    if STATE.exists():
        try:
            state = json.loads(read(STATE))
        except json.JSONDecodeError:
            state = {}
    number = int(state.get("number", 0)) + 1
    label = f"v{number} · {now.strftime('%d.%m.%Y %H:%M')}"
    STATE.write_text(
        json.dumps({"number": number, "label": label}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return f"v{number}", label


def escape_script(text: str) -> str:
    """Безопасно вставить JS внутрь <script>."""
    return text.replace("</script>", "<\\/script>")


def main() -> int:
    missing = [p for p in (
        SRC / "index.template.html",
        SRC / "styles.css",
        SRC / "content.js",
        SRC / "icons.js",
        SRC / "app.js",
    ) if not p.exists()]
    if missing:
        print("Нет файлов:", ", ".join(str(p) for p in missing), file=sys.stderr)
        return 1

    now = dt.datetime.now()
    version, label = build_version(now)

    audio = collect(ASSETS / "audio", AUDIO_EXT)
    images = collect(ASSETS / "images", IMAGE_EXT)
    # вырезанные на прозрачном фоне птицы — для летящих заданий
    for name, data in collect(ASSETS / "images-cut", IMAGE_EXT).items():
        images[f"{name}-cut"] = data
    shadows = collect(ASSETS / "shadows", {".webp"})

    fonts = "\n".join(
        block for block in (
            font_face(FONT_FAMILY, 800,
                      ASSETS / "fonts" / "nunito-cyrillic-700-normal.woff2",
                      ASSETS / "fonts" / "nunito-latin-700-normal.woff2"),
            font_face(FONT_FAMILY, 900,
                      ASSETS / "fonts" / "nunito-cyrillic-900-normal.woff2",
                      ASSETS / "fonts" / "nunito-latin-900-normal.woff2"),
        ) if block
    )

    phrases_path = ASSETS / "audio" / "phrases.json"
    phrases = json.loads(read(phrases_path)) if phrases_path.exists() else {}

    assets_js = (
        "window.__ASSETS__={"
        f"audio:{json.dumps(audio, ensure_ascii=False)},"
        f"images:{json.dumps(images, ensure_ascii=False)},"
        f"shadows:{json.dumps(shadows, ensure_ascii=False)}"
        "};"
        f"window.__BUILD__={json.dumps({'version': version, 'label': label}, ensure_ascii=False)};"
        f"window.__PHRASES__={json.dumps(phrases, ensure_ascii=False)};"
    )

    js = "\n;\n".join([
        "(function(){",
        read(SRC / "icons.js"),
        "window.__ART__={PEX,UI,FALLBACK_ART};",
        "})();",
        assets_js,
        "(function(){",
        read(SRC / "content.js"),
        "})();",
        read(SRC / "app.js"),
    ])

    html = read(SRC / "index.template.html")
    html = html.replace("/*FONTS*/", fonts)
    html = html.replace("/*STYLES*/", read(SRC / "styles.css"))
    html = html.replace("/*APP*/", escape_script(js))
    html = html.replace("__BUILD_LABEL__", label)
    html = html.replace("__APP_BUILD__", label)
    html = html.replace(
        "<!--BUILD-GUARD-->",
        f'<meta name="build" content="{label}" />\n    '
        '<meta http-equiv="Cache-Control" content="no-store" />',
    )

    if "__BUILD_LABEL__" in html or "/*APP*/" in html or "__APP_BUILD__" in html:
        print("Шаблон не собран полностью", file=sys.stderr)
        return 1

    OUT.write_text(html, encoding="utf-8")
    size_mb = OUT.stat().st_size / 1024 / 1024
    print(f"Собрано: {OUT.relative_to(ROOT)} · {label} · {size_mb:.2f} МБ")
    print(f"Аудио: {len(audio)} · картинки: {len(images)} · тени: {len(shadows)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
