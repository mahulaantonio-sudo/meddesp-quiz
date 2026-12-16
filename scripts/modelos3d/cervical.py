from comum2 import *
C = np.array([0.0, -70.0, 1430.0]); M = mmf(C)
partes = [('occipital', ['FMA52735'], 2200), ('atlas', ['FMA12519'], 1600), ('axis', ['FMA12520'], 1600), ('c3_c4', ['FMA12521', 'FMA12522'], 1100),
  ('c5', ['FMA12523'], 1100), ('c6', ['FMA12524'], 1100), ('c7', ['FMA12525'], 1200), ('primeira_costela', ['FMA7857'], 800),
  ('discos', ['FMA25058', 'FMA13896', 'FMA13897', 'FMA13900'], 350), ('disco_c5c6', ['FMA13898'], 600), ('disco_c6c7', ['FMA13899'], 600),
  ('ecm', ['FMA13408'], 2000), ('trapezio', ['FMA33586'], 2000), ('esplenio', ['FMA22728'], 1600), ('semiespinhal', ['FMA22876'], 1500),
  ('escaleno_anterior', ['FMA13392'], 1000), ('escaleno_medio', ['FMA13390', 'FMA13388'], 800), ('elevador_escapula', ['FMA32540'], 1200),
  ('longo_pescoco', ['FMA46283', 'FMA46285', 'FMA46287'], 450)]
div = {'axis': [('odontoide', lambda c: (M(c)[:, 2] > 1472) & (np.abs(M(c)[:, 0]) < 10))]}
gravar('cervical', *regiao('cervical', C, 1320, 1545, partes, dividir=div))
