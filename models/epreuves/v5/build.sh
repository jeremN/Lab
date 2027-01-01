#!/usr/bin/env bash
set -e
for n in mica rune; do
 (cd ../../models/epreuves/v5;blender -b ambre.blend -t 4 --python-exit-code 1 -P volume.py -- "${n^}")
 blender -b /tmp/${n^}5.blend -t 4 --python-exit-code 1 -P ../../models/epreuves/v5/export.py -- "$n"
 blender -b ../../models/epreuves/$n.blend -t 4 --python-exit-code 1 -P ../../models/epreuves/v5/corps.py -- /tmp/${n^}5.blend "$n"
done
for n in iris iris-g nacre peau;do convert "/tmp/$n.png" -quality 96 "$n.webp"; done
