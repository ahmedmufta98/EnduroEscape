/* ==========================================================================
   ENDURO ESCAPE BOSNIA — UI strings used by JavaScript (EN / DE / BS)
   Page text lives in the HTML of each language (/, /de/ and /bs/). This file only
   holds the text that scripts write (messages, booking summary, labels).
   Values sent to the Google Sheet stay in English; EE_V() translates them
   for display only.
   ========================================================================== */
(function () {
  'use strict';

  var D = {
    en: {
      'read.more': 'Read more',
      'read.less': 'Read less',
      'enq.thanks': 'Thank you!',
      'enq.demo': 'Demo mode: the Google Sheet is not connected yet, so nothing was sent. Please contact us on WhatsApp or by email.',
      'enq.ok': 'Thank you! Your enquiry has been sent — we\'ll get back to you personally very soon.',
      'enq.err': 'Something went wrong while sending. Please contact us on WhatsApp or by email.',
      'lang.hint': 'This page is also available in English.',
      'lang.hint.btn': 'Read in English',
      'close': 'Close',
      'map.title': 'Map: Hotel ParkINN, Bugojno',
      'perday': '{v} per riding day',

      'pkg.3': '3 Riding Days', 'pkg.4': '4 Riding Days', 'pkg.5': '5 Riding Days',
      'nd': '{n} nights / {d} days',
      'nights': '{n} nights',
      'restday': 'incl. rest day',
      'ownbike': 'Own bike',
      'rental': 'Rental',
      'choose.arrival': 'Choose an arrival date',

      'rider': 'Rider {n}',
      'rider.lead': 'Lead rider · contact person',
      'f.name': 'Full name', 'e.name': 'Please enter a name.',
      'f.country': 'Country',
      'f.email': 'Email', 'e.email': 'Please enter a valid email.',
      'f.phone': 'Phone / WhatsApp', 'e.phone': 'Please enter a phone number.', 'phone.ph': '+44 …',
      'f.dob': 'Date of birth',
      'f.level': 'Riding level',
      'f.moto': 'Motorcycle',
      'own.moto': 'Own motorcycle', 'rent.moto': 'Rental motorcycle',
      'f.helmet': 'Helmet size', 'e.helmet': 'Please choose a helmet size.',
      'f.boots': 'Boot size (EU)', 'e.boots': 'Please choose a boot size.',
      'choose.size': 'Choose size',
      'f.engine': 'Engine preference',
      'engine.help': 'Subject to availability — we\'ll confirm the exact bike with you.',
      'f.model': 'Your bike (make & model)', 'model.ph': 'e.g. KTM 300 EXC TPI',

      'l.own': '{p} · own bike', 'l.rent': '{p} · rental bike',
      'l.transfer': 'Airport transfer (return)',
      'l.single': 'Single room · {n} nights',
      'l.lunch': 'Lunch · {n} riding days',
      'l.vignette': 'Forest vignette (own bikes)',

      's.package': 'Package', 's.stay': 'Stay', 's.dates': 'Dates', 's.flex': 'flexible',
      's.riders': 'Riders', 's.mixed': '({o} own · {r} rental)', 's.allrent': '· rental', 's.allown': '· own bike',
      's.total': 'Estimated total',
      'step.of': 'Step {n} of 5', 'bar.rider1': '1 rider', 'bar.riders': '{n} riders',
      'err.fields': 'Please fill in the highlighted fields.',

      'r.edit': 'Edit', 'r.pkgdates': 'Package & dates', 'r.arrival': 'Arrival', 'r.departure': 'Departure',
      'r.flex': '(flexible)', 'r.ridersMixed': '{n} — {o} own, {r} rental', 'r.ridersOwn': '{n} — own bikes',
      'r.group': 'Group level', 'r.name': 'Name', 'r.level': 'Level',
      'r.rentVal': 'Rental · helmet {h} · boots EU {b} · {e}', 'r.ownVal': 'Own',
      'r.lead': ' · lead', 'r.extras': 'Extras', 'r.transfer': 'Airport transfer', 'r.persons': '{n} person(s)',
      'no': 'No', 'none': 'None', 'r.singles': 'Single rooms', 'r.lunch': 'Lunch',
      'r.lunchYes': 'Yes, on riding days', 'r.lunchNo': 'Decide on the spot',
      'r.vignette': 'Forest vignette', 'r.vigUs': 'Arrange through Enduro Escape', 'r.vigSelf': 'I will arrange it myself',
      'r.vigIncl': 'Included (rental)', 'r.activities': 'Activities', 'r.message': 'Message',
      'r.note': 'Estimate based on the information above. Your final price is confirmed in writing.',
      'sending': 'Sending… ', 'send': 'Send booking request ',
      'send.err': 'Sorry — we couldn\'t send your request. Please check your connection, or {link}.',
      'send.errLink': 'send it via WhatsApp',

      'wa.hi': 'Hi Enduro Escape! Booking request {v}', 'wa.package': 'Package: {v}', 'wa.arrival': 'Arrival: {v}',
      'wa.riders': 'Riders: {n} ({o} own bike, {r} rental) · level: {l}', 'wa.lead': 'Lead rider: {v}',
      'wa.transfer': 'Airport transfer: {v}', 'wa.single': 'Single rooms: {v}', 'wa.total': 'Estimated total: {v}'
    },

    de: {
      'read.more': 'Weiterlesen',
      'read.less': 'Weniger anzeigen',
      'enq.thanks': 'Vielen Dank!',
      'enq.demo': 'Demo-Modus: Das Google Sheet ist noch nicht verbunden, daher wurde nichts gesendet. Bitte kontaktiere uns per WhatsApp oder E-Mail.',
      'enq.ok': 'Vielen Dank! Deine Anfrage ist bei uns angekommen – wir melden uns schon bald persönlich bei dir.',
      'enq.err': 'Beim Senden ist etwas schiefgelaufen. Bitte kontaktiere uns per WhatsApp oder E-Mail.',
      'lang.hint': 'Diese Seite gibt es auch auf Deutsch.',
      'lang.hint.btn': 'Auf Deutsch lesen',
      'close': 'Schließen',
      'map.title': 'Karte: Hotel ParkINN, Bugojno',
      'perday': '{v} pro Fahrtag',

      'pkg.3': '3 Fahrtage', 'pkg.4': '4 Fahrtage', 'pkg.5': '5 Fahrtage',
      'nd': '{n} Nächte / {d} Tage',
      'nights': '{n} Nächte',
      'restday': 'inkl. Ruhetag',
      'ownbike': 'Eigenes Motorrad',
      'rental': 'Mietmotorrad',
      'choose.arrival': 'Bitte Anreisedatum wählen',

      'rider': 'Fahrer {n}',
      'rider.lead': 'Hauptfahrer · Ansprechpartner',
      'f.name': 'Vor- und Nachname', 'e.name': 'Bitte gib einen Namen ein.',
      'f.country': 'Land',
      'f.email': 'E-Mail', 'e.email': 'Bitte gib eine gültige E-Mail-Adresse ein.',
      'f.phone': 'Telefon / WhatsApp', 'e.phone': 'Bitte gib eine Telefonnummer ein.', 'phone.ph': '+49 …',
      'f.dob': 'Geburtsdatum',
      'f.level': 'Fahrkönnen',
      'f.moto': 'Motorrad',
      'own.moto': 'Eigenes Motorrad', 'rent.moto': 'Mietmotorrad',
      'f.helmet': 'Helmgröße', 'e.helmet': 'Bitte wähle eine Helmgröße.',
      'f.boots': 'Stiefelgröße (EU)', 'e.boots': 'Bitte wähle eine Stiefelgröße.',
      'choose.size': 'Größe wählen',
      'f.engine': 'Bevorzugter Motor',
      'engine.help': 'Je nach Verfügbarkeit – das genaue Motorrad stimmen wir mit dir ab.',
      'f.model': 'Dein Motorrad (Marke & Modell)', 'model.ph': 'z. B. KTM 300 EXC TPI',

      'l.own': '{p} · eigenes Motorrad', 'l.rent': '{p} · Mietmotorrad',
      'l.transfer': 'Flughafentransfer (hin & zurück)',
      'l.single': 'Einzelzimmer · {n} Nächte',
      'l.lunch': 'Mittagessen · {n} Fahrtage',
      'l.vignette': 'Waldvignette (eigene Motorräder)',

      's.package': 'Paket', 's.stay': 'Aufenthalt', 's.dates': 'Termin', 's.flex': 'flexibel',
      's.riders': 'Fahrer', 's.mixed': '({o} eigene · {r} Miete)', 's.allrent': '· Mietmotorrad', 's.allown': '· eigenes Motorrad',
      's.total': 'Voraussichtlicher Gesamtpreis',
      'step.of': 'Schritt {n} von 5', 'bar.rider1': '1 Fahrer', 'bar.riders': '{n} Fahrer',
      'err.fields': 'Bitte fülle die markierten Felder aus.',

      'r.edit': 'Ändern', 'r.pkgdates': 'Paket & Termin', 'r.arrival': 'Anreise', 'r.departure': 'Abreise',
      'r.flex': '(flexibel)', 'r.ridersMixed': '{n} – {o} eigene, {r} Miete', 'r.ridersOwn': '{n} – eigene Motorräder',
      'r.group': 'Niveau der Gruppe', 'r.name': 'Name', 'r.level': 'Niveau',
      'r.rentVal': 'Miete · Helm {h} · Stiefel EU {b} · {e}', 'r.ownVal': 'Eigenes',
      'r.lead': ' · Hauptfahrer', 'r.extras': 'Extras', 'r.transfer': 'Flughafentransfer', 'r.persons': '{n} Person(en)',
      'no': 'Nein', 'none': 'Keine', 'r.singles': 'Einzelzimmer', 'r.lunch': 'Mittagessen',
      'r.lunchYes': 'Ja, an den Fahrtagen', 'r.lunchNo': 'Entscheide ich vor Ort',
      'r.vignette': 'Waldvignette', 'r.vigUs': 'Über Enduro Escape organisieren', 'r.vigSelf': 'Kümmere ich mich selbst',
      'r.vigIncl': 'Inklusive (Mietmotorrad)', 'r.activities': 'Aktivitäten', 'r.message': 'Nachricht',
      'r.note': 'Schätzung auf Basis der obigen Angaben. Den endgültigen Preis bestätigen wir dir schriftlich.',
      'sending': 'Wird gesendet… ', 'send': 'Buchungsanfrage senden ',
      'send.err': 'Leider konnten wir deine Anfrage nicht senden. Bitte prüfe deine Internetverbindung oder {link}.',
      'send.errLink': 'sende sie uns per WhatsApp',

      'wa.hi': 'Hallo Enduro Escape! Buchungsanfrage {v}', 'wa.package': 'Paket: {v}', 'wa.arrival': 'Anreise: {v}',
      'wa.riders': 'Fahrer: {n} ({o} eigenes Motorrad, {r} Miete) · Niveau: {l}', 'wa.lead': 'Hauptfahrer: {v}',
      'wa.transfer': 'Flughafentransfer: {v}', 'wa.single': 'Einzelzimmer: {v}', 'wa.total': 'Voraussichtlicher Gesamtpreis: {v}',

      /* Display labels for values that are stored in English */
      _values: {
        'Beginner': 'Anfänger', 'Intermediate': 'Fortgeschritten', 'Hard Enduro': 'Hard Enduro', 'Mixed': 'Gemischte Gruppe',
        'No preference': 'Keine Präferenz', '2-stroke': '2-Takt', '4-stroke': '4-Takt',
        'Hotel relaxation': 'Entspannung im Hotel', 'Lake visits': 'Ausflüge an die Seen', 'Quad riding': 'Quad fahren',
        'Rafting': 'Rafting', 'Shooting activities': 'Schießsport', 'Swimming': 'Schwimmen',
        'Other / not sure yet': 'Anderer / noch unklar'
      }
    },

    bs: {
      'read.more': 'Pročitaj više',
      'read.less': 'Prikaži manje',
      'enq.thanks': 'Hvala!',
      'enq.demo': 'Demo način: Google Sheet još nije povezan, pa ništa nije poslano. Javi nam se na WhatsApp ili emailom.',
      'enq.ok': 'Hvala! Tvoj upit je stigao, javljamo ti se lično vrlo brzo.',
      'enq.err': 'Nešto je pošlo po zlu pri slanju. Javi nam se na WhatsApp ili emailom.',
      'lang.hint': 'Ova stranica postoji i na bosanskom.',
      'lang.hint.btn': 'Čitaj na bosanskom',
      'close': 'Zatvori',
      'map.title': 'Mapa: Hotel ParkINN, Bugojno',
      'perday': '{v} po danu vožnje',

      'pkg.3': '3 dana vožnje', 'pkg.4': '4 dana vožnje', 'pkg.5': '5 dana vožnje',
      'nd': '{n} noćenja / {d} dana',
      'nights': '{n} noćenja',
      'restday': 's danom odmora',
      'ownbike': 'Svoj motor',
      'rental': 'Motor u najam',
      'choose.arrival': 'Izaberi datum dolaska',

      'rider': 'Vozač {n}',
      'rider.lead': 'Glavni vozač · kontakt osoba',
      'f.name': 'Ime i prezime', 'e.name': 'Upiši ime.',
      'f.country': 'Država',
      'f.email': 'Email', 'e.email': 'Upiši ispravnu email adresu.',
      'f.phone': 'Telefon / WhatsApp', 'e.phone': 'Upiši broj telefona.', 'phone.ph': '+387 …',
      'f.dob': 'Datum rođenja',
      'f.level': 'Nivo vožnje',
      'f.moto': 'Motor',
      'own.moto': 'Svoj motor', 'rent.moto': 'Motor u najam',
      'f.helmet': 'Veličina kacige', 'e.helmet': 'Izaberi veličinu kacige.',
      'f.boots': 'Broj čizama (EU)', 'e.boots': 'Izaberi broj čizama.',
      'choose.size': 'Izaberi veličinu',
      'f.engine': 'Dvotaktni ili četverotaktni',
      'engine.help': 'Zavisi od dostupnosti, tačan motor potvrđujemo s tobom.',
      'f.model': 'Tvoj motor (marka i model)', 'model.ph': 'npr. KTM 300 EXC TPI',

      'l.own': '{p} · svoj motor', 'l.rent': '{p} · motor u najam',
      'l.transfer': 'Prevoz s aerodroma i nazad',
      'l.single': 'Jednokrevetna soba · {n} noćenja',
      'l.lunch': 'Ručak · {n} dana vožnje',
      'l.vignette': 'Šumska vinjeta (svoj motor)',

      's.package': 'Paket', 's.stay': 'Boravak', 's.dates': 'Termin', 's.flex': 'fleksibilno',
      's.riders': 'Vozači', 's.mixed': '(svoj: {o} · najam: {r})', 's.allrent': '· najam', 's.allown': '· svoj motor',
      's.total': 'Procijenjeni iznos',
      'step.of': 'Korak {n} od 5', 'bar.rider1': '1 vozač', 'bar.riders': '{n} vozača',
      'err.fields': 'Popuni označena polja.',

      'r.edit': 'Izmijeni', 'r.pkgdates': 'Paket i termin', 'r.arrival': 'Dolazak', 'r.departure': 'Odlazak',
      'r.flex': '(fleksibilno)', 'r.ridersMixed': '{n} (svoj motor: {o}, najam: {r})', 'r.ridersOwn': '{n} · svoj motor',
      'r.group': 'Nivo grupe', 'r.name': 'Ime', 'r.level': 'Nivo',
      'r.rentVal': 'Najam · kaciga {h} · čizme EU {b} · motor: {e}', 'r.ownVal': 'Svoj',
      'r.lead': ' · glavni vozač', 'r.extras': 'Dodaci', 'r.transfer': 'Prevoz s aerodroma', 'r.persons': 'broj osoba: {n}',
      'no': 'Ne', 'none': 'Ne', 'r.singles': 'Jednokrevetne sobe', 'r.lunch': 'Ručak',
      'r.lunchYes': 'Da, u danima vožnje', 'r.lunchNo': 'Odlučujem na licu mjesta',
      'r.vignette': 'Šumska vinjeta', 'r.vigUs': 'Sređuje Enduro Escape', 'r.vigSelf': 'Nabavljam je samostalno',
      'r.vigIncl': 'U cijeni (motor iz najma)', 'r.activities': 'Aktivnosti', 'r.message': 'Poruka',
      'r.note': 'Procjena na osnovu gornjih podataka. Konačnu cijenu potvrđujemo pismeno.',
      'sending': 'Šaljem… ', 'send': 'Pošalji zahtjev ',
      'send.err': 'Nažalost, zahtjev nije poslan. Provjeri internet vezu ili {link}.',
      'send.errLink': 'ga pošalji preko WhatsAppa',

      'wa.hi': 'Zdravo Enduro Escape! Zahtjev za rezervaciju {v}', 'wa.package': 'Paket: {v}', 'wa.arrival': 'Dolazak: {v}',
      'wa.riders': 'Broj vozača: {n} (svoj motor: {o}, najam: {r}) · nivo: {l}', 'wa.lead': 'Glavni vozač: {v}',
      'wa.transfer': 'Prevoz s aerodroma: {v}', 'wa.single': 'Jednokrevetne sobe: {v}', 'wa.total': 'Procijenjeni iznos: {v}',

      _values: {
        'Beginner': 'Početni', 'Intermediate': 'Srednji', 'Hard Enduro': 'Hard enduro', 'Mixed': 'Mješovita grupa',
        'No preference': 'Svejedno', '2-stroke': 'Dvotaktni', '4-stroke': 'Četverotaktni',
        'Hotel relaxation': 'Odmor u hotelu', 'Lake visits': 'Obilazak jezera', 'Quad riding': 'Vožnja quada',
        'Rafting': 'Rafting', 'Shooting activities': 'Streljaštvo', 'Swimming': 'Kupanje',
        'Other / not sure yet': 'Drugi / još ne znam'
      }
    }
  };

  var lang = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
  if (!D[lang]) lang = 'en';
  var dict = D[lang];
  var BS_DAYS = ['ned', 'pon', 'uto', 'sri', 'čet', 'pet', 'sub'];
  var BS_MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

  function T(key, vars) {
    var s = dict[key] != null ? dict[key] : (D.en[key] != null ? D.en[key] : key);
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  function V(value) { return (dict._values && dict._values[value]) || value; }
  function date(d) {   // Sat, 12 Jun 2027 · Sa., 12. Juni 2027 · sub, 12. jun 2027.
    // Chrome says it knows Bosnian but writes "2027 M06 12, Sat", so the names come from here
    if (lang === 'bs') return BS_DAYS[d.getDay()] + ', ' + d.getDate() + '. ' + BS_MONTHS[d.getMonth()] + ' ' + d.getFullYear() + '.';
    return d.toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }
  function num(n) { return Number(n).toLocaleString(lang === 'en' ? 'en-US' : 'de-DE'); }   // 1,050 or 1.050
  function money(n) { return lang === 'en' ? '€' + num(n) : num(n) + ' €'; }   // no line break between amount and €

  window.EE_I18N = { lang: lang, T: T, V: V, date: date, num: num, money: money, dict: D };
})();
