"""Feed paired WebGL views to Dream Loop's capture handler, on loopback only."""
import importlib.util,sys,http.client,json,threading,functools,shutil
from http.server import ThreadingHTTPServer
from pathlib import Path
from PIL import Image
root,folder=map(Path,sys.argv[1:3])
spec=importlib.util.spec_from_file_location('preview',root/'dream-loop-main/scripts/preview-server.py')
preview=importlib.util.module_from_spec(spec);spec.loader.exec_module(preview)
folder.mkdir(exist_ok=True,parents=True)
with ThreadingHTTPServer(('127.0.0.1',0),functools.partial(preview.Handler,directory=str(folder))) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        for i in range(3):
            for name,version in zip(sys.argv[3:5],('avant','apres')):
                pic=Path(name+str(i)+'.png')
                c=http.client.HTTPConnection(*server.server_address,timeout=10)
                c.request('POST','/__capture',pic.read_bytes(),{'Content-Type':'image/png'})
                reply=c.getresponse()
                assert reply.status==200
                saved=Path(json.load(reply)['path'])
                assert pic.read_bytes()==saved.read_bytes()
                frame=Image.open(saved);assert frame.size==(1320,780)
                frame.save(folder/f'{version}-{i}.webp',quality=95,method=6)
                c.close()
    finally:server.shutdown()
