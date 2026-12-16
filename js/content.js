// Fills the page with the content published in the shop's admin panel.
//
// The HTML holds the design and a copy of the starting text, which stays on screen if the shop cannot be reached.
// data-section marks a section, data-list a repeated group and data-item one entry in it. Inside them:
//   data-text="name"   the text of the element. With data-accent="classes", *words* get those classes.
//   data-photo="name"  the picture, with data-alt="name" for its description
//   data-link="name"   the link. data-mail and data-tel build one from an email address or phone number.
//   data-icon="name"   a Bootstrap icon
(() => {
    const KEPT = 'upod:content';
    const LONGEST_WAIT_MS = 1500;
    const SCOPE = '[data-section], [data-item]';

    let store = (window.UPOD_STORE_URL || '').trim().replace(/\/+$/, '');
    if (store && !/^https?:\/\//.test(store)) {
        console.error('js/config.js: UPOD_STORE_URL must start with https://');
        store = '';
    }
    // A copy on your own computer uses the shop on your own computer, never the live one.
    if (['localhost', '127.0.0.1'].includes(location.hostname)) store = 'http://127.0.0.1:8788';
    window.UPOD_STORE_URL = store;

    const values = new WeakMap();

    // An address starting with / belongs to the shop. Anything that could run a script is dropped.
    function address(value) {
        let link = String(value ?? '').trim();
        // Both pages share one menu. On the home page itself, a link to one of its sections scrolls instead of reloading.
        if (document.body.dataset.page === 'landing-home') link = link.replace(/^index\.html(?=#.)/, '');
        if (/^\/(?!\/)/.test(link)) return store && store + link;
        return /^(https?:|mailto:|tel:)/i.test(link) || !/^[^/?#]*:/.test(link) ? link : '';
    }

    function setAddress(element, name, value) {
        if (element.getAttribute(name) === value) return;
        if (value) element.setAttribute(name, value);
        else element.removeAttribute(name);
    }

    function write(element, text) {
        const accent = element.dataset.accent;
        element.replaceChildren(...text.split('\n').flatMap((line, row) => [
            ...(row ? [document.createElement('br')] : []),
            ...(accent ? line.split('*') : [line]).map((part, index) => {
                if (index % 2 === 0) return part;
                const span = document.createElement('span');
                span.className = accent;
                span.textContent = part;
                return span;
            }),
        ]));
    }

    function fill(root, data) {
        values.set(root, data);
        const each = (name, change) => [root, ...root.querySelectorAll(`[data-${name}]`)].forEach((element) => {
            const value = data[element.dataset[name]];
            if (element.closest(SCOPE) === root && element.dataset[name] && value !== undefined) change(element, value);
        });
        each('text', write);
        each('photo', (element, value) => {
            setAddress(element, 'src', address(value));
            element.hidden = !value;
        });
        each('alt', (element, value) => { element.alt = value; });
        each('link', (element, value) => setAddress(element, 'href', address(value)));
        each('mail', (element, value) => setAddress(element, 'href', `mailto:${value.trim()}`));
        each('tel', (element, value) => setAddress(element, 'href', `tel:${value.replace(/[^+\d]/g, '')}`));
        each('icon', (element, value) => { element.className = `bi bi-${value.replace(/[^a-z0-9-]/g, '')}`; });
        each('list', (list, entries) => {
            const items = [...list.children].filter((child) => child.matches('[data-item]'));
            const spare = items.map((item) => item.cloneNode(true));
            let last = items[0];
            entries.forEach((entry, index) => {
                const item = items[index] ?? spare[index % spare.length].cloneNode(true);
                if (!items[index]) last.after(item);
                fill(item, entry);
                last = item;
            });
            items.slice(entries.length).forEach((item) => item.remove());
        });
    }

    function render(pages) {
        const title = pages.settings?.sections.find((section) => section.type === document.body.dataset.page);
        if (title) {
            document.title = title.title;
            document.querySelector('meta[name="description"]')?.setAttribute('content', title.description);
        }
        const contact = pages.contact?.sections[0];

        // The menu and the footer stay where they are. They can be in a part of the page that loads later.
        document.querySelectorAll('[data-fixed]').forEach((element) => fillFixed(element, pages, contact));

        const sections = pages[document.body.dataset.page]?.sections;
        if (!sections) return;
        const slots = [...document.querySelectorAll('body > [data-section]:not([data-fixed])')];
        const designs = Object.fromEntries(slots.map((slot) => [slot.dataset.section, slot.cloneNode(true)]));
        const free = new Map(slots.map((slot) => [slot.dataset.section, slot]));
        const start = document.createComment('content');
        slots[0].before(start);
        let previous = start;
        for (const data of sections) {
            if (data.visible === false || !Object.hasOwn(designs, data.type)) continue;
            let element = free.get(data.type);
            if (!element) {
                element = designs[data.type].cloneNode(true);
                element.querySelectorAll('[id]').forEach((child) => child.removeAttribute('id'));
                element.id = data.id;
            }
            free.delete(data.type);
            previous.after(element);
            previous = element;
            fill(element, { ...contact, ...data });
        }
        free.forEach((slot) => slot.remove());
    }

    let latest = {};
    function fillFixed(element, pages = latest, contact = pages.contact?.sections[0]) {
        const data = pages[element.dataset.fixed]?.sections.find((section) => section.type === element.dataset.section);
        if (data) fill(element, { ...contact, ...data });
    }

    const kept = () => {
        try {
            return JSON.parse(localStorage.getItem(KEPT)) ?? {};
        } catch {
            return {};
        }
    };

    async function published() {
        const response = await fetch(`${store}/api/content`, { signal: AbortSignal.timeout(10_000) });
        if (!response.ok) throw new Error(`Content: ${response.status}`);
        const { data } = await response.json();
        try {
            localStorage.setItem(KEPT, JSON.stringify(data));
        } catch {
            // Storage is blocked: the next visit waits for the shop again.
        }
        return data;
    }

    // The admin panel opened this window and hands over the unpublished version.
    const draft = () => new Promise((resolve, reject) => {
        window.addEventListener('message', ({ origin, source, data }) => {
            if (origin === new URL(store).origin && source === window.opener && data?.upod === 'preview') resolve(data.pages);
        });
        window.opener.postMessage({ upod: 'preview-ready' }, new URL(store).origin);
        setTimeout(reject, 10_000, new Error('The admin panel did not answer'));
    });

    const preview = new URLSearchParams(location.search).has('preview') && window.opener && store;
    const arriving = !store ? Promise.resolve({}) : preview ? draft().catch(kept) : published().catch(kept);

    const root = document.documentElement;
    const style = document.createElement('style');
    style.textContent = '.content-wait [data-section] { visibility: hidden; }';
    document.head.append(style);
    root.classList.add('content-wait');

    // Settles once the page shows its content. Scripts that measure or move sections start after it.
    const ready = new Promise((resolve) => {
        document.addEventListener('DOMContentLoaded', async () => {
            if (store) document.querySelectorAll('a[data-shop]').forEach((link) => { link.href = store + link.dataset.shop; });
            try {
                latest = await (preview ? arriving
                    : Promise.race([arriving, new Promise((late) => { setTimeout(() => late(kept()), LONGEST_WAIT_MS); })]));
                render(latest);
            } catch (error) {
                console.error(error);
            }
            root.classList.remove('content-wait');
            resolve();
        });
    });

    window.siteContent = {
        ready,
        address,
        // What the admin panel saved for the section or entry around an element, or undefined.
        of: (element) => values.get(element.closest(SCOPE)),
        // For a part of the page that was loaded later.
        refill: (element) => {
            if (element.matches('[data-fixed]')) return fillFixed(element);
            const section = element.closest('[data-section]');
            if (values.has(section)) fill(section, values.get(section));
        },
    };
})();
