(function () {
    function renderDay(data) {
        const wrapper = document.getElementById('calendar-day');
        if (!data || !Array.isArray(data.slots) || !data.slots.length) {
            wrapper.textContent = 'אין נתוני זמינות ליום זה.';
            return;
        }
        wrapper.innerHTML = '';

        const title = document.createElement('p');
        title.className = 'pc-muted';
        title.textContent = `תאריך: ${data.date}`;
        wrapper.appendChild(title);

        const grid = document.createElement('div');
        grid.className = 'pc-day-slots';
        wrapper.appendChild(grid);

        const now = new Date();

        data.slots.forEach(slot => {
            const div = document.createElement('button');
            div.type = 'button';
            div.className = 'pc-slot';
            if (slot.status === 'free') {
                div.classList.add('pc-slot-free');
            } else {
                div.classList.add('pc-slot-busy');
            }

            const slotDateTime = new Date(`${data.date}T${slot.time}:00`);
            if (slotDateTime < now) {
                div.classList.add('pc-slot-past');
            }

            div.textContent = slot.time;
            grid.appendChild(div);
        });
    }

    window.PCCalendarDay = {
        render: renderDay
    };
})();
