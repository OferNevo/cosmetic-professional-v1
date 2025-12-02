// whatsapp.js
(function () {
    let targetPhone = '';

    function setTarget(phone) {
        // מנקים כל תו שהוא לא מספר
        targetPhone = (phone || '').replace(/[^0-9]/g, '');
    }

    function buildMessageFromForm() {
        const name = document.getElementById('bf-name')?.value.trim() || '';
        const phone = document.getElementById('bf-phone')?.value.trim() || '';
        const email = document.getElementById('bf-email')?.value.trim() || '';
        const serviceSelect = document.getElementById('bf-service');
        const serviceText = serviceSelect && serviceSelect.selectedOptions[0]
            ? serviceSelect.selectedOptions[0].text
            : '';
        const date = document.getElementById('bf-date')?.value || '';
        const time = document.getElementById('bf-time')?.value || '';
        const notes = document.getElementById('bf-notes')?.value.trim() || '';

        let msg = 'שלום, אני רוצה לקבוע תור:\n';
        if (name) msg += `שם: ${name}\n`;
        if (phone) msg += `טלפון: ${phone}\n`;
        if (email) msg += `אימייל: ${email}\n`;
        if (serviceText) msg += `טיפול: ${serviceText}\n`;
        if (date) msg += `תאריך מבוקש: ${date}\n`;
        if (time) msg += `שעה מועדפת: ${time}\n`;
        if (notes) msg += `הערות: ${notes}\n`;
        msg += '\nתודה 🌸';

        return msg;
    }

    function openFromForm() {
        if (!targetPhone) {
            alert('לא הוגדר מספר ווטסאפ לקוסמטיקאית.');
            return;
        }
        const msg = encodeURIComponent(buildMessageFromForm());
        const url = `https://wa.me/${targetPhone}?text=${msg}`;
        window.open(url, '_blank');
    }

    function buildSimpleLink() {
        if (!targetPhone) return '#';
        const msg = encodeURIComponent('שלום, אני מעוניינת בפרטים על טיפולים ופנויים.');
        return `https://wa.me/${targetPhone}?text=${msg}`;
    }

    window.PCWhatsapp = {
        setTarget,
        openFromForm,
        buildSimpleLink
    };
})();
