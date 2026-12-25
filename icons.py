"""Рисует значок приложения: python3 icons.py"""
import math, pathlib, struct, zlib
N = 32; root = pathlib.Path(__file__).resolve().parent; (root / 'icons').mkdir(exist_ok=True)
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
def pixel(x, y):
    dx, dy = x - 15.5, y - 16.5; d = math.hypot(dx, dy * 1.06)
    eye = lambda cx: abs(x - cx) <= 1.5 and 12 <= y <= 17
    if d < 10.6:
        if d > 9.6: return h('#5b1a35')
        for cx in (11.5, 19.5):
            if eye(cx): return h('#2b1024') if x > cx and 14 <= y <= 16 else h('#ffffff')
        if y == 20 and 13 <= x <= 18 or y == 19 and x in (12, 19): return h('#5b1a35')
        if dx < -3 and dy < -4 and d > 5.5: return h('#ffbd59')
        return h('#e2552f') if dy > 5 or dx > 6 and dy > 1 else h('#ff8a3c')
    return h('#a9cbdc') if y < 24 else h('#4d7ea8')
def png(size, name):
    g = [[pixel(x, y) for x in range(N)] for y in range(N)]; raw = b''.join(b'\0' + b''.join(bytes(g[y * N // size][x * N // size]) for x in range(size)) for y in range(size))
    part = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    (root / 'icons' / name).write_bytes(b'\x89PNG\r\n\x1a\n' + part(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) + part(b'IDAT', zlib.compress(raw, 9)) + part(b'IEND', b''))
for s in (192, 512): png(s, f'icon-{s}.png')
