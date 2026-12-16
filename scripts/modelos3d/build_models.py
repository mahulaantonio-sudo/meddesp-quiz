"""Converte STL do BodyParts3D (CC BY-SA 2.1 JP) em dados compactos para o MedDesp Quiz.
Eixos BP3D: x (direita = negativo), y (anterior = negativo), z (cima), mm.
Eixos app: x = BP x - centro (no lado direito, +x = medial), y = cima, z = anterior. Escala: 1 unidade = ESC mm."""
import sys, json, base64, numpy as np, trimesh, fast_simplification
STL = __import__('os').environ.get('BP3D_STL', '/tmp/bp3d/assets/BodyParts3D_data/stl/')  # pasta stl/ do repositório Kevin-Mattheus-Moerman/BodyParts3D
ESC = 35.0

def to_app(v, c):  # v: (n,3) mm -> app units
    return np.stack([(v[:, 0] - c[0]), (v[:, 2] - c[2]), -(v[:, 1] - c[1])], 1) / ESC

def crop(m, zmin, zmax):
    z = m.vertices[:, 2][m.faces]
    keep = (z.min(1) >= zmin) & (z.max(1) <= zmax)
    if not keep.any(): return None
    m = trimesh.Trimesh(m.vertices, m.faces[keep], process=False); m.remove_unreferenced_vertices(); return m

def simplify(m, alvo):
    if len(m.faces) <= alvo: return m
    v, f = fast_simplification.simplify(m.vertices.astype(np.float32), m.faces.astype(np.int64), 1 - alvo / len(m.faces))
    return trimesh.Trimesh(v, f, process=True)

def pack(vapp, faces, lo, hi):
    q = np.round((vapp - lo) / (hi - lo) * 65535 - 32768).clip(-32768, 32767).astype('<i2')
    idx = faces.astype('<u2' if len(vapp) < 65536 else '<u4')
    return {'p': base64.b64encode(q.tobytes()).decode(), 'i': base64.b64encode(idx.tobytes()).decode(), 'n': int(len(vapp)), 'u32': len(vapp) >= 65536}

def regiao(nome, centro, zmin, zmax, partes, dividir=None, desloc=None):
    """partes: lista de (id_app, [FMA...], alvo_triangulos). dividir: {id_origem: [(id_novo, centro_app, raio)]}"""
    saida, todos = {}, []
    for pid, fmas, alvo in partes:
        for fma in fmas:
            m = trimesh.load(STL + fma + '.stl')
            m = crop(m, zmin, zmax)
            if m is None: continue
            m = simplify(m, alvo)
            va = to_app(np.asarray(m.vertices), centro)
            if desloc and pid in desloc: va = va + np.array(desloc[pid])
            todos.append((pid, va, np.asarray(m.faces)))
    # divisões (ex.: tuberosidade da tíbia separada da tíbia)
    if dividir:
        novos = []
        for pid, v, f in todos:
            for alvo_id, pred in dividir.get(pid, []):
                cent = v[f].mean(1); sel = pred(cent)
                if sel.any():
                    novos.append((alvo_id, v, f[sel])); f = f[~sel]
            novos.append((pid, v, f))
        todos = novos
    allv = np.concatenate([v for _, v, _ in todos]); lo, hi = allv.min(0) - 0.01, allv.max(0) + 0.01
    tri = 0
    for pid, v, f in todos:
        used = np.unique(f); remap = -np.ones(len(v), int); remap[used] = np.arange(len(used))
        saida.setdefault(pid, []).append(pack(v[used], remap[f], lo, hi)); tri += len(f)
    js = f"(window.A3D_DADOS = window.A3D_DADOS || {{}})[{json.dumps(nome)}] = " + json.dumps({'lo': lo.round(4).tolist(), 'hi': hi.round(4).tolist(), 'partes': saida}, separators=(',', ':')) + ';\n'
    hdr = f"/* Modelo 3D — {nome}. Geometria derivada de BodyParts3D, (c) 2008 Life Science Integrated Database Center, licença CC BY-SA 2.1 Japão. Recortada, simplificada e quantizada para o MedDesp Quiz. */\n"
    return hdr + js, tri, lo, hi
