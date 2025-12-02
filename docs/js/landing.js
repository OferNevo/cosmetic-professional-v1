// start of version 2 19-11-25//

const COSMETICIANS = {
    "1749": {
        id: "1749",
        profile: {
            name: "יעל כהן",
            salonName: "Beauty by Yael",
            city: "רחובות",
            address: "הרצל 25",
            phone: "054-2248456",
            whatsapp: "972542248456",
            email: "yael@example.com"
        },
        specialties: ["מניקור", "פדיקור", "בניית ציפורניים"],
        pricingTier: "standard"
    },

    "2210": {
        id: "2210",
        profile: {
            name: "אנה לוין",
            salonName: "Anna Skin & Nails",
            city: "ראשון לציון",
            address: "רוטשילד 80",
            phone: "054-2248456",
            whatsapp: "972542248456",
            email: "anna@example.com"
        },
        specialties: ["טיפולי פנים", "שעווה", "גבות וריסים"],
        pricingTier: "premium"
    },

    "3055": {
        id: "3055",
        profile: {
            name: "מאיה רפאלי",
            salonName: "Maya Glow Studio",
            city: "תל אביב",
            address: "דיזנגוף 120",
            phone: "054-2248456",
            whatsapp: "972542248456",
            email: "maya@example.com"
        },
        specialties: ["טיפולי פנים מתקדמים", "אנטי אייג׳ינג"],
        pricingTier: "pro"
    }
};

// וואטסאפ כללי לדף הבית (אפשר לשנות בהמשך)
const WA_PHONE = "972542248456";

// מיפוי קטגוריה → שירותים
const SERVICE_OPTIONS = {
    manicure: [
        "מניקור קלאסי",
        "מניקור ג׳ל",
        "חיזוק ציפורניים"
    ],
    pedicure: [
        "פדיקור קוסמטי",
        "פדיקור רפואי"
    ],
    nails: [
        "בניית ג׳ל",
        "מילוי ג׳ל",
        "French"
    ],
    facial: [
        "ניקוי עמוק",
        "הזנת לחות",
        "טיפול אנטי-אייג׳ינג"
    ],
    wax: [
        "שעווה ידיים",
        "שעווה רגליים",
        "שעווה בית שחי"
    ],
    brows: [
        "עיצוב גבות",
        "איפור קבוע",
        "הרמת ריסים"
    ]
};

document.addEventListener("DOMContentLoaded", () => {
    setupVideoAndMusic();
    setupBookingForm();
    setupLeadForm();
    setupWhatsAppCTA();
    setupCosmeticianSelector();
    setupOpenRequestForm(); // ← תוספת: טופס בקשה פתוחה (מכרז בסיסי)
});

// ========= HERO: וידיאו + מוזיקה =========
function setupVideoAndMusic() {
    const heroVideo = document.getElementById("heroVideo");
    const videoToggle = document.getElementById("videoToggle");
    const musicToggle = document.getElementById("musicToggle");
    const bgMusic = document.getElementById("bgMusic");

    if (heroVideo && videoToggle) {
        videoToggle.addEventListener("click", () => {
            if (heroVideo.paused) {
                heroVideo.play().catch(() => { });
                videoToggle.textContent = "השהה";
                videoToggle.setAttribute("aria-pressed", "false");
            } else {
                heroVideo.pause();
                videoToggle.textContent = "נגן";
                videoToggle.setAttribute("aria-pressed", "true");
            }
        });
    }

    if (bgMusic && musicToggle) {
        musicToggle.addEventListener("click", () => {
            if (bgMusic.paused) {
                bgMusic.play().catch(() => { });
                musicToggle.textContent = "עצור מוזיקה";
                musicToggle.setAttribute("aria-pressed", "true");
            } else {
                bgMusic.pause();
                musicToggle.textContent = "מוזיקה";
                musicToggle.setAttribute("aria-pressed", "false");
            }
        });
    }
}

// ========= טופס הזמנת תור (ערוץ מרכזי) =========
// start of version 22-11-25

// הגדרת טופס ההזמנה – גרסה שעובדת מול APP_API.POST_URL (writer)


function setupBookingForm() {
    const form = document.getElementById("bookingForm");
    const categorySelect = document.getElementById("category");
    const serviceSelect = document.getElementById("service");
    const statusEl = document.getElementById("bookStatus");

    if (!form) {
        console.warn("bookingForm not found on page");
        return;
    }

    // ==== מילוי סוג טיפול לפי קטגוריה ====
    if (categorySelect && serviceSelect) {
        categorySelect.addEventListener("change", () => {
            const cat = categorySelect.value;
            const services = SERVICE_OPTIONS[cat] || [];
            serviceSelect.innerHTML = "";

            if (!services.length) {
                serviceSelect.innerHTML =
                    '<option value="">בחרו קטגוריה תחילה</option>';
                return;
            }

            serviceSelect.innerHTML = '<option value="">בחרו...</option>';
            services.forEach(label => {
                const opt = document.createElement("option");
                opt.value = label;
                opt.textContent = label;
                serviceSelect.appendChild(opt);
            });
        });
    }

    // ==== שליחת הטופס לשרת ====
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (statusEl) {
            statusEl.textContent = "שולח בקשה...";
        }

        try {
            const formData = new FormData(form);
            const payload = {
                type: 'booking',
                full_name: formData.get("full_name")?.trim() || '',
                phone: formData.get("phone")?.trim() || '',
                email: formData.get("email")?.trim() || '',
                category: formData.get("category") || '',
                service: formData.get("service") || '',
                service_name: document.querySelector('#service')?.selectedOptions[0]?.textContent || '',
                preferred_date: formData.get("preferred_date") || '',
                preferred_time: formData.get("preferred_time") || '',
                notes: formData.get("notes") || '',
                consent: formData.get("consent") ? 'yes' : 'no',
                utm_source: formData.get("utm_source") || '',
                utm_medium: formData.get("utm_medium") || '',
                utm_campaign: formData.get("utm_campaign") || '',
                page: formData.get("page") || '',
                submitted_at: new Date().toISOString()
            };

            await apiPost(payload);

            if (statusEl) {
                statusEl.textContent = "הבקשה נשלחה בהצלחה!";
            }

            form.reset();
        } catch (err) {
            console.error("Booking submission failed", err);
            if (statusEl) {
                statusEl.textContent = "אירעה שגיאה בשליחה. נסו שוב מאוחר יותר.";
            }
        }
    });
}




/*
function setupBookingForm() {
    const form = document.getElementById("bookingForm");
    if (!form) {
        console.warn("bookingForm not found on page");
        return;
    }

    const statusEl = document.getElementById("bookStatus");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        // ניקוי הודעה קודמת והצגת סטטוס
        if (statusEl) {
            statusEl.textContent = "שולח בקשה...";
        }

        // איסוף כל שדות הטופס (כולל utm_* ו-page)
        //const formData = new FormData(form);
        //const payload = Object.fromEntries(formData.entries());

        // ⭐ שמירה על אותו מבנה נתונים בסיסי כמו בגרסה 5:
        // name, phone, email, category, treatment, date, time, notes וכו'
        // (השמות מגיעים מ-attribite name="" שעל השדות בטופס)

        try {
            const formData = new FormData(form);
            const payload = {
                type: 'booking',  // קריטי
                full_name: formData.get("full_name")?.trim() || '',
                phone: formData.get("phone")?.trim() || '',
                email: formData.get("email")?.trim() || '',
                category: formData.get("category") || '',
                service: formData.get("service") || '',
                service_name: document.querySelector('#service')?.selectedOptions[0]?.textContent || '',
                preferred_date: formData.get("preferred_date") || '',
                preferred_time: formData.get("preferred_time") || '',
                notes: formData.get("notes") || '',
                consent: formData.get("consent") ? 'yes' : 'no',
                utm_source: formData.get("utm_source") || '',
                utm_medium: formData.get("utm_medium") || '',
                utm_campaign: formData.get("utm_campaign") || '',
                page: formData.get("page") || '',
                submitted_at: new Date().toISOString()
            };



            // שליחה ל-Apps Script דרך שכבת ה-API החדשה
            const res = await apiPost(payload);

            // אם השרת מחזיר אובייקט עם שדה success או message – אפשר להשתמש בו
            if (statusEl) {
                statusEl.textContent = "הבקשה נשלחה בהצלחה!";
            }

            // איפוס הטופס אחרי שליחה מוצלחת
            form.reset();
        } catch (err) {
            console.error("Booking submission failed", err);
            if (statusEl) {
                statusEl.textContent = "אירעה שגיאה בשליחה. נסו שוב מאוחר יותר.";
            }
        }
    });
}

*/

// קריאה להפעלת ההגדרה כשקובץ ה-JS נטען
//setupBookingForm();

//end of version 22-11-25

/*
function setupBookingForm() {
    const form = document.getElementById("bookingForm");
    const categorySelect = document.getElementById("category");
    const serviceSelect = document.getElementById("service");
    const statusEl = document.getElementById("bookStatus");

    if (!form) return;

    if (categorySelect && serviceSelect) {
        categorySelect.addEventListener("change", () => {
            const cat = categorySelect.value;
            const services = SERVICE_OPTIONS[cat] || [];
            serviceSelect.innerHTML = "";

            if (!services.length) {
                serviceSelect.innerHTML =
                    '<option value="">בחרו קטגוריה תחילה</option>';
                return;
            }

            serviceSelect.innerHTML = '<option value="">בחרו...</option>';
            services.forEach(label => {
                const opt = document.createElement("option");
                opt.value = label;
                opt.textContent = label;
                serviceSelect.appendChild(opt);
            });
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (statusEl) {
            statusEl.textContent =
                "הבקשה נקלטה (גרסת דמו). בהמשך תחובר למערכת התורים.";
        }
        form.reset();
    });

    const waFromForm = document.getElementById("waFromForm");
    if (waFromForm) {
        waFromForm.addEventListener("click", () => {
            openWhatsAppFromBooking();
        });
    }
}
*/
// ========= טופס מבצעים =========


function setupLeadForm() {
    const form = document.getElementById("leadForm");
    const statusEl = document.getElementById("leadStatus");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (statusEl) {
            statusEl.textContent = "שולח הרשמה...";
        }

        try {
            const formData = new FormData(form);
            const payload = {
                type: 'lead',  // קריטי בשביל persist_ בצד השרת
                full_name: formData.get("full_name")?.toString().trim() || '',
                phone: formData.get("phone")?.toString().trim() || '',
                email: formData.get("email")?.toString().trim() || '',
                consent: formData.get("consent") ? 'yes' : 'no',
                page: 'index#deals',
                submitted_at: new Date().toISOString()
            };

            // משתמשים באותו apiPost כמו בבוקינג
            await apiPost(payload);

            if (statusEl) {
                statusEl.textContent = "נרשמת בהצלחה! 😊";
            }
            form.reset();
        } catch (err) {
            console.error("Lead submission failed", err);
            if (statusEl) {
                statusEl.textContent = "אירעה שגיאה בשליחה. נסו שוב מאוחר יותר.";
            }
        }
    });
}


/*
function setupLeadForm() {
    const form = document.getElementById("leadForm");
    const statusEl = document.getElementById("leadStatus");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (statusEl) {
            statusEl.textContent = "נרשמת בהצלחה (גרסת דמו).";
        }
        form.reset();
    });
}
*/


// ========= כפתור ווטסאפ כללי ב-HERO =========
function setupWhatsAppCTA() {
    const waCTA = document.getElementById("waCTA");
    if (!waCTA) return;

    const msg = encodeURIComponent("שלום, אני מעוניינת בפרטים על טיפולים ופנויים.");
    waCTA.href = `https://wa.me/${WA_PHONE}?text=${msg}`;
}

// ========= בחירת קוסמטיקאית וניווט לדף האישי =========
function setupCosmeticianSelector() {
    const select = document.getElementById("cosSelect");
    const goBtn = document.getElementById("goToCos");
    if (!select || !goBtn) return;

    // מילוי רשימת הקוסמטיקאיות
    Object.values(COSMETICIANS)
        .sort((a, b) => a.profile.name.localeCompare(b.profile.name, "he"))
        .forEach(cos => {
            const opt = document.createElement("option");
            opt.value = cos.id;
            opt.textContent = `${cos.profile.name} — ${cos.profile.city}`;
            select.appendChild(opt);
        });

    goBtn.addEventListener("click", () => {
        const id = select.value;
        if (!id || !COSMETICIANS[id]) return;

        const cos = COSMETICIANS[id];
        const name = cos.profile.name;

        const url = `cosmetician.html?cos=${encodeURIComponent(id)}&name=${encodeURIComponent(name)}`;
        window.location.href = url;
    });
}

// ========= פתיחת ווטסאפ מתוך טופס הזמנה =========
function openWhatsAppFromBooking() {
    const name = document.getElementById("full_name")?.value.trim() || "";
    const phone = document.getElementById("phone")?.value.trim() || "";
    const email = document.getElementById("email")?.value.trim() || "";
    const category = document.getElementById("category")?.selectedOptions[0]?.text || "";
    const service = document.getElementById("service")?.selectedOptions[0]?.text || "";
    const date = document.getElementById("date")?.value || "";
    const time = document.getElementById("time")?.value || "";
    const notes = document.getElementById("notes")?.value.trim() || "";

    let msg = "שלום, אני רוצה לקבוע תור:\n";
    if (name) msg += `שם: ${name}\n`;
    if (phone) msg += `טלפון: ${phone}\n`;
    if (email) msg += `דוא\"ל: ${email}\n`;
    if (category) msg += `קטגוריה: ${category}\n`;
    if (service) msg += `טיפול: ${service}\n`;
    if (date) msg += `תאריך מועדף: ${date}\n`;
    if (time) msg += `שעה מועדפת: ${time}\n`;
    if (notes) msg += `הערות: ${notes}\n`;
    msg += "\nתודה 🌸";

    const url = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
}

// ========= בקשה פתוחה (ערוץ מכרז בסיסי, 30%) =========
function setupOpenRequestForm() {
    const form = document.getElementById("openRequestForm");
    if (!form) return; // אם אין טופס כזה בדף – לא עושים כלום

    const statusEl = document.getElementById("rqStatus");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const payload = {
            name: document.getElementById("rq_name")?.value.trim() || "",
            phone: document.getElementById("rq_phone")?.value.trim() || "",
            area: document.getElementById("rq_area")?.value.trim() || "",
            service: document.getElementById("rq_service")?.value.trim() || "",
            time: document.getElementById("rq_time")?.value.trim() || "",
            notes: document.getElementById("rq_notes")?.value.trim() || ""
        };

        if (!payload.name || !payload.phone || !payload.area || !payload.service) {
            if (statusEl) statusEl.textContent = "נא למלא שם, טלפון, אזור וסוג טיפול.";
            return;
        }

        if (statusEl) statusEl.textContent = "שולח בקשה פתוחה...";

        // מוודאים שיש לנו URL להגשת בקשה פתוחה (מוגדר ב-exec-url.js)
        const endpoint = (typeof OPEN_REQUEST_URL === "string" && OPEN_REQUEST_URL)
            ? OPEN_REQUEST_URL
            : null;

        if (!endpoint) {
            if (statusEl) {
                statusEl.textContent = "מצב דמו: כתובת שרת לבקשות פתוחות טרם הוגדרה.";
            }
            form.reset();
            return;
        }

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("network error");

            if (statusEl) statusEl.textContent = "הבקשה נקלטה. קוסמטיקאיות רלוונטיות יוכלו להציע לך תור.";
            form.reset();
        } catch (err) {
            console.error(err);
            if (statusEl) statusEl.textContent = "אירעה שגיאה בשליחה. נסי שוב מאוחר יותר.";
        }
    });
}
// end of version 2 19-11-25//






/*
// start of version 19-11-25
// ========= תשתית קוסמטיקאיות =========
const COSMETICIANS = {
    "1749": {
        id: "1749",
        profile: {
            name: "יעל כהן",
            salonName: "Beauty by Yael",
            city: "רחובות",
            address: "הרצל 25",
            phone: "050-1111111",
            whatsapp: "972501111111",
            email: "yael@example.com"
        },
        specialties: ["מניקור", "פדיקור", "בניית ציפורניים"],
        pricingTier: "standard"
    },

    "2210": {
        id: "2210",
        profile: {
            name: "אנה לוין",
            salonName: "Anna Skin & Nails",
            city: "ראשון לציון",
            address: "רוטשילד 80",
            phone: "050-2222222",
            whatsapp: "972502222222",
            email: "anna@example.com"
        },
        specialties: ["טיפולי פנים", "שעווה", "גבות וריסים"],
        pricingTier: "premium"
    },

    "3055": {
        id: "3055",
        profile: {
            name: "מאיה רפאלי",
            salonName: "Maya Glow Studio",
            city: "תל אביב",
            address: "דיזנגוף 120",
            phone: "050-3333333",
            whatsapp: "972503333333",
            email: "maya@example.com"
        },
        specialties: ["טיפולי פנים מתקדמים", "אנטי אייג׳ינג"],
        pricingTier: "pro"
    }
};

// וואטסאפ כללי לדף הבית (אפשר לשנות בהמשך)
const WA_PHONE = "972501111111";

// מיפוי קטגוריה → שירותים
const SERVICE_OPTIONS = {
    manicure: [
        "מניקור קלאסי",
        "מניקור ג׳ל",
        "חיזוק ציפורניים"
    ],
    pedicure: [
        "פדיקור קוסמטי",
        "פדיקור רפואי"
    ],
    nails: [
        "בניית ג׳ל",
        "מילוי ג׳ל",
        "French"
    ],
    facial: [
        "ניקוי עמוק",
        "הזנת לחות",
        "טיפול אנטי-אייג׳ינג"
    ],
    wax: [
        "שעווה ידיים",
        "שעווה רגליים",
        "שעווה בית שחי"
    ],
    brows: [
        "עיצוב גבות",
        "איפור קבוע",
        "הרמת ריסים"
    ]
};

document.addEventListener("DOMContentLoaded", () => {
    setupVideoAndMusic();
    setupBookingForm();
    setupLeadForm();
    setupWhatsAppCTA();
    setupCosmeticianSelector();
});

// ========= HERO: וידיאו + מוזיקה =========
function setupVideoAndMusic() {
    const heroVideo = document.getElementById("heroVideo");
    const videoToggle = document.getElementById("videoToggle");
    const musicToggle = document.getElementById("musicToggle");
    const bgMusic = document.getElementById("bgMusic");

    if (heroVideo && videoToggle) {
        videoToggle.addEventListener("click", () => {
            if (heroVideo.paused) {
                heroVideo.play().catch(() => { });
                videoToggle.textContent = "השהה";
                videoToggle.setAttribute("aria-pressed", "false");
            } else {
                heroVideo.pause();
                videoToggle.textContent = "נגן";
                videoToggle.setAttribute("aria-pressed", "true");
            }
        });
    }

    if (bgMusic && musicToggle) {
        musicToggle.addEventListener("click", () => {
            if (bgMusic.paused) {
                bgMusic.play().catch(() => { });
                musicToggle.textContent = "עצור מוזיקה";
                musicToggle.setAttribute("aria-pressed", "true");
            } else {
                bgMusic.pause();
                musicToggle.textContent = "מוזיקה";
                musicToggle.setAttribute("aria-pressed", "false");
            }
        });
    }
}

// ========= טופס הזמנת תור =========
function setupBookingForm() {
    const form = document.getElementById("bookingForm");
    const categorySelect = document.getElementById("category");
    const serviceSelect = document.getElementById("service");
    const statusEl = document.getElementById("bookStatus");

    if (!form) return;

    if (categorySelect && serviceSelect) {
        categorySelect.addEventListener("change", () => {
            const cat = categorySelect.value;
            const services = SERVICE_OPTIONS[cat] || [];
            serviceSelect.innerHTML = "";

            if (!services.length) {
                serviceSelect.innerHTML =
                    '<option value="">בחרו קטגוריה תחילה</option>';
                return;
            }

            serviceSelect.innerHTML = '<option value="">בחרו...</option>';
            services.forEach(label => {
                const opt = document.createElement("option");
                opt.value = label;
                opt.textContent = label;
                serviceSelect.appendChild(opt);
            });
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (statusEl) {
            statusEl.textContent =
                "הבקשה נקלטה (גרסת דמו). בהמשך תחובר למערכת התורים.";
        }
        form.reset();
    });

    const waFromForm = document.getElementById("waFromForm");
    if (waFromForm) {
        waFromForm.addEventListener("click", () => {
            openWhatsAppFromBooking();
        });
    }
}

// ========= טופס מבצעים =========
function setupLeadForm() {
    const form = document.getElementById("leadForm");
    const statusEl = document.getElementById("leadStatus");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (statusEl) {
            statusEl.textContent = "נרשמת בהצלחה (גרסת דמו).";
        }
        form.reset();
    });
}

// ========= כפתור ווטסאפ כללי ב-HERO =========
function setupWhatsAppCTA() {
    const waCTA = document.getElementById("waCTA");
    if (!waCTA) return;

    const msg = encodeURIComponent("שלום, אני מעוניינת בפרטים על טיפולים ופנויים.");
    waCTA.href = `https://wa.me/${WA_PHONE}?text=${msg}`;
}

// ========= בחירת קוסמטיקאית וניווט לדף האישי =========
function setupCosmeticianSelector() {
    const select = document.getElementById("cosSelect");
    const goBtn = document.getElementById("goToCos");
    if (!select || !goBtn) return;

    // מילוי רשימת הקוסמטיקאיות
    Object.values(COSMETICIANS)
        .sort((a, b) => a.profile.name.localeCompare(b.profile.name, "he"))
        .forEach(cos => {
            const opt = document.createElement("option");
            opt.value = cos.id;
            opt.textContent = `${cos.profile.name} — ${cos.profile.city}`;
            select.appendChild(opt);
        });

    goBtn.addEventListener("click", () => {
        const id = select.value;
        if (!id || !COSMETICIANS[id]) return;

        const cos = COSMETICIANS[id];
        const name = cos.profile.name;

        const url = `cosmetician.html?cos=${encodeURIComponent(id)}&name=${encodeURIComponent(name)}`;
        window.location.href = url;
    });
}

// ========= פתיחת ווטסאפ מתוך טופס הזמנה =========
function openWhatsAppFromBooking() {
    const name = document.getElementById("full_name")?.value.trim() || "";
    const phone = document.getElementById("phone")?.value.trim() || "";
    const email = document.getElementById("email")?.value.trim() || "";
    const category = document.getElementById("category")?.selectedOptions[0]?.text || "";
    const service = document.getElementById("service")?.selectedOptions[0]?.text || "";
    const date = document.getElementById("date")?.value || "";
    const time = document.getElementById("time")?.value || "";
    const notes = document.getElementById("notes")?.value.trim() || "";

    let msg = "שלום, אני רוצה לקבוע תור:\n";
    if (name) msg += `שם: ${name}\n`;
    if (phone) msg += `טלפון: ${phone}\n`;
    if (email) msg += `דוא\"ל: ${email}\n`;
    if (category) msg += `קטגוריה: ${category}\n`;
    if (service) msg += `טיפול: ${service}\n`;
    if (date) msg += `תאריך מועדף: ${date}\n`;
    if (time) msg += `שעה מועדפת: ${time}\n`;
    if (notes) msg += `הערות: ${notes}\n`;
    msg += "\nתודה 🌸";

    const url = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
}

// end of version 19-11-25
*/

/*
// original version//
// מספר וואטסאפ כללי (אפשר להחליף למספר אמיתי)
const WA_PHONE = "972000000000";

// מיפוי קטגוריה → שירותים
const SERVICE_OPTIONS = {
    manicure: [
        "מניקור קלאסי",
        "מניקור ג׳ל",
        "חיזוק ציפורניים"
    ],
    pedicure: [
        "פדיקור קוסמטי",
        "פדיקור רפואי"
    ],
    nails: [
        "בניית ג׳ל",
        "מילוי ג׳ל",
        "French"
    ],
    facial: [
        "ניקוי עמוק",
        "הזנת לחות",
        "טיפול אנטי-אייג׳ינג"
    ],
    wax: [
        "שעווה ידיים",
        "שעווה רגליים",
        "שעווה בית שחי"
    ],
    brows: [
        "עיצוב גבות",
        "איפור קבוע",
        "הרמת ריסים"
    ]
};

document.addEventListener("DOMContentLoaded", () => {
    setupVideoAndMusic();
    setupBookingForm();
    setupLeadForm();
    setupWhatsAppCTA();
});

function setupVideoAndMusic() {
    const heroVideo = document.getElementById("heroVideo");
    const videoToggle = document.getElementById("videoToggle");
    const videoMute = document.getElementById("videoMute");
    const musicToggle = document.getElementById("musicToggle");
    const bgMusic = document.getElementById("bgMusic");

    if (heroVideo && videoToggle) {
        videoToggle.addEventListener("click", () => {
            if (heroVideo.paused) {
                heroVideo.play();
                videoToggle.textContent = "השהה";
                videoToggle.setAttribute("aria-pressed", "false");
            } else {
                heroVideo.pause();
                videoToggle.textContent = "נגן";
                videoToggle.setAttribute("aria-pressed", "true");
            }
        });
    }

    if (heroVideo && videoMute) {
        videoMute.addEventListener("click", () => {
            heroVideo.muted = !heroVideo.muted;
            const muted = heroVideo.muted;
            videoMute.textContent = muted ? "בטל השתקה" : "השתק";
            videoMute.setAttribute("aria-pressed", muted ? "true" : "false");
        });
    }

    if (bgMusic && musicToggle) {
        musicToggle.addEventListener("click", () => {
            if (bgMusic.paused) {
                bgMusic.play().catch(() => { });
                musicToggle.textContent = "עצור מוזיקה";
                musicToggle.setAttribute("aria-pressed", "true");
            } else {
                bgMusic.pause();
                musicToggle.textContent = "מוזיקה";
                musicToggle.setAttribute("aria-pressed", "false");
            }
        });
    }
}

function setupBookingForm() {
    const form = document.getElementById("bookingForm");
    const categorySelect = document.getElementById("category");
    const serviceSelect = document.getElementById("service");
    const statusEl = document.getElementById("bookStatus");

    if (!form) return;

    if (categorySelect && serviceSelect) {
        categorySelect.addEventListener("change", () => {
            const cat = categorySelect.value;
            const services = SERVICE_OPTIONS[cat] || [];
            serviceSelect.innerHTML = "";

            if (!services.length) {
                serviceSelect.innerHTML =
                    '<option value="">בחרו קטגוריה תחילה</option>';
                return;
            }

            serviceSelect.innerHTML = '<option value="">בחרו...</option>';
            services.forEach(label => {
                const opt = document.createElement("option");
                opt.value = label;
                opt.textContent = label;
                serviceSelect.appendChild(opt);
            });
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (statusEl) {
            statusEl.textContent = "הבקשה נקלטה (גרסת דמו). בהמשך תחובר למערכת התורים.";
        }
        form.reset();
    });

    const waFromForm = document.getElementById("waFromForm");
    if (waFromForm) {
        waFromForm.addEventListener("click", () => {
            openWhatsAppFromBooking();
        });
    }
}

function setupLeadForm() {
    const form = document.getElementById("leadForm");
    const statusEl = document.getElementById("leadStatus");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (statusEl) {
            statusEl.textContent = "נרשמת בהצלחה (גרסת דמו).";
        }
        form.reset();
    });
}

function setupWhatsAppCTA() {
    const waCTA = document.getElementById("waCTA");
    if (!waCTA) return;

    const msg = encodeURIComponent("שלום, אני מעוניינת בפרטים על טיפולים ופנויים.");
    waCTA.href = `https://wa.me/${WA_PHONE}?text=${msg}`;
}

function openWhatsAppFromBooking() {
    const name = document.getElementById("full_name")?.value.trim() || "";
    const phone = document.getElementById("phone")?.value.trim() || "";
    const email = document.getElementById("email")?.value.trim() || "";
    const category = document.getElementById("category")?.selectedOptions[0]?.text || "";
    const service = document.getElementById("service")?.selectedOptions[0]?.text || "";
    const date = document.getElementById("date")?.value || "";
    const time = document.getElementById("time")?.value || "";
    const notes = document.getElementById("notes")?.value.trim() || "";

    let msg = "שלום, אני רוצה לקבוע תור:\n";
    if (name) msg += `שם: ${name}\n`;
    if (phone) msg += `טלפון: ${phone}\n`;
    if (email) msg += `דוא\"ל: ${email}\n`;
    if (category) msg += `קטגוריה: ${category}\n`;
    if (service) msg += `טיפול: ${service}\n`;
    if (date) msg += `תאריך מועדף: ${date}\n`;
    if (time) msg += `שעה מועדפת: ${time}\n`;
    if (notes) msg += `הערות: ${notes}\n`;
    msg += "\nתודה 🌸";

    const url = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
}
*/