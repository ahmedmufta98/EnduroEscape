/**
 * ENDURO ESCAPE BOSNIA — Google Sheets "database" for bookings & enquiries
 * ------------------------------------------------------------------------
 * Paste this file into: Google Sheet → Extensions → Apps Script.
 * Then run setup() once and deploy as a Web App (see SETUP.md).
 *
 * What it does on every booking request from the website:
 *   1. adds a row to "Bookings" (one per request) and "Riders" (one per rider)
 *   2. emails you a notification (reply goes straight to the customer)
 *   3. sends the customer an automatic "we received your request" email
 *      (in German when the request came from the German site, otherwise English)
 *   4. creates an all-day event in a "Enduro Escape – Bookings" Google Calendar
 * On every quick enquiry (contact form on the home page) it adds a row to
 * "Enquiries", emails you, and sends the customer a short thank-you email
 * in the language of the page they used (German or English).
 * Changing the Status dropdown (New → Confirmed …) updates the calendar event.
 */

var CONFIG = {
  NOTIFY_EMAIL: 'info@enduro-escape.com',   // where new requests are sent
  SEND_NOTIFICATION: true,
  SEND_AUTO_REPLY: true,              // "we received your booking request" email to the customer
  SEND_ENQUIRY_AUTO_REPLY: true,      // "thank you for your enquiry" email to the customer
  CREATE_CALENDAR_EVENTS: true,
  CALENDAR_NAME: 'Enduro Escape – Bookings',
  BRAND: 'Enduro Escape Bosnia',
  PHONE: '+387 61 243 230',
  WHATSAPP_LINK: 'https://wa.me/38761243230',
  WEBSITE: 'https://www.enduro-escape.com',
  // Logo at the top of every e-mail. Shows once the website is online at WEBSITE (until then: alt text).
  LOGO_URL: 'https://www.enduro-escape.com/assets/img/brand/logo-email.jpg',
  TIMEZONE: 'Europe/Sarajevo'
};

var SHEET = { BOOKINGS: 'Bookings', RIDERS: 'Riders', ENQUIRIES: 'Enquiries', OVERVIEW: 'Overview' };

var BOOKING_HEADERS = [
  'Received', 'Ref', 'Status', 'Package', 'Riding days', 'Nights', 'Arrival', 'Departure', 'Flexible dates',
  'Riders', 'Own bikes', 'Rental bikes', 'Group level', 'Lead rider', 'Email', 'Phone / WhatsApp', 'Country',
  'Airport transfer', 'Transfer persons', 'Single rooms', 'Lunch', 'Vignettes via us', 'Activities',
  'Estimate (€)', 'Message', 'Heard about us', 'Newsletter', 'Internal notes', 'Calendar event ID', 'Language'
];
var RIDER_HEADERS = [
  'Ref', 'Arrival', 'Rider #', 'Name', 'Email', 'Phone / WhatsApp', 'Country', 'Date of birth', 'Level',
  'Motorcycle', 'Helmet', 'Boots (EU)', 'Engine preference', 'Own bike (make & model)', 'Lead rider'
];
var ENQUIRY_HEADERS = [
  'Received', 'Status', 'Name', 'Email', 'Phone / WhatsApp', 'Package', 'Travel dates', 'Riders', 'Level',
  'Motorcycle', 'Message', 'Internal notes', 'Language'
];
var BOOKING_STATUSES = ['New', 'Contacted', 'Confirmed', 'Cancelled', 'Completed'];
var ENQUIRY_STATUSES = ['New', 'Replied', 'Booked', 'Closed'];
var COL = { STATUS: 3, ARRIVAL: 7, EVENT: 29 }; // 1-based columns in "Bookings"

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
  var de = isGerman_(d.lang);
  var sheet = ss.getSheetByName(SHEET.BOOKINGS);

  sheet.appendRow([
    new Date(), safe_(d.ref), 'New', safe_(p.name), num_(p.ridingDays), num_(p.nights), arrival || '', departure || '',
    d.flexible ? 'Yes' : 'No', riders.length, num_(d.ownBikes), num_(d.rentalBikes), safe_(d.groupLevel),
    safe_(lead.name), safe_(lead.email), safe_(lead.phone), safe_(lead.country),
    x.transfer ? safe_(x.airport) : 'No', num_(x.transferPersons), num_(x.singleRooms), x.lunch ? 'Yes' : 'No',
    num_(x.vignettes), safe_((x.activities || []).join(', ')), num_(d.estimate && d.estimate.total),
    safe_(d.message), safe_(d.source), d.newsletter ? 'Yes' : 'No', '', '', langLabel_(d.lang)
  ]);
  var rowIndex = sheet.getLastRow();

  var rSheet = ss.getSheetByName(SHEET.RIDERS);
  riders.forEach(function (r, i) {
    rSheet.appendRow([
      safe_(d.ref), arrival || '', i + 1, safe_(r.name), safe_(i === 0 ? r.email : ''), safe_(i === 0 ? r.phone : ''),
      safe_(r.country), toDate_(r.dob) || '', safe_(r.level), r.bike === 'rental' ? 'Rental' : 'Own',
      safe_(r.bike === 'rental' ? r.helmet : ''), safe_(r.bike === 'rental' ? r.boots : ''),
      safe_(r.bike === 'rental' ? r.engine : ''), safe_(r.bike === 'own' ? r.bikeModel : ''), i === 0 ? 'Yes' : ''
    ]);
  });

  if (CONFIG.CREATE_CALENDAR_EVENTS && arrival && departure) {
    try {
      var cal = getCalendar_();
      var end = new Date(departure.getTime()); end.setDate(end.getDate() + 1); // all-day end is exclusive
      var ev = cal.createAllDayEvent(eventTitle_('New', lead.name, riders.length, p.name), arrival, end, {
        description: bookingText_(d, arrival, departure) + '\n\nSheet: ' + ss.getUrl()
      });
      sheet.getRange(rowIndex, COL.EVENT).setValue(ev.getId());
    } catch (err) { console.warn('Calendar: ' + err); }
  }

  if (CONFIG.SEND_NOTIFICATION) {
    MailApp.sendEmail({
      to: CONFIG.NOTIFY_EMAIL,
      replyTo: lead.email,
      name: CONFIG.BRAND + ' website',
      subject: (de ? '[DE] ' : '') + '🏍 New booking request ' + d.ref + ' — ' + lead.name + ' ×' + riders.length + ', ' + p.name + ', ' + fmtDate_(arrival),
      htmlBody: ownerEmail_(d, arrival, departure, ss.getUrl())
    });
  }
  if (CONFIG.SEND_AUTO_REPLY) {
    MailApp.sendEmail({
      to: lead.email,
      replyTo: CONFIG.NOTIFY_EMAIL,
      name: CONFIG.BRAND,
      subject: de ? 'Wir haben deine Buchungsanfrage ' + d.ref + ' erhalten – ' + CONFIG.BRAND
                  : 'We received your booking request ' + d.ref + ' — ' + CONFIG.BRAND,
      htmlBody: de ? customerEmailDe_(d, arrival, departure) : customerEmail_(d, arrival, departure)
    });
  }
}

/* =========================================================================
   Enquiry (quick contact form)
   ========================================================================= */
function handleEnquiry_(ss, d) {
  if (!d.name || !isEmail_(d.email)) throw new Error('Missing name or email');
  ss.getSheetByName(SHEET.ENQUIRIES).appendRow([
    new Date(), 'New', safe_(d.name), safe_(d.email), safe_(d.phone), safe_(d.package), safe_(d.dates),
    safe_(d.riders), safe_(d.level), safe_(d.bike), safe_(d.message), '', langLabel_(d.lang)
  ]);
  if (CONFIG.SEND_NOTIFICATION) {
    MailApp.sendEmail({
      to: CONFIG.NOTIFY_EMAIL,
      replyTo: d.email,
      name: CONFIG.BRAND + ' website',
      subject: (isGerman_(d.lang) ? '[DE] ' : '') + '✉️ New enquiry — ' + d.name + (d.dates ? ' (' + d.dates + ')' : ''),
      htmlBody: wrap_('New enquiry', table_([
        ['Name', d.name], ['Email', d.email], ['Phone / WhatsApp', d.phone], ['Package', d.package],
        ['Travel dates', d.dates], ['Riders', d.riders], ['Level', d.level], ['Motorcycle', d.bike], ['Message', d.message], ['Language', langLabel_(d.lang)]
      ]) + '<p style="margin-top:18px">Just hit <b>Reply</b> to answer ' + esc_(d.name) + ' directly' + (isGerman_(d.lang) ? ' (sent from the German site — reply in German)' : '') + '.</p>')
    });
  }
  if (CONFIG.SEND_ENQUIRY_AUTO_REPLY) {
    var de = isGerman_(d.lang);
    try {
      MailApp.sendEmail({
        to: d.email,
        replyTo: CONFIG.NOTIFY_EMAIL,
        name: CONFIG.BRAND,
        subject: de ? 'Danke für deine Anfrage – ' + CONFIG.BRAND : 'Thank you for your enquiry — ' + CONFIG.BRAND,
        htmlBody: enquiryReply_(d, de)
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
    var status = String(range.getValue() || 'New');
    ev.setTitle(eventTitle_(status, row[13], row[9], row[3]));
    var colors = { New: CalendarApp.EventColor.YELLOW, Contacted: CalendarApp.EventColor.ORANGE, Confirmed: CalendarApp.EventColor.GREEN, Cancelled: CalendarApp.EventColor.GRAY, Completed: CalendarApp.EventColor.BLUE };
    if (colors[status]) ev.setColor(colors[status]);
  } catch (err) { console.warn(err); }
}

/* =========================================================================
   One-time setup — run this manually once from the Apps Script editor
   ========================================================================= */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(CONFIG.TIMEZONE);
  ensureSheets_(ss);
  buildOverview_(ss);
  var exists = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'onStatusEdit'; });
  if (!exists) ScriptApp.newTrigger('onStatusEdit').forSpreadsheet(ss).onEdit().create();
  if (CONFIG.CREATE_CALENDAR_EVENTS) getCalendar_();
  var first = ss.getSheetByName('Sheet1') || ss.getSheetByName('List 1') || ss.getSheetByName('Tabelle1');
  if (first && ss.getSheets().length > 1 && first.getLastRow() === 0) ss.deleteSheet(first);
  var msg = 'Enduro Escape: setup complete ✔  Next: Deploy → New deployment → Web app (see SETUP.md).';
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
    // sheets created by an older version: add any new header columns (e.g. "Language")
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
  dateCols.forEach(function (c) { sh.getRange(2, c, 2000, 1).setNumberFormat('ddd, dd.mm.yyyy'); });
  stampCols.forEach(function (c) { sh.getRange(2, c, 2000, 1).setNumberFormat('dd.mm.yyyy hh:mm'); });
  if (statuses) {
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(statuses, true).setAllowInvalid(false).build();
    var range = sh.getRange(2, statusCol, 2000, 1);
    range.setDataValidation(rule).setFontWeight('bold');
    var palette = { New: ['#fff3cd', '#7a5b00'], Contacted: ['#ffe0c2', '#8a3d00'], Replied: ['#ffe0c2', '#8a3d00'], Confirmed: ['#d4f5dd', '#0b6b2b'], Booked: ['#d4f5dd', '#0b6b2b'], Cancelled: ['#eeeeee', '#777777'], Closed: ['#eeeeee', '#777777'], Completed: ['#dbe8ff', '#1d4ea8'] };
    var rules = statuses.map(function (s) {
      return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(palette[s][0]).setFontColor(palette[s][1]).setRanges([range]).build();
    });
    sh.setConditionalFormatRules(rules);
  }
  if (name === SHEET.BOOKINGS) sh.getRange(2, 24, 2000, 1).setNumberFormat('€#,##0');
  return sh;
}

function buildOverview_(ss) {
  var sh = ss.getSheetByName(SHEET.OVERVIEW) || ss.insertSheet(SHEET.OVERVIEW, 0);
  sh.clear();
  sh.getRange('A1').setValue('ENDURO ESCAPE BOSNIA — OVERVIEW').setFontSize(16).setFontWeight('bold');
  sh.getRange('A2').setValue('Updates automatically. Change the Status in "Bookings" to Confirmed / Cancelled.').setFontColor('#777777');
  var kpis = [
    ['Booking requests (all)', '=COUNTA(Bookings!B2:B)'],
    ['Waiting for reply (New)', '=COUNTIF(Bookings!C2:C,"New")'],
    ['Confirmed bookings', '=COUNTIF(Bookings!C2:C,"Confirmed")'],
    ['Confirmed riders', '=SUMIF(Bookings!C2:C,"Confirmed",Bookings!J2:J)'],
    ['Confirmed value (€, estimate)', '=SUMIF(Bookings!C2:C,"Confirmed",Bookings!X2:X)'],
    ['Open enquiries', '=COUNTIF(Enquiries!B2:B,"New")']
  ];
  sh.getRange(4, 1, kpis.length, 1).setValues(kpis.map(function (k) { return [k[0]]; }));
  sh.getRange(4, 2, kpis.length, 1).setFormulas(kpis.map(function (k) { return [k[1]]; }));
  sh.getRange(4, 2, kpis.length, 1).setFontWeight('bold').setFontSize(14).setFontColor('#e1140a');
  sh.getRange(8, 2).setNumberFormat('€#,##0');

  sh.getRange('A11').setValue('UPCOMING ARRIVALS (all except Cancelled)').setFontWeight('bold').setBackground('#0a0a0b').setFontColor('#ffffff');
  sh.getRange('A12').setFormula('=IFERROR(QUERY(Bookings!A1:AD,"select G, H, C, N, J, K, L, D, X, P where G >= date \'"&TEXT(TODAY(),"yyyy-mm-dd")&"\' and C <> \'Cancelled\' order by G asc",1),"No upcoming arrivals yet")');
  sh.getRange('A13:B200').setNumberFormat('ddd, dd.mm.yyyy');

  sh.getRange('M11').setValue('CONFIRMED RIDERS PER MONTH').setFontWeight('bold').setBackground('#0a0a0b').setFontColor('#ffffff');
  sh.getRange('M12').setFormula('=IFERROR(QUERY(Bookings!A1:AD,"select year(G), month(G)+1, sum(J) where C = \'Confirmed\' group by year(G), month(G)+1 label year(G) \'Year\', month(G)+1 \'Month\', sum(J) \'Riders\'",1),"—")');
  sh.setColumnWidths(1, 16, 130);
  sh.setColumnWidth(1, 220);
  sh.setFrozenRows(2);
}

/* =========================================================================
   Emails
   ========================================================================= */
function ownerEmail_(d, arrival, departure, sheetUrl) {
  var p = d.package || {}, x = d.extras || {}, lead = (d.riders || [])[0] || {};
  var html = table_([
    ['Reference', d.ref], ['Package', p.name + ' (' + p.nights + ' nights / ' + p.days + ' days)'],
    ['Arrival', fmtDate_(arrival) + (d.flexible ? ' (flexible)' : '')], ['Departure', fmtDate_(departure)],
    ['Riders', (d.riders || []).length + ' — ' + d.ownBikes + ' own, ' + d.rentalBikes + ' rental'], ['Group level', d.groupLevel],
    ['Lead rider', lead.name], ['Email', lead.email], ['Phone / WhatsApp', lead.phone], ['Country', lead.country],
    ['Airport transfer', x.transfer ? x.airport + ' × ' + x.transferPersons : 'No'], ['Single rooms', x.singleRooms],
    ['Lunch', x.lunch ? 'Yes' : 'No'], ['Vignettes via us', x.vignettes], ['Activities', (x.activities || []).join(', ')],
    ['Estimate', '€' + (d.estimate ? d.estimate.total : '')], ['Message', d.message], ['Heard about us', d.source], ['Newsletter', d.newsletter ? 'Yes' : 'No'],
    ['Language', langLabel_(d.lang) + (isGerman_(d.lang) ? ' — reply in German' : '')]
  ]);
  html += '<h3 style="margin:26px 0 8px;font-family:Arial,sans-serif">Riders</h3>' + ridersTable_(d.riders || []);
  var phone = String(lead.phone || '').replace(/[^\d]/g, '');
  html += '<p style="margin-top:22px">' +
    (phone ? '<a href="https://wa.me/' + phone + '" style="background:#25d366;color:#062b12;padding:10px 16px;text-decoration:none;font-weight:bold;margin-right:8px">WhatsApp ' + esc_(lead.name) + '</a>' : '') +
    '<a href="' + sheetUrl + '" style="background:#0a0a0b;color:#fff;padding:10px 16px;text-decoration:none;font-weight:bold">Open bookings sheet</a></p>';
  return wrap_('New booking request', html);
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
  return wrap_('Request received', html);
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
  return wrap_('Anfrage erhalten', html, true);
}

/* Thank-you email for a quick enquiry. Only the dropdown choices are repeated back:
   free text (message, dates) is never echoed, so the form can't be used to send
   someone else's words to a stranger's inbox. */
var ENQ_DE = {
  'Not sure yet': 'Noch unsicher', '3 Riding Days': '3 Fahrtage', '4 Riding Days': '4 Fahrtage', '5 Riding Days': '5 Fahrtage',
  'Beginner': 'Anfänger', 'Intermediate': 'Fortgeschritten', 'Hard Enduro': 'Hard Enduro', 'Mixed group': 'Gemischte Gruppe',
  'Own motorcycle': 'Eigenes Motorrad', 'Rental motorcycle': 'Mietmotorrad'
};
var ENQ_ALLOWED = {
  package: ['Not sure yet', '3 Riding Days', '4 Riding Days', '5 Riding Days'],
  riders: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'],
  level: ['Beginner', 'Intermediate', 'Hard Enduro', 'Mixed group'],
  bike: ['Own motorcycle', 'Rental motorcycle', 'Mixed group', 'Not sure yet']
};
function enquiryReply_(d, de) {
  var pick = function (k) { var v = String(d[k] == null ? '' : d[k]); return ENQ_ALLOWED[k].indexOf(v) >= 0 ? (de ? (ENQ_DE[v] || v) : v) : ''; };
  var first = String(d.name || '').trim().split(/\s+/)[0].slice(0, 30);
  var rows = (de
    ? [['Paket', pick('package')], ['Fahrer', pick('riders')], ['Fahrniveau', pick('level')], ['Motorrad', pick('bike')]]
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
    : '<p>Hi ' + esc_(first) + ',</p>' +
      '<p>Thank you so much for your interest in an enduro holiday with us in Bosnia — we\'re really glad you got in touch!</p>' +
      '<p>We have received your enquiry and will get back to you personally as soon as possible. We read and answer every message ourselves, so you\'ll hear directly from one of us.</p>' +
      (rows.length ? '<p style="margin-top:18px">Here\'s a quick summary of what you sent us:</p>' + table_(rows) : '') +
      '<p style="margin-top:18px">If there\'s anything you\'d like to add, simply reply to this email. If it\'s urgent, you can also reach us any time on ' + wa + '.</p>' +
      '<p style="margin-top:22px">We look forward to riding with you!<br><br>Kind regards,<br><b>Zaim &amp; Hari</b><br>' + CONFIG.BRAND + '</p>' +
      '<p style="margin-top:26px;font-size:12px;color:#888">You are receiving this email because an enquiry was sent from our website using this address. If this wasn\'t you, you can simply ignore it.</p>';
  return wrap_(de ? 'Vielen Dank!' : 'Thank you!', html, de);
}

function wrap_(title, inner, de) {
  return '<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#111">' +
    '<div style="background:#0a0a0b;color:#fff;padding:22px 26px;border-bottom:4px solid #e1140a">' +
    (CONFIG.LOGO_URL
      ? '<a href="' + CONFIG.WEBSITE + (de ? '/de/' : '/') + '" style="text-decoration:none"><img src="' + CONFIG.LOGO_URL + '" width="200" alt="ENDURO ESCAPE BOSNIA" style="display:block;width:200px;max-width:100%;height:auto;border:0;color:#e1140a;font-size:14px;font-weight:bold;letter-spacing:3px"></a>'
      : '<div style="font-size:12px;letter-spacing:3px;color:#e1140a;font-weight:bold">ENDURO ESCAPE BOSNIA</div>') +
    '<div style="font-size:24px;font-weight:bold;margin-top:12px;text-transform:uppercase">' + esc_(title) + '</div></div>' +
    '<div style="padding:24px 26px;background:#fff;font-size:15px;line-height:1.55">' + inner + '</div>' +
    '<div style="padding:16px 26px;background:#f2f1ed;font-size:12px;color:#666">' + (de ? 'Motorrad einpacken. Sorgen vergessen. Ab nach Bosnien.' : 'Bring your bike. Leave your worries. Escape to Bosnia.') + '</div></div>';
}
function table_(rows) {
  return '<table style="width:100%;border-collapse:collapse;font-size:14px">' + rows.map(function (r) {
    return '<tr><td style="padding:7px 10px;border-bottom:1px solid #eee;color:#666;width:38%">' + esc_(r[0]) + '</td><td style="padding:7px 10px;border-bottom:1px solid #eee;font-weight:bold">' + esc_(r[1] == null || r[1] === '' ? '—' : r[1]) + '</td></tr>';
  }).join('') + '</table>';
}
function ridersTable_(riders) {
  var head = ['#', 'Name', 'Country', 'Level', 'Bike', 'Helmet', 'Boots', 'Engine / model'];
  return '<table style="width:100%;border-collapse:collapse;font-size:13px"><tr>' + head.map(function (h) { return '<th style="text-align:left;padding:6px 8px;background:#0a0a0b;color:#fff">' + h + '</th>'; }).join('') + '</tr>' +
    riders.map(function (r, i) {
      var cells = [i + 1, r.name, r.country, r.level, r.bike === 'rental' ? 'Rental' : 'Own', r.bike === 'rental' ? r.helmet : '', r.bike === 'rental' ? r.boots : '', r.bike === 'rental' ? r.engine : r.bikeModel];
      return '<tr>' + cells.map(function (c) { return '<td style="padding:6px 8px;border-bottom:1px solid #eee">' + esc_(c || '—') + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
}
function bookingText_(d, arrival, departure) {
  var lead = (d.riders || [])[0] || {}, x = d.extras || {};
  return [
    'Ref: ' + d.ref, 'Lead: ' + lead.name + ' · ' + lead.email + ' · ' + lead.phone,
    'Riders: ' + (d.riders || []).length + ' (' + d.ownBikes + ' own, ' + d.rentalBikes + ' rental) · ' + d.groupLevel,
    'Rider names: ' + (d.riders || []).map(function (r) { return r.name + (r.bike === 'rental' ? ' [rental ' + r.helmet + '/' + r.boots + ']' : ''); }).join(', '),
    'Transfer: ' + (x.transfer ? x.airport + ' × ' + x.transferPersons : 'No') + ' · Single rooms: ' + (x.singleRooms || 0),
    'Estimate: €' + (d.estimate ? d.estimate.total : ''), d.message ? 'Message: ' + d.message : ''
  ].join('\n');
}

/* =========================================================================
   Helpers
   ========================================================================= */
function getCalendar_() {
  var cals = CalendarApp.getCalendarsByName(CONFIG.CALENDAR_NAME);
  return cals.length ? cals[0] : CalendarApp.createCalendar(CONFIG.CALENDAR_NAME, { color: CalendarApp.Color.RED });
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
function fmtDateDe_(d) { return d ? DE_DAYS[d.getDay()] + ', ' + d.getDate() + '. ' + DE_MONTHS[d.getMonth()] + ' ' + d.getFullYear() : '—'; }
function euroDe_(n) { return n === '' || n == null ? '—' : String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; }
function isGerman_(lang) { return String(lang || '').toLowerCase().slice(0, 2) === 'de'; }
function langLabel_(lang) { return isGerman_(lang) ? 'DE' : 'EN'; }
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
