"""Собирает src/ в один index.html: python3 build.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent
src = root / 'src'
page = (src / 'page.html').read_text()
page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n' + (src / m[1]).read_text() + '</style>', page)
page = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (src / m[1]).read_text() + '</script>', page)
(root / 'index.html').write_text(page)
print('index.html', len(page) // 1024, 'КБ')
