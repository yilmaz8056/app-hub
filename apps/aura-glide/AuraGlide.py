import webview
import threading
import http.server
import socketserver
import os
import sys

class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

def main():
    # Çalışma dizinini bu dosyanın olduğu klasör yap
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Boş bir port bul ve yerel sunucuyu başlat (CORS ve dosya okuma sorunlarını aşmak için)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), NoCacheHandler)
    port = httpd.server_address[1]
    
    t = threading.Thread(target=httpd.serve_forever)
    t.daemon = True
    t.start()
    
    # Oyunu bağımsız bir masaüstü penceresi olarak başlat
    webview.create_window('Aura Glide - Premium', f'http://127.0.0.1:{port}/index.html', width=480, height=850, resizable=True)
    webview.start()

if __name__ == '__main__':
    main()
