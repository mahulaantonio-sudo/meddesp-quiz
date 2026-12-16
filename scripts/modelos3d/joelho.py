import numpy as np, trimesh, json
from build_models import *
C = np.array([-77.0, -70.0, 400.0])
t = trimesh.load(STL + 'FMA24477.stl').vertices
band = t[(t[:, 2] > 340) & (t[:, 2] < 390)]; tub = band[band[:, 1].argmin()]
tub_app = to_app(tub[None], C)[0]; print('tuberosidade app', tub_app.round(2))
tub_c = tub_app + np.array([0, 0, -0.25])
partes = [
  ('femur', ['FMA24474'], 6000), ('tibia', ['FMA24477'], 4500), ('fibula', ['FMA24480'], 2000), ('rotula', ['FMA24486'], 1400),
  ('quadricipital', ['FMA38928', 'FMA38932', 'FMA38930'], 2200), ('bit', ['FMA58776'], 2500),
  ('pata', ['FMA22354', 'FMA43883', 'FMA22358'], 1600), ('semimembranoso', ['FMA22448'], 1800),
  ('biceps', ['FMA45888', 'FMA45891'], 1800), ('popliteu', ['FMA22591'], 1400), ('gastrocnemio', ['FMA45957', 'FMA45960'], 1800)]
js, tri, lo, hi = regiao('joelho', C, C[2] - 175, C[2] + 175, partes, dividir={'tibia': [('tuberosidade', lambda c: np.linalg.norm(c - (tub_c + [0, -0.25, 0]), axis=1) < 0.55)]}, desloc={'tibia': [0, -0.25, 0], 'fibula': [0, -0.25, 0]})
open(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'www', 'js', 'modelos', '')+'joelho.js', 'w').write(js)
print('triangulos', tri, 'kB', len(js) // 1024, lo.round(2), hi.round(2))
