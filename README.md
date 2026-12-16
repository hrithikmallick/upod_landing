# Upodhoukon landing page

Static HTML, CSS and JavaScript. There is no build step: the files in this folder are the site.

| File | Purpose |
| --- | --- |
| `index.html` | Home page, with the contact form |
| `About.html` | Heritage places page |
| `navbar.html`, `newpie.html` | Fragments that the two pages load at run time |
| `js/config.js` | The storefront address, the only setting |
| `js/content.js` | Shows the content published in the shop's admin panel, and points shop links at the storefront |
| `js/contact.js` | Sends the contact form |
| `demo.html`, `pie.html` | Old drafts that nothing links to |

## Editing the content

Texts, links, pictures and sections are edited in the shop's admin panel, under **Website content**. `js/content.js` loads the published version and fills the page with it.

The HTML still holds the design, plus a copy of the starting content that shows if the shop cannot be reached. `data-section`, `data-list`, `data-item`, `data-text`, `data-photo` and `data-link` mark the parts that are filled in; the top of `js/content.js` explains each. Their names must match the fields in `src/components/admin/pages.js` in the `E-commerce` repository.

## Storefront address

The shop is a separate Cloudflare Worker. Set its address in `js/config.js`:

```js
window.UPOD_STORE_URL = 'https://your-storefront-address';
```

- **Shop links:** a link whose address starts with `/`, such as `/casual`, goes to that path on the storefront. `data-shop` holds the same path for when the content cannot be loaded.
- **Contact form:** it posts JSON to `/api/contact` on the storefront.
- **On your own computer** (`localhost` or `127.0.0.1`), the page always uses the shop at `http://127.0.0.1:8788`, never the live one.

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

The site runs on the Cloudflare Worker `yellow-glitter-c827`. Pushing to Git does not publish it. This repository has no Wrangler config on purpose: one with a wrong name could create a second site or overwrite another Worker.

1. Run `node scripts/check-links.mjs`.
2. Check that `js/config.js` names the live shop.
3. From the **parent** folder, run:

   ```sh
   npx wrangler deploy --name yellow-glitter-c827 --assets ./UPODHOUKON_LandingPage --compatibility-date 2026-08-20
   ```

4. Open the live site, follow a shop link and send a test message.

To undo a release: `npx wrangler rollback --name yellow-glitter-c827`.

The API must accept this site's address for the contact form to work. The list is `ALLOWED_ORIGINS` in `wrangler.jsonc` in the `upod` repository.

`.assetsignore` keeps the README, scripts and Git files off the public site when Wrangler uploads this folder. Other upload methods, such as dragging the folder into the dashboard, may ignore it.
