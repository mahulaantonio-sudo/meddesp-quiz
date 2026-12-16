# Modelos 3D (BodyParts3D → www/js/modelos)

```
pip install trimesh fast-simplification numpy
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/Kevin-Mattheus-Moerman/BodyParts3D /tmp/bp3d
# fazer checkout só dos .stl usados (ids FMA nos scripts) e depois:
cd scripts/modelos3d && python3 joelho.py && python3 ombro.py && python3 tornozelo.py
for r in anca coxa cotovelo punho lombar cervical; do python3 $r.py; done   # fase 3 (usa comum2.py)
```

Licença dos dados: CC BY-SA 2.1 JP (ver LICENSE-BodyParts3D.txt).
