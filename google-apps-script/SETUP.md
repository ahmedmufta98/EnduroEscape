# Rezervacije → Google Sheet (bez backenda)

Booking forma i kontakt forma na stranici šalju podatke u Google Sheet preko besplatnog
Google Apps Script-a. Klijent sve rezervacije vidi u tabeli, dobija email za svaku novu,
kupac dobija automatsku potvrdu, a svaka rezervacija se pojavi i u Google kalendaru.

Trajanje podešavanja: ~10 minuta. Radi se jednom.

---

## 1. Napravi Google Sheet

1. Uloguj se u Google nalog klijenta (idealno onaj koji će koristiti za firmu).
2. Otvori <https://sheets.new> → nazovi tabelu npr. **Enduro Escape – Rezervacije**.
3. (Preporuka) `File → Settings → Locale: United Kingdom`, `Time zone: (GMT+01:00) Sarajevo`.

## 2. Ubaci skriptu

1. U tabeli: `Extensions → Apps Script`.
2. Obriši sve što piše u `Code.gs` i zalijepi kompletan sadržaj fajla
   [`google-apps-script/Code.gs`](Code.gs).
3. Na vrhu fajla provjeri `CONFIG` (email za obavijesti, uključi/isključi auto-reply, kalendar).
4. Klikni **Save** (ikonica diskete).

## 3. Pokreni `setup` (jednom)

1. U alatnoj traci izaberi funkciju **setup** → **Run**.
2. Google traži dozvole → `Review permissions` → izaberi nalog →
   „Google hasn't verified this app" → `Advanced` → `Go to … (unsafe)` → `Allow`.
   (To je normalno — to je vaša vlastita skripta.)
3. U tabeli se pojave tabovi: **Pregled**, **Rezervacije**, **Vozači**, **Upiti**
   i kreira se kalendar **Enduro Escape – Rezervacije**.

## 4. Objavi kao Web App

1. `Deploy → New deployment` → ikonica zupčanika → **Web app**.
2. *Description:* `Enduro Escape website`
3. *Execute as:* **Me**
4. *Who has access:* **Anyone**
5. **Deploy** → kopiraj **Web app URL** (izgleda kao `https://script.google.com/macros/s/AKfy…/exec`).

## 5. Poveži stranicu

U fajlu [`assets/js/config.js`](../assets/js/config.js) upiši URL:

```js
SHEETS_ENDPOINT: 'https://script.google.com/macros/s/AKfy…/exec',
```

Dok je ovo polje prazno, forme rade u **DEMO modu** (ništa se ne šalje, podaci se samo
ispisuju u konzoli browsera) — zgodno za testiranje dizajna.

## 6. Testiraj

1. Otvori `booking.html`, popuni formu i pošalji.
2. Za par sekundi: novi red u **Rezervacije** + red po vozaču u **Vozači**,
   email na `NOTIFY_EMAIL`, potvrda kupcu i događaj u kalendaru.
3. Kontakt forma na početnoj → red u **Upiti** + email nama i zahvala kupcu.
4. Ponovi isto na njemačkoj verziji (`de/booking.html`) → kupac dobija potvrdu **na njemačkom**,
   a u tabeli je kolona **Jezik** = `Njemački` (i u naslovu obavijesti piše `[DE]`, da znaš odgovoriti na njemačkom).
5. Ponovi i na bosanskoj verziji (`bs/booking.html` i upit na `bs/index.html`) → potvrda i zahvala stižu **na bosanskom**,
   u tabeli piše `Bosanski`, a u naslovu obavijesti `[BS]`.

---

## Svakodnevno korištenje (za klijenta)

| Gdje | Šta |
|---|---|
| **Pregled** | Brojke (novi upiti, potvrđene rezervacije, broj vozača, vrijednost) + lista **nadolazećih dolazaka** sortirana po datumu i broj vozača po mjesecima. |
| **Rezervacije** | Jedan red = jedan zahtjev. Kolona **Status**: `Novo → Kontaktirano → Potvrđeno / Otkazano → Završeno` (boje se mijenjaju same). Kolona *Interne bilješke* za vlastite bilješke. |
| **Vozači** | Svaki vozač posebno: veličine kacige/čizama, nivo, motor — i baza gostiju za buduće ture (newsletter, povratni gosti). |
| **Upiti** | Brzi upiti s kontakt forme. |
| **Jezik** (zadnja kolona u Rezervacije i Upiti) | `Engleski`, `Njemački` ili `Bosanski` — sa koje verzije stranice je stigao upit. Odgovaraj na istom jeziku. |
| **Google Calendar** | Kalendar *Enduro Escape – Rezervacije* (vidljiv i na mobitelu). Promjena statusa u tabeli mijenja naslov i boju događaja (žuto = novo, zeleno = potvrđeno, sivo = otkazano). |

* Odgovor na email obavijest ide **direktno kupcu** (Reply-To je njegov email).
* Partner (Hari) može dobiti pristup preko `Share` dugmeta u tabeli.

## Izmjene skripte kasnije

Nakon izmjene `Code.gs`: `Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy`.
URL ostaje isti — ne treba ništa mijenjati na stranici.

## Napomene

* Besplatni Gmail nalog može poslati ~100 emailova dnevno — više nego dovoljno.
* Emailovi se šalju sa Google naloga na kojem je skripta. Ako želite da stižu sa
  `info@enduro-escape.com`, skriptu treba postaviti na taj nalog (Google Workspace) ili
  dodati taj email kao alias u Gmailu.
* Zaštita od spama: skriveno „honeypot" polje + minimalno vrijeme popunjavanja + provjera
  emaila na serveru. Unosi koji počinju sa `= + - @` se automatski neutrališu (zaštita od
  „formula injection" u tabeli).
* Cijela tabela je na bosanskom: naslovi kolona, statusi i ponuđeni odgovori (paket, nivo, aktivnosti,
  država…), bez obzira na jezik stranice. Obavijesti koje stižu nama i kalendar su također na bosanskom; kupac dobija email na jeziku stranice s koje piše (engleski, njemački ili bosanski).
* **Poruka** je tačno ono što je kupac napisao; **Poruka (prijevod)** je automatski Google prijevod na bosanski (prazno kod upita koji su već na bosanskom).
* Nazive tabova, kolona i statusa ne mijenjati ručno — skripta i **Pregled** ih traže po tim nazivima.
* **Logo u emailovima** se učitava sa `CONFIG.LOGO_URL` (stranica mora biti online na toj adresi).
  Dok nije, email prikaže tekst „ENDURO ESCAPE BOSNIA“ umjesto slike. Trenutno je to GitHub Pages adresa; kad stranica pređe na
  `www.enduro-escape.com`, promijeni `WEBSITE` i `LOGO_URL` na vrhu skripte.
* Podaci ostaju isključivo na Google nalogu klijenta.
