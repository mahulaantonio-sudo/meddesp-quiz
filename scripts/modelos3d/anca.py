from comum2 import *
C = np.array([-75.0, -95.0, 850.0]); M = mmf(C)
CAB = [-82.4, -93.0, 819.6]  # centro da cabeça femoral (ajuste esférico)
partes = [('iliaco', ['FMA16586'], 8000), ('femur', ['FMA24474'], 4000), ('sacro', ['FMA16202'], 2500), ('ligamento_inguinal', ['FMA21964'], 600),
  ('iliopsoas', ['FMA22342', 'FMA22322'], 3000), ('recto_femoral', ['FMA38928'], 1800), ('sartorio', ['FMA22354'], 1400), ('tfl', ['FMA22425'], 1400),
  ('adutor_longo', ['FMA22456'], 1800), ('pectineo', ['FMA22450'], 1200), ('gracil', ['FMA43883'], 1200), ('recto_abdominal', ['FMA13377'], 1400),
  ('gluteo_medio', ['FMA22330'], 2400), ('gluteo_minimo', ['FMA22332'], 2000), ('gluteo_maximo', ['FMA22328'], 2400), ('piriforme', ['FMA22340'], 1400)]
div = {'iliaco': [('eias', perto(C, [-116, -152.3, 901], 16)), ('acetabulo', perto(C, CAB, 31)), ('pubis', lambda c: M(c)[:, 0] > -30),
                  ('isquio', lambda c: (M(c)[:, 2] < 790) & (M(c)[:, 1] > -85))],
       'femur': [('grande_trocanter', lambda c: (M(c)[:, 0] < -120) & (M(c)[:, 2] > 772))]}
gravar('anca', *regiao('anca', C, 700, 985, partes, dividir=div))
print('cabeça app', to_app(np.array([CAB]), C).round(2))
