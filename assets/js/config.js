/* ==========================================================================
   ENDURO ESCAPE BOSNIA — SITE CONFIGURATION
   One place for prices and contact details.
   Change values here and the whole site (packages, booking form, price
   calculator) updates automatically.
   ========================================================================== */
window.EE_CONFIG = {
  /* Where the forms are sent. */
  SHEETS_ENDPOINT: 'https://script.google.com/macros/s/AKfycbwhxo45jgEOqJxLqoueuKO84AktxobrlO5lsDKkPn2ZQEQqKhPf7ybcmfaPI5e5wC95/exec',

  CONTACT: {
    phone: '+38761243230',
    phoneDisplay: '+387 61 243 230',
    whatsapp: '38761243230',          // international format, no "+" or spaces
    email: 'info@enduro-escape.com',
    town: 'Bugojno, Bosnia and Herzegovina'
  },

  /* Google review link, once the business profile exists: the thank-you after a review on the home page
     then also offers "Post it on Google". Empty: no such button. */
  REVIEWS_LINK: '',

  /* Social profiles — icons appear automatically once a URL is filled in. */
  SOCIAL: {
    instagram: 'https://www.instagram.com/enduro_escape_bosnia/',
    facebook: 'https://www.facebook.com/people/Enduro-Escape-Bosnia/61597438324634/',
    tiktok: '',
    youtube: 'https://www.youtube.com/@enduro_escape_bosnia'
  },

  CURRENCY: '€',

  /* Packages — prices are per person. */
  PACKAGES: {
    '3': { id: '3', name: '3 Riding Days', ridingDays: 3, nights: 4, days: 5, own: 490, rental: 900 },
    '4': { id: '4', name: '4 Riding Days', ridingDays: 4, nights: 5, days: 6, own: 640, rental: 1050 },
    '5': { id: '5', name: '5 Riding Days', ridingDays: 5, nights: 7, days: 8, own: 780, rental: 1200, restDay: true }
  },

  /* Optional extras (per person unless stated otherwise). */
  EXTRAS: {
    lunchPerDay: 15,           // per rider, per riding day
    singleRoomPerNight: 15,    // single-room supplement, per night
    airportTransfer: 70,       // return transfer, per person
    forestVignette: 25         // per own motorcycle, valid 1 month (included for rentals)
  },

  /* Approximate road distances. */
  AIRPORTS: [
    { code: 'SJJ', name: 'Sarajevo', km: 120, time: '≈ 2 h' },
    { code: 'BNX', name: 'Banja Luka', km: 140, time: '≈ 2 h 30 min' },
    { code: 'SPU', name: 'Split (Croatia)', km: 170, time: '≈ 2 h 45 min' }
  ]
};
