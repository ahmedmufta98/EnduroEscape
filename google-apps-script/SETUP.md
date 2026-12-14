# Rezervacije → Google Sheet (bez backenda)

Booking forma i kontakt forma na stranici šalju podatke u Google Sheet preko besplatnog
Google Apps Script-a. Klijent sve rezervacije vidi u tabeli, dobija email za svaku novu,
kupac dobija automatsku potvrdu (i za rezervaciju i za brzi upit, na jeziku stranice s koje je poslao),
a svaka rezervacija se pojavi i u Google kalendaru.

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
3. U tabeli se pojave tabovi: **Overview**, **Bookings**, **Riders**, **Enquiries**
   i kreira se kalendar **Enduro Escape – Bookings**.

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
2. Za par sekundi: novi red u **Bookings** + red po vozaču u **Riders**,
   email na `NOTIFY_EMAIL`, potvrda kupcu i događaj u kalendaru.
3. Kontakt forma na početnoj → red u **Enquiries** + email tebi + kratki email zahvale kupcu
   („Thank you for your enquiry“ / na njemačkoj verziji „Danke für deine Anfrage“).
4. Ponovi isto na njemačkoj verziji (`de/booking.html`) → kupac dobija potvrdu **na njemačkom**,
   a u tabeli je kolona **Language** = `DE` (i u naslovu obavijesti piše `[DE]`, da znaš odgovoriti na njemačkom).

---

## Svakodnevno korištenje (za klijenta)

| Gdje | Šta |
|---|---|
| **Overview** | Brojke (novi upiti, potvrđene rezervacije, broj vozača, vrijednost) + lista **nadolazećih dolazaka** sortirana po datumu i broj vozača po mjesecima. |
| **Bookings** | Jedan red = jedan zahtjev. Kolona **Status**: `New → Contacted → Confirmed / Cancelled → Completed` (boje se mijenjaju same). Kolona *Internal notes* za vlastite bilješke. |
| **Riders** | Svaki vozač posebno: veličine kacige/čizama, nivo, motor — i baza gostiju za buduće ture (newsletter, povratni gosti). |
| **Enquiries** | Brzi upiti s kontakt forme. |
| **Language** (zadnja kolona u Bookings i Enquiries) | `EN` ili `DE` — sa koje verzije stranice je stigao upit. Na `DE` upite odgovaraj na njemačkom. |
| **Google Calendar** | Kalendar *Enduro Escape – Bookings* (vidljiv i na mobitelu). Promjena statusa u tabeli mijenja naslov i boju događaja (žuto = novo, zeleno = potvrđeno, sivo = otkazano). |

* Odgovor na email obavijest ide **direktno kupcu** (Reply-To je njegov email).
* Email zahvale za brzi upit ponavlja samo izbore iz padajućih menija (paket, broj vozača, nivo, motor),
  nikad slobodan tekst — tako niko ne može preko forme slati svoj tekst na tuđu adresu.
  Isključuje se sa `SEND_ENQUIRY_AUTO_REPLY: false` u `CONFIG`.
* Besplatni Google nalog smije poslati oko **100 emailova dnevno** (Workspace 1.500). Svaki upit troši 2
  (tebi + kupcu), svaka rezervacija također 2.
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
* Vrijednosti u tabeli (paket, nivo, aktivnosti…) su uvijek na engleskom, i kad upit dođe
  s njemačke stranice — tako filteri i Overview rade jednako za oba jezika.
* Ako je tabela napravljena starijom verzijom skripte, nova kolona **Language** se doda
  sama pri prvom sljedećem upitu (ili ponovo pokreni `setup`).
* **Logo u emailovima** se učitava sa `CONFIG.LOGO_URL` (stranica mora biti online na toj adresi).
  Dok nije, email prikaže tekst „ENDURO ESCAPE BOSNIA“ umjesto slike. Ako domena bude druga,
  promijeni `WEBSITE` i `LOGO_URL` na vrhu skripte.
* Podaci ostaju isključivo na Google nalogu klijenta.
