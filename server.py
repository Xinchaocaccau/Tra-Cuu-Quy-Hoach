import http.server
import socketserver
import urllib.request
import webbrowser
import threading
import sys
import os
import time

# Support for Cloud Hosting (like Render) which assigns dynamic ports
PORT = int(os.environ.get("PORT", 8080))

class ProxyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        if getattr(sys, 'frozen', False):
            base_dir = sys._MEIPASS
        else:
            base_dir = os.path.dirname(os.path.abspath(__file__))
        super().__init__(*args, directory=base_dir, **kwargs)

    def do_GET(self):
        try:
            if self.path.startswith('/proxy-qhpk/'):
                target_url = f"https://land.vietpalm.group/data/qhpk{self.path[11:]}"
                self.proxy_request(target_url)
            elif self.path.startswith('/proxy-qhc/'):
                target_url = f"https://s3-ap-southeast-1.amazonaws.com/vietpalm/maps/qhc{self.path[10:]}"
                self.proxy_request(target_url)
            elif self.path.startswith('/proxy-dtvt/'):
                target_url = f"https://land.vietpalm.group/data/dtvt{self.path[11:]}"
                self.proxy_request(target_url)
            elif self.path.startswith('/proxy-qhv/'):
                target_url = f"https://land.vietpalm.group/data/qhv{self.path[10:]}"
                self.proxy_request(target_url)
            else:
                super().do_GET()
        except Exception as e:
            self.send_response(500)
            self.end_headers()

    def proxy_request(self, target_url):
        try:
            req = urllib.request.Request(target_url, headers={
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                'Referer': 'https://quyhoach.hanoi.vn/'
            })
            with urllib.request.urlopen(req, timeout=5) as response:
                self.send_response(200)
                self.send_header('Content-type', response.headers.get('Content-type', 'image/png'))
                self.send_header('Access-Control-Allow-Origin', '*')
                self.send_header('Cache-Control', 'public, max-age=86400')
                self.end_headers()
                self.wfile.write(response.read())
        except Exception as e:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b"Not found")

def open_browser(port):
    time.sleep(1.5)
    url = f'http://localhost:{port}/'
    print(f"\n[*] Dang tu dong mo trinh duyet tai dia chi: {url}")
    webbrowser.open(url)

if __name__ == '__main__':
    print("="*50)
    print("   PHAN MEM TRA CUU QUY HOACH HA NOI")
    print("="*50)
    print("\n[*] Dang khoi dong may chu...")
    
    while True:
        try:
            httpd = socketserver.TCPServer(("", PORT), ProxyHTTPRequestHandler)
            break
        except OSError:
            PORT += 1

    print(f"[*] May chu da khoi dong thanh cong tren cong {PORT}")
    print("[*] DE TAT PHAN MEM: Hay X TAT CUA SO NAY!\n")
    
    # Only open browser automatically if running locally (not on cloud)
    if not os.environ.get("PORT"):
        threading.Thread(target=open_browser, args=(PORT,), daemon=True).start()
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[*] Dang tat may chu...")
        sys.exit(0)
