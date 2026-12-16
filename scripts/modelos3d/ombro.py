import numpy as np
from build_models import *
C = np.array([-150.0, -65.0, 1310.0])
H = np.array([-162.0, -71.5, 1325.6])
app = lambda p: to_app(np.array([p], float), C)[0]
Ha = app(H)
def glen(c): q = (c - np.array([0.17, 0.31, -0.1])) / np.array([0.28, 0.62, 0.45]); return (q ** 2).sum(1) < 1
def acro(c): y = c[:, 1] * ESC + C[2]; x = c[:, 0] * ESC + C[0]; return (y > 1343) & (x < -138)
def cora(c): return (c[:, 2] > 0.36) & (c[:, 1] > 0.3)
partes = [('escapula', ['FMA13395'], 9000), ('clavicula', ['FMA13322'], 1800), ('umero', ['FMA23130'], 5000),
  ('supraespinhoso', ['FMA32544'], 2200), ('infraespinhoso', ['FMA32547'], 2200), ('subescapular', ['FMA13414'], 2200), ('redondo_menor', ['FMA32553'], 1500),
  ('deltoide', ['FMA34680', 'FMA34682', 'FMA34684'], 2000), ('biceps_lp', ['FMA37686'], 1600)]
js, tri, lo, hi = regiao('ombro', C, 1170, 1400, partes, dividir={'escapula': [('acromio', acro), ('glenoide', glen), ('coracoide', cora)]})
open(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'www', 'js', 'modelos', '')+'ombro.js', 'w').write(js)
print('ombro tri', tri, 'kB', len(js) // 1024, lo.round(2), hi.round(2), 'cabeça', Ha.round(2))
