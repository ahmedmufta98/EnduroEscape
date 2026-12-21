# Enduro Escape Bosnia — analiza sadržaja, konkurencije i izrade stranice

*Datum: 7. 12. 2026 · Izvor: `Enduro_Escape_Bosnia_Website_Content_EN.docx`*

---

## 1. Šta je u dokumentu

Dokument sadrži kompletan tekst za stranicu (engleski) u 19 cjelina, plus bilješke klijenta na
bosanskom na kraju:

| # | Cjelina | Stanje |
|---|---|---|
| 1 | Home | ✔ dobar, emotivan uvod |
| 2 | About us | ✔ dobar |
| 3 | Meet the team (Zaim, Hari) | ⚠ gramatička greška + formatiranje (Zaimov tekst je cijeli u stilu „Heading 2“) |
| 4 | Packages & prices | ✔ jasno, sitne greške u zapisu |
| 5 | Riding levels | ✔ |
| 6 | Riding areas (7 destinacija) | ✔ — nema opisa pojedinih lokacija |
| 7 | Daily schedule | ⚠ dvosmisleno ko pere motor/opremu · *Rečenica o samouslužnom pranju je izbačena sa stranice (vratiti ako klijent želi).* |
| 8 | Accommodation & facilities | ✔ |
| 9 | Food | ✔ |
| 10 | Motorcycle rental | ✔ |
| 11 | Protective gear | ✔ |
| 12 | What to bring | ✔ |
| 13 | Included / not included | ⚠ nedostaje vinjeta kod „rental“ stavki |
| 14 | Forest vignette | ⚠ pogrešno vrijeme glagola (2026. je već prošla) |
| 15 | Airport transfers | ⚠ nije navedeno s kojeg aerodroma važi €70 |
| 16 | **Logo**: dobili smo samo PNG/JPG na crnoj pozadini (1774×887) | Napravljena prozirna verzija (ručna maska oko cijelog loga — vozač i motor ostaju puni), favicon i ikone od kruga s lancem | Ima li dizajner **originalni fajl** (AI/SVG/PSD ili PNG s prozirnom pozadinom, veći)? Treba za štampu (majice, naljepnice, kombi) i još oštriji prikaz |
| 16 | Terms & Conditions | ❗ 2 kontradikcije sa FAQ-om / paketima |
| 17 | FAQ (23 pitanja) | ⚠ jedna kontradikcija, par nespretnih odgovora |
| 18 | Contact & booking | ✔ |
| 19 | Final brand message + dizajn smjernice | ✔ |

**Bilješke klijenta (na kraju dokumenta) — sve uvaženo:**

| Želja klijenta | Rješenje |
|---|---|
| Lokacija Bugojna i udaljenost do aerodroma (Split, Banja Luka, Sarajevo) | Sekcija **Getting to Bugojno**: animirani „radar“ dijagram sa rutama + tabela km/vrijeme; Google mapa hotela je u sekciji smještaja |
| Rezervacije kao kod enduro-spirit / enduro-connection, gosti „u evidenciji“ | Booking forma u 5 koraka → **Google Sheet** (tab *Riders* = baza gostiju) + „Remember me“ za povratne goste |
| Instagram / FB / TikTok / YouTube još ne postoje | Ikonice se pojave **automatski** kad se upiše link u `config.js` |
| Telefon +38761243230, mail info@enduro-escape.com | Ugrađeno svuda (WhatsApp, poziv, email) — mijenja se na jednom mjestu |
| „NE ZNAM DA LI JE OVA STAVKA BITNA UOPŠTE“ (iznad FAQ-a) | **Jeste, i to jako.** FAQ smanjuje broj istih pitanja, gradi povjerenje i najvažniji je za SEO (Google „FAQ“ rezultati, AI pretrage). Zadržan je i unaprijeđen: pretraga + kategorije. |

---

## 2. Gramatičke i jezičke ispravke (već primijenjeno na stranici)

| # | Original | Ispravljeno | Zašto |
|---|---|---|---|
| 1 | **Hari have** riding experience… | Hari **combines** riding experience… | Gramatika (3. lice: *has*); preformulisano da zvuči prirodnije |
| 2 | organize / organizing | organise / organising | Dokument koristi britanski pravopis (kilometres, litres, favourite, programme) — ujednačeno |
| 3 | your very first **inquiry** | your very first **enquiry** | Britanski pravopis (dokument kasnije koristi „enquiries“) |
| 4 | …handles mechanical repairs whenever needed | …whenever needed**.** | Nedostaje tačka |
| 5 | „HARI –“ (samostalan red) | uklonjeno | Ostatak od kopiranja |
| 6 | Days 2–7 Five full days… (One day for relaxation…) | Days 2–7 **–** Five full days…**, plus one rest day** for relaxation… | Nedostaje crtica, veliko slovo unutar zagrade |
| 7 | **Because**, at the end of the day, our greatest reward… | At the end of the day, our greatest reward… | Rečenica koja počinje sa „Because“ je nepotpuna (fragment) |
| 8 | lead you along the trails**,** and make sure | lead you along the trails and make sure | Ujednačeno — dokument inače ne koristi „Oxford comma“ |
| 9 | Minimum validity: **One** month | valid for **one** month | Veliko slovo usred rečenice |
| 10 | From the 2026 season… **will be** required | Required from the 2026 season | 2026. sezona je prošla — budućnost više nije tačna |
| 11 | …1.5–2 litres of water, **adjusting** to weather… | …**adjusted to the** weather… | Gramatika |
| 12 | Lunch and dinner are paid separately. Lunch costs €15 per day; dinner is not included. | No. Lunch costs €15 per day and is arranged during the ride… Dinner is not included and can be arranged in town… | Ponavljanje; jasnije |
| 13 | always ready to lend a helping hand **whenever someone needs it** | always ready to lend a helping hand | Pleonazam (always + whenever) |
| 14 | Is washing and drying riding gear included? | …washing and drying **of** riding gear… | Gramatika |
| 15 | The tour price does not cover **damages** | …does not cover **damage** | *Damages* = sudska odšteta; *damage* = šteta |
| 16 | GasGas | **GASGAS** | Službeni zapis brenda od 2020. |
| 17 | 3 DAYS ENDURO | **3 Riding Days** | Jasnije i gramatički ispravno (inače „3-Day Enduro“) |
| 18 | Enjoy comfortable accommodation, **food**, … | …, **local food**, … | Samo doručak je uključen — „food“ je sugerisalo puni pansion |
| 19 | Mješavina „—“, „–“ i „-“ | ujednačene crtice | Tipografija |
| 20 | Hari … **good** mechanical knowledge | **solid** mechanical knowledge (FAQ) | Ujednačen ton (vidi kontradikciju #6) |

Formatiranje u Wordu (ne utiče na stranicu): naslov dokumenta je dupliran; cijeli Zaimov tekst je u stilu
„Heading 2“; „Payment is made by arrangement.“ je formatiran kao naslov.

---

## 3. ❗ Kontradikcije i stvari koje klijent MORA potvrditi

Na stranici sam svugdje izabrao najlogičnije rješenje, ali ovo treba potvrditi prije objave:

| # | Problem | Šta sam uradio na stranici | Pitanje za klijenta |
|---|---|---|---|
| 1 | **FAQ: „No deposit is required“** ↔ **T&C 8: „The deposit will be retained“** | T&C: *„If a deposit has been paid, it will be retained…“* | Uzimate li depozit ili ne? Kakva su pravila otkazivanja (rokovi, povrat)? |
| 2 | **T&C 9: „Fuel costs are covered by the organiser“** ↔ vlastiti motor = vlastito gorivo | *„For rental motorcycles, fuel costs…“* | Potvrditi |
| 3 | Vinjeta je „uključena u cijenu najma“, ali je nema na listi *Additional inclusions for rental guests* | Dodana na listu | Potvrditi |
| 4 | Single room: „**€15 per day**“ | Prikazano i računato kao **€15 po noći** (5-dnevni paket = 7 noći / 8 dana) | Po noći ili po danu? |
| 5 | Transfer €70 — sa kojeg aerodroma? | €70 za sve | Ista cijena za Sarajevo (≈120 km), Banja Luku (≈140 km) i Split (≈170 km, druga država)? |
| 6 | Hari: „basic mechanical assistance / minor repairs“ ↔ FAQ: „**experienced mechanic**“ | Ujednačeno: „experienced enduro rider with solid mechanical knowledge … minor repairs“ | Da li je Hari školovani mehaničar? Ako jeste — to je jak argument, treba ga istaknuti |
| 7 | Raspored: „17:00 – Return to the hotel and **wash your motorcycle**“ ↔ „Motorcycle washing after each riding day“ je *usluga* ↔ „self-service washing nearby“ | Neutralno: „wash the motorcycles“ | Ko pere motore — gost ili vi? |
| 8 | Isto za opremu: „Evening – wash and dry riding gear“ ↔ usluga je uključena | „get your riding gear washed and dried“ | Potvrditi |
| 9 | FAQ dokumenti: „Valid motorcycle registration, vehicle registration document…“ (dvaput isto) | Prometna dozvola + osiguranje + vozačka. **Ispravljeno 21. 12. 2026:** Zelena karta nije obavezna za tablice iz EU, Švicarske, UK, Norveške, Srbije i Crne Gore (zvanična lista [Biroa zelene karte BiH](https://www.bzkbih.ba/en/informacije-za-vozace-stranih-vozila-koja-ulaze-u-bosnu-i-hercegovinu)) | — |
| 10 | T&C 12: „Written complaints within 30 days“ — od čega? | „within 30 days **after the end of the tour**“ | Potvrditi |
| 11 | T&C 10: fotografije za promociju | Dodano: gost može zatražiti da ne bude objavljen | GDPR — preporuka |
| 12 | Naziv firme: „Enduro Escape“ vs „Enduro Escape Bosnia“ | „Enduro Escape Bosnia“ | Pravni naziv, adresa, ID/JIB kad se firma registruje (ide u footer i T&C) |
| 13 | Večera: dokument kaže „može se organizovati u gradu“, a hotel ima restoran (slike hrane) | Kartica „Dinner — Not included“ + tekst iz dokumenta | Može li večera u hotelu (uz doplatu)? Ako da — cijena po osobi, pa je dodamo kao opciju u booking |
| 14 | Slike hotela i hrane | Iskorištene sve najbolje (19 hotel/sobe + 10 hrana) | Potvrditi s hotelom da smijete koristiti njihove fotografije |
| 15 | Njemački: obraćanje sa **„du“** ili **„Sie“** | **„du“** svugdje (uobičajeno u moto/avanturističkoj sceni, toplije) | Potvrditi. Prije objave neka njemački tekst (posebno **AGB**) pročita izvorni govornik |

**Informacije koje nedostaju (konkurencija ih ima):**

1. **Sezona** — od kad do kad vozite? Na stranici trenutno piše **april–oktobar** (tako stoji i u oglasu na Motourismu) — potvrditi
2. **Veličina grupe** — min./max. broj vozača? Ista cijena za solo vozača? (Sekky naplaćuje +€50 za grupe ispod 4)
3. **Jezici vodiča** — engleski? njemački? (Enduro Spirit to jako ističe — glavno tržište su Nijemci/Austrijanci)
4. **Način plaćanja na licu mjesta** — keš, kartica, EUR/KM?
5. **Kapacitet rent motora** — koliko KTM/GASGAS/Beta motora, koji modeli, 2T/4T?
6. **Minimalna dob** i preporuka putnog/zdravstvenog osiguranja koje pokriva off-road vožnju
7. **Opisi destinacija** — napisao sam kratke opise (npr. Nadkrstac = najviši vrh Vranice, 2.112 m, Prokoško jezero 1.670 m). Klijent treba potvrditi i po mogućnosti dati svoje 1–2 rečenice po lokaciji
8. **Adresa hotela** i službeni zapis imena („ParkINN“ ili „Park Inn“?) — na Google-u se vodi kao *Park Inn Bugojno*
9. **Udaljenosti aerodroma** su okvirne (javni izvori) — provjeriti stvarno vrijeme vožnje

---

## 4. Analiza konkurencije

| | **Enduro Escape** (novi) | **Endurogrip** | **Enduro Sekky** | **Enduro Spirit** | **Enduro Connection** |
|---|---|---|---|---|---|
| Baza | Bugojno | **Bugojno** (direktna konkurencija, od 2012.) | Gornji Vakuf (Ždrimci) | Gornji Vakuf | Austrijski operater, ture u BiH |
| Paketi | 3 / 4 / 5 dana vožnje | po nivoima (Beginner/Advanced/Hard) | 3 / 4 / 5 dana | 5 dana (3 vožnje) / 8 dana (5 vožnji) | 5 / 8 dana |
| Cijena vlastiti / rent | €490/900 · €640/1.050 · €780/1.200 | nije javno na pregledu | ≈ €450/750 · €600/950 · €750/1.150 (uklj. ručak, grupe 4+) | €650/900 · €850/1.300 (all-incl. skuplje) | €800 · €900–1.150, **€300 depozit** |
| Booking | **forma u 5 koraka + kalkulator** | obična forma „upit“ | samo telefon/email | poseban sistem s terminima, bez cijena | kratka forma + depozit |
| Tim | 2 imenovana vodiča | osnivač | nema imena | 8 osoba s opisima | osnivač |
| Recenzije | još nema | Google slika | 1 recenzija | Google widget | DMAX dokumentarac |

**Pozicioniranje:** Enduro Escape je u **srednjem cjenovnom razredu** — jeftiniji od Enduro Spirit i Enduro Connection,
malo skuplji od Sekkyja (koji uključuje ručak). Jedini nudi **4-dnevni paket**, a 5-dnevni ima najnižu cijenu po danu
vožnje (≈ €156) — to je istaknuto oznakom *Best value*.

**Slabosti konkurencije koje smo iskoristili:**

* Niko nema **kalkulator cijene** ni prikaz ukupne cijene prije slanja.
* Enduro Spirit: booking sistem bez cijena, „Header Demo“ ostaci, njemački tekst na engleskoj verziji.
* Endurogrip: zastario WordPress, nema cijena na pregledu, greške u naslovima (2024/2026).
* Sekky: nema imena vodiča, nema forme, nered u URL-ovima, Gmail adresa.
* Enduro Connection: depozit €300, forma bez veličina opreme.
* Skoro niko ne prikazuje jasno **šta je uključeno / nije**, udaljenosti aerodroma ni dnevni raspored.

**Šta konkurencija radi dobro, a mi tek trebamo (materijal od klijenta):**

* **Recenzije** (Google review widget / citati gostiju) — najveći trust faktor. Čim prvi gosti prođu, tražiti Google recenzije.
* **Video** — Enduro Spirit ima video blok, Connection DMAX dokumentarac. Hero video sa ture bi bio ogroman plus.
* **Njemačka verzija** — sva tri ozbiljna konkurenta imaju DE. U planu je.
* Partneri / logotipi (hotel, servis, brendovi motora) kad ih bude.

---

## 5. Šta je urađeno

### Struktura stranice

```
index.html     ← početna: video hero, uvod, „Explore“ (4 vrata ka podstranicama), paketi, FAQ, kontakt
about.html     ← O nama (priča, Hari i Zaim, fotke ekipe)
riding.html    ← nivoi vožnje, destinacije, dan na stazi, vlastiti motor / rent
hotel.html     ← Hotel ParkINN (albumi hotel/hrana), usluge za vozače, dolazak
gallery.html   ← filmovi, Crash corner (3 klipa + 5 fotki), 51 fotografija s filterima
booking.html   ← booking u 5 koraka + živi kalkulator cijene → Google Sheet
enduro-bosnia.html ← vodič „Enduro in Bosnia“: gdje se vozi, sezona (grafikon), pravila, troškovi, dolazak, pitanja
terms.html     ← Terms & Conditions (ispravljeni) + Privacy notice (GDPR)
de/            ← kompletna NJEMAČKA verzija svih stranica (vodič: `de/enduro-bosnien.html`) — ista struktura, isti assets
bs/            ← kompletna BOSANSKA verzija svih stranica (vodič: `bs/enduro-bosna.html`) — ista struktura, isti assets
tools/seo.py   ← naslovi i opisi za Google, jezične veze, strukturirani podaci, sitemap.xml, robots.txt — sve na jednom mjestu
assets/js/i18n.js            ← tekstovi koje piše JavaScript (EN/DE/BS): booking sažetak, poruke, greške, datumi
assets/img/brand/            ← LOGO: logo-400/800/1400.webp (prozirni), mark-256.webp (krug s lancem),
                               favicon / iOS / Android ikone, og-image.jpg (dijeljenje linka), logo-email.jpg
assets/js/config.js          ← CIJENE, kontakt, Google Sheet URL, društvene mreže (jedno mjesto za sve)
google-apps-script/Code.gs   ← „baza podataka“ u Google Sheetu (+ email + kalendar)
google-apps-script/SETUP.md  ← uputstvo za povezivanje (10 min)
```

Navigacija: **Home · About us · Packages · Riding · Hotel · Gallery · FAQ · Contact** + crveno dugme **Plan your ride** (DE: Start · Über uns · Pakete · Touren · Hotel · Galerie · FAQ · Kontakt; BS: Početna · O nama · Paketi · Vožnja · Hotel · Galerija · Pitanja · Kontakt).

**Podjela na podstranice (dec. 2026, na zahtjev vlasnika):** početna je kratka, a svaka tema ima svoju stranicu.
Svaka podstranica počinje filmskim hero dijelom (video ili slika) s linkovima „na ovoj stranici“ (skok na sekciju),
a završava trakom **„Next up“** ka sljedećoj (O nama → Vožnja → Hotel → Galerija → Paketi). Sekcije ispod su iste kao
ranije, samo raspoređene: 1–5, 14, 15 na početnoj · 6–8 i 11 na `riding.html` · 9 na `about.html` · 10 i 12 na `hotel.html` · 13 → `gallery.html`.
Video se učitava tek kad je blizu ekrana i pauzira se van ekrana; uz „smanjeni pokret“ / štednju podataka ostaju posteri.

### Sekcije (index.html)

0. **Logo klijenta** — uvodni ekran (preloader) s velikim logom i metalnim odsjajem preko slova; header (veći na vrhu stranice, smanji se pri skrolanju); footer; rotirajući bedž u heru s krugom-lancem iz loga; favicon, ikona za početni ekran telefona i slika koja se pojavi kad se link podijeli na WhatsAppu/Facebooku/Viberu; logo na vrhu svakog emaila.
1. **Hero** — preko cijelog ekrana, „Ken Burns“ zoom slike, naslov koji izranja red po red, rotirajući bedž, ključne činjenice (3–5 dana · od €490 · vlastiti ili rent). Pripremljeno mjesto za **video** čim stigne.
2. **Ukrštene trake** (crvena/crna) — slogani koji se kreću i ubrzavaju/mijenjaju smjer prema brzini skrolanja.
3. **Welcome** — tekst koji se „pali“ riječ po riječ dok skrolaš, jedna kratka rečenica + brojači (7+ godina, 3 paketa, 7+ destinacija, 2 vodiča).
4. **Why ride with us** — 4 prednosti (prioriteti s homepagea iz briefa).
5. **Paketi** — globalni prekidač **Own motorcycle ⇄ Rental**: cijene se animirano mijenjaju, mijenja se i lista uključenog, a izbor se pamti kroz cijelu stranicu i booking. 3D „tilt“ kartice, cijena po danu vožnje. Ispod paketa: kompaktna kartica **„Not included“** (cjenovnik dodataka) + tamni panel **„Rest day? Make it count.“** s opcionim aktivnostima — zamijenila je posebnu sekciju Included.
6. **Riding levels** — 3 panela koji se šire na hover, indikator težine.
7. **Riding areas** — **horizontalni scroll** (desktop) kroz 8 kartica s paralaksom slika; na mobitelu swipe. (Izbačena lista destinacija u zaglavlju — ponavljala je kartice.)
8. **A day on the trails** — vremenska linija koja se crta dok skrolaš.
9. **About + tim** — priča; zajednička fotka koja se „otvara“ dok skrolaš (s oznakama Hari/Zaim); Zaim i Hari kao magazinski portreti (crno-bijelo → boja, ogromno ime u pozadini, „Read more“). Tekst skraćen sa 7 na 3 pasusa; izbačen drugi naslov „Two partners. One enduro team.“ (ponavljao intro).
10. **Smještaj (Hotel ParkINN)** — **dva albuma s tabovima: „Hotel & rooms (19)“ | „Food (10)“** (klik, strelice na tastaturi). Svaki album je bento mozaik; „View all“ otvara galeriju od prve slike. Ispod albuma hrane: doručak (uključen) · ručak na stazi (€15/dan) · večera (u gradu). Kartica s činjenicama + 4 rider facilities (alat, dijelovi i mehanička podrška spojeni u jednu stavku) + kompaktna pločica s Google mapom hotela (učitava se tek na klik — GDPR; tada se lagano otvori na punu visinu).
11. **Vlastiti motor ili rent** — isti prekidač: dokumenti, oprema, troškovi, vinjeta ⇄ KTM/GASGAS/Beta, veličine opreme. (Checklista za pakovanje je preseljena u booking — vidi niže.)
12. **Getting to Bugojno** — animirani radar s rutama do 3 aerodroma, transfer (€70) u uvodnom tekstu, tabela aerodroma. Velika mapa je izbačena odavde (premještena kao mala pločica u smještaj).
13. **Galerija** — masonry + lightbox (tastatura, swipe).
14. **FAQ** — **15 pitanja** (bilo 23): spojena pitanja koja su se ponavljala (doručak + parking + pranje → jedno; aerodrom + transfer; depozit + plaćanje; kvar + rezervni dijelovi; iskustvo + nivoi), izbačeno „Koje pakete nudite?“ (odgovor je odmah iznad). **Pretraga** i kategorije ostaju.
15. **Kontakt** — selfie Zaima i Harija („javljamo vam se lično“) + dugme „Plan your ride“ + WhatsApp / poziv / email / Instagram / Facebook. Desno je brza upit-forma (vraćena dec. 2026, kad je povezan `SHEETS_ENDPOINT`): red u tabu **Upiti** + email nama + zahvala kupcu.
16. Footer. (Crvena sekcija „You don't just book a tour. You join our crew.“ je izbačena.)

Uvijek dostupno: plutajuće **WhatsApp** dugme (desktop), donja traka **Plan your ride + WhatsApp** (mobitel), traka napretka skrolanja, preloader (samo prva posjeta u sesiji).

**Jezici (EN / DE / BS):** sve tri verzije imaju iste stranice, isti sadržaj i isti meni. Prekidač `EN | DE | BS` je u headeru (na mobitelu dugme s trenutnim jezikom, dodir otvara ostala dva), u meniju i u footeru, i uvijek otvara istu stranicu na drugom jeziku. Prebacivanje zadržava sekciju na kojoj si (npr. s „Paketi“ na „Pakete“) i izbor u bookingu; izbor jezika se pamti. Posjetilac čiji je browser na njemačkom dobije diskretnu ponudu „Diese Seite gibt es auch auf Deutsch“ (bosanski, hrvatski i srpski browser: „Ova stranica postoji i na bosanskom“). U tabeli kolona **Jezik** kaže s koje verzije je stigao upit, a gost dobija automatsku potvrdu na svom jeziku.

### Booking (booking.html) — bolje od svih konkurenata

1. **Paket** + vlastiti/rent motor
2. **Datum dolaska** (odlazak se računa sam) · fleksibilni datumi · broj vozača · nivo grupe
3. **Vozači** — svaki posebno: ime, država, datum rođenja, nivo, **vlastiti ili rent po vozaču** (grupa može biti mješovita); za rent: kaciga XS–XXL, čizme EU 39–47, 2T/4T
4. **Dodaci** — transfer (aerodrom + broj osoba), single sobe, ručak, vinjeta, opcione aktivnosti, poruka, „kako ste čuli za nas“
5. **Pregled i slanje** — sažetak s „Edit“ dugmićima, saglasnosti (T&C, vozačka/vlastiti rizik, privatnost, newsletter)
6. **Nakon slanja: checklista za pakovanje** — samo stavke koje toj grupi trebaju (vlastiti motor: oprema, papiri, vinjeta; rent: vozačka), kvačice se pamte na uređaju.

* **Živi obračun cijene** sa stavkama (provjereno: 3 vozača, 4 dana, mješovito + dodaci = €3.230 ✔)
* **Referentni broj** (npr. `EE-261207-P4D7`) i „Also send via WhatsApp“ s gotovom porukom
* **„Welcome back, Max!“** — povratni gost ima popunjene podatke (zamjena za registraciju/login kod Enduro Spirita, bez servera)
* Zaštita od spama, validacija svakog koraka
* **Mobitel:** „Step 2 of 5 · Dates“ iznad forme i **donja traka s ukupnom cijenom** (uvijek vidljiva, „Details“ skroluje do pregleda); dugmad se lome u 2 reda umjesto da izlaze iz ekrana

### Google Sheet umjesto baze (`google-apps-script/`)

* Tabovi **Pregled** (brojke + nadolazeći dolasci + vozači po mjesecima), **Rezervacije**, **Vozači** (baza gostiju), **Upiti**
* Status kao padajući meni s bojama: New → Contacted → Confirmed / Cancelled → Completed
* Email obavijest klijentu (Reply ide direktno gostu) + automatska potvrda gostu
* Svaka rezervacija → događaj u **Google kalendaru**; promjena statusa mijenja boju/naslov događaja
* Dok URL nije upisan u `config.js`, forme rade u **demo modu** (ništa se ne šalje)

### Tehnika

* Čist HTML/CSS/JS — **bez buildanja**, radi na bilo kojem hostingu (i besplatno: Netlify, Cloudflare Pages, GitHub Pages)
* GSAP + ScrollTrigger + Lenis (smooth scroll) — lokalno, bez CDN-a
* Fontovi (Anton, Barlow, Barlow Condensed) **hostani lokalno** — GDPR (Google Fonts preko CDN-a je u Njemačkoj sudski problem)
* Slova č ć đ š ž su u posebnim malim fajlovima `assets/fonts/*-bs.woff2` (1,5 KB umjesto 15–31 KB), pa bosanska stranica i imena mjesta ne usporavaju učitavanje
* Slike u **WebP**, lazy loading, `width/height` (bez skakanja layouta)
* Poštuje „reduced motion“, tastatura, fokus stilovi, aria atributi
* Glatko skrolanje (dec. 2026): fiksne trake (header, donja traka na mobitelu) su pune boje, bez `backdrop-filter` blura, koji je pri svakom frejmu ponovo mutio stranicu ispod; animirane trake s natpisima i radar na Hotel stranici rade samo dok su na ekranu. Nove efekte s blurom ili beskonačnom animacijom raditi po istom pravilu.
* Testirano u headless Chromeu: desktop 1440 px, mobitel 390 px i 360 px (EN i DE, sve 3 stranice, kompletan booking tok), 0 grešaka u konzoli, nema horizontalnog overflowa

---

## 6. Privremene fotografije → šta tražiti od klijenta

Sve slike su **besplatne Unsplash fotografije** (dozvoljena komercijalna upotreba, vidi `assets/img/CREDITS.md`).
Zamjena: nova slika **istog imena** u `assets/img/` (WebP ili promijeniti ekstenziju u HTML-u).

| Fajl | Gdje je | Zamijeniti sa |
|---|---|---|
| ~~Hero~~ | ✔ Živa scena iz klijentove fotografije (Zaim na grebenu): WebGL dubina, magla, zrake, vjetar (`assets/js/scene.js`) | — |
| ~~`crew-golden-hour.webp`~~ | ✔ Welcome → `welcome-duo.webp` (Hari i Zaim) | — |
| ~~`hill-group`, `mud-splash`, `rocky-climb`~~ | ✔ Riding levels → `level-beginner/intermediate/hard.webp` | — |
| `turquoise-lake`, `mountain-lake-clear`, `golden-meadow`, `misty-lake` | Riding areas (Ramsko, Kukavičko, Stožer, Radovan) — **još Unsplash** | **Stvarne fotke tih lokacija** (Bugojno, Vranica, Prokoško i Nadkrstac ✔ zamijenjeni) |
| ~~Tim~~ | ✔ Urađeno — prave slike Zaima i Harija + zajednička | Originalne (ne screenshot) Harijeve slike u punoj rezoluciji |
| ~~Hotel i hrana~~ | ✔ Urađeno — 19 pravih slika hotela/soba + 10 slika hrane | Fali još: **parking/garaža za motore** i prostor za pranje (to riderima najviše znači) |
| `ktm-muddy-detail` | Rent motor — **još Unsplash** | Fotka vaših rent motora (raspored i vlastiti motor ✔ zamijenjeni) |
| ~~galerija~~ | ✔ 51 prava fotografija + 5 filmova + 3 crash klipa | — |
| `dark-forest-bike`, `rocky-ridge-bikes`, `green-mountain-range` | Kontakt pozadina, booking i terms hero — **još Unsplash** | Bilo koja tamnija fotka s ture |

**Potvrditi s klijentom:** da li je `area-bugojno.webp` zaista dolina oko Bugojna i `area-prokosko.webp` / `prokosko-from-above` Prokoško jezero;
veća fotografija hotela spolja (sadašnja je 1022 px, na hotel stranici je preko cijelog ekrana).
U `assets/img/` je ostalo ~6,6 MB Unsplash slika koje se više nigdje ne koriste (`hero-river-splash`, `crew-golden-hour`, `hill-group`, …) — mogu se obrisati.

Plus: ~~logo~~ ✔ ubačen (vidi pitanje 16 — originalni fajl za štampu).

---

## 7. Sljedeći koraci

**Poliranje dizajna (sada):**
1. Klijent pregleda stranicu i odgovori na pitanja iz poglavlja 3
2. ~~Logo~~ ✔ · prave fotke destinacija/rent motora i (idealno) hero video
3. Fino podešavanje tekstova, boja, animacija po želji klijenta
4. Povezati Google Sheet (SETUP.md) i testirati pravu rezervaciju

**SEO faza (poslije dizajna):**
* ✔ Podstranice urađene (`about`, `riding`, `hotel`, `gallery` — svaka s vlastitim naslovom i opisom)
* ✔ Naslovi i opisi, Open Graph slike, `sitemap.xml`, `robots.txt`, canonical — mijenja se u `tools/seo.py`, pa se pokrene `python tools/seo.py`
* ✔ Strukturirani podaci (schema.org): `TravelAgency`, `TouristTrip` s cijenama, `BreadcrumbList`, `Article` za vodič. `FAQPage` namjerno nije dodan (Google ga prikazuje samo za državne i zdravstvene stranice)
* ✔ Njemačka (`/de/`) i bosanska verzija (`/bs/`) svih stranica, međusobno povezane (`hreflang`)
* ✔ Manje slike za telefone (`srcset`), lakši logo, slova bez skakanja, živa scena u pozadinskoj niti
* ✔ Vodič „Enduro in Bosnia“ / „Enduro in Bosnien“
* ✔ Vlastita domena `enduro-escape.com` (fajl `CNAME`, adresa stranice je na jednom mjestu: `SITE` u `tools/seo.py`)
* Još ostaje (vlasnik): Google Search Console, Google Business Profile (Bugojno) i recenzije gostiju
