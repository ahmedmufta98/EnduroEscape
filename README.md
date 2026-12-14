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
