// מוסיף מחלקה ל-body כאשר משתמשים במקלדת (פוקוס נראה יותר טוב)
(function () {
    function handleFirstTab(e) {
        if (e.key === 'Tab') {
            document.body.classList.add('using-keyboard');
            window.removeEventListener('keydown', handleFirstTab);
        }
    }
    window.addEventListener('keydown', handleFirstTab);
})();
