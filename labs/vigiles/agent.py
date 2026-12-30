"""Example Vigiles agent. Python 3, no dependencies."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import json,math,os,urllib.request
def model_orders(team,state):
    provider=os.environ['VIGILES_PROVIDER']
    ollama=provider=='ollama'
    if provider not in ('ollama','openai'):raise ValueError()
    url=os.environ.get('VIGILES_URL','http://127.0.0.1:11434/api/chat' if ollama else 'https://api.openai.com/v1/chat/completions')
    prompt='Return JSON {"orders":[{"id":0,"target":4,"stance":"rush"}]} for own units only. Targets 0-8. rush attacks, hold defends, refit repairs. Capture center for triple points. Optional build at controlled target: mine, fort, factory or tank, air, gun at factory.'
    payload=dict(model=os.environ['VIGILES_MODEL'],messages=[dict(role='system',content=prompt),dict(role='user',content=json.dumps(dict(team=team,state=state)))],stream=False)
    headers={'Content-Type':'application/json'}
    if ollama:payload['format']='json'
    else:
        payload['response_format']={'type':'json_object'}
        if os.getenv('VIGILES_KEY'):headers['Authorization']='Bearer '+os.environ['VIGILES_KEY']
    request=urllib.request.Request(url,json.dumps(payload).encode(),headers)
    with urllib.request.urlopen(request,timeout=4) as res:
        data=json.load(res)
    content=(data if ollama else data['choices'][0])['message']['content']
    return json.loads(content)['orders'][:10]
def strategy(team,state):
    if os.getenv('VIGILES_PROVIDER'):return model_orders(team,state)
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
            if self.path!='/orders' or self.headers.get('Origin') not in ('https://jeremn.github.io','http://localhost:8000','http://127.0.0.1:8000') or self.headers.get_content_type()!='application/json':
                self.send_error(403);return
            n=int(self.headers['Content-Length'])
            if not 0<n<32768:raise ValueError()
            d=json.loads(self.rfile.read(n))
            self.answer(dict(orders=strategy(d['team'],d['state'])))
        except (OSError,ValueError,TypeError,KeyError,IndexError):self.send_error(400)
if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
