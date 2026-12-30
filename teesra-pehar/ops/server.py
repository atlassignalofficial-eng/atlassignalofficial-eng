#!/usr/bin/env python3
"""Local bridge so the studio can use whichever AI provider is configured."""

import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import providers
from employees import prompt

HOST = "127.0.0.1"
PORT = 8777


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        return

    def _send(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("access-control-allow-origin", "http://127.0.0.1:8765")
        self.send_header("access-control-allow-headers", "content-type")
        self.send_header("content-length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._send(204, {})

    def do_GET(self):
        if self.path != "/status":
            self._send(404, {"error": "not found"})
            return
        self._send(200, providers.public_status())

    def do_POST(self):
        if self.path != "/rewrite":
            self._send(404, {"error": "not found"})
            return
        length = int(self.headers.get("content-length", "0"))
        if length > 20000:
            self._send(413, {"error": "draft too long"})
            return
        payload = json.loads(self.rfile.read(length).decode("utf-8"))
        spec = providers.configured()
        if not spec:
            self._send(409, {"error": "no provider configured"})
            return
        problems = payload.get("problems") or []
        lessons = payload.get("lessons") or []
        draft = str(payload.get("draft") or "")
        lesson_text = "\n".join("- " + str(item.get("detail", item)) for item in lessons) or "- none yet"
        system = (
            "You are the script writer for Teesra Pehar, a Hindi horror page. "
            + prompt("script-writer")
            + " Return only the corrected Hindi draft."
        )
        user = "Problems:\n- " + "\n- ".join(problems) + "\n\nLessons:\n" + lesson_text + "\n\nDraft:\n" + draft
        try:
            text = providers.complete(spec, system, user)
        except RuntimeError as error:
            self._send(502, {"error": str(error)})
            return
        self._send(200, {"draft": text, "provider": spec["provider"], "model": spec["model"]})


if __name__ == "__main__":
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
