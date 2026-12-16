import numpy as np
from build_models import *
C = np.array([-75.0, -70.0, 55.0])
zmm = lambda c: c[:, 1] * ESC + C[2]; xmm = lambda c: c[:, 0] * ESC + C[0]
partes = [('tibia', ['FMA24477'], 3000), ('fibula', ['FMA24480'], 1500), ('talus', ['FMA24482'], 3000), ('calcaneo', ['FMA24497'], 3000),
  ('navicular', ['FMA24500'], 1200), ('cuboide', ['FMA24528'], 1200), ('cuneiformes', ['FMA24521', 'FMA24523', 'FMA24525'], 900),
  ('metatarsos', ['FMA24507', 'FMA24509', 'FMA24511', 'FMA24513'], 1000), ('mt5', ['FMA24515'], 1200),
  ('aquiles', ['FMA258847'], 2000), ('peroniais', ['FMA22552', 'FMA22554'], 1600), ('tib_post', ['FMA65018'], 1600), ('tib_ant', ['FMA22544'], 1600)]
js, tri, lo, hi = regiao('tornozelo', C, -10, 230, partes, dividir={'tibia': [('maleolo_med', lambda c: (zmm(c) < 80) & (xmm(c) > -62))], 'fibula': [('maleolo_lat', lambda c: zmm(c) < 82)]})
open(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'www', 'js', 'modelos', '')+'tornozelo.js', 'w').write(js)
print('tornozelo tri', tri, 'kB', len(js) // 1024, lo.round(2), hi.round(2))
