"""Example Vigiles agent. Python 3, no dependencies."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import json,math
def strategy(team,state):
    result=[]
    for q in state['units']:
        if q['team']!=team:continue
        def value(n):
            return (n['owner']==team)*42+math.hypot(n['x']-q['x'],n['z']-q['z'])-(n['id']==4)*20
        target=min(state['nodes'],key=value)['id']
        result.append(dict(id=q['id'],target=target,stance='refit' if q['hp']<25 else 'rush'))
    return result
class Handler(BaseHTTPRequestHandler):
    def answer(self,payload):
        origin=self.headers.get('Origin')
        if self.path!='/orders' or origin not in ('https://jeremn.github.io','http://localhost:8000','http://127.0.0.1:8000'):
            self.send_error(403);return
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin',origin)
        self.send_header('Access-Control-Allow-Headers','Content-Type')
        self.send_header('Access-Control-Allow-Methods','POST, OPTIONS')
        self.send_header('Access-Control-Allow-Private-Network','true')
        self.send_header('Content-Type','application/json')
        self.end_headers();self.wfile.write(json.dumps(payload).encode())
    def do_OPTIONS(self):self.answer({})
    def do_POST(self):
        try:
            n=int(self.headers['Content-Length'])
            if not 0<n<32768:raise ValueError()
            d=json.loads(self.rfile.read(n))
            self.answer(dict(orders=strategy(d['team'],d['state'])))
        except (ValueError,TypeError,KeyError,IndexError):self.send_error(400)
if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
