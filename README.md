# Upodhoukon landing page

Static HTML, CSS and JavaScript. There is no build step: the files in this folder are the site.

| File | Purpose |
| --- | --- |
| `index.html` | Home page, with the contact form |
| `About.html` | Heritage places page |
| `navbar.html`, `newpie.html` | Fragments that the two pages load at run time |
| `js/config.js` | The storefront address, the only setting |
| `js/store-links.js` | Points shop links at the storefront |
| `js/contact.js` | Sends the contact form |
| `demo.html`, `pie.html` | Old drafts that nothing links to |

## Storefront address

The shop is a separate Cloudflare Worker. Set its address in `js/config.js`:

```js
window.UPOD_STORE_URL = 'https://your-storefront-address';
```

- **Shop links:** a link with `data-shop="/categories/products/shirts"` goes to that path on the storefront.
- **Contact form:** it posts JSON to `/api/contact` on the storefront.
- **While the value is empty:** shop links go to the contact section, and the form asks visitors to use Instagram. On `localhost` or `127.0.0.1`, the page uses `http://127.0.0.1:8788` instead.

## Run and check locally

Run the site from the **parent** folder. Inside this folder, Wrangler writes its `.wrangler` folder among the assets it watches and restarts forever.

```sh
cd ..
npx wrangler dev --assets ./UPODHOUKON_LandingPage --port 8789 --compatibility-date 2026-10-01
```

Check the links from this folder:

```sh
node scripts/check-links.mjs
```

This checks that every local file and `#anchor` in the pages exists. It is case-sensitive, like the live server; Windows is not, so a wrong-case image name can work on your computer and fail live. CI runs the same check.

## Release

This repository has no Wrangler config on purpose. The site is already live on a Worker whose name and deploy method are not recorded here, and a config with a wrong name could create a second site or overwrite another Worker.

1. Find the Worker. In the Cloudflare dashboard, open **Workers & Pages** and choose the Worker whose **Domains & Routes** lists the live address. Note its exact name.
2. Find how it is deployed. Under **Settings > Build**, see whether a Git repository is connected. If it is, a push to its production branch releases the site. If not, someone deploys it by hand: see **Deployments** for who and how.
3. Set the storefront address in `js/config.js`, starting with `https://`.
4. Make sure the API accepts requests from the live address of this site. The list is `ALLOWED_ORIGINS` in `wrangler.jsonc` in the `upod` repository. Without this, the contact form fails in the browser.
5. Run `node scripts/check-links.mjs`.
6. Release with the method from step 2, then open the live site, follow a shop link and send a test message.

Once the name and method are confirmed, record them here.

`.assetsignore` keeps the README, scripts and Git files off the public site when Wrangler uploads this folder. Other upload methods, such as dragging the folder into the dashboard, may ignore it.
