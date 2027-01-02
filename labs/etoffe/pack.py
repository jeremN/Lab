from pathlib import Path
import re,sys
doc=Path('index.html').read_text()
def embed(m):
    return '<script>'+Path(m[1]).read_text().replace('</script>',r'<\/script>')+'</script>'
out=re.sub(r'<script src="([^"]+)"></script>',embed,doc)
import base64
out=out.replace('href="collection.json" download','href="data:application/json;base64,'+base64.b64encode(Path("collection.json").read_bytes()).decode()+'" download="collection.json"')
Path(sys.argv[1] if len(sys.argv)>1 else 'Etoffe-1.0.html').write_text(out+'\n<!--'+Path('LICENSE-three.txt').read_text()+'-->')
