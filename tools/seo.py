"""Search and social tags for every page, in one place.

Writes into each page: title, description, canonical, hreflang, Open Graph / Twitter, JSON-LD.
Also writes: sitemap.xml, robots.txt, the <base> in 404.html and, for an own domain, CNAME.

    python tools/seo.py            write everything (safe to run again)
    python tools/seo.py --check    only report problems, change nothing

Moving to another address: change SITE below, run it once, commit, push.
"""
import datetime, html, json, os, re, subprocess, sys
from urllib.parse import urlparse

SITE = 'https://enduro-escape.com/'      # with the slash at the end
# Proof of ownership (Search Console / Bing Webmaster Tools, the "HTML tag" way): only the code between the quotes of content="..."
VERIFY = {'google-site-verification': '', 'msvalidate.01': ''}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TODAY = datetime.date.today().isoformat()
NAME = 'Enduro Escape Bosnia'
LOCALE = {'en': 'en_GB', 'de': 'de_DE', 'bs': 'bs_BA'}
FOLDER = {'en': '', 'de': 'de/', 'bs': 'bs/'}
HOME = {'en': 'Home', 'de': 'Startseite', 'bs': 'Početna'}
OG = {'': ('assets/img/brand/og-image.jpg', {
          'en': 'Enduro Escape Bosnia logo over an enduro rider splashing through a river',
          'de': 'Logo von Enduro Escape Bosnia über einem Endurofahrer, der durch einen Fluss fährt',
          'bs': 'Logo Enduro Escape Bosnia preko slike enduro vozača koji prelazi rijeku'}),
      'guide': ('assets/img/brand/og-guide.jpg', {
          'en': 'Mountain trail on the crest of Vranica in central Bosnia, with the Enduro Escape Bosnia logo',
          'de': 'Bergpfad auf dem Kamm der Vranica in Zentralbosnien, mit dem Logo von Enduro Escape Bosnia',
          'bs': 'Planinska staza na grebenu Vranice u srednjoj Bosni, s logom Enduro Escape Bosnia'})}

# page -> language -> file name, title (max 60), description (max 160), breadcrumb, optional social title + description
PAGES = {
  'index': {
    'en': dict(file='index', title='Enduro Bosnia & Herzegovina: Guided Tours | Enduro Escape',
               desc='Guided enduro holidays in Bugojno, Bosnia and Herzegovina: 3–5 riding days with hotel, breakfast and local guides. Own bike or rental. From €490.',
               og='Enduro Escape Bosnia | Discover Bosnia. Ride beyond limits.',
               ogd='Complete enduro holidays in the heart of Bosnia and Herzegovina — guided by two local riders. Own bike or rental.'),
    'de': dict(file='index', title='Enduro Bosnien-Herzegowina: geführte Touren | Enduro Escape',
               desc='Geführter Enduro-Urlaub in Bugojno, Bosnien und Herzegowina: 3–5 Fahrtage mit Hotel, Frühstück und einheimischen Guides. Eigenes Motorrad oder Miete. Ab 490 €.',
               og='Enduro Escape Bosnia | Entdecke Bosnien. Grenzenlos fahren.',
               ogd='Kompletter Enduro-Urlaub im Herzen von Bosnien und Herzegowina – geführt von zwei einheimischen Fahrern. Mit eigenem Motorrad oder Mietmotorrad.'),
    'bs': dict(file='index', title='Enduro u Bosni i Hercegovini: vođene ture | Enduro Escape',
               desc='Vođene enduro ture iz Bugojna: 3, 4 ili 5 dana vožnje, hotel s doručkom i domaći vodiči. Svoj motor ili KTM, GASGAS i Beta u najam. Od 490 € po osobi.',
               og='Enduro Escape Bosnia | Enduro u Bosni i Hercegovini',
               ogd='Vođene enduro ture iz Bugojna, uz dva domaća vodiča. Svoj motor ili najam, hotel i doručak u cijeni.'),
  },
  'guide': {
    'en': dict(file='enduro-bosnia', title='Enduro in Bosnia: Trails, Season, Costs & Rules | Guide', crumb='Enduro in Bosnia',
               desc='Where to ride enduro in Bosnia and Herzegovina, when to come, what it costs and which rules apply. A practical guide from two local riders in Bugojno.'),
    'de': dict(file='enduro-bosnien', title='Enduro in Bosnien: Trails, Saison, Kosten & Regeln', crumb='Enduro in Bosnien',
               desc='Wo du in Bosnien Enduro fahren kannst, wann die beste Zeit ist, welche Regeln gelten und was es kostet. Praktischer Guide von zwei einheimischen Fahrern.'),
    'bs': dict(file='enduro-bosna', title='Enduro u Bosni: staze, sezona, troškovi i pravila | Vodič', crumb='Enduro u Bosni',
               desc='Gdje voziti enduro u Bosni i Hercegovini, kad doći, koliko košta i koja pravila važe. Praktičan vodič dva domaća vozača iz Bugojna.'),
  },
  'riding': {
    'en': dict(file='riding', title='Enduro Trails & Bike Rental in Bosnia | Enduro Escape', crumb='Riding',
               desc='Beginner, intermediate or hard enduro: trails around Bugojno and Vranica, a typical riding day, and your own bike or a rented KTM, GASGAS or Beta.'),
    'de': dict(file='riding', title='Enduro-Trails & Motorradverleih in Bosnien | Enduro Escape', crumb='Touren',
               desc='Anfänger, Fortgeschrittene oder Hard Enduro: Trails rund um Bugojno und die Vranica, ein typischer Fahrtag – mit eigenem oder gemietetem Motorrad.'),
    'bs': dict(file='riding', title='Enduro staze i motori u najam u Bosni | Enduro Escape', crumb='Vožnja',
               desc='Početni, srednji ili hard enduro: staze oko Bugojna i Vranice, kako izgleda dan na stazi, svoj motor ili KTM, GASGAS i Beta u najam.'),
  },
  'about': {
    'en': dict(file='about', title='Enduro Guides in Bosnia: Hari & Zaim | Enduro Escape', crumb='About us',
               desc='Meet Hari and Zaim, the two local enduro riders behind Enduro Escape Bosnia — your hosts, guides and mechanics in Bugojno, Bosnia and Herzegovina.'),
    'de': dict(file='about', title='Enduro-Guides in Bosnien: Hari & Zaim | Enduro Escape', crumb='Über uns',
               desc='Lerne Hari und Zaim kennen – die zwei einheimischen Enduro-Fahrer hinter Enduro Escape Bosnia: deine Gastgeber, Guides und Mechaniker in Bugojno.'),
    'bs': dict(file='about', title='Enduro vodiči u Bosni: Hari i Zaim | Enduro Escape', crumb='O nama',
               desc='Upoznaj Harija i Zaima, dva domaća enduro vozača iz Bugojna: tvoje domaćine, vodiče i mehaničare u ekipi Enduro Escape Bosnia.'),
  },
  'hotel': {
    'en': dict(file='hotel', title='Enduro Hotel in Bugojno: Hotel ParkINN & Getting Here', crumb='Hotel',
               desc='Stay at Hotel ParkINN in Bugojno with daily breakfast, secure parking, bike washing and gear drying. Nearest airports: Sarajevo, Banja Luka and Split.'),
    'de': dict(file='hotel', title='Enduro-Hotel in Bugojno: Hotel ParkINN & Anreise', crumb='Hotel',
               desc='Hotel ParkINN in Bugojno: Frühstück, sichere Stellplätze, Motorradwäsche und Trocknung der Ausrüstung. Flughäfen: Sarajevo, Banja Luka und Split.'),
    'bs': dict(file='hotel', title='Enduro hotel u Bugojnu: Hotel ParkINN i dolazak', crumb='Hotel',
               desc='Hotel ParkINN u Bugojnu: doručak svaki dan, siguran parking, pranje motora i sušenje opreme. Najbliži aerodromi: Sarajevo, Banja Luka i Split.'),
  },
  'gallery': {
    'en': dict(file='gallery', title='Enduro Bosnia: Films & Photos | Enduro Escape', crumb='Gallery',
               desc='Enduro films, the crash corner and 50+ photos from our rides in the mountains of central Bosnia.'),
    'de': dict(file='gallery', title='Enduro Bosnien: Filme & Fotos | Enduro Escape', crumb='Galerie',
               desc='Enduro-Filme, die Crash-Ecke und über 50 Fotos von unseren Touren in den Bergen Zentralbosniens.'),
    'bs': dict(file='gallery', title='Enduro Bosna: filmovi i fotografije | Enduro Escape', crumb='Galerija',
               desc='Enduro filmovi, kutak za padove i više od 50 fotografija s naših vožnji po planinama srednje Bosne.'),
  },
  'booking': {
    'en': dict(file='booking', title='Book an Enduro Tour in Bosnia: Instant Price | Enduro Escape', crumb='Plan your ride',
               desc='Request your guided enduro holiday in Bugojno, Bosnia: choose 3, 4 or 5 riding days, own bike or rental, and see your price instantly.'),
    'de': dict(file='booking', title='Enduro-Tour in Bosnien buchen: Preis sofort | Enduro Escape', crumb='Tour planen',
               desc='Frage deinen Enduro-Urlaub in Bugojno an: 3, 4 oder 5 Fahrtage, eigenes Motorrad oder Mietmotorrad – mit sofortiger Preisberechnung.'),
    'bs': dict(file='booking', title='Rezerviši enduro turu u Bosni: cijena odmah | Enduro Escape', crumb='Isplaniraj vožnju',
               desc='Pošalji zahtjev za vođenu enduro turu u Bugojnu: izaberi 3, 4 ili 5 dana vožnje, svoj motor ili najam, i odmah vidi cijenu.'),
  },
  'terms': {
    'en': dict(file='terms', title='Terms & Conditions and Privacy | Enduro Escape Bosnia', crumb='Terms & Conditions',
               desc='Terms and conditions and privacy notice for guided enduro holidays with Enduro Escape Bosnia in Bugojno, Bosnia and Herzegovina.'),
    'de': dict(file='terms', title='AGB und Datenschutz | Enduro Escape Bosnia', crumb='AGB',
               desc='Allgemeine Geschäftsbedingungen und Datenschutzhinweise für geführte Enduro-Urlaube mit Enduro Escape Bosnia in Bugojno, Bosnien und Herzegowina.'),
    'bs': dict(file='terms', title='Uslovi putovanja i privatnost | Enduro Escape Bosnia', crumb='Uslovi putovanja',
               desc='Uslovi putovanja i obavijest o privatnosti za vođene enduro ture s ekipom Enduro Escape Bosnia u Bugojnu, Bosna i Hercegovina.'),
  },
}
GUIDE_DATE = '2026-12-21'                                    # first published

# words for the structured data of the three packages
TRIP = {
  'en': dict(name='%d Riding Days – guided enduro holiday', desc='%d nights / %d days in Bugojno with hotel, breakfast and %d days of guided enduro riding.',
             type='Enduro riders', own='Own motorcycle', rental='Rental motorcycle incl. gear',
             about='Guided enduro holidays in Bugojno, Bosnia and Herzegovina — own bike or rental.', area='Central Bosnia, Bosnia and Herzegovina'),
  'de': dict(name='%d Fahrtage – geführter Enduro-Urlaub', desc='%d Nächte / %d Tage in Bugojno mit Hotel, Frühstück und %d geführten Enduro-Fahrtagen.',
             type='Endurofahrer', own='Eigenes Motorrad', rental='Mietmotorrad inkl. Ausrüstung',
             about='Geführter Enduro-Urlaub in Bugojno, Bosnien und Herzegowina – mit eigenem Motorrad oder Mietmotorrad.', area='Zentralbosnien, Bosnien und Herzegowina'),
  'bs': dict(name='Vođena enduro tura, %d dana vožnje', desc='%d noćenja / %d dana u Bugojnu: hotel, doručak i %d dana vođene enduro vožnje.',
             type='Enduro vozači', own='Svoj motor', rental='Motor u najam, s opremom',
             about='Vođene enduro ture i odmor u Bugojnu, Bosna i Hercegovina. Svoj motor ili najam.', area='Srednja Bosna, Bosna i Hercegovina'),
}


def rel(lang, page):
    return FOLDER[lang] + PAGES[page][lang]['file'] + '.html'


def url(lang, page):
    return SITE + FOLDER[lang] + ('' if page == 'index' else PAGES[page][lang]['file'] + '.html')


def esc(s):
    return s.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')


def config():
    s = open(os.path.join(ROOT, 'assets/js/config.js'), encoding='utf-8').read()
    pk = {}
    for m in re.finditer(r"'(\d)': \{ id: '\d', name: '[^']*', ridingDays: (\d), nights: (\d), days: (\d), own: (\d+), rental: (\d+)", s):
        pk[m.group(1)] = dict(riding=int(m.group(2)), nights=int(m.group(3)), days=int(m.group(4)), own=int(m.group(5)), rental=int(m.group(6)))
    assert len(pk) == 3, pk
    c = lambda k: re.search(k + r": '([^']+)'", s).group(1)
    return pk, dict(phone=c('phone'), email=c('email'), ig=c('instagram'), fb=c('facebook'))


def graph_home(lang):
    pk, ct = config()
    t = TRIP[lang]
    biz = SITE + '#business'
    g = [{
        '@type': 'TravelAgency', '@id': biz, 'name': NAME, 'description': t['about'],
        'url': SITE, 'logo': SITE + 'assets/img/brand/icon-512.png', 'image': SITE + OG[''][0],
        'telephone': ct['phone'], 'email': ct['email'],
        'priceRange': '€%d–€%d' % (min(p['own'] for p in pk.values()), max(p['rental'] for p in pk.values())), 'currenciesAccepted': 'EUR',
        'address': {'@type': 'PostalAddress', 'postalCode': '70230', 'addressLocality': 'Bugojno', 'addressCountry': 'BA'},
        'geo': {'@type': 'GeoCoordinates', 'latitude': 44.0572, 'longitude': 17.4508},
        'areaServed': {'@type': 'Place', 'name': t['area']},
        'founder': [{'@type': 'Person', 'name': 'Hari'}, {'@type': 'Person', 'name': 'Zaim'}],
        'knowsLanguage': ['en', 'de', 'bs'],
        'sameAs': [u for u in (ct['ig'], ct['fb']) if u],
    }, {
        '@type': 'WebSite', '@id': SITE + '#website', 'url': SITE, 'name': NAME, 'alternateName': ['Enduro Escape'],
        'inLanguage': ['en', 'de', 'bs'], 'publisher': {'@id': biz},
    }]
    for k in sorted(pk):
        p = pk[k]
        book = url(lang, 'booking') + '?package=' + k
        g.append({
            '@type': 'TouristTrip', 'name': t['name'] % p['riding'], 'description': t['desc'] % (p['nights'], p['days'], p['riding']),
            'touristType': t['type'], 'provider': {'@id': biz},
            'offers': [{'@type': 'Offer', 'name': t[w], 'price': p[w], 'priceCurrency': 'EUR', 'url': book} for w in ('own', 'rental')],
        })
    return g


def graph_page(lang, page):
    d = PAGES[page][lang]
    me = url(lang, page)
    g = [{'@type': 'BreadcrumbList', '@id': me + '#breadcrumb', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': HOME[lang], 'item': url(lang, 'index')},
        {'@type': 'ListItem', 'position': 2, 'name': d['crumb'], 'item': me}]}]
    if page == 'guide':
        biz = {'@type': 'TravelAgency', '@id': SITE + '#business', 'name': NAME, 'url': SITE,
               'logo': {'@type': 'ImageObject', 'url': SITE + 'assets/img/brand/icon-512.png'}}
        g.append({'@type': 'Article', 'headline': d['title'].split(' | ')[0], 'description': d['desc'], 'image': [SITE + OG['guide'][0]],
                  'inLanguage': lang, 'mainEntityOfPage': me, 'datePublished': GUIDE_DATE, 'dateModified': lastmod(lang, page),
                  'author': biz, 'publisher': biz})
    return g


def jsonld(lang, page):
    g = graph_home(lang) if page == 'index' else graph_page(lang, page)
    body = json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False, indent=2).replace('</', '<\\/')
    return '  <script type="application/ld+json">\n' + '\n'.join('  ' + l for l in body.split('\n')) + '\n  </script>\n'


def alternates(page):
    a = [(l, url(l, page)) for l in ('en', 'de', 'bs') if l in PAGES[page]]
    return a + [('x-default', url('en', page))]


def block(lang, page):
    d = PAGES[page][lang]
    img, alt = OG['guide' if page == 'guide' else '']
    L = ['<meta name="robots" content="max-image-preview:large">',
         '<link rel="canonical" href="%s">' % url(lang, page)]
    if page == 'index':
        L += ['<meta name="%s" content="%s">' % (k, esc(v)) for k, v in VERIFY.items() if v]
    L += ['<link rel="alternate" hreflang="%s" href="%s">' % a for a in alternates(page)]
    L += ['<meta property="og:type" content="%s">' % ('article' if page == 'guide' else 'website'),
          '<meta property="og:site_name" content="%s">' % NAME,
          '<meta property="og:locale" content="%s">' % LOCALE[lang]]
    L += ['<meta property="og:locale:alternate" content="%s">' % LOCALE[l] for l in PAGES[page] if l != lang]
    L += ['<meta property="og:url" content="%s">' % url(lang, page),
          '<meta property="og:title" content="%s">' % esc(d.get('og', d['title'])),
          '<meta property="og:description" content="%s">' % esc(d.get('ogd', d['desc'])),
          '<meta property="og:image" content="%s">' % (SITE + img),
          '<meta property="og:image:type" content="image/jpeg">',
          '<meta property="og:image:width" content="1200">',
          '<meta property="og:image:height" content="630">',
          '<meta property="og:image:alt" content="%s">' % esc(alt[lang]),
          '<meta name="twitter:card" content="summary_large_image">']
    return ''.join('  %s\n' % x for x in L)


def git(*a):
    try:
        return subprocess.run(['git', '-C', ROOT] + list(a), capture_output=True, text=True, timeout=20).stdout.strip()
    except (OSError, subprocess.SubprocessError):
        return ''


def lastmod(lang, page):
    """Day of the last commit, or today for a page that has changes not committed yet."""
    f = rel(lang, page)
    return (not git('status', '--porcelain', '--', f) and git('log', '-1', '--format=%cs', '--', f)) or TODAY


def page_html(lang, page):
    f = os.path.join(ROOT, rel(lang, page))
    raw = open(f, encoding='utf-8', newline='').read()
    nl = '\r\n' if '\r\n' in raw else '\n'
    s = raw.replace('\r\n', '\n')
    d = PAGES[page][lang]
    assert len(d['title']) <= 60 and len(d['desc']) <= 160, (f, len(d['title']), len(d['desc']))
    head, rest = s.split('</head>', 1)
    head = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % html.escape(d['title'], quote=False), head, count=1)
    head = re.sub(r'<meta name="description" content="[^"]*">', lambda m: '<meta name="description" content="%s">' % esc(d['desc']), head, count=1)
    # take out the old set, then add the fresh one after theme-color
    head = re.sub(r'\n[ \t]*<meta (?:property="og:[^"]*"|name="(?:twitter:[^"]*|robots|google-site-verification|msvalidate\.01)")[^>]*>', '', head)
    head = re.sub(r'\n[ \t]*<link rel="(?:canonical|alternate)"[^>]*>', '', head)
    head = re.sub(r'\n[ \t]*<script type="application/ld\+json">.*?</script>', '', head, flags=re.S)
    tc = '<meta name="theme-color" content="#0a0a0b">\n'
    assert head.count(tc) == 1, f
    head = head.replace(tc, tc + block(lang, page)).rstrip(' ') + jsonld(lang, page)
    return f, raw, (head + '</head>' + rest).replace('\n', nl)


def sitemap():
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for page in PAGES:
        for lang in PAGES[page]:
            out += ['  <url>', '    <loc>%s</loc>' % url(lang, page)]
            out += ['    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % a for a in alternates(page)]
            out += ['    <lastmod>%s</lastmod>' % lastmod(lang, page), '  </url>']
    return '\n'.join(out + ['</urlset>', ''])


def check():
    """Every page: one title, one description, one h1, its own canonical, matching hreflang, readable JSON-LD, files behind local links."""
    bad = []
    seen = {}
    for page in PAGES:
        for lang in PAGES[page]:
            f = rel(lang, page); s = open(os.path.join(ROOT, f), encoding='utf-8').read(); d = PAGES[page][lang]
            say = lambda m: bad.append(f + ': ' + m)
            if re.findall(r'<html lang="(\w+)"', s) != [lang]: say('html lang')
            if [html.unescape(x) for x in re.findall(r'<title>(.*?)</title>', s)] != [d['title']]: say('title')
            if len(re.findall(r'<meta name="description"', s)) != 1: say('description')
            if len(re.findall(r'<h1[ >]', s)) != 1: say('h1')
            if re.findall(r'<link rel="canonical" href="([^"]+)"', s) != [url(lang, page)]: say('canonical')
            if re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', s) != alternates(page): say('hreflang')
            for k in ('title', 'desc'):
                if d[k] in seen: say('same %s as %s' % (k, seen[d[k]]))
                seen[d[k]] = f
            for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
                try: json.loads(j)
                except ValueError as e: say('JSON-LD: %s' % e)
            ids = set(re.findall(r'\sid="([^"]+)"', s)) | set(re.findall(r'href="#(i-[a-z-]+)"', s))
            here = os.path.dirname(os.path.join(ROOT, f))
            for a in set(re.findall(r'(?:href|src|data-src)="([^"]+)"', s)):
                a = html.unescape(a)
                if re.match(r'(https?:|mailto:|tel:|data:)', a): continue
                path, _, frag = a.partition('#'); path = path.split('?')[0]
                to = os.path.normpath(os.path.join(here, path)) if path else os.path.join(ROOT, f)
                if os.path.isdir(to): to = os.path.join(to, 'index.html')
                if not os.path.exists(to): say('no file: ' + a); continue
                if frag and to.endswith('.html'):
                    other = ids if not path else set(re.findall(r'\sid="([^"]+)"', open(to, encoding='utf-8').read()))
                    if frag not in other: say('no such place: ' + a)
    for x in (OG[''][0], OG['guide'][0]):
        if not os.path.exists(os.path.join(ROOT, x)): bad.append('missing ' + x)
    print('\n'.join(bad) if bad else 'OK: %d pages, no problems' % sum(len(v) for v in PAGES.values()))
    return not bad


def write(path, text, nl='\n'):
    p = os.path.join(ROOT, path)
    old = open(p, encoding='utf-8', newline='').read() if os.path.exists(p) else None
    if old is not None and '\r\n' in old: nl = '\r\n'
    text = text.replace('\r\n', '\n').replace('\n', nl)
    if old != text:
        open(p, 'w', encoding='utf-8', newline='').write(text); print('written', path)


if __name__ == '__main__':
    if '--check' not in sys.argv:
        for page in PAGES:
            for lang in PAGES[page]:
                f, old, new = page_html(lang, page)
                if new != old:
                    open(f, 'w', encoding='utf-8', newline='').write(new); print('written', rel(lang, page))
        write('sitemap.xml', sitemap())
        write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: %ssitemap.xml\n' % SITE)
        p404 = open(os.path.join(ROOT, '404.html'), encoding='utf-8').read()
        write('404.html', re.sub(r'<base href="[^"]*">', '<base href="%s">' % urlparse(SITE).path, p404))
        host = urlparse(SITE).netloc
        if not host.endswith('github.io'): write('CNAME', host)      # without a line break, exactly as GitHub writes it
    sys.exit(0 if check() else 1)
