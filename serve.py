#!/usr/bin/env python3
"""EnderCut – lokaler Webserver (nur localhost).

Warum ein Server? Browser laden Web Worker, AudioWorklets, WebAssembly und die KI-Modelle
nicht von file://. Dieser Server liefert die Dateien mit den richtigen Typen aus und setzt
Cross-Origin-Isolation (COOP/COEP). Damit darf die Spracherkennung mehrere CPU-Kerne nutzen.

Aufruf:  python3 serve.py [--port 8765] [--no-browser]
"""
import argparse, http.server, os, socket, sys, threading, webbrowser

TYPES = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8',
    '.onnx': 'application/octet-stream', '.tflite': 'application/octet-stream', '.binarypb': 'application/octet-stream',
    '.png': 'image/png', '.svg': 'image/svg+xml',
}

class Handler(http.server.SimpleHTTPRequestHandler):
    def guess_type(self, path):
        return TYPES.get(os.path.splitext(path)[1].lower()) or super().guess_type(path)
    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'credentialless')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def log_message(self, fmt, *args):
        pass  # ruhig bleiben; Fehler sieht man im Browser

def free_port(start):
    for p in range(start, start + 11):
        with socket.socket() as s:
            try:
                s.bind(('127.0.0.1', p)); return p
            except OSError:
                continue
    sys.exit('Kein freier Port gefunden (%d-%d).' % (start, start + 10))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=8765)
    ap.add_argument('--no-browser', action='store_true')
    a = ap.parse_args()
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    port = free_port(a.port)
    url = 'http://localhost:%d/index.html' % port
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler)
    print('EnderCut läuft auf ' + url)
    print('Dieses Fenster offen lassen, solange du schneidest. Beenden mit Strg+C.')
    if port != a.port:
        print('Hinweis: anderer Port als sonst – Projekte werden pro Port getrennt gespeichert.')
    if not a.no_browser:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass

if __name__ == '__main__':
    main()
