"""Prepare a release. GitHub runs this at every publish; to run it here:  python -I tools/build_site.py
Writes the version label into site/index.html and the offline cache list into site/sw.js."""
import datetime, pathlib, re
VERSION = datetime.datetime.now().strftime('%Y.%m.%d-%H%M')
SITE = pathlib.Path(__file__).resolve().parent.parent / 'site'
idx = SITE / 'index.html'
s, n = re.subn(r'(<div id="ver">)[^<]*', rf'\g<1>{VERSION}', idx.read_text(encoding='utf-8'))
if n != 1: raise SystemExit('build: version label not found')
idx.write_text(s, encoding='utf-8', newline='\n')
skip = {'sw.js', '.nojekyll', 'OFL.txt', 'README.txt'}
files = ['./'] + sorted(f.relative_to(SITE).as_posix() for f in SITE.rglob('*') if f.is_file() and f.name not in skip and not f.name.endswith('LICENSE.txt'))
(SITE / 'sw.js').write_text(f'''// Offline play. Made by tools/build_site.py, do not edit. Online: newest files first. Offline: the saved copy.
const CACHE = 'cat-breaks-{VERSION}';
const FILES = {files!r};
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {{ cache: 'reload' }})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cat-breaks-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.open(CACHE).then(c => c.match(e.request, {{ ignoreSearch: true }}));
  e.respondWith(fetch(e.request).then(r => {{ if (r.ok) {{ const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }} return r; }}).catch(saved));
}});
''', encoding='utf-8', newline='\n')
print(f'release ready: {VERSION}, {len(files)} files for offline play')
