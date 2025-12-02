//start verison 19-11-25

// הנחה: EXEC_URL_GET מוגדר ב-exec-url.js כמו ב-V5
// לדוגמה:
// const EXEC_URL_GET = "https://script.google.com/macros/s/XXXX/exec";

const dashboardState = {
    bookings: [],
};

document.addEventListener("DOMContentLoaded", () => {
    initFilters();
    fillCosmeticiansFilter();
    loadBookings();
});

function initFilters() {
    const fromInput = document.getElementById("fromDate");
    const toInput = document.getElementById("toDate");
    const today = new Date();

    // ברירת מחדל: שבוע אחורה ושבוע קדימה
    const from = new Date(today);
    from.setDate(today.getDate() - 7);
    const to = new Date(today);
    to.setDate(today.getDate() + 7);

    fromInput.value = toInputDate(from);
    toInput.value = toInputDate(to);

    const refreshBtn = document.getElementById("refreshBtn");
    if (refreshBtn) {
        refreshBtn.addEventListener("click", () => {
            loadBookings();
        });
    }
}

// ממלא את select של קוסמטיקאיות לפי COSMETICIANS מ-landing.js
function fillCosmeticiansFilter() {
    const sel = document.getElementById("cosFilter");
    if (!sel || typeof COSMETICIANS !== "object") return;

    Object.values(COSMETICIANS)
        .sort((a, b) => a.profile.name.localeCompare(b.profile.name, "he"))
        .forEach(cos => {
            const opt = document.createElement("option");
            opt.value = cos.id;
            opt.textContent = `${cos.profile.name} (${cos.profile.city})`;
            sel.appendChild(opt);
        });
}

async function loadBookings() {
    const statusEl = document.getElementById("tableStatus");
    if (statusEl) statusEl.textContent = "טוען נתונים...";

    const from = document.getElementById("fromDate")?.value || "";
    const to = document.getElementById("toDate")?.value || "";
    const cosId = document.getElementById("cosFilter")?.value || "";

    // אם אין EXEC_URL_GET – מצב דמו
    if (typeof EXEC_URL_GET !== "string" || !EXEC_URL_GET) {
        const demo = getDemoBookings();
        dashboardState.bookings = demo;
        renderBookings(demo, cosId);
        if (statusEl) statusEl.textContent = "מצב דמו: מוצגים נתוני דוגמה בלבד.";
        return;
    }

    const url = new URL(EXEC_URL_GET);
    url.searchParams.set("action", "bookings");
    if (from) url.searchParams.set("from", from);
    if (to) url.searchParams.set("to", to);

    try {
        const res = await fetch(url.toString(), { method: "GET" });
        if (!res.ok) throw new Error("network");

        const data = await res.json();
        // מצופה ש-data יהיה מערך של הזמנות בפורמט דומה ל-V5
        // אם הפורמט שונה – נתאים בשלב הבא
        dashboardState.bookings = Array.isArray(data) ? data : [];
        renderBookings(dashboardState.bookings, cosId);

        if (statusEl) statusEl.textContent = `נטענו ${dashboardState.bookings.length} הזמנות.`;
    } catch (err) {
        console.error(err);
        const demo = getDemoBookings();
        dashboardState.bookings = demo;
        renderBookings(demo, cosId);
        if (statusEl) statusEl.textContent = "שגיאה בטעינה, מוצגים נתוני דוגמה.";
    }
}

function renderBookings(bookings, cosFilterId) {
    const tbody = document.querySelector("#bookingsTable tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    let filtered = bookings;

    if (cosFilterId) {
        filtered = bookings.filter(b => {
            const id = (b.cos_id || b.cosmetician_id || "").toString();
            return id === cosFilterId;
        });
    }

    // סטטיסטיקות
    updateStats(filtered);

    if (!filtered.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 7;
        td.textContent = "אין הזמנות לתצוגה בטווח הנבחר.";
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    filtered.forEach(b => {
        const tr = document.createElement("tr");

        const date = b.date || b.preferred_date || "";
        const time = b.time || b.preferred_time || "";
        const name = b.full_name || b.name || "";
        const phone = b.phone || "";
        const service = b.service || b.treatment || "";
        const cosId = b.cos_id || b.cosmetician_id || "";
        const cosName = getCosmeticianName(cosId);
        const status = b.status || "חדש";

        tr.innerHTML = `
            <td>${date}</td>
            <td>${time}</td>
            <td>${name}</td>
            <td>${phone}</td>
            <td>${service}</td>
            <td>${cosName}</td>
            <td>${status}</td>
        `;

        tbody.appendChild(tr);
    });
}

function updateStats(bookings) {
    const totalEl = document.getElementById("statTotal");
    const upcomingEl = document.getElementById("statUpcoming");
    const cancelledEl = document.getElementById("statCancelled");

    const total = bookings.length;
    const now = new Date();
    let upcoming = 0;
    let cancelled = 0;

    bookings.forEach(b => {
        const status = (b.status || "").toString().toLowerCase();
        if (status.includes("בטל") || status.includes("בוטל")) {
            cancelled++;
        }

        const dateStr = b.date || b.preferred_date;
        if (dateStr) {
            const d = new Date(dateStr);
            if (d >= startOfDay(now)) {
                upcoming++;
            }
        }
    });

    if (totalEl) totalEl.textContent = total;
    if (upcomingEl) upcomingEl.textContent = upcoming;
    if (cancelledEl) cancelledEl.textContent = cancelled;
}

function getCosmeticianName(id) {
    if (!id || typeof COSMETICIANS !== "object") return "";
    const cos = COSMETICIANS[id];
    return cos ? cos.profile.name : "";
}

// ---------- עזרי תאריכים ----------

function toInputDate(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}

// ---------- נתוני דמו (אם אין שרת) ----------

function getDemoBookings() {
    return [
        {
            date: "2025-11-20",
            time: "10:00",
            full_name: "דנה לוי",
            phone: "050-1234567",
            service: "מניקור ג׳ל",
            cos_id: "1749",
            status: "מאושר"
        },
        {
            date: "2025-11-21",
            time: "18:30",
            full_name: "יעל ישראלי",
            phone: "050-7654321",
            service: "טיפול פנים",
            cos_id: "3055",
            status: "חדש"
        },
        {
            date: "2025-11-18",
            time: "19:00",
            full_name: "מלי כהן",
            phone: "050-9999999",
            service: "פדיקור",
            cos_id: "2210",
            status: "בוטל"
        }
    ];
}




//end version 19-11-25


//original version
/*
document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const cosId = params.get('cos');
    const token = params.get('token') || '';

    if (!cosId) {
        alert('חסר פרמטר cos בכתובת הדשבורד');
        return;
    }

    const dateInput = document.getElementById('db-date');
    dateInput.value = new Date().toISOString().slice(0, 10);

    document.getElementById('db-filter-form').addEventListener('submit', (e) => {
        e.preventDefault();
        loadBookings(cosId, dateInput.value, token);
    });

    await loadBookings(cosId, dateInput.value, token);
});

async function loadBookings(cosId, dateStr, token) {
    const tbody = document.getElementById('db-bookings-body');
    tbody.innerHTML = `<tr><td colspan="5">טוען...</td></tr>`;
    try {
        const res = await window.PCAPI.listBookings(cosId, dateStr, token);
        const bookings = res.bookings || [];

        if (!bookings.length) {
            tbody.innerHTML = `<tr><td colspan="5">אין תורים ליום זה.</td></tr>`;
            return;
        }

        tbody.innerHTML = '';
        bookings.forEach(b => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
        <td>${b.start_time}</td>
        <td>${b.client_name}</td>
        <td>${b.client_phone}</td>
        <td>${b.service_name}</td>
        <td>${b.status}</td>
      `;
            tbody.appendChild(tr);
        });

        if (res.cos_name) {
            document.getElementById('db-cos-name').textContent =
                `תורים ליום ${dateStr} – ${res.cos_name}`;
        }
    } catch (e) {
        console.error(e);
        tbody.innerHTML = `<tr><td colspan="5">שגיאה בטעינת התורים.</td></tr>`;
    }
}
*/