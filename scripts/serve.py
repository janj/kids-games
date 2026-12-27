#!/usr/bin/env python3
"""Serve public/ with the same Content-Security-Policy PageSpots uses."""
import functools
import http.server
import sys
from pathlib import Path

CSP = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; "
       "manifest-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


host = "0.0.0.0" if "--lan" in sys.argv else "127.0.0.1"
root = str(Path(__file__).resolve().parent.parent / "public")
print("Serving on http://localhost:8123", flush=True)
http.server.ThreadingHTTPServer((host, 8123), functools.partial(Handler, directory=root)).serve_forever()
