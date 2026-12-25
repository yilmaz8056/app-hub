import os
import threading
import http.server
import socketserver
import subprocess
import time
import re

PORT = 8080

def start_server():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    Handler = http.server.SimpleHTTPRequestHandler
    
    # Allow address reuse to prevent "address already in use" error
    socketserver.TCPServer.allow_reuse_address = True
    try:
        with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
            httpd.serve_forever()
    except Exception:
        pass # Port might be in use, but the tunnel can still point to it

def start_tunnel():
    print("Oyununuz dunya genelinde internete aciliyor... Lutfen bekleyin.\\n")
    print("Not: Bu islem Windows'un yerlesik SSH aracini kullanir ve guvenlidir.\\n")
    
    cmd = ["ssh", "-o", "StrictHostKeyChecking=no", "-R", f"80:localhost:{PORT}", "nokey@localhost.run"]
    
    try:
        process = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, universal_newlines=True)
        
        for line in process.stdout:
            # print(line.strip()) # Debugging icin acilabilir
            match = re.search(r'(https://[a-zA-Z0-9.-]+\.localhost\.run)', line)
            if match:
                url = match.group(1)
                print("="*60)
                print("🎉 BASARIYLA INTERNETE ACILDI! 🎉")
                print("Oyununuzu telefonunuzdan veya baska bir cihazdan oynamak icin:")
                print(f"👉  {url}  👈")
                print("="*60)
                print("\\n(Yayini durdurmak icin bu siyah pencereyi kapatmaniz yeterlidir)")
                break
                
        process.wait()
    except Exception as e:
        print(f"Baglanti hatasi: {e}")

if __name__ == '__main__':
    t = threading.Thread(target=start_server)
    t.daemon = True
    t.start()
    
    time.sleep(1)
    start_tunnel()
