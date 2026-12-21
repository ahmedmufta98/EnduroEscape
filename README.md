# EnduroEscape

Web stranica za **Enduro Escape Bosnia** — enduro ture iz Bugojna (BiH).
Statički sajt, bez build koraka: HTML + CSS + JS (GSAP, ScrollTrigger, Lenis).

## Struktura

```
index.html                             početna: živa scena, uvod, „Explore“ (4 vrata), paketi, FAQ, kontakt
about.html                             O nama: Hari i Zaim + fotke ekipe
riding.html                            nivoi vožnje, destinacije, dan na stazi, vlastiti motor / rent
hotel.html                             Hotel ParkINN, hrana, usluge za vozače, dolazak u Bugojno
gallery.html                           filmovi, Crash corner, 51 fotografija s filterima
booking.html, terms.html               rezervacija, uslovi
enduro-bosnia.html                     vodič: staze, sezona, troškovi, pravila
de/, bs/                               njemačka i bosanska verzija (iste stranice, ista struktura kao EN)
404.html                               pogrešna adresa, na sva tri jezika
CNAME                                  domena stranice (GitHub Pages)
tools/seo.py                           naslovi, opisi i adrese svih stranica, `sitemap.xml`
assets/video/                          hero i filmovi (H.264 mp4) — posteri u assets/img/posters/
assets/img/gallery/                    fotografije galerije (1800 px) + thumb/ (720 px)
assets/css/style.css                   svi stilovi
assets/js/                             main.js, booking.js, i18n.js, config.js (cijene, kontakt, Sheet URL)
assets/img/                            optimizovane slike (webp) + brand/ (logo, ikone, og slika)
google-apps-script/                    Code.gs + SETUP.md — rezervacije u Google Sheet
ANALIZA.md, CREDITS.md                 analiza sadržaja i izvori slika
```

## Lokalno pokretanje

```bash
python -m http.server 8765
```

Zatim otvori http://127.0.0.1:8765

Svaka izmjena na EN stranici mora se ponoviti i u `de/` i u `bs/`. Poslije toga pokreni `python tools/seo.py`.

## SEO

Sve ispod upisuje `python tools/seo.py`. Ne mijenja se ručno po stranicama (`--check` samo javlja greške).

- Svaka stranica (EN, DE i BS) ima kratak naslov (do 60 znakova) i opis (do 160), `canonical`, `hreflang`
  (en, de, bs, x-default) i Open Graph / Twitter oznake s punom adresom slike, pa podijeljen link
  (WhatsApp, Facebook, Viber) pokazuje sliku.
- JSON-LD opisuje firmu i tri paketa s cijenama. Cijene čita iz `assets/js/config.js`: kad ih tamo
  promijeniš, pokreni skriptu ponovo.
- `sitemap.xml` navodi sve 24 stranice s jezičkim parovima; `404.html` nije za indeksiranje.
- Adresa stranice je `https://enduro-escape.com/` i stoji na jednom mjestu, `SITE` u `tools/seo.py`. Skripta je
  upisuje u sve stranice, `sitemap.xml`, `robots.txt`, `404.html` i `CNAME`. Istu adresu ima i
  `google-apps-script/Code.gs` (link i logo u mailovima).
