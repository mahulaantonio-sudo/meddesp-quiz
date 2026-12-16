from comum2 import *
C = np.array([0.0, -75.0, 975.0])
partes = [('l1_l3', ['FMA13072', 'FMA13073', 'FMA13074'], 1600), ('l4', ['FMA13075'], 2200), ('l5', ['FMA13076'], 2400), ('sacro', ['FMA16202'], 3000),
  ('iliaco', ['FMA16586'], 2500), ('discos', ['FMA16033', 'FMA16034', 'FMA16035'], 500), ('disco_l4l5', ['FMA16036'], 900), ('disco_l5s1', ['FMA16037'], 900),
  ('multifido', ['FMA22878'], 2500), ('eretores', ['FMA22740', 'FMA22751'], 1600), ('quadrado_lombar', ['FMA22348'], 1500), ('psoas', ['FMA22342'], 2000)]
gravar('lombar', *regiao('lombar', C, 780, 1100, partes))
