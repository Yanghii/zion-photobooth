#!/usr/bin/env python3
"""Tạo bản desktop (app/) và bản web PWA (web/) từ src/zion.html.
Chạy: python3 scripts/build.py   (cần đã `npm install` để có phông @fontsource)"""
import os, re, shutil, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = open(os.path.join(ROOT, 'src', 'zion.html'), encoding='utf-8').read()
NM = os.path.join(ROOT, 'node_modules', '@fontsource')
FONTS = {  # gói @fontsource : các độ đậm cần dùng
  'great-vibes': ['400'], 'pinyon-script': ['400'], 'alex-brush': ['400'], 'allura': ['400'], 'dancing-script': ['700'],
  'charm': ['400', '700'], 'pacifico': ['400'], 'sriracha': ['400'], 'playfair-display': ['700', '500-italic'],
  'cormorant-garamond': ['600', '500-italic'], 'lora': ['500', '500-italic'], 'prata': ['400'],
  'be-vietnam-pro': ['400', '600', '800'], 'montserrat': ['500', '700'], 'josefin-sans': ['600'], 'lexend': ['600'],
  'quicksand': ['600'], 'baloo-2': ['500', '800'], 'comfortaa': ['700'], 'mali': ['600'], 'itim': ['400'],
  'grandstander': ['800'], 'patrick-hand': ['400'], 'bungee': ['400'], 'anton': ['400'], 'lobster': ['400'],
  'oswald': ['500'], 'chakra-petch': ['600'], 'space-mono': ['400', '700'],
}
KEEP = ('latin', 'latin-ext', 'vietnamese')  # chỉ giữ bảng chữ cần cho tiếng Việt/Anh

def build_fonts(out):
    shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    css = []
    for pkg, ws in FONTS.items():
        for w in ws:
            blocks = open(os.path.join(NM, pkg, w + '.css'), encoding='utf-8').read().split('@font-face')
            for b in blocks[1:]:
                m = re.search(r"url\(\./files/([^)]+?\.woff2)\)", b)
                if not m: continue
                fn = m.group(1)
                if not any(f'-{k}-' in fn for k in KEEP): continue
                shutil.copy(os.path.join(NM, pkg, 'files', fn), os.path.join(out, fn))
                b = re.sub(r"src:[^;]+;", f"src: url(./{fn}) format('woff2');", b)
                css.append('@font-face' + b.strip())
    open(os.path.join(out, 'fonts.css'), 'w', encoding='utf-8').write('\n'.join(css))

def page(extra_head='', extra_body=''):
    s = re.sub(r'<link rel="preconnect"[^>]*>\n', '', SRC)
    s = re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>', '<link rel="stylesheet" href="fonts/fonts.css">', s)
    s = s.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
    head = ('<!doctype html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
            '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
            'body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n' + extra_head)
    i = s.index('</style>') + len('</style>')
    return head + s[:i] + '\n</head>\n<body>\n' + s[i:] + extra_body + '\n</body>\n</html>\n'

# ---- Desktop (Electron)
app = os.path.join(ROOT, 'app'); os.makedirs(app, exist_ok=True)
build_fonts(os.path.join(app, 'fonts'))
csp = ('<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; '
       'style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; media-src \'self\' blob: mediastream:; font-src \'self\'">\n')
open(os.path.join(app, 'index.html'), 'w', encoding='utf-8').write(page(csp))

# ---- Web (PWA)
web = os.path.join(ROOT, 'web'); shutil.rmtree(web, ignore_errors=True); os.makedirs(web)
build_fonts(os.path.join(web, 'fonts'))
for n in ('icon-192.png', 'icon-512.png', 'apple-touch-icon.png'):
    src = os.path.join(ROOT, 'build', n)
    if os.path.exists(src): shutil.copy(src, os.path.join(web, n))
ver = json.load(open(os.path.join(ROOT, 'package.json'), encoding='utf-8'))['version']
pwa_head = ('<link rel="manifest" href="manifest.json">\n<meta name="theme-color" content="#c6f35c">\n'
            '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="icon" href="icon-192.png">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Zion Photobooth">\n')
pwa_body = "\n<script>if('serviceWorker' in navigator && location.protocol==='https:'){navigator.serviceWorker.register('sw.js')}</script>"
open(os.path.join(web, 'index.html'), 'w', encoding='utf-8').write(page(pwa_head, pwa_body))
json.dump({'name': 'Zion Photobooth', 'short_name': 'Zion Booth', 'start_url': './', 'scope': './', 'display': 'standalone',
           'orientation': 'any', 'background_color': '#f2f1f5', 'theme_color': '#c6f35c', 'lang': 'vi',
           'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
                     {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any maskable'}]},
          open(os.path.join(web, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
files = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'fonts/fonts.css'] + ['fonts/' + f for f in sorted(os.listdir(os.path.join(web, 'fonts'))) if f.endswith('.woff2')]
open(os.path.join(web, 'sw.js'), 'w', encoding='utf-8').write(
f"""// Zion Photobooth — chạy offline. Tăng số phiên bản mỗi lần cập nhật để máy nhận bản mới.
const CACHE = 'zion-photobooth-v{ver}';
const FILES = {json.dumps(files)};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); }});
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, {{ cache: 'no-cache' }}).then(r => {{ const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }}).catch(() => caches.match(e.request, {{ ignoreSearch: true }})));
}});
""")
open(os.path.join(web, '_headers'), 'w').write("/*\n  Permissions-Policy: camera=(self)\n")
print('app/ và web/ đã được tạo, phông:', len([f for f in os.listdir(os.path.join(web, 'fonts')) if f.endswith('.woff2')]))
