"""Ajudantes partilhados pelos modelos da fase 3 (anca, coxa, cotovelo, punho, lombar, cervical)."""
import os, numpy as np
from build_models import *
def mmf(C):  # centroides em unidades da app -> coordenadas BP3D (mm)
    return lambda c: np.stack([c[:, 0] * ESC + C[0], -c[:, 2] * ESC + C[1], c[:, 1] * ESC + C[2]], 1)
def perto(C, p, r):  # faces a menos de r mm do ponto p (mm)
    m = mmf(C); return lambda c: np.linalg.norm(m(c) - np.array(p), axis=1) < r
def gravar(nome, js, tri, lo, hi):
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'js', 'modelos', nome + '.js'), 'w').write(js)
    print(nome, 'triângulos', tri, 'kB', len(js) // 1024, lo.round(2), hi.round(2))
