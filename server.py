from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class RevalidatingHandler(SimpleHTTPRequestHandler):
    """Development server: the browser must revalidate every file, so edited
    HTML and modules are never replaced by a stale cached copy."""

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    directory = Path(__file__).resolve().parent
    handler = partial(RevalidatingHandler, directory=str(directory))
    server = ThreadingHTTPServer(("127.0.0.1", 8080), handler)
    print("Kotty Player en http://127.0.0.1:8080/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
