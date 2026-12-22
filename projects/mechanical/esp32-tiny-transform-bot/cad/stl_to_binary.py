#!/usr/bin/env python3
"""Convert OpenSCAD's ASCII STL files to binary STL (about 5x smaller).
Usage: python3 stl_to_binary.py file.stl [more.stl ...]   (converts in place)"""
import struct, sys

def convert(path):
    with open(path, 'rb') as f:
        head = f.read(5)
    if head != b'solid':
        return False                       # already binary
    tris, cur = [], []
    normal = (0.0, 0.0, 0.0)
    for line in open(path):
        w = line.split()
        if not w:
            continue
        if w[0] == 'facet':
            normal = tuple(map(float, w[2:5]))
        elif w[0] == 'vertex':
            cur.append(tuple(map(float, w[1:4])))
        elif w[0] == 'endfacet':
            tris.append((normal, cur)); cur = []
    with open(path, 'wb') as f:
        f.write(b'ESP32-S3-BOX tiny bot, bude-made-3d-vault'.ljust(80, b' '))
        f.write(struct.pack('<I', len(tris)))
        for n, v in tris:
            f.write(struct.pack('<12fH', *n, *v[0], *v[1], *v[2], 0))
    return True

for p in sys.argv[1:]:
    print(p, 'converted' if convert(p) else 'already binary')
