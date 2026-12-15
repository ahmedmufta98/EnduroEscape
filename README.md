# EnduroEscape

Web stranica za **Enduro Escape Bosnia** — enduro ture iz Bugojna (BiH).
Statički sajt, bez build koraka: HTML + CSS + JS (GSAP, ScrollTrigger, Lenis).

## Struktura

```
index.html                             početna: video hero, uvod, „Explore“ (4 vrata), paketi, FAQ, kontakt
about.html                             O nama: Hari i Zaim + fotke ekipe
riding.html                            nivoi vožnje, destinacije, dan na stazi, vlastiti motor / rent
hotel.html                             Hotel ParkINN, hrana, usluge za vozače, dolazak u Bugojno
gallery.html                           filmovi, Crash corner, 51 fotografija s filterima
booking.html, terms.html               rezervacija, uslovi
de/                                    njemačka verzija (ista struktura kao EN)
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

Svaka izmjena na EN stranici mora se ponoviti i u `de/`.

## SEO

- Svaka stranica (EN i DE) ima kratak naslov (do 60 znakova) i opis (do 160), `canonical`, `hreflang`
  (en, de, x-default) i Open Graph / Twitter oznake s punom adresom slike `assets/img/brand/og-image.jpg`,
  pa podijeljen link (WhatsApp, Facebook, Viber) pokazuje sliku.
- `index.html` i `de/index.html` imaju JSON-LD: firmu (telefon, e-mail, Instagram, Facebook) i tri paketa
  s cijenama za vlastiti i iznajmljeni motor. Cijene su prepisane iz `assets/js/config.js`: kad se tamo
  promijene, promijeni ih i u JSON-LD.
- `sitemap.xml` navodi svih 14 stranica s jezičkim parovima; `404.html` je dvojezična i nije za indeksiranje.
- Puna adresa `https://ahmedmufta98.github.io/EnduroEscape/` je u `<head>` svake stranice, u `sitemap.xml` i
  `robots.txt`, a putanja `/EnduroEscape/` u `<base>` u `404.html`. Kad sajt pređe na vlastitu domenu,
  zamijeni je svuda i dodaj fajl `CNAME`.
- `robots.txt` Google čita samo s korijena domene, pa na GitHub Pages adresi nema efekta; `sitemap.xml`
  prijavi ručno u Google Search Console.
