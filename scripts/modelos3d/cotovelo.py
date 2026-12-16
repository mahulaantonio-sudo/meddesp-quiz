from comum2 import *
C = np.array([-210.0, -70.0, 1050.0]); M = mmf(C)
partes = [('umero', ['FMA23130'], 4000), ('ulna', ['FMA23467'], 2500), ('radio', ['FMA23464'], 2000),
  ('biceps', ['FMA37686', 'FMA37684'], 1100), ('braquial', ['FMA37668'], 1800), ('triceps', ['FMA37697', 'FMA37699', 'FMA37695'], 900),
  ('braquiorradial', ['FMA38486'], 1600), ('ecrl', ['FMA38495'], 1200), ('ecrb', ['FMA38498'], 1500), ('extensor_comum', ['FMA38501'], 1500),
  ('supinador', ['FMA38513'], 1200), ('anconeu', ['FMA37705'], 900),
  ('flexor_pronador', ['FMA38560', 'FMA38562', 'FMA38460', 'FMA38463', 'FMA38638', 'FMA38640'], 650), ('fcu', ['FMA38617', 'FMA38619'], 800)]
div = {'umero': [('epicondilo_lat', lambda c: (M(c)[:, 0] < -230) & (M(c)[:, 2] < 1095)), ('epicondilo_med', lambda c: (M(c)[:, 0] > -190) & (M(c)[:, 2] < 1095))],
       'ulna': [('olecraneo', lambda c: (M(c)[:, 1] > -56) & (M(c)[:, 2] > 1032))],
       'radio': [('cabeca_radio', lambda c: M(c)[:, 2] > 1024)]}
gravar('cotovelo', *regiao('cotovelo', C, 925, 1180, partes, dividir=div))
