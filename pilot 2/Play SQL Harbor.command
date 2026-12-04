#!/bin/zsh
cd -- "${0:A:h}" || exit 1
exec python3 - <<'PY'
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import urlopen
import webbrowser

url = 'http://127.0.0.1:8741/'
try:
    server = ThreadingHTTPServer(('127.0.0.1', 8741), partial(SimpleHTTPRequestHandler, directory='dist'))
except OSError:
    try:
        with urlopen(url, timeout=2) as response:
            if b'<title>SQLGames | SQL puzzles</title>' not in response.read(4096):
                raise ValueError('Different application')
    except Exception:
        raise SystemExit('Port 8741 is busy. Close the application using it and open SQLGames again.')
    webbrowser.open(url)
else:
    print('Playing SQLGames at ' + url + ' — close this window to stop.', flush=True)
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
PY
