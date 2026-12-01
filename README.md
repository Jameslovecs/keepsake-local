# Keepsake

A privacy-first document photo organizer. Import images, recognize text on your device, find important documents, and review suggested categories. No account, paid API, backend, analytics, or document upload.

## Try it

Public app: https://keepsake-local-james.jamesbonds520.chatgpt.site

Click **Try sample library** to explore fictional documents, or **Choose photos** to run real OCR on your own JPG, PNG, or WebP images. Search is case-insensitive and matches all typed words across names, categories, notes, and recognized text. Click a card to review or correct its contents. Stars mark favorites.

## Privacy and storage

- Photos are processed in your browser using Tesseract.js and an English OCR model, both served from the same origin as the app.
- Images, extracted text, edits, and favorites are held in tab memory only. Refreshing or closing the tab clears the library. This is intentionally **not a durable document vault**.
- No document data is sent to a server. There are no analytics, API keys, cookies, or application storage calls. The OCR model uses `cacheMethod: 'none'`; ordinary HTTP asset caching may still apply.
- Hosting providers can receive normal access metadata for page and asset requests. Your device's own cloud backup settings are independent of this app.
- Clearing/removing an item only changes the session; it never deletes or modifies the original image.
- The Content Security Policy restricts connections and scripts to the app origin, with blob workers and WebAssembly enabled for OCR.

## Run locally

Requires Node.js 22+ and Python 3 (for the included development server).

```sh
npm ci
npm run build
npm start
```

Open http://localhost:47831. Serve over HTTP or HTTPS; opening `index.html` directly from disk will not support module/worker loading. Build output in `dist/` includes all OCR assets; there are no runtime CDN dependencies. First-time OCR downloads can take time, especially on mobile.

## Tests

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

Browser tests exercise sample search, favorites, editing, deletion, session clearing, mobile layout, invalid-file feedback, and **real OCR on a generated fictional insurance document**. The OCR test checks that requests stay on the app origin and use GET only. This is a regression check, not an independent security audit. To test a deployment:

```sh
TEST_URL=https://your-host.example npm run test:e2e
```

## Deploy for free

This is a static website. Run `npm ci && npm run build`, then publish the contents of `dist/` to a free static host with HTTPS and WebAssembly support. No environment variables or secrets are needed. Do not configure fallback pages for missing `.wasm` assets; the real files must be served.

The original deployment uses Sites. `.openai/hosting.json` binds that deployment to its existing project ID. Forks should remove that identity before creating their own Sites project. GitHub Pages deployment is available through the included workflow: enable **Settings → Pages → Source: GitHub Actions**, then run **Deploy to GitHub Pages** from Actions. All asset paths are relative and support a repository subpath.

## Scope and limitations

- English OCR; JPG, PNG, and WebP only. Up to 30 files per batch, 20 MB and 40 megapixels per image. Processing images are scaled to a maximum 2400-pixel edge to reduce device memory use.
- Classification is transparent keyword matching over OCR text, not a generative AI model. Ambiguous documents may be misclassified; unknown content goes to Other. Every real import starts as Needs review.
- OCR can miss or misread text. No expiry/validity decisions, automatic duplicate deletion, facial recognition, or financial/legal interpretation.
- No full iPhone photo-library scan, system album creation, PDFs, HEIC, videos, persistent encrypted storage, cross-device sync, or background indexing.
- Not a fully offline installable app. Assets must load from the host; no service worker is installed.
- Modern browsers with WebAssembly and Web Workers are required. Automated testing covers Chromium desktop and mobile viewport emulation, not physical iPhones or Safari.

## Architecture

`src/app.js` manages the in-memory UI and sequential OCR queue. `src/classify.js` contains categorization and search. `scripts/build.mjs` copies static source and pinned OCR assets into `dist/`. No bundler or application server is required.

## License

Application code is MIT licensed. Tesseract.js and its OCR core/data have their own upstream licenses; see `THIRD_PARTY_NOTICES.md`.
