// calendar-week.js
(function () {
    const weekState = {
        initialized: false
    };

    function renderWeek(data) {
        const container = document.getElementById('calendar-week');
        container.innerHTML = '';

        const hours = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
        const days = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

        const grid = document.createElement('div');
        grid.className = 'pc-week-grid';
        container.appendChild(grid);

        // פינה ריקה
        const emptyHead = document.createElement('div');
        grid.appendChild(emptyHead);

        // כותרות ימים
        days.forEach(d => {
            const cell = document.createElement('div');
            cell.className = 'pc-week-header';
            cell.textContent = d;
            grid.appendChild(cell);
        });

        hours.forEach(time => {
            const timeCell = document.createElement('div');
            timeCell.className = 'pc-week-time-cell';
            timeCell.textContent = time;
            grid.appendChild(timeCell);

            for (let i = 0; i < days.length; i++) {
                const slotCell = document.createElement('div');
                slotCell.className = 'pc-week-slot pc-week-slot-free';
                slotCell.textContent = '';
                grid.appendChild(slotCell);
            }
        });

        weekState.initialized = true;
    }

    window.PCCalendarWeek = {
        get initialized() {
            return weekState.initialized;
        },
        renderWeek
    };
})();
