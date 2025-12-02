const API_BASE = 'https://script.google.com/macros/s/XXXX/exec';

export async function fetchCosProfile(cosId) {
    const url = `${API_BASE}?action=getCosProfile&cos=${encodeURIComponent(cosId)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('API error');
    return res.json();
}

export async function fetchAvailability(cosId, dateStr) {
    const url = `${API_BASE}?action=getAvailability&cos=${encodeURIComponent(cosId)}&date=${encodeURIComponent(dateStr)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('API error');
    return res.json();
}

export async function createBooking(payload) {
    const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            action: 'createBooking',
            ...payload
        })
    });
    if (!res.ok) throw new Error('API error');
    return res.json();
}
