from comum2 import *
C = np.array([-90.0, -85.0, 610.0]); M = mmf(C)
partes = [('femur', ['FMA24474'], 5000), ('pelve', ['FMA16586'], 4000),
  ('recto_femoral', ['FMA38928'], 2000), ('vasto_lateral', ['FMA38930'], 2200), ('vasto_medial', ['FMA38932'], 2000), ('vasto_intermedio', ['FMA38934'], 1800),
  ('biceps_longa', ['FMA45888'], 2000), ('biceps_curta', ['FMA45891'], 1400), ('semitendinoso', ['FMA22358'], 1800), ('semimembranoso', ['FMA22448'], 2000),
  ('adutor_longo', ['FMA22456'], 1800), ('adutor_curto', ['FMA22452'], 1400), ('adutor_magno', ['FMA22459'], 2400), ('gracil', ['FMA43883'], 1600),
  ('sartorio', ['FMA22354'], 1600), ('bit', ['FMA58776'], 2400)]
div = {'pelve': [('isquio', lambda c: (M(c)[:, 2] < 792) & (M(c)[:, 1] > -85))]}
gravar('coxa', *regiao('coxa', C, 340, 880, partes, dividir=div))
