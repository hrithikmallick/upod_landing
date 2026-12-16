const form = document.getElementById('contact-form');
const status = document.getElementById('contact-status');
const button = form.querySelector('button[type="submit"]');

function show(message, ok = false) {
    status.className = `col-12 mb-0 ${ok ? 'text-success' : 'text-danger'}`;
    status.textContent = message;
}

function showInstagram(message) {
    const account = document.querySelector('a[href*="instagram.com/"]');
    if (!account) return show(message);
    show(`${message} Please reach us on `);
    const link = document.createElement('a');
    link.href = account.href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.className = 'text-decoration-underline';
    link.textContent = 'Instagram';
    status.append(link, '.');
}

function markInvalid(fields) {
    for (const input of form.querySelectorAll('[required]')) {
        const invalid = fields.some((item) => item.field === input.name);
        input.classList.toggle('is-invalid', invalid);
        input.setAttribute('aria-invalid', invalid);
    }
    form.querySelector('.is-invalid')?.focus();
}

function offline() {
    showInstagram('This form is not taking messages yet.');
}

if (!window.UPOD_STORE_URL) offline();

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!window.UPOD_STORE_URL) return offline();
    button.disabled = true;
    markInvalid([]);
    status.className = 'col-12 mb-0';
    status.textContent = 'Sending…';
    let fields = [];
    try {
        const response = await fetch(`${window.UPOD_STORE_URL}/api/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
            signal: AbortSignal.timeout(15000),
        });
        const result = await response.json().catch(() => ({}));
        if (response.ok && result.status === 'success') {
            form.reset();
            show('Thank you. Your message was received.', true);
        } else if (response.status === 429) {
            show('Too many messages were sent. Please wait a while and try again.');
        } else if (response.status < 500 && result.message) {
            fields = result.fields || [];
            show([result.message, ...fields.map((item) => item.message)].join(' '));
        } else {
            showInstagram('Your message could not be sent.');
        }
    } catch {
        showInstagram('Your message could not be sent.');
    }
    button.disabled = false;
    markInvalid(fields);
});
