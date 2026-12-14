# EnduroEscape

Web stranica za **Enduro Escape Bosnia** — enduro ture iz Bugojna (BiH).
Statički sajt, bez build koraka: HTML + CSS + JS (GSAP, ScrollTrigger, Lenis).

## Struktura

```
index.html, booking.html, terms.html   engleska verzija
de/                                    njemačka verzija (ista struktura kao EN)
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

Svaka izmjena na EN stranici mora se ponoviti i u `de/`.

## SEO

- Puna adresa sajta (`https://ahmedmufta98.github.io/EnduroEscape/`) upisana je u `<head>` svake stranice
  (canonical, hreflang, og:*), u JSON-LD na `index.html` i `de/index.html`, u `sitemap.xml` i `robots.txt`,
  a putanja `/EnduroEscape/` u `<base>` u `404.html`. Kad sajt pređe na vlastitu domenu, zamijeni je svuda
  i dodaj fajl `CNAME`.
- `robots.txt` Google čita samo s korijena domene, pa na GitHub Pages adresi nema efekta — `sitemap.xml`
  prijavi ručno u Google Search Console.
- Cijene paketa i FAQ pitanja su u JSON-LD (`<script type="application/ld+json">`) kopirani sa stranice i iz
  `config.js` — kad se promijene, promijeni ih i tamo. Isto važi za `lastmod` u `sitemap.xml`.
