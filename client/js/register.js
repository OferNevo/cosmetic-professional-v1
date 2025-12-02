/* ===================================== */
/* Cosmetician Registration Logic        */
/* רישום קוסמטיקאית חדשה למערכת        */
/* ===================================== */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("cosRegisterForm");
    const statusEl = document.getElementById("regStatus");

    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!statusEl) return;

        // איסוף נתונים מהטופס
        const data = collectFormData(form);

        // ולידציה בסיסית (מעבר ל-required של ה-HTML)
        if (!data.full_name || !data.phone || !data.salon_name || !data.city || !data.consent) {
            statusEl.textContent = "נא למלא את כל השדות החיוניים ולסמן הסכמה.";
            return;
        }

        statusEl.textContent = "שולח את הבקשה...";

        // =====================================
        // [MODE] Demo vs. Real server
        // =====================================
        const isConfigured =
            window.APP_API &&
            APP_API.POST_URL &&
            !APP_API.POST_URL.startsWith("PASTE_");

        if (!isConfigured) {
            // מצב דמו – לא שולחים לשרת, רק מדמים הצלחה
            console.warn("APP_API.POST_URL not configured – demo mode only.");
            await fakeDelay(800);
            statusEl.textContent = "הבקשה נקלטה (מצב דמו). נחזור אליך לאחר החיבור למערכת.";
            form.reset();
            return;
        }

        try {
            const payload = {
                action: "register_cosmetician",
                data
            };

            const res = await window.apiPost(payload);

            if (res && res.status === "ok") {
                statusEl.textContent = "נרשמת בהצלחה! נחזור אליך לאחר סיום ההגדרות.";
                form.reset();
            } else {
                console.error("Unexpected response", res);
                statusEl.textContent = "הייתה בעיה בשמירה. נא לנסות שוב מאוחר יותר.";
            }
        } catch (err) {
            console.error(err);
            statusEl.textContent = "שגיאה בחיבור לשרת. אם הבעיה נמשכת, נא לפנות אלינו ישירות.";
        }
    });
});

/* ===================================== */
/* Helpers                               */
/* ===================================== */

function collectFormData(form) {
    // יוצר אובייקט לפי שמות השדות בטופס
    const get = (id) => (form.querySelector("#" + id)?.value || "").trim();

    return {
        full_name: get("full_name"),
        phone: get("phone"),
        email: get("email"),
        salon_name: get("salon_name"),
        city: get("city"),
        address: get("address"),
        whatsapp: get("whatsapp"),
        website: get("website"),
        specialties: get("specialties"),
        pricing_tier: get("pricing_tier"),
        video_url: get("video_url"),
        logo_url: get("logo_url"),
        notes: get("notes"),
        consent: form.querySelector("#consent")?.checked ? true : false,
        // אפשר לשמור גם תאריך/שעה בצד השרת
        submitted_at: new Date().toISOString()
    };
}

function fakeDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
