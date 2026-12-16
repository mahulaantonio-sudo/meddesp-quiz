from comum2 import *
C = np.array([-262.0, -125.0, 780.0])
partes = [('radio', ['FMA23464'], 2000), ('ulna', ['FMA23467'], 1500), ('escafoide', ['FMA24435'], 900), ('semilunar', ['FMA24437'], 800),
  ('piramidal', ['FMA24439'], 600), ('pisiforme', ['FMA24441'], 400), ('trapezio', ['FMA24443'], 800), ('trapezoide', ['FMA23725'], 500),
  ('capitato', ['FMA24446'], 900), ('hamato', ['FMA24448'], 900), ('mc1', ['FMA24464'], 1100), ('metacarpos', ['FMA24466', 'FMA24468', 'FMA24470'], 800),
  ('mc5', ['FMA24472'], 1000), ('falange_polegar', ['FMA24450'], 800),
  ('falanges', ['FMA24451', 'FMA24452', 'FMA24453', 'FMA24454', 'FMA24455', 'FMA24456', 'FMA24457', 'FMA24458'], 450),
  ('falanges_distais', ['FMA24459', 'FMA24460', 'FMA24461', 'FMA24462', 'FMA24463'], 300), ('retinaculo', ['FMA40120'], 800),
  ('primeiro_compartimento', ['FMA38516', 'FMA38519'], 800), ('epl', ['FMA38522'], 1000), ('ecu', ['BP45', 'BP47'], 500),
  ('ecr', ['FMA38495', 'FMA38498'], 600), ('extensor_dedos', ['FMA38501'], 1600), ('flexores_dedos', ['FMA38479', 'FMA38638', 'FMA38640'], 1200),
  ('fpl', ['FMA38482'], 1000), ('fcr', ['FMA38460'], 800), ('fcu', ['FMA38617', 'FMA38619'], 450), ('pronador_quadrado', ['FMA38454'], 800)]
gravar('punho', *regiao('punho', C, 650, 905, partes))
for n, p in [('esc', [-262.2, -114.6, 814.7]), ('semil', [-246.2, -114.3, 813.4]), ('ulna_d', [-236.8, -109.1, 815.2])]: print(n, to_app(np.array([p]), C).round(2))
