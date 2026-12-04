from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Accept, X-Admin-API-Key')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    dist_dir = Path(__file__).resolve().parent / "frontend" / "dist"
    handler = partial(QuietHandler, directory=str(dist_dir))
    with ThreadingHTTPServer(('127.0.0.1', 5500), handler) as server:
        print('Frontend en http://127.0.0.1:5500', flush=True)
        server.serve_forever()