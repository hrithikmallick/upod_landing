// Settles window.UPOD_STORE_URL, then points every data-shop link at the storefront.
// With no storefront, links keep their own href (the contact section).
(() => {
    let store = (window.UPOD_STORE_URL || '').trim().replace(/\/+$/, '');
    if (store && !/^https?:\/\//.test(store)) {
        console.error('js/config.js: UPOD_STORE_URL must start with https://');
        store = '';
    }
    if (!store && ['localhost', '127.0.0.1'].includes(location.hostname)) store = 'http://127.0.0.1:8788';
    window.UPOD_STORE_URL = store;
    if (!store) return;
    document.querySelectorAll('a[data-shop]').forEach((link) => { link.href = store + link.dataset.shop; });
})();
