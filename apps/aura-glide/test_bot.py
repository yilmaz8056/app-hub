import webview
import time
import os
import threading
import http.server
import socketserver
import sys

class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

def test_script(window):
    with open('test_output.txt', 'w') as f:
        f.write("TEST STARTED\\n")
        time.sleep(2)
        try:
            errors = window.evaluate_js('document.body.innerHTML.includes("red") ? document.querySelector("div[style*=\\"red\\"]").innerText : "NO_ERROR"')
            f.write(f"ERRORS_BEFORE_CLICK: {errors}\\n")
            
            res = window.evaluate_js('document.getElementById("btn-play").click(); window.state ? window.state.current : "UNKNOWN"')
            f.write(f"STATE_AFTER_CLICK: {res}\\n")
            
            time.sleep(1)
            errors2 = window.evaluate_js('document.body.innerHTML.includes("red") ? document.querySelector("div[style*=\\"red\\"]").innerText : "NO_ERROR"')
            f.write(f"ERRORS_AFTER_CLICK: {errors2}\\n")
        except Exception as e:
            f.write(f"PYTHON_ERROR: {e}\\n")
            
    window.destroy()
    os._exit(0)

def main():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    httpd = socketserver.TCPServer(("127.0.0.1", 0), NoCacheHandler)
    port = httpd.server_address[1]
    
    t = threading.Thread(target=httpd.serve_forever)
    t.daemon = True
    t.start()
    
    window = webview.create_window('Test Game', f'http://127.0.0.1:{port}/index.html')
    webview.start(test_script, window)

if __name__ == '__main__':
    main()
