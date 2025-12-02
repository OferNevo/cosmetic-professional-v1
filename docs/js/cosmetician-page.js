// cosmetician-page.js
document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const cosId = params.get('cos');

    if (!cosId) {
        alert('חסר פרמטר cos בכתובת (מזהה קוסמטיקאית)');
        return;
    }

    document.getElementById('scroll-to-calendar')
        ?.addEventListener('click', () => {
            document.getElementById('calendar').scrollIntoView({ behavior: 'smooth' });
        });

    try {
        const data = await window.PCAPI.fetchCosProfile(cosId);
        renderCosProfile(data);
        setupForm(cosId);
        await refreshDayCalendar(cosId);
        setupCalendarToggle(cosId);
        setupWhatsappButton();
    } catch (err) {
        console.error(err);
        const st = document.getElementById('bf-status');
        if (st) {
            st.textContent = 'שגיאה בטעינת הנתונים. נסו שוב מאוחר יותר.';
            st.classList.add('error');
        }
    }
});

async function refreshDayCalendar(cosId, dateStr) {
    const todayStr = dateStr || new Date().toISOString().slice(0, 10);
    try {
        const result = await window.PCAPI.fetchAvailability(cosId, todayStr);
        window.PCCalendarDay.render(result);
    } catch (e) {
        console.error(e);
        const el = document.getElementById('calendar-day');
        if (el) el.textContent = 'לא נמצאו נתוני זמינות ליום זה.';
    }
}

function renderCosProfile(data) {
    const cosRow = data.cosmetician;
    if (!cosRow) return;

    // לפי הסכמה שהגדרנו ל-COSMETICIANS:
    // [0]=id, [1]=name, [2]=phone, [3]=email, [4]=salon_name, [5]=city, [6]=address, [7]=logo_url
    const name = cosRow[1] || '';
    const phone = cosRow[2] || '';
    const address = cosRow[6] || '';
    const logoUrl = cosRow[7] || '';

    document.getElementById('cos-name').textContent = name;
    document.getElementById('hero-title').textContent = `יופי אצל ${name}`;
    document.getElementById('cos-phone').textContent = phone ? `טלפון: ${phone}` : '';
    document.getElementById('cos-address').textContent = address;

    if (logoUrl) {
        const img = document.getElementById('cos-logo');
        img.src = logoUrl;
    }

    // ווטסאפ – להגדיר יעד
    if (window.PCWhatsapp) {
        window.PCWhatsapp.setTarget(phone);
        const waBtn = document.getElementById('btn-whatsapp-link');
        if (waBtn) {
            waBtn.href = window.PCWhatsapp.buildSimpleLink();
        }
    }

    // לינק ניווט
    if (address) {
        const mapBtn = document.getElementById('btn-map-link');
        if (mapBtn) {
            const q = encodeURIComponent(address);
            mapBtn.href = `https://www.google.com/maps/search/?api=1&query=${q}`;
        }
    }

    // שירותים
    const servicesContainer = document.getElementById('services-list');
    const serviceSelect = document.getElementById('bf-service');
    servicesContainer.innerHTML = '';
    serviceSelect.innerHTML = '';

    (data.services || []).forEach(s => {
        const card = document.createElement('article');
        card.className = 'pc-service-card fade-in';
        card.innerHTML = `
      <h3>${s.name}</h3>
      <p class="pc-service-category">${s.category || ''}</p>
      <p class="pc-service-price">${s.base_price || ''} ₪</p>
      <p class="pc-service-desc">${s.description || ''}</p>
    `;
        servicesContainer.appendChild(card);

        const opt = document.createElement('option');
        opt.value = s.service_id;
        opt.textContent = `${s.name} – ${s.base_price} ₪`;
        serviceSelect.appendChild(opt);
    });
}

function setupForm(cosId) {
    const form = document.getElementById('booking-form');
    const statusEl = document.getElementById('bf-status');

    form.addEventListener('submit', async (evt) => {
        evt.preventDefault();
        statusEl.textContent = 'שולח בקשה...';
        statusEl.classList.remove('error', 'success');

        const payload = {
            cosId,
            client: {
                name: document.getElementById('bf-name').value.trim(),
                phone: document.getElementById('bf-phone').value.trim(),
                email: document.getElementById('bf-email').value.trim()
            },
            serviceId: document.getElementById('bf-service').value,
            date: document.getElementById('bf-date').value,
            startTime: document.getElementById('bf-time').value,
            notes: document.getElementById('bf-notes').value
        };

        try {
            const res = await window.PCAPI.createBooking(payload);
            if (res.error === 'DOUBLE_BOOKING') {
                statusEl.classList.add('error');
                statusEl.textContent = 'השעה שנבחרה כבר תפוסה. בחרי שעה אחרת.';
            } else if (res.ok) {
                statusEl.classList.add('success');
                statusEl.textContent = 'הבקשה נקלטה. נחזור אלייך לאישור.';
                form.reset();
            } else {
                statusEl.classList.add('error');
                statusEl.textContent = 'אירעה תקלה בשליחת הבקשה.';
            }
        } catch (err) {
            console.error(err);
            statusEl.classList.add('error');
            statusEl.textContent = 'שגיאת שרת. נסי שוב מאוחר יותר.';
        }
    });
}

function setupCalendarToggle(cosId) {
    const btnDay = document.getElementById('btn-day-view');
    const btnWeek = document.getElementById('btn-week-view');
    const dayView = document.getElementById('calendar-day');
    const weekView = document.getElementById('calendar-week');

    btnDay.addEventListener('click', () => {
        btnDay.setAttribute('aria-selected', 'true');
        btnWeek.setAttribute('aria-selected', 'false');
        dayView.classList.remove('hidden');
        weekView.classList.add('hidden');
    });

    btnWeek.addEventListener('click', async () => {
        btnDay.setAttribute('aria-selected', 'false');
        btnWeek.setAttribute('aria-selected', 'true');
        dayView.classList.add('hidden');
        weekView.classList.remove('hidden');

        if (!window.PCCalendarWeek.initialized) {
            try {
                const todayStr = new Date().toISOString().slice(0, 10);
                const result = await window.PCAPI.fetchAvailability(cosId, todayStr);
                window.PCCalendarWeek.renderWeek(result);
            } catch (e) {
                console.error(e);
                weekView.textContent = 'לא נמצאו נתוני שבוע.';
            }
        }
    });
}

function setupWhatsappButton() {
    const btn = document.getElementById('bf-whatsapp');
    if (!btn) return;
    btn.addEventListener('click', () => {
        window.PCWhatsapp.openFromForm();
    });
}
