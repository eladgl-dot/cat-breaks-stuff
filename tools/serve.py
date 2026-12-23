"""Serve the game to this PC and to devices on the home Wi-Fi. Only the site folder is shared."""
import functools, http.server, os, socket, sys, threading, webbrowser
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
def lan():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try: s.connect(('192.168.255.255', 1)); return s.getsockname()[0]
    except OSError: return '127.0.0.1'
    finally: s.close()
class S(http.server.ThreadingHTTPServer): request_queue_size = 64
local = '--local' in sys.argv; port = 8124 if local else 8123
srv = S(('127.0.0.1' if local else '0.0.0.0', port), functools.partial(H, directory=SITE))
if not local:
    print(f'\n  On this PC:     http://localhost:{port}/\n  On the tablet:  http://{lan()}:{port}/?debug\n\n  Close this window to stop.\n', flush=True)
    threading.Timer(.7, webbrowser.open, [f'http://localhost:{port}/']).start()
srv.serve_forever()
