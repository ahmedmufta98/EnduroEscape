/* SVG icon sprite — injected once so every page can use <svg><use href="#i-name"/></svg> */
(function () {
  var s = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  var icons = {
    'arrow': '<path ' + s + ' d="M4 12h15m-6-6 6 6-6 6"/>',
    'arrow-left': '<path ' + s + ' d="M20 12H5m6-6-6 6 6 6"/>',
    'chev-left': '<path ' + s + ' d="m15 5-7 7 7 7"/>',
    'chev-right': '<path ' + s + ' d="m9 5 7 7-7 7"/>',
    'close': '<path ' + s + ' d="M5 5l14 14M19 5 5 19"/>',
    'play': '<path fill="currentColor" d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z"/>',
    'film': '<rect ' + s + ' x="3" y="4" width="18" height="16" rx="2"/><path ' + s + ' d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    'camera': '<path ' + s + ' d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle ' + s + ' cx="12" cy="13.5" r="3.5"/>',
    'plus': '<path ' + s + ' d="M12 5v14M5 12h14"/>',
    'check': '<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.5 5 5 10-11"/>',
    'spark': '<path fill="currentColor" d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z"/>',
    'search': '<circle ' + s + ' cx="11" cy="11" r="7"/><path ' + s + ' d="m20 20-3.6-3.6"/>',
    'phone': '<path ' + s + ' d="M5 3h3.5l2 5-2.5 1.5a11 11 0 0 0 6.5 6.5L16 14.5l5 2V20a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    'mail': '<rect ' + s + ' x="3" y="5" width="18" height="14" rx="1"/><path ' + s + ' d="m3 6 9 7 9-7"/>',
    'pin': '<path ' + s + ' d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle ' + s + ' cx="12" cy="10" r="2.6"/>',
    'calendar': '<rect ' + s + ' x="3" y="5" width="18" height="16" rx="1"/><path ' + s + ' d="M3 10h18M8 3v4m8-4v4"/>',
    'users': '<circle ' + s + ' cx="9" cy="8" r="3.5"/><path ' + s + ' d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6 6 0 0 1 3.5 6"/>',
    'helmet': '<path ' + s + ' d="M3 15a9 9 0 0 1 17.6-2.6L22 17h-8.5L12 14H3z"/><path ' + s + ' d="M3 15v3h10.5M13 9.5h6"/>',
    'bike': '<circle ' + s + ' cx="5.5" cy="16.5" r="3.5"/><circle ' + s + ' cx="18.5" cy="16.5" r="3.5"/><path ' + s + ' d="M5.5 16.5 9 10h6l3.5 6.5M9 10 7.5 7H5m10 3 1.5-4H19M12 10l1.5 4"/>',
    'route': '<circle ' + s + ' cx="6" cy="19" r="2.5"/><circle ' + s + ' cx="18" cy="5" r="2.5"/><path ' + s + ' d="M8.5 19H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5"/>',
    'mountain': '<path ' + s + ' d="m2 20 7-12 4 6 3-4 6 10z"/><path ' + s + ' d="m7.5 10.5 1.5 1.5 1.5-1.5"/>',
    'flag': '<path ' + s + ' d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
    'bed': '<path ' + s + ' d="M3 19V6m0 9h18v4m0-4v-3a3 3 0 0 0-3-3h-7v6"/><circle ' + s + ' cx="7" cy="11" r="2"/>',
    'coffee': '<path ' + s + ' d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3m4-3v3"/>',
    'food': '<path ' + s + ' d="M7 3v8m-2.5-8v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 8h3.5"/>',
    'shield': '<path ' + s + ' d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path ' + s + ' d="m9 12 2 2 4-4"/>',
    'drop': '<path ' + s + ' d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path ' + s + ' d="M9 14.5a3 3 0 0 0 3 3"/>',
    'wind': '<path ' + s + ' d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7"/>',
    'wrench': '<path ' + s + ' d="M14.5 6.5a4 4 0 0 0 5 5L21 13l-8 8-3-3 6.5-6.5M14.5 6.5 13 5l-8 8m9.5-6.5L8 13"/><path ' + s + ' d="M3 21l4-4"/>',
    'cog': '<circle ' + s + ' cx="12" cy="12" r="3"/><path ' + s + ' d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17m10-10 2.1-2.1"/>',
    'fuel': '<path ' + s + ' d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
    'plane': '<path ' + s + ' d="M10.5 13.5 3 11l1.5-1.5 8 .5 4-4.5a2 2 0 0 1 3 3l-4.5 4 .5 8-1.5 1.5-2.5-7.5-3 3V20l-1.5 1-1-3.5L2.5 16.5l1-1.5H6z"/>',
    'ticket': '<path ' + s + ' d="M3 8V6h18v2a2.5 2.5 0 0 0 0 5v5H3v-5a2.5 2.5 0 0 0 0-5z"/><path ' + s + ' d="M14 6v12" stroke-dasharray="2 2"/>',
    'doc': '<path ' + s + ' d="M6 2h8l5 5v15H6z"/><path ' + s + ' d="M14 2v5h5M9 13h7M9 17h5"/>',
    'moon': '<path ' + s + ' d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    'goggles': '<path ' + s + ' d="M2 10c0-2 2-3 10-3s10 1 10 3v3c0 2-1.5 3-4 3-2.5 0-3.5-2-6-2s-3.5 2-6 2c-2.5 0-4-1-4-3z"/>',
    'shirt': '<path ' + s + ' d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c0 2-1.8 3-4 3S8 5 8 3z"/>',
    'rain': '<path ' + s + ' d="M3 12a9 9 0 0 1 18 0zM12 12v7a2 2 0 0 1-4 0"/>',
    'bottle': '<path ' + s + ' d="M9 2h6M10 2v3L7 9v12h10V9l-3-4V2M7 13h10"/>',
    'medkit': '<rect ' + s + ' x="3" y="7" width="18" height="13" rx="1"/><path ' + s + ' d="M9 7V4h6v3m-3 4v6m-3-3h6"/>',
    'clock': '<circle ' + s + ' cx="12" cy="12" r="9"/><path ' + s + ' d="M12 7v5l3 2"/>',
    'star': '<path ' + s + ' d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    'whatsapp': '<path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.23 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z"/>',
    'instagram': '<rect fill="none" stroke="currentColor" stroke-width="1.8" x="3" y="3" width="18" height="18" rx="5"/><circle fill="none" stroke="currentColor" stroke-width="1.8" cx="12" cy="12" r="4"/><circle fill="currentColor" cx="17.5" cy="6.5" r="1.2"/>',
    'facebook': '<path fill="currentColor" d="M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.6V4.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.2H7.5v3H10V21z"/>',
    'tiktok': '<path fill="currentColor" d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 5 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z"/>',
    'youtube': '<path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
  };
  var out = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">';
  for (var k in icons) {
    out += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + icons[k] + '</symbol>';
  }
  out += '</svg>';
  document.body.insertAdjacentHTML('afterbegin', out);
})();
