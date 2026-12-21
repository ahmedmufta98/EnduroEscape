/**
 * ENDURO ESCAPE BOSNIA — Google Sheets "database" for bookings & enquiries
 * ------------------------------------------------------------------------
 * Paste this file into: Google Sheet → Extensions → Apps Script.
 * Then run setup() once and deploy as a Web App (see SETUP.md).
 *
 * What it does on every booking request from the website:
 *   1. adds a row to "Rezervacije" (one per request) and "Vozači" (one per rider)
 *   2. emails you a notification (reply goes straight to the customer)
 *   3. sends the customer an automatic "we received your request" email
 *      in the language of the page they used (German, Bosnian or English)
 *   4. creates an all-day event in the "Enduro Escape – Rezervacije" Google Calendar
 * On every quick enquiry (contact form on the home page) it adds a row to
 * "Upiti", emails you, and sends the customer a short thank-you email
 * in the language of the page they used (German, Bosnian or English).
 * Changing the Status dropdown (Novo → Potvrđeno …) updates the calendar event.
 * Everything the team sees (spreadsheet, notification emails, calendar) is in
 * Bosnian; customers get their emails in the language of the page they used.
 */

var CONFIG = {
  NOTIFY_EMAIL: 'info@enduro-escape.com',   // where new requests are sent
  SEND_NOTIFICATION: true,
  SEND_AUTO_REPLY: true,              // "we received your booking request" email to the customer
  SEND_ENQUIRY_AUTO_REPLY: true,      // "thank you for your enquiry" email to the customer
  CREATE_CALENDAR_EVENTS: true,
  CALENDAR_NAME: 'Enduro Escape – Rezervacije',
  OLD_CALENDAR_NAME: 'Enduro Escape – Bookings', // renamed automatically if it still exists
  BRAND: 'Enduro Escape Bosnia',
  PHONE: '+387 61 243 230',
  WHATSAPP_LINK: 'https://wa.me/38761243230',
  // Both addresses without "www": www.enduro-escape.com only forwards to this one.
  WEBSITE: 'https://enduro-escape.com',
  LOGO_URL: 'https://enduro-escape.com/assets/img/brand/logo-email.jpg',
  TIMEZONE: 'Europe/Sarajevo'
};

var SHEET = { BOOKINGS: 'Rezervacije', RIDERS: 'Vozači', ENQUIRIES: 'Upiti', OVERVIEW: 'Pregled' };

var BOOKING_HEADERS = [
  'Primljeno', 'Referenca', 'Status', 'Paket', 'Dana vožnje', 'Noćenja', 'Dolazak', 'Odlazak', 'Fleksibilni datumi',
  'Broj vozača', 'Vlastiti motori', 'Motori u najmu', 'Nivo grupe', 'Glavni vozač', 'Email', 'Telefon / WhatsApp', 'Država',
  'Transfer s aerodroma', 'Osoba za transfer', 'Jednokrevetne sobe', 'Ručak', 'Vinjete preko nas', 'Aktivnosti',
  'Procjena (€)', 'Poruka', 'Poruka (prijevod)', 'Kako su čuli za nas', 'Newsletter', 'Interne bilješke', 'ID događaja u kalendaru', 'Jezik'
];
var RIDER_HEADERS = [
  'Referenca', 'Dolazak', 'Vozač br.', 'Ime i prezime', 'Email', 'Telefon / WhatsApp', 'Država', 'Datum rođenja', 'Nivo',
  'Motor', 'Kaciga', 'Čizme (EU)', 'Željeni motor', 'Vlastiti motor (marka i model)', 'Glavni vozač'
];
var ENQUIRY_HEADERS = [
  'Primljeno', 'Status', 'Ime i prezime', 'Email', 'Telefon / WhatsApp', 'Paket', 'Datumi putovanja', 'Broj vozača', 'Nivo',
  'Motor', 'Poruka', 'Poruka (prijevod)', 'Interne bilješke', 'Jezik'
];
var BOOKING_STATUSES = ['Novo', 'Kontaktirano', 'Potvrđeno', 'Otkazano', 'Završeno'];
var ENQUIRY_STATUSES = ['Novo', 'Odgovoreno', 'Rezervisano', 'Zatvoreno'];
var COL = { STATUS: 3, ARRIVAL: 7, EVENT: 30 }; // 1-based columns in "Rezervacije"

/* Fixed answers from the website → Bosnian, for everything the team sees */
var BS = {
  'Beginner': 'Početnik', 'Intermediate': 'Srednji nivo', 'Hard Enduro': 'Hard enduro', 'Mixed': 'Mješovita grupa', 'Mixed group': 'Mješovita grupa',
  'Own motorcycle': 'Vlastiti motor', 'Rental motorcycle': 'Motor u najmu', 'Not sure yet': 'Još nisu sigurni',
  '3 Riding Days': '3 dana vožnje', '4 Riding Days': '4 dana vožnje', '5 Riding Days': '5 dana vožnje',
  'No preference': 'Svejedno', '2-stroke': 'Dvotaktni', '4-stroke': 'Četverotaktni',
  'Other / not sure yet': 'Drugi / još nisu sigurni',
  'Quad riding': 'Vožnja quadova', 'Rafting': 'Rafting', 'Lake visits': 'Posjeta jezerima', 'Swimming': 'Plivanje',
  'Shooting activities': 'Streljaštvo', 'Hotel relaxation': 'Odmor u hotelu',
  'Friend / riding buddy': 'Prijatelj / poznanik vozač', "I've ridden with you before": 'Već su vozili s nama', 'Other': 'Ostalo'
};
/* Countries suggested by the form (English and German names) */
var BS_COUNTRY = {
  'Njemačka': ['Germany', 'Deutschland'], 'Austrija': ['Austria', 'Österreich'], 'Švicarska': ['Switzerland', 'Schweiz'],
  'Nizozemska': ['Netherlands', 'Niederlande'], 'Belgija': ['Belgium', 'Belgien'], 'Ujedinjeno Kraljevstvo': ['United Kingdom', 'Vereinigtes Königreich'],
  'Irska': ['Ireland', 'Irland'], 'Francuska': ['France', 'Frankreich'], 'Italija': ['Italy', 'Italien'], 'Španija': ['Spain', 'Spanien'],
  'Poljska': ['Poland', 'Polen'], 'Češka': ['Czech Republic', 'Tschechien'], 'Slovačka': ['Slovakia', 'Slowakei'], 'Slovenija': ['Slovenia', 'Slowenien'],
  'Hrvatska': ['Croatia', 'Kroatien'], 'Srbija': ['Serbia', 'Serbien'], 'Mađarska': ['Hungary', 'Ungarn'], 'Švedska': ['Sweden', 'Schweden'],
  'Norveška': ['Norway', 'Norwegen'], 'Danska': ['Denmark', 'Dänemark'], 'Finska': ['Finland', 'Finnland'],
  'Sjedinjene Američke Države': ['United States', 'Vereinigte Staaten'], 'Bosna i Hercegovina': ['Bosnia and Herzegovina', 'Bosnien und Herzegowina']
};

/* =========================================================================
   Web app endpoints
   ========================================================================= */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.website) return json_({ ok: true }); // honeypot (bots)
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureSheets_(ss);
    if (data.type === 'booking') handleBooking_(ss, data);
    else if (data.type === 'enquiry') handleEnquiry_(ss, data);
    else throw new Error('Unknown request type');
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, service: CONFIG.BRAND + ' bookings', time: new Date().toISOString() });
}

/* =========================================================================
   Booking
   ========================================================================= */
function handleBooking_(ss, d) {
  var p = d.package || {};
  var riders = (d.riders || []).slice(0, 20);
  var lead = riders[0] || {};
  var x = d.extras || {};
  if (!lead.name || !isEmail_(lead.email)) throw new Error('Missing lead rider name or email');

  var arrival = toDate_(d.arrival);
  var departure = toDate_(d.departure);
  var messageBs = isBosnian_(d.lang) ? '' : translateBs_(d.message);
  var sheet = ss.getSheetByName(SHEET.BOOKINGS);

  sheet.appendRow([
    new Date(), safe_(d.ref), 'Novo', bs_(p.name), num_(p.ridingDays), num_(p.nights), arrival || '', departure || '',
    d.flexible ? 'Da' : 'Ne', riders.length, num_(d.ownBikes), num_(d.rentalBikes), bs_(d.groupLevel),
    safe_(lead.name), safe_(lead.email), safe_(lead.phone), bsCountry_(lead.country),
    x.transfer ? bs_(x.airport) : 'Ne', num_(x.transferPersons), num_(x.singleRooms), x.lunch ? 'Da' : 'Ne',
    num_(x.vignettes), (x.activities || []).map(bs_).join(', '), num_(d.estimate && d.estimate.total),
    safe_(d.message), safe_(messageBs), bs_(d.source), d.newsletter ? 'Da' : 'Ne', '', '', bsLang_(d.lang)
  ]);
  var rowIndex = sheet.getLastRow();
  formatRow_(sheet, [7, 8], [1]);

  var rSheet = ss.getSheetByName(SHEET.RIDERS);
  riders.forEach(function (r, i) {
    rSheet.appendRow([
      safe_(d.ref), arrival || '', i + 1, safe_(r.name), safe_(i === 0 ? r.email : ''), safe_(i === 0 ? r.phone : ''),
      bsCountry_(r.country), toDate_(r.dob) || '', bs_(r.level), r.bike === 'rental' ? 'Najam' : 'Vlastiti',
      safe_(r.bike === 'rental' ? r.helmet : ''), safe_(r.bike === 'rental' ? r.boots : ''),
      bs_(r.bike === 'rental' ? r.engine : ''), safe_(r.bike === 'own' ? r.bikeModel : ''), i === 0 ? 'Da' : ''
    ]);
    formatRow_(rSheet, [2, 8], []);
  });

  if (CONFIG.CREATE_CALENDAR_EVENTS && arrival && departure) {
    try {
      var cal = getCalendar_();
      var end = new Date(departure.getTime()); end.setDate(end.getDate() + 1); // all-day end is exclusive
      var ev = cal.createAllDayEvent(eventTitle_('Novo', lead.name, riders.length, bsText_(p.name)), arrival, end, {
        description: bookingText_(d, messageBs) + '\n\nTabela: ' + ss.getUrl()
      });
      sheet.getRange(rowIndex, COL.EVENT).setValue(ev.getId());
    } catch (err) { console.warn('Calendar: ' + err); }
  }

  if (CONFIG.SEND_NOTIFICATION) {
    MailApp.sendEmail({
      to: CONFIG.NOTIFY_EMAIL,
      replyTo: lead.email,
      name: CONFIG.BRAND + ' – web stranica',
      subject: tag_(d.lang) + '🏍 Novi zahtjev za rezervaciju ' + d.ref + ' — ' + lead.name + ' ×' + riders.length + ', ' + bsText_(p.name) + ', ' + fmtDateBs_(arrival),
      htmlBody: ownerEmail_(d, arrival, departure, ss.getUrl(), messageBs)
    });
  }
  if (CONFIG.SEND_AUTO_REPLY) {
    MailApp.sendEmail({
      to: lead.email,
      replyTo: CONFIG.NOTIFY_EMAIL,
      name: CONFIG.BRAND,
      subject: isGerman_(d.lang) ? 'Wir haben deine Buchungsanfrage ' + d.ref + ' erhalten – ' + CONFIG.BRAND
        : isBosnian_(d.lang) ? 'Stigao je tvoj zahtjev za rezervaciju ' + d.ref + ' – ' + CONFIG.BRAND
        : 'We received your booking request ' + d.ref + ' — ' + CONFIG.BRAND,
      htmlBody: (isGerman_(d.lang) ? customerEmailDe_ : isBosnian_(d.lang) ? customerEmailBs_ : customerEmail_)(d, arrival, departure)
    });
  }
}

/* =========================================================================
   Enquiry (quick contact form)
   ========================================================================= */
function handleEnquiry_(ss, d) {
  if (!d.name || !isEmail_(d.email)) throw new Error('Missing name or email');
  var messageBs = isBosnian_(d.lang) ? '' : translateBs_(d.message);
  var sheet = ss.getSheetByName(SHEET.ENQUIRIES);
  sheet.appendRow([
    new Date(), 'Novo', safe_(d.name), safe_(d.email), safe_(d.phone), bs_(d.package), safe_(d.dates),
    safe_(d.riders), bs_(d.level), bs_(d.bike), safe_(d.message), safe_(messageBs), '', bsLang_(d.lang)
  ]);
  formatRow_(sheet, [], [1]);
  if (CONFIG.SEND_NOTIFICATION) {
    MailApp.sendEmail({
      to: CONFIG.NOTIFY_EMAIL,
      replyTo: d.email,
      name: CONFIG.BRAND + ' – web stranica',
      subject: tag_(d.lang) + '✉️ Novi upit — ' + d.name + (d.dates ? ' (' + d.dates + ')' : ''),
      htmlBody: wrap_('Novi upit', table_([
        ['Ime i prezime', d.name], ['Email', d.email], ['Telefon / WhatsApp', d.phone], ['Paket', bsText_(d.package)],
        ['Datumi putovanja', d.dates], ['Broj vozača', d.riders], ['Nivo', bsText_(d.level)], ['Motor', bsText_(d.bike)]
      ].concat(isBosnian_(d.lang) ? [['Poruka', d.message]] : [['Poruka (prijevod)', messageBs], ['Poruka (original)', d.message]], [
        ['Jezik', bsLang_(d.lang) + replyIn_(d.lang)]
      ])) + '<p style="margin-top:18px">Klikni <b>Odgovori</b> (Reply) i poruka ide direktno na ' + esc_(d.email) + '.</p>', 'team')
    });
  }
  if (CONFIG.SEND_ENQUIRY_AUTO_REPLY) {
    var lang = isGerman_(d.lang) ? 'de' : isBosnian_(d.lang) ? 'bs' : 'en';
    var subject = { de: 'Danke für deine Anfrage – ', bs: 'Hvala na upitu – ', en: 'Thank you for your enquiry — ' };
    try {
      MailApp.sendEmail({
        to: d.email,
        replyTo: CONFIG.NOTIFY_EMAIL,
        name: CONFIG.BRAND,
        subject: subject[lang] + CONFIG.BRAND,
        htmlBody: enquiryReply_(d, lang)
      });
    } catch (err) { console.warn('Enquiry auto-reply: ' + err); } // the enquiry itself is already saved and forwarded
  }
}

/* =========================================================================
   Status changes → calendar (installable onEdit trigger, created by setup)
   ========================================================================= */
function onStatusEdit(e) {
  try {
    var range = e.range, sheet = range.getSheet();
    if (sheet.getName() !== SHEET.BOOKINGS || range.getColumn() !== COL.STATUS || range.getRow() < 2) return;
    var row = sheet.getRange(range.getRow(), 1, 1, BOOKING_HEADERS.length).getValues()[0];
    var eventId = row[COL.EVENT - 1];
    if (!eventId) return;
    var ev = getCalendar_().getEventById(eventId);
    if (!ev) return;
    var status = range.getValue() || 'Novo';
    ev.setTitle(eventTitle_(status, row[13], row[9], row[3]));
    var colors = { 'Novo': CalendarApp.EventColor.YELLOW, 'Kontaktirano': CalendarApp.EventColor.ORANGE, 'Potvrđeno': CalendarApp.EventColor.GREEN, 'Otkazano': CalendarApp.EventColor.GRAY, 'Završeno': CalendarApp.EventColor.BLUE };
    if (colors[status]) ev.setColor(colors[status]);
  } catch (err) { console.warn(err); }
}

/* =========================================================================
   One-time setup — run this manually once from the Apps Script editor
   ========================================================================= */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetLocale('en_GB'); // keeps the formulas below valid; dates are formatted as dd.mm.yyyy.
  ss.setSpreadsheetTimeZone(CONFIG.TIMEZONE);
  ensureSheets_(ss);
  buildOverview_(ss);
  var exists = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'onStatusEdit'; });
  if (!exists) ScriptApp.newTrigger('onStatusEdit').forSpreadsheet(ss).onEdit().create();
  if (CONFIG.CREATE_CALENDAR_EVENTS) getCalendar_();
  var first = ss.getSheetByName('Sheet1') || ss.getSheetByName('List1') || ss.getSheetByName('List 1') || ss.getSheetByName('Tabelle1');
  if (first && ss.getSheets().length > 1 && first.getLastRow() === 0) ss.deleteSheet(first);
  var msg = 'Enduro Escape: podešavanje je završeno ✔  Sljedeće: Deploy → New deployment → Web app (vidi SETUP.md).';
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { console.log(msg); } // getUi() is not available when run from the editor
}

function ensureSheets_(ss) {
  makeSheet_(ss, SHEET.BOOKINGS, BOOKING_HEADERS, BOOKING_STATUSES, 3, [7, 8], [1]);
  makeSheet_(ss, SHEET.RIDERS, RIDER_HEADERS, null, 0, [2, 8], []);
  makeSheet_(ss, SHEET.ENQUIRIES, ENQUIRY_HEADERS, ENQUIRY_STATUSES, 2, [], [1]);
}

function makeSheet_(ss, name, headers, statuses, statusCol, dateCols, stampCols) {
  var sh = ss.getSheetByName(name);
  if (sh && sh.getLastRow() > 0) {
    // sheets created by an older version: add any new header columns (e.g. "Jezik")
    var have = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0];
    if (have.length < headers.length) {
      sh.getRange(1, have.length + 1, 1, headers.length - have.length).setValues([headers.slice(have.length)])
        .setFontWeight('bold').setFontColor('#ffffff').setBackground('#0a0a0b');
    }
    return sh;
  }
  if (!sh) sh = ss.insertSheet(name);
  sh.getRange(1, 1, 1, headers.length).setValues([headers])
    .setFontWeight('bold').setFontColor('#ffffff').setBackground('#0a0a0b').setFontFamily('Roboto Condensed');
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 34);
  sh.getRange(1, 1, 1, headers.length).setVerticalAlignment('middle');
  sh.setColumnWidths(1, headers.length, 140);
  dateCols.forEach(function (c) { sh.getRange(2, c, 2000, 1).setNumberFormat('dd.mm.yyyy.'); });
  stampCols.forEach(function (c) { sh.getRange(2, c, 2000, 1).setNumberFormat('dd.mm.yyyy. hh:mm'); });
  if (statuses) {
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(statuses, true).setAllowInvalid(false).build();
    var range = sh.getRange(2, statusCol, 2000, 1);
    range.setDataValidation(rule).setFontWeight('bold');
    var palette = { 'Novo': ['#fff3cd', '#7a5b00'], 'Kontaktirano': ['#ffe0c2', '#8a3d00'], 'Odgovoreno': ['#ffe0c2', '#8a3d00'], 'Potvrđeno': ['#d4f5dd', '#0b6b2b'], 'Rezervisano': ['#d4f5dd', '#0b6b2b'], 'Otkazano': ['#eeeeee', '#777777'], 'Zatvoreno': ['#eeeeee', '#777777'], 'Završeno': ['#dbe8ff', '#1d4ea8'] };
    var rules = statuses.map(function (s) {
      return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(palette[s][0]).setFontColor(palette[s][1]).setRanges([range]).build();
    });
    sh.setConditionalFormatRules(rules);
  }
  if (name === SHEET.BOOKINGS) sh.getRange(2, 24, 2000, 1).setNumberFormat('€#,##0');
  return sh;
}

/** appendRow() gives dates its own format, so the Bosnian one is set again on the new row. */
function formatRow_(sh, dateCols, stampCols) {
  var row = sh.getLastRow();
  dateCols.forEach(function (c) { sh.getRange(row, c).setNumberFormat('dd.mm.yyyy.'); });
  stampCols.forEach(function (c) { sh.getRange(row, c).setNumberFormat('dd.mm.yyyy. hh:mm'); });
}

function buildOverview_(ss) {
  var sh = ss.getSheetByName(SHEET.OVERVIEW) || ss.insertSheet(SHEET.OVERVIEW, 0);
  sh.clear();
  sh.getRange('A1').setValue('ENDURO ESCAPE BOSNIA — PREGLED').setFontSize(16).setFontWeight('bold');
  sh.getRange('A2').setValue('Ažurira se automatski. Status mijenjaš u tabu "Rezervacije" (npr. Potvrđeno / Otkazano).').setFontColor('#777777');
  var kpis = [
    ['Zahtjevi za rezervaciju (svi)', '=COUNTA(Rezervacije!B2:B)'],
    ['Čekaju odgovor (Novo)', '=COUNTIF(Rezervacije!C2:C,"Novo")'],
    ['Potvrđene rezervacije', '=COUNTIF(Rezervacije!C2:C,"Potvrđeno")'],
    ['Potvrđeni vozači', '=SUMIF(Rezervacije!C2:C,"Potvrđeno",Rezervacije!J2:J)'],
    ['Potvrđena vrijednost (€, procjena)', '=SUMIF(Rezervacije!C2:C,"Potvrđeno",Rezervacije!X2:X)'],
    ['Otvoreni upiti', '=COUNTIF(Upiti!B2:B,"Novo")']
  ];
  sh.getRange(4, 1, kpis.length, 1).setValues(kpis.map(function (k) { return [k[0]]; }));
  sh.getRange(4, 2, kpis.length, 1).setFormulas(kpis.map(function (k) { return [k[1]]; }));
  sh.getRange(4, 2, kpis.length, 1).setFontWeight('bold').setFontSize(14).setFontColor('#e1140a');
  sh.getRange(8, 2).setNumberFormat('€#,##0');

  sh.getRange('A11').setValue('NADOLAZEĆI DOLASCI (svi osim otkazanih)').setFontWeight('bold').setBackground('#0a0a0b').setFontColor('#ffffff');
  sh.getRange('A12').setFormula('=IFERROR(QUERY(Rezervacije!A1:AE,"select G, H, C, N, J, K, L, D, X, P where G >= date \'"&TEXT(TODAY(),"yyyy-mm-dd")&"\' and C <> \'Otkazano\' order by G asc",1),"Još nema nadolazećih dolazaka")');
  sh.getRange('A13:B200').setNumberFormat('dd.mm.yyyy.');

  sh.getRange('M11').setValue('POTVRĐENI VOZAČI PO MJESECIMA').setFontWeight('bold').setBackground('#0a0a0b').setFontColor('#ffffff');
  sh.getRange('M12').setFormula('=IFERROR(QUERY(Rezervacije!A1:AE,"select year(G), month(G)+1, sum(J) where C = \'Potvrđeno\' group by year(G), month(G)+1 label year(G) \'Godina\', month(G)+1 \'Mjesec\', sum(J) \'Vozači\'",1),"—")');
  sh.setColumnWidths(1, 16, 130);
  sh.setColumnWidth(1, 220);
  sh.setFrozenRows(2);
}

/* =========================================================================
   Emails
   ========================================================================= */
function ownerEmail_(d, arrival, departure, sheetUrl, messageBs) {
  var p = d.package || {}, x = d.extras || {}, lead = (d.riders || [])[0] || {};
  var html = table_([
    ['Referenca', d.ref], ['Paket', bsText_(p.name) + ' (noćenja: ' + p.nights + ', dana: ' + p.days + ')'],
    ['Dolazak', fmtDateBs_(arrival) + (d.flexible ? ' (fleksibilno)' : '')], ['Odlazak', fmtDateBs_(departure)],
    ['Broj vozača', (d.riders || []).length + ' — vlastiti motori: ' + d.ownBikes + ', u najmu: ' + d.rentalBikes], ['Nivo grupe', bsText_(d.groupLevel)],
    ['Glavni vozač', lead.name], ['Email', lead.email], ['Telefon / WhatsApp', lead.phone], ['Država', bsCountryText_(lead.country)],
    ['Transfer s aerodroma', x.transfer ? bsText_(x.airport) + ' × ' + x.transferPersons : 'Ne'], ['Jednokrevetne sobe', x.singleRooms],
    ['Ručak', x.lunch ? 'Da' : 'Ne'], ['Vinjete preko nas', x.vignettes], ['Aktivnosti', (x.activities || []).map(bsText_).join(', ')],
    ['Procjena', euroDe_(d.estimate ? d.estimate.total : '')], ['Poruka (prijevod)', messageBs], ['Poruka (original)', d.message],
    ['Kako su čuli za nas', bsText_(d.source)], ['Newsletter', d.newsletter ? 'Da' : 'Ne'],
    ['Jezik', bsLang_(d.lang) + replyIn_(d.lang)]
  ]);
  html += '<h3 style="margin:26px 0 8px;font-family:Arial,sans-serif">Vozači</h3>' + ridersTable_(d.riders || []);
  var phone = String(lead.phone || '').replace(/[^\d]/g, '');
  html += '<p style="margin-top:22px">' +
    (phone ? '<a href="https://wa.me/' + phone + '" style="background:#25d366;color:#062b12;padding:10px 16px;text-decoration:none;font-weight:bold;margin-right:8px">WhatsApp ' + esc_(lead.name) + '</a>' : '') +
    '<a href="' + sheetUrl + '" style="background:#0a0a0b;color:#fff;padding:10px 16px;text-decoration:none;font-weight:bold">Otvori tabelu</a></p>';
  return wrap_('Novi zahtjev za rezervaciju', html, 'team');
}

function customerEmail_(d, arrival, departure) {
  var p = d.package || {}, lead = (d.riders || [])[0] || {};
  var first = String(lead.name || '').split(' ')[0];
  var html = '<p>Hi ' + esc_(first) + ',</p>' +
    '<p>Thank you for your booking request — your enduro escape is one step closer! We\'ll check availability and get back to you personally as soon as possible.</p>' +
    table_([
      ['Reference', d.ref], ['Package', p.name + ' (' + p.nights + ' nights / ' + p.days + ' days)'],
      ['Arrival', fmtDate_(arrival) + (d.flexible ? ' (flexible)' : '')], ['Departure', fmtDate_(departure)],
      ['Riders', (d.riders || []).length], ['Estimated total', '€' + (d.estimate ? d.estimate.total : '')]
    ]) +
    '<p style="margin-top:18px"><b>Good to know:</b> this is a booking request — your booking becomes binding once we confirm it in writing. No deposit is required; payment is usually made on arrival at the hotel.</p>' +
    '<p>Questions? Just reply to this email or message us on <a href="' + CONFIG.WHATSAPP_LINK + '">WhatsApp</a> (' + CONFIG.PHONE + ').</p>' +
    '<p style="margin-top:22px">See you on the trails,<br><b>Zaim &amp; Hari</b><br>' + CONFIG.BRAND + '</p>';
  return wrap_('Request received', html, 'en');
}

function customerEmailDe_(d, arrival, departure) {
  var p = d.package || {}, lead = (d.riders || [])[0] || {};
  var first = String(lead.name || '').split(' ')[0];
  var html = '<p>Hallo ' + esc_(first) + ',</p>' +
    '<p>vielen Dank für deine Buchungsanfrage – deine Enduro-Auszeit in Bosnien rückt näher! Wir prüfen die Verfügbarkeit und melden uns so schnell wie möglich persönlich bei dir.</p>' +
    table_([
      ['Referenz', d.ref], ['Paket', p.ridingDays + ' Fahrtage (' + p.nights + ' Nächte / ' + p.days + ' Tage)'],
      ['Anreise', fmtDateDe_(arrival) + (d.flexible ? ' (flexibel)' : '')], ['Abreise', fmtDateDe_(departure)],
      ['Fahrer', (d.riders || []).length], ['Voraussichtlicher Gesamtpreis', euroDe_(d.estimate ? d.estimate.total : '')]
    ]) +
    '<p style="margin-top:18px"><b>Gut zu wissen:</b> Dies ist eine Buchungsanfrage – verbindlich wird deine Buchung erst mit unserer schriftlichen Bestätigung. Eine Anzahlung ist nicht nötig; bezahlt wird in der Regel bei Ankunft im Hotel.</p>' +
    '<p>Fragen? Antworte einfach auf diese E-Mail oder schreib uns auf <a href="' + CONFIG.WHATSAPP_LINK + '">WhatsApp</a> (' + CONFIG.PHONE + ').</p>' +
    '<p style="margin-top:22px">Wir sehen uns auf den Trails,<br><b>Zaim &amp; Hari</b><br>' + CONFIG.BRAND + '</p>';
  return wrap_('Anfrage erhalten', html, 'de');
}

function customerEmailBs_(d, arrival, departure) {
  var p = d.package || {}, lead = (d.riders || [])[0] || {};
  var first = String(lead.name || '').split(' ')[0];
  var html = '<p>Zdravo ' + esc_(first) + ',</p>' +
    '<p>hvala na zahtjevu za rezervaciju, tvoja enduro avantura je korak bliže! Provjeravamo ima li mjesta u tvom terminu i javljamo ti se lično što prije.</p>' +
    table_([
      ['Broj zahtjeva', d.ref], ['Paket', p.ridingDays + ' dana vožnje (' + p.nights + ' noćenja / ' + p.days + ' dana)'],
      ['Dolazak', fmtDateBs_(arrival) + (d.flexible ? ' (fleksibilno)' : '')], ['Odlazak', fmtDateBs_(departure)],
      ['Broj vozača', (d.riders || []).length], ['Procijenjeni iznos', euroDe_(d.estimate ? d.estimate.total : '')]
    ]) +
    '<p style="margin-top:18px"><b>Dobro je znati:</b> ovo je zahtjev za rezervaciju, a rezervacija postaje obavezujuća tek kad je potvrdimo pismeno. Akontacija nije potrebna, plaća se obično po dolasku u hotel.</p>' +
    '<p>Imaš pitanje? Samo odgovori na ovaj email ili nam piši na <a href="' + CONFIG.WHATSAPP_LINK + '">WhatsApp</a> (' + CONFIG.PHONE + ').</p>' +
    '<p style="margin-top:22px">Vidimo se na stazi,<br><b>Zaim i Hari</b><br>' + CONFIG.BRAND + '</p>';
  return wrap_('Zahtjev je stigao', html, 'bs');
}

/* Thank-you email for a quick enquiry. Only the dropdown choices are repeated back:
   free text (message, dates) is never echoed, so the form can't be used to send
   someone else's words to a stranger's inbox. */
var ENQ_DE = {
  'Not sure yet': 'Noch unsicher', '3 Riding Days': '3 Fahrtage', '4 Riding Days': '4 Fahrtage', '5 Riding Days': '5 Fahrtage',
  'Beginner': 'Anfänger', 'Intermediate': 'Fortgeschritten', 'Hard Enduro': 'Hard Enduro', 'Mixed group': 'Gemischte Gruppe',
  'Own motorcycle': 'Eigenes Motorrad', 'Rental motorcycle': 'Mietmotorrad'
};
var ENQ_BS = {
  'Not sure yet': 'Još ne znam', '3 Riding Days': '3 dana vožnje', '4 Riding Days': '4 dana vožnje', '5 Riding Days': '5 dana vožnje',
  'Beginner': 'Početni', 'Intermediate': 'Srednji', 'Hard Enduro': 'Hard enduro', 'Mixed group': 'Mješovita grupa',
  'Own motorcycle': 'Svoj motor', 'Rental motorcycle': 'Motor u najam'
};
var ENQ_ALLOWED = {
  package: ['Not sure yet', '3 Riding Days', '4 Riding Days', '5 Riding Days'],
  riders: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'],
  level: ['Beginner', 'Intermediate', 'Hard Enduro', 'Mixed group'],
  bike: ['Own motorcycle', 'Rental motorcycle', 'Mixed group', 'Not sure yet']
};
/* lang: 'de', 'bs' or 'en' */
function enquiryReply_(d, lang) {
  var de = lang === 'de', bs = lang === 'bs', words = de ? ENQ_DE : bs ? ENQ_BS : {};
  var pick = function (k) { var v = String(d[k] == null ? '' : d[k]); return ENQ_ALLOWED[k].indexOf(v) >= 0 ? (words[v] || v) : ''; };
  var first = String(d.name || '').trim().split(/\s+/)[0].slice(0, 30);
  var rows = (de
    ? [['Paket', pick('package')], ['Fahrer', pick('riders')], ['Fahrniveau', pick('level')], ['Motorrad', pick('bike')]]
    : bs
    ? [['Paket', pick('package')], ['Broj vozača', pick('riders')], ['Nivo vožnje', pick('level')], ['Motor', pick('bike')]]
    : [['Package', pick('package')], ['Riders', pick('riders')], ['Riding level', pick('level')], ['Motorcycle', pick('bike')]]
  ).filter(function (r) { return r[1]; });
  var wa = '<a href="' + CONFIG.WHATSAPP_LINK + '">WhatsApp</a> (' + CONFIG.PHONE + ')';
  var html = de
    ? '<p>Hallo ' + esc_(first) + ',</p>' +
      '<p>vielen Dank für dein Interesse an einem Enduro-Urlaub bei uns in Bosnien – wir freuen uns sehr, dass du dich gemeldet hast!</p>' +
      '<p>Deine Anfrage ist gut bei uns angekommen. Wir melden uns so schnell wie möglich persönlich bei dir. Jede Nachricht lesen und beantworten wir selbst – du hörst also direkt von einem von uns.</p>' +
      (rows.length ? '<p style="margin-top:18px">Hier noch einmal kurz deine Angaben:</p>' + table_(rows) : '') +
      '<p style="margin-top:18px">Möchtest du noch etwas ergänzen? Antworte einfach auf diese E-Mail. Wenn es eilt, erreichst du uns auch jederzeit auf ' + wa + '.</p>' +
      '<p style="margin-top:22px">Wir freuen uns darauf, mit dir zu fahren!<br><br>Viele Grüße<br><b>Zaim &amp; Hari</b><br>' + CONFIG.BRAND + '</p>' +
      '<p style="margin-top:26px;font-size:12px;color:#888">Du erhältst diese E-Mail, weil über unsere Website eine Anfrage mit dieser Adresse gesendet wurde. Falls das nicht du warst, kannst du sie einfach ignorieren.</p>'
    : bs
    ? '<p>Zdravo ' + esc_(first) + ',</p>' +
      '<p>hvala na interesovanju za enduro kod nas u Bosni i Hercegovini. Drago nam je da nam pišeš!</p>' +
      '<p>Tvoj upit je stigao i javljamo ti se lično što prije. Svaku poruku čitamo i na nju odgovaramo sami, bez posrednika.</p>' +
      (rows.length ? '<p style="margin-top:18px">Ukratko, ovo smo dobili:</p>' + table_(rows) : '') +
      '<p style="margin-top:18px">Želiš nešto dodati? Samo odgovori na ovaj email. Ako je hitno, tu smo i na ' + wa + '.</p>' +
      '<p style="margin-top:22px">Vidimo se na stazi!<br><br>Lijep pozdrav,<br><b>Zaim i Hari</b><br>' + CONFIG.BRAND + '</p>' +
      '<p style="margin-top:26px;font-size:12px;color:#888">Ovaj email stiže jer je s naše stranice poslan upit s tvojom adresom. Ako upit nije tvoj, slobodno zanemari ovu poruku.</p>'
    : '<p>Hi ' + esc_(first) + ',</p>' +
      '<p>Thank you so much for your interest in an enduro holiday with us in Bosnia — we\'re really glad you got in touch!</p>' +
      '<p>We have received your enquiry and will get back to you personally as soon as possible. We read and answer every message ourselves, so you\'ll hear directly from one of us.</p>' +
      (rows.length ? '<p style="margin-top:18px">Here\'s a quick summary of what you sent us:</p>' + table_(rows) : '') +
      '<p style="margin-top:18px">If there\'s anything you\'d like to add, simply reply to this email. If it\'s urgent, you can also reach us any time on ' + wa + '.</p>' +
      '<p style="margin-top:22px">We look forward to riding with you!<br><br>Kind regards,<br><b>Zaim &amp; Hari</b><br>' + CONFIG.BRAND + '</p>' +
      '<p style="margin-top:26px;font-size:12px;color:#888">You are receiving this email because an enquiry was sent from our website using this address. If this wasn\'t you, you can simply ignore it.</p>';
  return wrap_(de ? 'Vielen Dank!' : bs ? 'Hvala!' : 'Thank you!', html, lang);
}

/* lang: 'de', 'bs' or 'en' for customers, 'team' for our own notifications (Bosnian) */
function wrap_(title, inner, lang) {
  var home = lang === 'de' ? '/de/' : lang === 'bs' ? '/bs/' : '/';
  var foot = { team: 'Automatska obavijest s web stranice.', de: 'Motorrad einpacken. Sorgen vergessen. Ab nach Bosnien.',
               bs: 'Dovezi motor. Ostavi brige. Pobjegni na planinu.' }[lang] || 'Bring your bike. Leave your worries. Escape to Bosnia.';
  return '<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#111">' +
    '<div style="background:#0a0a0b;color:#fff;padding:22px 26px;border-bottom:4px solid #e1140a">' +
    (CONFIG.LOGO_URL
      ? '<a href="' + CONFIG.WEBSITE + home + '" style="text-decoration:none"><img src="' + CONFIG.LOGO_URL + '" width="200" alt="ENDURO ESCAPE BOSNIA" style="display:block;width:200px;max-width:100%;height:auto;border:0;color:#e1140a;font-size:14px;font-weight:bold;letter-spacing:3px"></a>'
      : '<div style="font-size:12px;letter-spacing:3px;color:#e1140a;font-weight:bold">ENDURO ESCAPE BOSNIA</div>') +
    '<div style="font-size:24px;font-weight:bold;margin-top:12px;text-transform:uppercase">' + esc_(title) + '</div></div>' +
    '<div style="padding:24px 26px;background:#fff;font-size:15px;line-height:1.55">' + inner + '</div>' +
    '<div style="padding:16px 26px;background:#f2f1ed;font-size:12px;color:#666">' + foot + '</div></div>';
}
function table_(rows) {
  return '<table style="width:100%;border-collapse:collapse;font-size:14px">' + rows.map(function (r) {
    return '<tr><td style="padding:7px 10px;border-bottom:1px solid #eee;color:#666;width:38%">' + esc_(r[0]) + '</td><td style="padding:7px 10px;border-bottom:1px solid #eee;font-weight:bold">' + esc_(r[1] == null || r[1] === '' ? '—' : r[1]) + '</td></tr>';
  }).join('') + '</table>';
}
function ridersTable_(riders) {
  var head = ['#', 'Ime', 'Država', 'Nivo', 'Motor', 'Kaciga', 'Čizme', 'Željeni motor / model'];
  return '<table style="width:100%;border-collapse:collapse;font-size:13px"><tr>' + head.map(function (h) { return '<th style="text-align:left;padding:6px 8px;background:#0a0a0b;color:#fff">' + h + '</th>'; }).join('') + '</tr>' +
    riders.map(function (r, i) {
      var cells = [i + 1, r.name, bsCountryText_(r.country), bsText_(r.level), r.bike === 'rental' ? 'Najam' : 'Vlastiti', r.bike === 'rental' ? r.helmet : '', r.bike === 'rental' ? r.boots : '', r.bike === 'rental' ? bsText_(r.engine) : r.bikeModel];
      return '<tr>' + cells.map(function (c) { return '<td style="padding:6px 8px;border-bottom:1px solid #eee">' + esc_(c || '—') + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
}
function bookingText_(d, messageBs) {
  var lead = (d.riders || [])[0] || {}, x = d.extras || {};
  return [
    'Referenca: ' + d.ref, 'Glavni vozač: ' + lead.name + ' · ' + lead.email + ' · ' + lead.phone,
    'Broj vozača: ' + (d.riders || []).length + ' (vlastiti motori: ' + d.ownBikes + ', u najmu: ' + d.rentalBikes + ') · ' + bsText_(d.groupLevel),
    'Vozači: ' + (d.riders || []).map(function (r) { return r.name + (r.bike === 'rental' ? ' [najam, kaciga ' + r.helmet + ', čizme ' + r.boots + ']' : ''); }).join(', '),
    'Transfer: ' + (x.transfer ? bsText_(x.airport) + ' × ' + x.transferPersons : 'Ne') + ' · Jednokrevetne sobe: ' + (x.singleRooms || 0),
    'Procjena: ' + euroDe_(d.estimate ? d.estimate.total : ''), messageBs || d.message ? 'Poruka: ' + (messageBs || d.message) : ''
  ].join('\n');
}

/* =========================================================================
   Helpers
   ========================================================================= */
function getCalendar_() {
  var cals = CalendarApp.getCalendarsByName(CONFIG.CALENDAR_NAME);
  if (cals.length) return cals[0];
  var old = CalendarApp.getCalendarsByName(CONFIG.OLD_CALENDAR_NAME);
  if (old.length) return old[0].setName(CONFIG.CALENDAR_NAME);
  return CalendarApp.createCalendar(CONFIG.CALENDAR_NAME, { color: CalendarApp.Color.RED });
}
function eventTitle_(status, name, riders, pkg) {
  return '🏍 [' + String(status).toUpperCase() + '] ' + name + ' ×' + riders + ' · ' + pkg;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function toDate_(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0) : null;
}
function fmtDate_(d) { return d ? Utilities.formatDate(d, CONFIG.TIMEZONE, 'EEE, d MMM yyyy') : '—'; }
var DE_DAYS = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
var DE_MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
var BS_DAYS = ['ned', 'pon', 'uto', 'sri', 'čet', 'pet', 'sub'];
var BS_MONTHS = ['januar', 'februar', 'mart', 'april', 'maj', 'juni', 'juli', 'august', 'septembar', 'oktobar', 'novembar', 'decembar'];
function fmtDateBs_(d) { return d ? BS_DAYS[d.getDay()] + ', ' + d.getDate() + '. ' + BS_MONTHS[d.getMonth()] + ' ' + d.getFullYear() + '.' : '—'; }
function fmtDateDe_(d) { return d ? DE_DAYS[d.getDay()] + ', ' + d.getDate() + '. ' + DE_MONTHS[d.getMonth()] + ' ' + d.getFullYear() : '—'; }
function euroDe_(n) { return n === '' || n == null ? '—' : String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; }
function isGerman_(lang) { return String(lang || '').toLowerCase().slice(0, 2) === 'de'; }
function isBosnian_(lang) { return String(lang || '').toLowerCase().slice(0, 2) === 'bs'; }
function tag_(lang) { return isGerman_(lang) ? '[DE] ' : isBosnian_(lang) ? '[BS] ' : ''; }
function replyIn_(lang) { return ' — odgovori na ' + (isGerman_(lang) ? 'njemačkom' : isBosnian_(lang) ? 'bosanskom' : 'engleskom'); }
/** Fixed website answer in Bosnian; anything unknown stays as the customer sent it. */
function bsText_(v) { v = String(v == null ? '' : v).trim(); return Object.prototype.hasOwnProperty.call(BS, v) ? BS[v] : v; }
function bsCountryText_(v) {
  v = String(v == null ? '' : v).trim();
  var s = v.toLowerCase();
  for (var name in BS_COUNTRY) if (BS_COUNTRY[name].some(function (n) { return n.toLowerCase() === s; })) return name;
  return v;
}
/** The same two, cleaned for the spreadsheet. */
function bs_(v) { return safe_(bsText_(v)); }
function bsCountry_(v) { return safe_(bsCountryText_(v)); }
function bsLang_(lang) { return isGerman_(lang) ? 'Njemački' : isBosnian_(lang) ? 'Bosanski' : 'Engleski'; }
/** Automatic Bosnian translation of a free-text message. The original is always kept next to it. */
function translateBs_(v) {
  var s = String(v == null ? '' : v).trim().slice(0, 2000);
  if (!s) return '';
  try { return LanguageApp.translate(s, '', 'bs'); } catch (err) { console.warn('Translate: ' + err); return ''; }
}
function num_(v) { var n = Number(v); return isFinite(n) ? n : 0; }
function isEmail_(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '')); }
/** Clean user text: trim, limit length, and block spreadsheet formula injection. */
function safe_(v) {
  var s = String(v == null ? '' : v).trim().slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function esc_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}
