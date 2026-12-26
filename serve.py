# Local preview server: the standard one, with room for many simultaneous requests and no caching.
import functools, http.server
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
class S(http.server.ThreadingHTTPServer): request_queue_size = 128
S(('', 8431), functools.partial(H, directory='game')).serve_forever()
