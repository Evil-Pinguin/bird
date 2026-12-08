#!/usr/bin/env python3
"""Локальный сервер предпросмотра без кэша.

Отдаёт index.html и src/ с Cache-Control: no-store и игнорирует
условные заголовки (If-Modified-Since / If-None-Match), чтобы в браузере
всегда была свежая сборка.

Запуск: python3 server/serve.py [port]
"""

from __future__ import annotations

import sys
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NO_CACHE_HEADERS = (("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0, private"),
                    ("Pragma", "no-cache"),
                    ("Expires", "Thu, 01 Jan 1970 00:00:00 GMT"))


class NoCacheHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self) -> None:  # noqa: N802
        self._serve(send_body=True)

    def do_HEAD(self) -> None:  # noqa: N802
        self._serve(send_body=False)

    def _serve(self, send_body: bool) -> None:
        rel = (self.path or "/").split("?", 1)[0].split("#", 1)[0]
        if rel in ("/", ""):
            rel = "/index.html"
        path = (ROOT / rel.lstrip("/")).resolve()
        try:
            path.relative_to(ROOT)
        except ValueError:
            self.send_error(HTTPStatus.FORBIDDEN)
            return
        if not path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return

        body = path.read_bytes()
        ctype = self._content_type(path)
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        for key, value in NO_CACHE_HEADERS:
            self.send_header(key, value)
        self.end_headers()
        if send_body:
            self.wfile.write(body)

    @staticmethod
    def _content_type(path: Path) -> str:
        return {
            ".html": "text/html; charset=utf-8",
            ".js": "text/javascript; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".json": "application/json; charset=utf-8",
            ".md": "text/markdown; charset=utf-8",
            ".png": "image/png",
            ".webp": "image/webp",
            ".mp3": "audio/mpeg",
            ".woff2": "font/woff2",
            ".svg": "image/svg+xml",
        }.get(path.suffix.lower(), "application/octet-stream")

    # Игнорируем условные запросы — всегда отдаём свежий файл.
    def send_head(self):  # pragma: no cover - на случай вызова из BaseHTTPRequestHandler
        return super().send_head()

    def log_message(self, fmt: str, *args) -> None:
        sys.stderr.write("preview: " + (fmt % args) + "\n")


def main() -> int:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    httpd = ThreadingHTTPServer(("0.0.0.0", port), NoCacheHandler)
    print(f"Предпросмотр: http://0.0.0.0:{port}/  (кэш отключён)")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
