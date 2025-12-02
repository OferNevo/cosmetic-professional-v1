// version 22-11-25

/* ===================================== */
/* APP SCRIPT WEB APP URL CONFIG         */
/* הגדרות כתובות ה-GET/POST לשרת        */
/* ===================================== */

window.APP_API = {
    /* 
     * GET_URL – קריאה לקריאת נתונים:
     * הזמנות, קוסמטיקאיות, שירותים, וכו'.
     */
    //GET_URL: "https://script.google.com/macros/s/AKfycbxk7x4zpGrLlhHIQG1MdgVQtUK_fM_IP9__lTWzhKQ1a3IuBOsCWAXwn8uclnqImI-dlA/exec",
    GET_URL: "https://script.google.com/macros/s/AKfycbzi5IjzUNT-CH_7_xhhK-iVnaXQQxKdJlY20qRmAnTvA-l-7BpHGdliJ5LGZzMdQPU9hQ/exec",
    /* 
     * POST_URL – קריאה לשליחת נתונים:
     * הזמנת תור, הצטרפות קוסמטיקאית, לידים וכו'.
     * כרגע משתמשים באותו URL כמו GET.
     */
    POST_URL: "https://script.google.com/macros/s/AKfycbxk7x4zpGrLlhHIQG1MdgVQtUK_fM_IP9__lTWzhKQ1a3IuBOsCWAXwn8uclnqImI-dlA/exec"
};

/* ===================================== */
/* [HELPERS]                             */
/* פונקציות עזר קטנות לקריאה מהדפדפן    */
/* ===================================== */

window.apiGet = async function apiGet(params = {}) {
    if (!window.APP_API || !APP_API.GET_URL || APP_API.GET_URL.startsWith("PASTE_")) {
        // מצב דמו – אין URL אמיתי
        throw new Error("APP_API.GET_URL is not configured");
    }

    const url = new URL(APP_API.GET_URL);
    Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
            url.searchParams.set(key, val);
        }
    });

    const res = await fetch(url.toString(), { method: "GET" });
    if (!res.ok) {
        throw new Error("GET failed: " + res.status);
    }
    return res.json();
};

window.apiPost = async function apiPost(payload = {}) {
    if (!window.APP_API || !APP_API.POST_URL || APP_API.POST_URL.startsWith("PASTE_")) {
        // מצב דמו – אין URL אמיתי
        throw new Error("APP_API.POST_URL is not configured");
    }

    const res = await fetch(APP_API.POST_URL, {
        method: "POST",
        headers: {
            //"Content-Type": "application/json"
            "Content-Type": "text/plain;charset=utf-8"

        },
        body: JSON.stringify(payload)
    });

    if (!res.ok) {
        throw new Error("POST failed: " + res.status);
    }
    return res.json();
};

// end of version 22-11-25



// start of original version
/* ===================================== */
/* APP SCRIPT WEB APP URL CONFIG         */
/* הגדרות כתובות ה-GET/POST לשרת        */
/* ===================================== */
/*
window.APP_API = {
    /* 
     * GET_URL – קריאה לקריאת נתונים:
     * הזמנות, קוסמטיקאיות, שירותים, וכו'.
     * 
     * לדוגמה:
     * "https://script.google.com/macros/s/AKfycbXXXXXXX/exec"
    
     
    GET_URL: "PASTE_YOUR_GET_URL_HERE",
    
    /* 
     * POST_URL – קריאה לשליחת נתונים:
     * הזמנת תור, הצטרפות קוסמטיקאית, לידים וכו'.
     * יכול להיות אותו URL כמו GET או WebApp נפרד.
     */
    /*
    POST_URL: "PASTE_YOUR_POST_URL_HERE"
};
*/
/* ===================================== */
/* [HELPERS]                             */
/* פונקציות עזר קטנות לקריאה מהדפדפן    */
/* ===================================== */
/*
window.apiGet = async function apiGet(params = {}) {
    if (!window.APP_API || !APP_API.GET_URL || APP_API.GET_URL.startsWith("PASTE_")) {
        // מצב דמו – אין URL אמיתי
        throw new Error("APP_API.GET_URL is not configured");
    }

    const url = new URL(APP_API.GET_URL);
    Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
            url.searchParams.set(key, val);
        }
    });

    const res = await fetch(url.toString(), { method: "GET" });
    if (!res.ok) {
        throw new Error("GET failed: " + res.status);
    }
    return res.json();
};

window.apiPost = async function apiPost(payload = {}) {
    if (!window.APP_API || !APP_API.POST_URL || APP_API.POST_URL.startsWith("PASTE_")) {
        // מצב דמו – אין URL אמיתי
        throw new Error("APP_API.POST_URL is not configured");
    }

    const res = await fetch(APP_API.POST_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    if (!res.ok) {
        throw new Error("POST failed: " + res.status);
    }
    return res.json();
};
*/