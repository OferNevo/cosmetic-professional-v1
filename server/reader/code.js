//start of version 30-11-25 tag 2

// === Reader Web App (GET only) ===
// Project Settings → Script properties:
//    SPREADSHEET_ID = "18pq7QCdq9Snd3x3fCjT0zpL8HIDmV_xhU398xMSc8ws";
//    SHEET_NAME     = Bookings;

function doGet(e) {
  const p = (e && e.parameter) ? e.parameter : {};
  const action = String(p.action || '').toLowerCase();
  if (action === 'whoami') return respond(whoAmI());
  if (action === 'status') return ContentService.createTextOutput('OK');
  if (action === 'bookings') return respond(getBookings(p));
  return respond({
    ok:false,
    error:'Unknown action',
    hint:'whoami | status | bookings&from=YYYY-MM-DD&to=YYYY-MM-DD'
  });
}

function whoAmI() {
  const sp = PropertiesService.getScriptProperties();
  return {
    ok: true,
    tag: 'whoami',
    scriptId: ScriptApp.getScriptId && ScriptApp.getScriptId(),
    spreadsheetId: sp.getProperty('SPREADSHEET_ID') || '(missing)',
    sheet: sp.getProperty('SHEET_NAME') || '(missing)',
    time: new Date().toISOString()
  };
}

function getBookings(p) {
  const sp = PropertiesService.getScriptProperties();
  const SSID = sp.getProperty('SPREADSHEET_ID');
  const SHEET = sp.getProperty('SHEET_NAME') || 'Bookings';
  if (!SSID) return { ok:false, error:'Missing SPREADSHEET_ID' };

  let sh;
  try {
    const ss = SpreadsheetApp.openById(SSID); // יציב, לא getActive
    sh = ss.getSheetByName(SHEET);
    if (!sh) return { ok:false, error:'Missing sheet: ' + SHEET };
  } catch (err) {
    return { ok:false, error:'Spreadsheet open failed', detail:String(err) };
  }

  const from = String(p.from || '').trim();
  const to   = String(p.to   || '').trim();
  const data = sh.getDataRange().getValues();
  if (data.length < 2) return { ok:true, items: [] };

  const headers = data[0].map(h => String(h).trim().toLowerCase());
  const I = n => headers.indexOf(n);

  const idx = {
    submitted_at:   I('submitted_at'),
    full_name:      I('full_name'),
    phone:          I('phone'),
    email:          I('email'),
    category:       I('category'),
    service:        I('service'),
    service_name:   I('service_name'),
    preferred_date: I('preferred_date'),
    preferred_time: I('preferred_time'),
    notes:          I('notes'),
    consent:        I('consent'),
    utm_source:     I('utm_source'),
    utm_medium:     I('utm_medium'),
    utm_campaign:   I('utm_campaign'),
    page:           I('page')
  };

  const items = [];
  for (let r = 1; r < data.length; r++) {
    const row = data[r];

    // === CHANGED: נרמול תאריך הגיוני עבור preferred_date ===
    const dRaw = idx.preferred_date > -1 ? row[idx.preferred_date] : '';
    const dStr = normalizeDate_(dRaw);     // <<< CHANGED: שימוש בפונקציה חדשה
    if (!inRange(dStr, from, to)) continue;

    // === NEW: נרמול שעה הגיונית עבור preferred_time ===
    const tRaw = idx.preferred_time > -1 ? row[idx.preferred_time] : '';
    //const tStr = normalizeTime_(tRaw);     // <<< NEW
    const tStr = extractTime_(tRaw); // → רק HH:MM, בלי 1899

    items.push({
      submitted_at:   safe(row, idx.submitted_at),
      full_name:      safe(row, idx.full_name),
      phone:          safe(row, idx.phone),
      email:          safe(row, idx.email),
      category:       safe(row, idx.category),
      service_name:   safe(row, idx.service_name) || safe(row, idx.service),
      service:        safe(row, idx.service),

      // === CHANGED: משתמשים ב־dStr / tStr הנקיים ===
      preferred_date: dStr,                // <<< CHANGED
      preferred_time: tStr,                // <<< CHANGED

      notes:          safe(row, idx.notes),
      consent:        safe(row, idx.consent),
      utm_source:     safe(row, idx.utm_source),
      utm_medium:     safe(row, idx.utm_medium),
      utm_campaign:   safe(row, idx.utm_campaign),
      page:           safe(row, idx.page)
    });
  }

  return { ok:true, items };
}

// ============ helpers קיימים ============

function safe(row, i) {
  return (i > -1 ? String(row[i] == null ? '' : row[i]) : '');
}

function ymd(d) {
  const y  = d.getFullYear();
  const m  = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${dd}`;
}

function inRange(d, from, to){
  if(!d) return true;
  if(from && d<from) return false;
  if(to && d>to) return false;
  return true;
}

function respond(obj){
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============ NEW: עזרי נרמול תאריך/שעה ============

/**
 * normalizeDate_(val)
 * מקבל ערך תא מהשיטס (יכול להיות Date או מחרוזת),
 * ומחזיר תמיד מחרוזת בפורמט YYYY-MM-DD או ''.
 */
function normalizeDate_(val) {
  // אם זה Date אמיתי
  if (Object.prototype.toString.call(val) === '[object Date]') {
    if (isNaN(val.getTime())) return '';
    return ymd(val); // שימוש בפונקציה הקיימת
  }

  // מחרוזת
  const s = String(val || '').trim();
  if (!s) return '';

  // כבר בפורמט YYYY-MM-DD → משתמשים כמו שהוא
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // ניסיון לחלץ מ־DD/MM/YYYY או דומה
  const m = s.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if (m) {
    let dd = m[1].padStart(2,'0');
    let mm = m[2].padStart(2,'0');
    let yy = m[3];
    if (yy.length === 2) yy = '20' + yy;
    return `${yy}-${mm}-${dd}`;
  }

  return s; // fallback – אם זה פורמט אחר, נשלח כמו שהוא
}

/**
 * normalizeTime_(val)
 * מקבל ערך תא של שעה (יכול להיות Date או מחרוזת),
 * ומחזיר HH:MM או '' – בלי 1899, בלי טקסט ארוך של Date.
 */
function normalizeTime_(val) {
  // אם זה Date מהשיטס (למשל תאים בפורמט שעה)
  if (Object.prototype.toString.call(val) === '[object Date]') {
    if (isNaN(val.getTime())) return '';
    const h = String(val.getHours()).padStart(2,'0');
    const m = String(val.getMinutes()).padStart(2,'0');
    return `${h}:${m}`;
  }

  // מחרוזת
  const s = String(val || '').trim();
  if (!s) return '';

  // נחלץ HH:MM מתוך מחרוזת כמו "Sat Dec 30 1899 19:56:00 GMT+0220"
  const m = s.match(/(\d{1,2}):(\d{2})/);
  if (m) {
    const hh = m[1].padStart(2,'0');
    const mm = m[2];
    return `${hh}:${mm}`;
  }

  return s; // fallback – אם זה משהו אחר, נחזיר כפי שהוא
}

/**
 * extractTime_(val)
 * מחלץ HH:MM מתוך Date או string
 */


function extractTime_(val) {
  if (Object.prototype.toString.call(val) === '[object Date]') {
    if (isNaN(val.getTime())) return '';
    return `${String(val.getHours()).padStart(2,'0')}:${String(val.getMinutes()).padStart(2,'0')}`;
  }

  const s = String(val || '').trim();
  if (!s) return '';

  const m = s.match(/(\d{1,2}):(\d{2})/);
  if (m) return `${m[1].padStart(2,'0')}:${m[2]}`;

  return '';
}



//end of version 30-11-25 tag 2


/*
// start of 30-11-25 version support time and date
// === Reader Web App (GET only) ===
// Project Settings → Script properties:
//    SPREADSHEET_ID = "18pq7QCdq9Snd3x3fCjT0zpL8HIDmV_xhU398xMSc8ws";
//    SHEET_NAME     = Bookings;

function doGet(e) {
  const p = (e && e.parameter) ? e.parameter : {};
  const action = String(p.action || '').toLowerCase();
  if (action === 'whoami') return respond(whoAmI());
  if (action === 'status') return ContentService.createTextOutput('OK');
  if (action === 'bookings') return respond(getBookings(p));
  return respond({
    ok:false,
    error:'Unknown action',
    hint:'whoami | status | bookings&from=YYYY-MM-DD&to=YYYY-MM-DD'
  });
}

function whoAmI() {
  const sp = PropertiesService.getScriptProperties();
  return {
    ok: true,
    tag: 'whoami',
    scriptId: ScriptApp.getScriptId && ScriptApp.getScriptId(),
    spreadsheetId: sp.getProperty('SPREADSHEET_ID') || '(missing)',
    sheet: sp.getProperty('SHEET_NAME') || '(missing)',
    time: new Date().toISOString()
  };
}

function getBookings(p) {
  const sp = PropertiesService.getScriptProperties();
  const SSID = sp.getProperty('SPREADSHEET_ID');
  const SHEET = sp.getProperty('SHEET_NAME') || 'Bookings';
  if (!SSID) return { ok:false, error:'Missing SPREADSHEET_ID' };

  let sh;
  try {
    const ss = SpreadsheetApp.openById(SSID); // יציב, לא getActive
    sh = ss.getSheetByName(SHEET);
    if (!sh) return { ok:false, error:'Missing sheet: ' + SHEET };
  } catch (err) {
    return { ok:false, error:'Spreadsheet open failed', detail:String(err) };
  }

  const from = String(p.from || '').trim();
  const to   = String(p.to   || '').trim();
  const data = sh.getDataRange().getValues();
  if (data.length < 2) return { ok:true, items: [] };

  const headers = data[0].map(h => String(h).trim().toLowerCase());
  const I = n => headers.indexOf(n);

  const idx = {
    submitted_at:   I('submitted_at'),
    full_name:      I('full_name'),
    phone:          I('phone'),
    email:          I('email'),
    category:       I('category'),
    service:        I('service'),
    service_name:   I('service_name'),
    preferred_date: I('preferred_date'),
    preferred_time: I('preferred_time'),
    notes:          I('notes'),
    consent:        I('consent'),
    utm_source:     I('utm_source'),
    utm_medium:     I('utm_medium'),
    utm_campaign:   I('utm_campaign'),
    page:           I('page')
  };

  const items = [];
  for (let r = 1; r < data.length; r++) {
    const row = data[r];

    // === CHANGED: נרמול תאריך הגיוני עבור preferred_date ===
    const dRaw = idx.preferred_date > -1 ? row[idx.preferred_date] : '';
    const dStr = normalizeDate_(dRaw);     // ← במקום ymd/מחרוזת גולמית
    if (!inRange(dStr, from, to)) continue;

    // === NEW: נרמול שעה הגיונית עבור preferred_time ===
    const tRaw = idx.preferred_time > -1 ? row[idx.preferred_time] : '';
    const tStr = normalizeTime_(tRaw);

    items.push({
      submitted_at:   safe(row, idx.submitted_at),
      full_name:      safe(row, idx.full_name),
      phone:          safe(row, idx.phone),
      email:          safe(row, idx.email),
      category:       safe(row, idx.category),
      service_name:   safe(row, idx.service_name) || safe(row, idx.service),
      service:        safe(row, idx.service),

      // === CHANGED: משתמשים ב־dStr / tStr הנקיים ===
      preferred_date: dStr,
      preferred_time: tStr,

      notes:          safe(row, idx.notes),
      consent:        safe(row, idx.consent),
      utm_source:     safe(row, idx.utm_source),
      utm_medium:     safe(row, idx.utm_medium),
      utm_campaign:   safe(row, idx.utm_campaign),
      page:           safe(row, idx.page)
    });
  }

  return { ok:true, items };
}

// ============ helpers קיימים ============

function safe(row, i) {
  return (i > -1 ? String(row[i] == null ? '' : row[i]) : '');
}

function ymd(d) {
  const y  = d.getFullYear();
  const m  = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${dd}`;
}

function inRange(d, from, to){
  if(!d) return true;
  if(from && d<from) return false;
  if(to && d>to) return false;
  return true;
}

function respond(obj){
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============ NEW: עזרי נרמול תאריך/שעה ============


 // normalizeDate_(val)
 // מקבל ערך תא מהשיטס (יכול להיות Date או מחרוזת),
 // ומחזיר תמיד מחרוזת בפורמט YYYY-MM-DD או ''.
 
function normalizeDate_(val) {
  // אם זה Date אמיתי
  if (Object.prototype.toString.call(val) === '[object Date]') {
    if (isNaN(val.getTime())) return '';
    return ymd(val); // שימוש בפונקציה הקיימת
  }

  // מחרוזת
  const s = String(val || '').trim();
  if (!s) return '';

  // כבר בפורמט YYYY-MM-DD → משתמשים כמו שהוא
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // ניסיון לחלץ מ־DD/MM/YYYY או דומה (לא חובה, אבל עוזר)
  const m = s.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if (m) {
    let dd = m[1].padStart(2,'0');
    let mm = m[2].padStart(2,'0');
    let yy = m[3];
    if (yy.length === 2) yy = '20' + yy;
    return `${yy}-${mm}-${dd}`;
  }

  return s; // fallback – לא שוברים כלום, רק מחזירים כמו שהוא
}


 // normalizeTime_(val)
 // מקבל ערך תא של שעה (יכול להיות Date או מחרוזת),
 // ומחזיר HH:MM או '' – בלי 1899, בלי טקסט ארוך של Date.
 //
function normalizeTime_(val) {
  // אם זה Date מהשיטס (למשל תאים בפורמט שעה)
  if (Object.prototype.toString.call(val) === '[object Date]') {
    if (isNaN(val.getTime())) return '';
    const h = String(val.getHours()).padStart(2,'0');
    const m = String(val.getMinutes()).padStart(2,'0');
    return `${h}:${m}`;
  }

  // מחרוזת
  const s = String(val || '').trim();
  if (!s) return '';

  // נחלץ HH:MM מתוך מחרוזת כמו "Sat Dec 30 1899 19:56:00 GMT+0220"
  const m = s.match(/(\d{1,2}):(\d{2})/);
  if (m) {
    const h = m[1].padStart(2,'0');
    const mm = m[2];
    return `${h}:${mm}`;
  }

  return s; // fallback – אם זה משהו אחר, נחזיר כפי שהוא
}
// end of new version 30-11-25 support new time and date version
*/


// previous version 29-11-25. not support time and date as required
/*
// === Reader Web App (GET only) ===
// Project Settings → Script properties:
   SPREADSHEET_ID = "18pq7QCdq9Snd3x3fCjT0zpL8HIDmV_xhU398xMSc8ws";
   SHEET_NAME     = Bookings;

function doGet(e) {
  const p = (e && e.parameter) ? e.parameter : {};
  const action = String(p.action || '').toLowerCase();
  if (action === 'whoami') return respond(whoAmI());
  if (action === 'status') return ContentService.createTextOutput('OK');
  if (action === 'bookings') return respond(getBookings(p));
  return respond({ ok:false, error:'Unknown action', hint:'whoami | status | bookings&from=YYYY-MM-DD&to=YYYY-MM-DD' });
}

function whoAmI() {
  const sp = PropertiesService.getScriptProperties();
  return {
    ok: true,
    tag: 'whoami',
    scriptId: ScriptApp.getScriptId && ScriptApp.getScriptId(),
    spreadsheetId: sp.getProperty('SPREADSHEET_ID') || '(missing)',
    sheet: sp.getProperty('SHEET_NAME') || '(missing)',
    time: new Date().toISOString()
  };
}

function getBookings(p) {
  const sp = PropertiesService.getScriptProperties();
  const SSID = sp.getProperty('SPREADSHEET_ID');
  const SHEET = sp.getProperty('SHEET_NAME') || 'Bookings';
  if (!SSID) return { ok:false, error:'Missing SPREADSHEET_ID' };

  let sh;
  try {
    const ss = SpreadsheetApp.openById(SSID); // יציב, לא getActive
    sh = ss.getSheetByName(SHEET);
    if (!sh) return { ok:false, error:'Missing sheet: ' + SHEET };
  } catch (err) {
    return { ok:false, error:'Spreadsheet open failed', detail:String(err) };
  }

  const from = String(p.from || '').trim();
  const to   = String(p.to   || '').trim();
  const data = sh.getDataRange().getValues();
  if (data.length < 2) return { ok:true, items: [] };

  const headers = data[0].map(h => String(h).trim().toLowerCase());
  const I = n => headers.indexOf(n);

  const idx = {
    submitted_at:   I('submitted_at'),
    full_name:      I('full_name'),
    phone:          I('phone'),
    email:          I('email'),
    category:       I('category'),
    service:        I('service'),
    service_name:   I('service_name'),
    preferred_date: I('preferred_date'),
    preferred_time: I('preferred_time'),
    notes:          I('notes'),
    consent:        I('consent'),
    utm_source:     I('utm_source'),
    utm_medium:     I('utm_medium'),
    utm_campaign:   I('utm_campaign'),
    page:           I('page')
  };

  const items = [];
  for (let r = 1; r < data.length; r++) {
    const row = data[r];
    const dRaw = idx.preferred_date > -1 ? row[idx.preferred_date] : '';
    const dStr = (dRaw instanceof Date) ? ymd(dRaw) : String(dRaw || '').trim();
    if (!inRange(dStr, from, to)) continue;

    items.push({
      submitted_at:   safe(row, idx.submitted_at),
      full_name:      safe(row, idx.full_name),
      phone:          safe(row, idx.phone),
      email:          safe(row, idx.email),
      category:       safe(row, idx.category),
      service_name:   safe(row, idx.service_name) || safe(row, idx.service),
      service:        safe(row, idx.service),
      preferred_date: dStr,
      preferred_time: safe(row, idx.preferred_time),
      notes:          safe(row, idx.notes),
      consent:        safe(row, idx.consent),
      utm_source:     safe(row, idx.utm_source),
      utm_medium:     safe(row, idx.utm_medium),
      utm_campaign:   safe(row, idx.utm_campaign),
      page:           safe(row, idx.page)
    });
  }

  return { ok:true, items };
}

// helpers
function safe(row, i) { return (i > -1 ? String(row[i] == null ? '' : row[i]) : ''); }
function ymd(d) { const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'), dd=String(d.getDate()).padStart(2,'0'); return `${y}-${m}-${dd}`; }
function inRange(d, from, to){ if(!d) return true; if(from && d<from) return false; if(to && d>to) return false; return true; }
function respond(obj){ return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
*/
// end of previous version 29-11-25




