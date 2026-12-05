/* حساب مواقيت الصلاة على الجهاز نفسه — طريقة الهيئة المصرية العامة للمساحة.
   لا يحتاج إنترنت. القيم: الفجر 19.5°، العشاء 17.5°، العصر (الجمهور) 1، المغرب عند الغروب. */
(function (g) {
  var DEG = Math.PI / 180;
  function sin(d) { return Math.sin(d * DEG); }
  function cos(d) { return Math.cos(d * DEG); }
  function tan(d) { return Math.tan(d * DEG); }
  function arcsin(x) { return Math.asin(x) / DEG; }
  function arccos(x) { return Math.acos(x) / DEG; }
  function arctan2(y, x) { return Math.atan2(y, x) / DEG; }
  function arccot(x) { return Math.atan(1 / x) / DEG; }
  function fixAngle(a) { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }
  function fixHour(a) { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; }

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g0 = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g0) + 0.020 * sin(2 * g0));
    var e = 23.439 - 0.00000036 * D;
    var RA = arctan2(cos(e) * sin(L), cos(L)) / 15;
    var eqt = q / 15 - fixHour(RA);
    var decl = arcsin(sin(e) * sin(L));
    return { declination: decl, equation: eqt };
  }

  function compute(date, opt) {
    var lat = opt.lat, lng = opt.lng, tz = opt.tz;
    var jDate = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);

    function midDay(t) { return fixHour(12 - sunPosition(jDate + t).equation); }
    function sunAngleTime(angle, t, ccw) {
      var decl = sunPosition(jDate + t).declination;
      var noon = midDay(t);
      var v = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
      if (v > 1 || v < -1) { return NaN; }
      var tt = arccos(v) / 15;
      return noon + (ccw ? -tt : tt);
    }
    function asrTime(factor, t) {
      var decl = sunPosition(jDate + t).declination;
      return sunAngleTime(-arccot(factor + tan(Math.abs(lat - decl))), t);
    }

    var fajr = sunAngleTime(19.5, 5 / 24, true);
    var sunrise = sunAngleTime(0.833, 6 / 24, true);
    var dhuhr = midDay(12 / 24);
    var asr = asrTime(1, 13 / 24);
    var sunset = sunAngleTime(0.833, 18 / 24, false);
    var isha = sunAngleTime(17.5, 18 / 24, false);
    function adj(x) { return x + tz - lng / 15; }

    return {
      Fajr: adj(fajr), Sunrise: adj(sunrise), Dhuhr: adj(dhuhr),
      Asr: adj(asr), Maghrib: adj(sunset), Isha: adj(isha)
    };
  }

  function fmt(h) {
    if (h === null || isNaN(h)) { return '--:--'; }
    var total = Math.round(fixHour(h) * 60);
    var hh = Math.floor(total / 60) % 24, mm = total % 60;
    return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
  }

  /* فارق التوقيت بالساعات لتوقيت مصر في تاريخ معيّن (يحسب التوقيت الصيفي تلقائياً) */
  function cairoOffset(date) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Africa/Cairo', hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      }).formatToParts(date).reduce(function (o, p) { o[p.type] = p.value; return o; }, {});
      var asUTC = Date.UTC(+parts.year, +parts.month - 1, +parts.day,
        (+parts.hour) % 24, +parts.minute, +parts.second);
      return (asUTC - date.getTime()) / 3600000;
    } catch (e) {
      return 2;
    }
  }

  g.NabdPrayer = {
    cairo: { lat: 30.0444, lng: 31.2357, name: 'القاهرة' },
    offset: cairoOffset,
    compute: compute,
    format: fmt,
    today: function (lat, lng) {
      var now = new Date();
      var tz = cairoOffset(now);
      var raw = compute(now, { lat: lat, lng: lng, tz: tz });
      var out = {};
      for (var k in raw) { out[k] = fmt(raw[k]); }
      return out;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
