"""Validate the editorial crawl surface and language groups without dependencies."""
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://aldenirfilho.github.io/projeto-360x-mundo/'
PUBLIC = (
    '', 'en/', 'zh/', 'empresas-universitarias-360x.html', 'temas.html', 'mapa.html', 'panorama.html', 'analise.html',
    'codice-iii.html', 'portal-do-acarau.html', 'realmetaverso.html',
    'observatorio.html', 'rede.html', 'network-en.html', 'network-zh.html',
)
TARGETS = {
    BASE,
    'https://aldenirfilho.github.io/realmetaverso/',
    'https://aldenirfilho.github.io/NEXUS-360-X-IA/',
    'https://aldenirfilho.github.io/aldenirmed89/',
}
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9', 'x': 'http://www.w3.org/1999/xhtml'}

class Page(HTMLParser):
    def __init__(self, route):
        super().__init__(convert_charrefs=True)
        self.meta, self.canonical, self.alternates, self.hrefs = {}, [], {}, set()
        self.title = ''
        self.in_title = False
        self.lang = None
        self.feed((ROOT / (route + 'index.html' if not route or route.endswith('/') else route)).read_text())

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == 'html':
            self.lang = attr.get('lang')
        elif tag == 'title':
            self.in_title = True
        elif tag == 'meta':
            self.meta[attr.get('name', attr.get('property'))] = attr.get('content')
        elif tag == 'link':
            if attr.get('rel') == 'canonical':
                self.canonical.append(attr.get('href'))
            elif attr.get('rel') == 'alternate' and attr.get('hreflang'):
                language = attr['hreflang']
                assert language not in self.alternates, language
                self.alternates[language] = attr.get('href')
        elif tag == 'a':
            if attr.get('href'):
                self.hrefs.add(attr['href'])

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data

xml = ET.parse(ROOT / 'sitemap.xml')
entries = xml.findall('s:url', NS)
locations = [entry.findtext('s:loc', namespaces=NS) for entry in entries]
assert len(locations) == len(PUBLIC) == len(set(locations)), locations
assert set(locations) == {BASE + route for route in PUBLIC}, locations
for entry in entries:
    date.fromisoformat(entry.findtext('s:lastmod', namespaces=NS))
assert 'Sitemap: ' + BASE + 'sitemap.xml' in (ROOT / 'robots.txt').read_text()
titles = []
descriptions = []
pages = {route: Page(route) for route in PUBLIC}
for route, page in pages.items():
    assert page.lang == ('zh-Hans' if route in ('zh/', 'network-zh.html') else ('en' if route in ('en/', 'network-en.html') else 'pt-BR')), route
    assert page.title.strip(), route
    titles.append(page.title)
    assert page.meta.get('description', '').strip(), route
    descriptions.append(page.meta['description'])
    assert page.canonical == [BASE + route], (route, page.canonical)
    assert page.meta.get('og:url') == BASE + route, route
    assert not ('noindex' in (page.meta.get('robots') or '').lower()), route
    assert not ('nofollow' in (page.meta.get('robots') or '').lower()), route
    for prop in ('og:type', 'og:site_name', 'og:title', 'og:description'):
        assert page.meta.get(prop), (route, prop)
    image = page.meta.get('og:image')
    assert image and image.startswith(BASE) and (ROOT / urlsplit(image).path.split('/projeto-360x-mundo/', 1)[1]).is_file(), (route, image)
    if route not in ('', 'en/', 'zh/', 'rede.html', 'network-en.html', 'network-zh.html'):
        assert not page.alternates, (route, 'untranslated page must not declare hreflang')
assert len(titles) == len(set(titles)), titles
assert len(descriptions) == len(set(descriptions)), descriptions
alternates = {'pt-BR': BASE + 'rede.html', 'en': BASE + 'network-en.html', 'zh-Hans': BASE + 'network-zh.html', 'x-default': BASE + 'rede.html'}
directory_targets = ('rede.html', 'network-en.html', 'network-zh.html')
for route in directory_targets:
    page = pages[route]
    assert page.alternates == alternates, page.alternates
    assert set(directory_targets) - {route} <= page.hrefs, route
    assert TARGETS <= page.hrefs, (route, TARGETS - page.hrefs)
home_group = {'pt-BR': BASE, 'en': BASE + 'en/', 'zh-Hans': BASE + 'zh/', 'x-default': BASE}
for route, targets in (('', {'en/', 'zh/'}), ('en/', {'../', '../zh/'}), ('zh/', {'../', '../en/'})):
    assert pages[route].alternates == home_group, (route, pages[route].alternates)
    assert targets <= pages[route].hrefs, (route, targets - pages[route].hrefs)
groups = {'': home_group, 'en/': home_group, 'zh/': home_group, **{route: alternates for route in directory_targets}}
for entry in entries:
    route = entry.findtext('s:loc', namespaces=NS)[len(BASE):]
    links = {link.attrib['hreflang']: link.attrib['href'] for link in entry.findall('x:link', NS)}
    assert links == groups.get(route, {}), (route, links)
for route in directory_targets:
    assert {'en/', 'zh/', 'https://aldenirfilho.github.io/realmetaverso/en/', 'https://aldenirfilho.github.io/realmetaverso/zh/'} <= pages[route].hrefs, route
assert '../network-en.html' in pages['en/'].hrefs
assert '../network-zh.html' in pages['zh/'].hrefs
home = pages['']
assert {'rede.html', 'network-en.html', 'network-zh.html'} <= home.hrefs
assert TARGETS - {BASE, 'https://aldenirfilho.github.io/aldenirmed89/'} <= home.hrefs
assert 'noindex' in Page('404.html').meta['robots'].lower()
token = ROOT / 'googled977a29a2684ac0d.html'
assert token.read_text().strip() == 'google-site-verification: ' + token.name
print(f'PASS: {len(PUBLIC)} public URLs; unique titles and descriptions; canonical and OG; reciprocal PT/EN/zh-Hans hreflang; public links; 404 and verification excluded.')
