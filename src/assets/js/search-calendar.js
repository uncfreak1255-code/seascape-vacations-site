// Search has no single property's unavailable nights. The catalog checks the chosen range.
var loading, latest = 0;
function calendar() {
  if (!loading) {
    var css = new Promise(function (resolve, reject) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/css/property-sheets.css';
      link.onload = resolve;
      link.onerror = reject;
      document.head.appendChild(link);
    });
    var scripts = import('./property-sheets.js').then(function () { return import('./property-trip-calendar.js'); });
    loading = Promise.all([css, scripts]);
  }
  return loading;
}

export async function choose(input) {
  const turn = ++latest;
  await calendar();
  if (turn !== latest || !matchMedia('(min-width:701px)').matches) return;
  window.SeascapeSheets.calendar.open('', dialog => dialog.showModal(), input.name === 'depart');
}
