"""blender -b -t 4 -P models/sillage/coursiers.py -- Dard (or Orque)."""
import runpy,sys
from pathlib import Path
base=Path(__file__).resolve().parent
assert sys.argv[-1] in ('Bastide','Cathedrale','Orque','Dard')
runpy.run_path(str(base/('flottille.py' if sys.argv[-1]=='Dard' else 'arsenal.py')))
