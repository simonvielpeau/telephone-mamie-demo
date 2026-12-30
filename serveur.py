#!/usr/bin/env python3
"""Le téléphone de Mamie, en conditions réelles : le téléphone sur un iPhone, la régie sur cet ordinateur.

    python3 serveur.py            (ou : python3 serveur.py 8080 pour un autre port)

Puis, sur l'iPhone relié au même Wi-Fi, ouvrir l'adresse affichée ; la régie s'ouvre toute seule ici.
Ce que la régie envoie arrive sur le téléphone ; ce qu'elle fait sur le téléphone s'affiche dans la régie.
Rien ne sort de ce réseau : aucun message n'est réellement envoyé, tout est simulé.

Aucune dépendance : Python 3.8 ou plus récent suffit.
"""
# The page is the same as the hosted one. Served from here, it is told that a control desk exists
# somewhere else (the class "linked" on <html>): the telephone then shows nothing but itself, and
# obeys what the desk sends. Two long-lived streams carry the events (server-sent events), one for
# each side; what a side says is posted, and passed on to the other.
import http.server
import json
import os
import queue
import select
import socket
import sys
import threading
import urllib.parse
import webbrowser

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 8000
ROLES = ("phone", "desk")
OTHER = {"phone": "desk", "desk": "phone"}
MAX_BODY = 200_000  # the longest thing a desk sends is a few dozen messages

listening = {role: [] for role in ROLES}  # one queue for each open stream
lock = threading.Lock()


def tell(role, event):
    """Passes an event to every page of that role; returns how many there are."""
    with lock:
        queues = list(listening[role])
    for q in queues:
        q.put(event)
    return len(queues)


def count(role):
    with lock:
        return len(listening[role])


def addresses():
    """Where a telephone on the same network finds this computer: by number first, then by name."""
    found = []
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))  # nothing is sent: this only asks which address would be used
        found.append(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    name = socket.gethostname()
    if name and not name.startswith("localhost"):
        found.append(name if name.endswith(".local") else name.split(".")[0] + ".local")
    return [f"http://{host}:{PORT}/" for host in found if not host.startswith("127.")]


class Page(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=HERE, **kwargs)

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store" if self.path.split("?")[0].endswith((".html", ".js", ".css", "/")) else "max-age=3600")
        super().end_headers()

    def answer(self, value, status=200):
        body = json.dumps(value).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def html(self, name, linked):
        with open(os.path.join(HERE, name), encoding="utf-8") as f:
            text = f.read()
        if linked:
            text = text.replace('<html lang="fr">', '<html lang="fr" class="linked">', 1)
        body = text.encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def stream(self, role):
        q = queue.Queue()
        with lock:
            listening[role].append(q)
        tell("desk", {"type": "phones", "n": count("phone")})
        try:
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("X-Accel-Buffering", "no")
            self.end_headers()
            self.wfile.write(b"retry: 1500\n\n")
            self.wfile.flush()
            quiet = 0
            while True:
                try:
                    event = q.get(timeout=1)
                    self.wfile.write(b"data: " + json.dumps(event).encode() + b"\n\n")
                except queue.Empty:
                    # a page never speaks on this stream: anything to read here is its goodbye
                    if select.select([self.connection], [], [], 0)[0] and not self.connection.recv(1, socket.MSG_PEEK):
                        break
                    quiet += 1
                    if quiet % 10:
                        continue
                    self.wfile.write(b": still here\n\n")  # keeps the line open through a router that forgets quiet ones
                self.wfile.flush()
        except OSError:
            pass
        finally:
            with lock:
                if q in listening[role]:
                    listening[role].remove(q)
            tell("desk", {"type": "phones", "n": count("phone")})

    def do_GET(self):
        url = urllib.parse.urlparse(self.path)
        if url.path in ("/", "/index.html"):
            return self.html("index.html", True)
        if url.path in ("/regie", "/regie.html"):
            return self.html("regie.html", False)
        if url.path == "/hello":
            return self.answer({"mamie": True, "phones": count("phone"), "urls": addresses()})
        if url.path == "/events":
            role = urllib.parse.parse_qs(url.query).get("role", [""])[0]
            return self.stream(role) if role in ROLES else self.answer({"error": "role"}, 400)
        if url.path == "/serveur.py":
            return self.answer({"error": "no"}, 404)
        return super().do_GET()

    def do_POST(self):
        url = urllib.parse.urlparse(self.path)
        target = {"/to-phone": "phone", "/to-desk": "desk"}.get(url.path)
        length = int(self.headers.get("Content-Length") or 0)
        if not target or not 0 < length <= MAX_BODY:
            return self.answer({"error": "no"}, 400)
        try:
            event = json.loads(self.rfile.read(length))
        except ValueError:
            return self.answer({"error": "json"}, 400)
        if not isinstance(event, dict):
            return self.answer({"error": "json"}, 400)
        self.answer({"phones" if target == "phone" else "desks": tell(target, event)})


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    try:
        server = Server(("0.0.0.0", PORT), Page)
    except OSError:
        sys.exit(f"Le port {PORT} est déjà pris. Essayez : python3 serveur.py {PORT + 1}")
    desk = f"http://localhost:{PORT}/regie"
    print("\nLe téléphone de Mamie · essai en conditions réelles\n")
    print(f"  La régie, sur cet ordinateur :  {desk}")
    for url in addresses() or ["(aucun réseau trouvé : reliez cet ordinateur au Wi-Fi)"]:
        print(f"  Le téléphone, sur l'iPhone :    {url}")
    print("\n  L'iPhone doit être sur le même Wi-Fi. Ctrl-C pour arrêter.\n")
    threading.Timer(0.6, lambda: webbrowser.open(desk)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nArrêté.")


if __name__ == "__main__":
    main()
